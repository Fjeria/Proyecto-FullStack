package cl.globalmusic.backend.service;

import cl.globalmusic.backend.dto.CheckoutDtos.*;
import cl.globalmusic.backend.entity.*;
import cl.globalmusic.backend.entity.enums.CanalVenta;
import cl.globalmusic.backend.entity.enums.EstadoPedido;
import cl.globalmusic.backend.entity.enums.TipoMovimiento;
import cl.globalmusic.backend.repository.BoletaRepository;
import cl.globalmusic.backend.repository.ProductoRepository;
import cl.globalmusic.backend.repository.UsuarioRepository;
import cl.globalmusic.backend.service.PromocionEngineService.ItemEvaluado;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.time.format.DateTimeFormatter;
import java.util.*;

@Service
public class VentaService {

    private final ProductoRepository productoRepository;
    private final BoletaRepository boletaRepository;
    private final UsuarioRepository usuarioRepository;
    private final PromocionEngineService promocionEngine;
    private final InventarioService inventarioService;

    public VentaService(
            ProductoRepository productoRepository,
            BoletaRepository boletaRepository,
            UsuarioRepository usuarioRepository,
            PromocionEngineService promocionEngine,
            InventarioService inventarioService) {
        this.productoRepository = productoRepository;
        this.boletaRepository = boletaRepository;
        this.usuarioRepository = usuarioRepository;
        this.promocionEngine = promocionEngine;
        this.inventarioService = inventarioService;
    }

    @Transactional(readOnly = true)
    public QuoteResponse cotizar(QuoteRequest req) {
        List<ItemEvaluado> evaluados = req.items().stream().map(i -> {
            Producto p = productoRepository.findById(i.productoId())
                    .orElseThrow(() -> new EntityNotFoundException("Producto no encontrado ID " + i.productoId()));
            if (!p.isActivo()) {
                throw new IllegalStateException("Producto no disponible: " + p.getTitulo());
            }
            if (p.getStock() < i.cantidad()) {
                throw new IllegalStateException("Stock insuficiente para " + p.getArtista() + " - " + p.getTitulo() + " (disponible: " + p.getStock() + ")");
            }
            return new ItemEvaluado(p, i.cantidad());
        }).toList();

        return promocionEngine.calcularCotizacion(evaluados, req.metodoEntrega());
    }

    /**
     * Crea una venta Online con bloqueo pesimista de stock para evitar vender la última unidad simultáneamente.
     */
    @Transactional
    public Boleta crearVentaOnline(CheckoutOnlineRequest req, String clienteEmailAuth) {
        Usuario usuario = clienteEmailAuth != null
                ? usuarioRepository.findByEmail(clienteEmailAuth).orElse(null)
                : null;

        List<ItemEvaluado> itemsBloqueados = bloquearYValidarStock(req.items());
        QuoteResponse quote = promocionEngine.calcularCotizacion(itemsBloqueados, req.metodoEntrega());

        Boleta boleta = new Boleta();
        boleta.setNumeroOrden(generarNumeroOrden("WEB"));
        boleta.setCanal(CanalVenta.ONLINE);
        boleta.setUsuario(usuario);
        boleta.setClienteNombre(req.clienteNombre());
        boleta.setClienteEmail(req.clienteEmail());
        boleta.setClienteTelefono(req.clienteTelefono());
        boleta.setClienteRut(req.clienteRut());
        boleta.setMetodoEntrega(req.metodoEntrega());
        boleta.setRegion(req.region());
        boleta.setComuna(req.comuna());
        boleta.setDireccion(req.direccion());
        boleta.setDepto(req.depto());
        boleta.setIndicaciones(req.indicaciones());
        boleta.setMetodoPago(req.metodoPago());
        boleta.setEstadoPago("PAGADO".equalsIgnoreCase(req.metodoPago()) ? "PAGADO" : "PENDIENTE");
        boleta.setEstadoPedido(EstadoPedido.PENDIENTE);

        aplicarTotalesYDescontarStock(boleta, itemsBloqueados, quote, clienteEmailAuth, TipoMovimiento.VENTA_ONLINE, "WEB");
        return boletaRepository.save(boleta);
    }

    /**
     * Crea una venta presencial en el POS físico con descuento inmediato de stock y trazabilidad del vendedor.
     */
    @Transactional
    public Boleta crearVentaPos(PosVentaRequest req, String vendedorEmail) {
        Usuario vendedor = usuarioRepository.findByEmail(vendedorEmail)
                .orElseThrow(() -> new EntityNotFoundException("Vendedor no encontrado"));

        List<ItemEvaluado> itemsBloqueados = bloquearYValidarStock(req.items());
        QuoteResponse quote = promocionEngine.calcularCotizacion(itemsBloqueados, "PRESENCIAL_POS");

        Boleta boleta = new Boleta();
        boleta.setNumeroOrden(generarNumeroOrden("POS"));
        boleta.setCanal(CanalVenta.POS);
        boleta.setVendedor(vendedor);
        boleta.setClienteNombre(req.clienteNombre() != null && !req.clienteNombre().isBlank() ? req.clienteNombre() : "Cliente Presencial");
        boleta.setClienteEmail(req.clienteEmail());
        boleta.setClienteTelefono(req.clienteTelefono());
        boleta.setMetodoEntrega("PRESENCIAL_POS");
        boleta.setMetodoPago(req.metodoPago());
        boleta.setEstadoPago("PAGADO");
        boleta.setEstadoPedido(EstadoPedido.ENTREGADO);

        aplicarTotalesYDescontarStock(boleta, itemsBloqueados, quote, vendedorEmail, TipoMovimiento.VENTA_POS, "POS");
        return boletaRepository.save(boleta);
    }

    @Transactional
    public Boleta actualizarEstadoPedido(Long boletaId, EstadoPedido nuevoEstado, String estadoPago) {
        Boleta b = boletaRepository.findById(boletaId)
                .orElseThrow(() -> new EntityNotFoundException("Orden no encontrada"));
        if (nuevoEstado != null) {
            b.setEstadoPedido(nuevoEstado);
        }
        if (estadoPago != null && !estadoPago.isBlank()) {
            b.setEstadoPago(estadoPago);
        }
        return boletaRepository.save(b);
    }

    private List<ItemEvaluado> bloquearYValidarStock(List<CartItemRequest> items) {
        // Ordenar por productoId para evitar deadlocks en transacciones concurrentes
        List<CartItemRequest> ordenados = items.stream()
                .sorted(Comparator.comparing(CartItemRequest::productoId))
                .toList();

        List<ItemEvaluado> resultado = new ArrayList<>();
        for (CartItemRequest item : ordenados) {
            Producto p = productoRepository.findByIdForUpdate(item.productoId())
                    .orElseThrow(() -> new EntityNotFoundException("Producto no encontrado ID " + item.productoId()));
            if (!p.isActivo()) {
                throw new IllegalStateException("Producto desactivado: " + p.getTitulo());
            }
            if (p.getStock() < item.cantidad()) {
                throw new IllegalStateException("Stock insuficiente para " + p.getArtista() + " - " + p.getTitulo() + " (disponible: " + p.getStock() + ")");
            }
            resultado.add(new ItemEvaluado(p, item.cantidad()));
        }
        return resultado;
    }

    private void aplicarTotalesYDescontarStock(
            Boleta boleta,
            List<ItemEvaluado> items,
            QuoteResponse quote,
            String actorEmail,
            TipoMovimiento tipoMovimiento,
            String origen) {

        boleta.setSubtotal(quote.subtotal());
        boleta.setDescuentoTotal(quote.descuentoTotal());
        boleta.setCostoEnvio(quote.costoEnvio());
        boleta.setTotal(quote.total());
        boleta.setPromocionesAplicadas(String.join(" | ", quote.promocionesAplicadas()));

        Map<Long, QuoteLine> quoteMap = new HashMap<>();
        for (QuoteLine ql : quote.lines()) {
            quoteMap.put(ql.productoId(), ql);
        }

        for (ItemEvaluado item : items) {
            Producto p = item.producto();
            int anterior = p.getStock();
            int nuevo = anterior - item.cantidad();
            p.setStock(nuevo);
            p.setUpdatedAt(LocalDateTime.now());
            productoRepository.save(p);

            QuoteLine ql = quoteMap.get(p.getId());
            DetalleBoleta det = new DetalleBoleta();
            det.setBoleta(boleta);
            det.setProducto(p);
            det.setCantidad(item.cantidad());
            det.setPrecioUnitario(ql.precioUnitario());
            det.setDescuentoProrrateado(ql.descuentoProrrateado());
            det.setSubtotalLinea(ql.subtotalLinea());
            boleta.getDetalles().add(det);

            inventarioService.registrarMovimientoInterno(
                    p,
                    actorEmail,
                    tipoMovimiento,
                    -item.cantidad(),
                    anterior,
                    nuevo,
                    origen,
                    "Venta " + boleta.getNumeroOrden(),
                    boleta.getNumeroOrden()
            );
        }
    }

    private String generarNumeroOrden(String prefijo) {
        String ts = LocalDateTime.now().format(DateTimeFormatter.ofPattern("yyyyMMddHHmmss"));
        int rand = new Random().nextInt(900) + 100;
        return "GM-" + prefijo + "-" + ts + "-" + rand;
    }
}
