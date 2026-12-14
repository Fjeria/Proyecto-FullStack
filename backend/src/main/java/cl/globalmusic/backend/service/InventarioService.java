package cl.globalmusic.backend.service;

import cl.globalmusic.backend.dto.InventarioDtos.DashboardResumen;
import cl.globalmusic.backend.dto.InventarioDtos.MovimientoRequest;
import cl.globalmusic.backend.dto.InventarioDtos.ProductoRequest;
import cl.globalmusic.backend.entity.Boleta;
import cl.globalmusic.backend.entity.Categoria;
import cl.globalmusic.backend.entity.MovimientoInventario;
import cl.globalmusic.backend.entity.Producto;
import cl.globalmusic.backend.entity.Usuario;
import cl.globalmusic.backend.entity.enums.EstadoPedido;
import cl.globalmusic.backend.entity.enums.TipoMovimiento;
import cl.globalmusic.backend.repository.BoletaRepository;
import cl.globalmusic.backend.repository.CategoriaRepository;
import cl.globalmusic.backend.repository.MovimientoInventarioRepository;
import cl.globalmusic.backend.repository.ProductoRepository;
import cl.globalmusic.backend.repository.UsuarioRepository;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
public class InventarioService {

    private final ProductoRepository productoRepository;
    private final CategoriaRepository categoriaRepository;
    private final MovimientoInventarioRepository movimientoRepository;
    private final BoletaRepository boletaRepository;
    private final UsuarioRepository usuarioRepository;

    public InventarioService(
            ProductoRepository productoRepository,
            CategoriaRepository categoriaRepository,
            MovimientoInventarioRepository movimientoRepository,
            BoletaRepository boletaRepository,
            UsuarioRepository usuarioRepository) {
        this.productoRepository = productoRepository;
        this.categoriaRepository = categoriaRepository;
        this.movimientoRepository = movimientoRepository;
        this.boletaRepository = boletaRepository;
        this.usuarioRepository = usuarioRepository;
    }

    @Transactional
    public Producto crearProducto(ProductoRequest req, String actorEmail) {
        if (productoRepository.findBySku(req.sku()).isPresent()) {
            throw new IllegalArgumentException("Ya existe un producto con el SKU: " + req.sku());
        }
        if (req.discogsReleaseId() != null && productoRepository.findByDiscogsReleaseId(req.discogsReleaseId()).isPresent()) {
            throw new IllegalArgumentException("Ya existe un producto vinculado a este lanzamiento de Discogs (ID " + req.discogsReleaseId() + ")");
        }

        Categoria cat = categoriaRepository.findById(req.categoriaId())
                .orElseThrow(() -> new EntityNotFoundException("Categoría no encontrada"));

        Producto p = new Producto();
        aplicarDatosProducto(p, req, cat);
        p = productoRepository.save(p);

        if (p.getStock() > 0) {
            registrarMovimientoInterno(p, actorEmail, TipoMovimiento.INGRESO, p.getStock(), 0, p.getStock(), "ADMIN", "Stock inicial al crear producto", null);
        }
        return p;
    }

    @Transactional
    public Producto actualizarProducto(Long id, ProductoRequest req, String actorEmail) {
        Producto p = productoRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Producto no encontrado"));
        Categoria cat = categoriaRepository.findById(req.categoriaId())
                .orElseThrow(() -> new EntityNotFoundException("Categoría no encontrada"));

        int stockAnterior = p.getStock();
        aplicarDatosProducto(p, req, cat);
        p.setUpdatedAt(LocalDateTime.now());
        p = productoRepository.save(p);

        int delta = p.getStock() - stockAnterior;
        if (delta != 0) {
            registrarMovimientoInterno(p, actorEmail, TipoMovimiento.AJUSTE, delta, stockAnterior, p.getStock(), "ADMIN", "Actualización directa desde ficha de producto", null);
        }
        return p;
    }

    @Transactional
    public void desactivarProducto(Long id) {
        Producto p = productoRepository.findById(id)
                .orElseThrow(() -> new EntityNotFoundException("Producto no encontrado"));
        p.setActivo(false);
        p.setUpdatedAt(LocalDateTime.now());
        productoRepository.save(p);
    }

    @Transactional
    public MovimientoInventario registrarMovimiento(MovimientoRequest req, String actorEmail) {
        Producto p = productoRepository.findByIdForUpdate(req.productoId())
                .orElseThrow(() -> new EntityNotFoundException("Producto no encontrado"));

        int anterior = p.getStock();
        int delta = switch (req.tipo()) {
            case INGRESO, DEVOLUCION -> Math.abs(req.cantidad());
            case PERDIDA, VENTA_ONLINE, VENTA_POS -> -Math.abs(req.cantidad());
            case AJUSTE -> req.cantidad();
        };

        int nuevo = anterior + delta;
        if (nuevo < 0) {
            throw new IllegalStateException("El ajuste dejaría stock negativo para " + p.getTitulo());
        }

        p.setStock(nuevo);
        p.setUpdatedAt(LocalDateTime.now());
        productoRepository.save(p);

        return registrarMovimientoInterno(p, actorEmail, req.tipo(), delta, anterior, nuevo, "ADMIN", req.motivo(), null);
    }

    public MovimientoInventario registrarMovimientoInterno(
            Producto p, String actorEmail, TipoMovimiento tipo, int delta, int anterior, int nuevo, String origen, String motivo, String refId) {
        Usuario actor = actorEmail != null ? usuarioRepository.findByEmail(actorEmail).orElse(null) : null;
        MovimientoInventario mov = new MovimientoInventario();
        mov.setProducto(p);
        mov.setUsuario(actor);
        mov.setTipo(tipo);
        mov.setCantidadDelta(delta);
        mov.setStockAnterior(anterior);
        mov.setStockNuevo(nuevo);
        mov.setOrigen(origen);
        mov.setMotivo(motivo);
        mov.setReferenciaId(refId);
        return movimientoRepository.save(mov);
    }

    public DashboardResumen obtenerResumenDashboard() {
        LocalDateTime inicioDia = LocalDate.now().atStartOfDay();
        LocalDateTime finDia = inicioDia.plusDays(1);
        List<Boleta> boletasHoy = boletaRepository.findByFechaBetweenOrderByFechaDesc(inicioDia, finDia).stream()
                .filter(b -> b.getEstadoPedido() != EstadoPedido.CANCELADO)
                .toList();

        long ventasCount = boletasHoy.size();
        long ventasTotal = boletasHoy.stream().mapToLong(Boleta::getTotal).sum();
        long pendientes = boletaRepository.findByEstadoPedidoOrderByFechaDesc(EstadoPedido.PENDIENTE).size();

        List<Producto> activos = productoRepository.findByActivoTrueOrderByArtistaAscTituloAsc();
        long disponibles = activos.stream().filter(p -> p.getStock() > 0).count();
        long agotados = activos.stream().filter(p -> p.getStock() == 0).count();
        List<Producto> criticos = productoRepository.findProductosCriticos();
        long bajoStock = criticos.stream().filter(p -> p.getStock() > 0).count();

        return new DashboardResumen(
                ventasCount,
                ventasTotal,
                pendientes,
                disponibles,
                bajoStock,
                agotados,
                usuarioRepository.count(),
                criticos,
                movimientoRepository.findTop50ByOrderByFechaDesc()
        );
    }

    private void aplicarDatosProducto(Producto p, ProductoRequest req, Categoria cat) {
        p.setSku(req.sku());
        p.setCodigoBarras(req.codigoBarras());
        p.setCodigoCatalogo(req.codigoCatalogo());
        p.setArtista(req.artista());
        p.setTitulo(req.titulo());
        p.setFormato(req.formato());
        p.setAnio(req.anio());
        p.setSello(req.sello());
        p.setPais(req.pais());
        p.setGenero(req.genero());
        p.setEstilo(req.estilo());
        p.setCondicionTipo(req.condicionTipo());
        p.setCondicionDisco(req.condicionDisco() != null ? req.condicionDisco() : "M");
        p.setCondicionCaratula(req.condicionCaratula() != null ? req.condicionCaratula() : "M");
        p.setPrecioCompra(req.precioCompra() != null ? req.precioCompra() : 0);
        p.setPrecioVenta(req.precioVenta());
        p.setPrecioOferta(req.precioOferta());
        p.setEnOferta(req.enOferta());
        p.setStock(req.stock());
        p.setStockMinimo(req.stockMinimo() != null ? req.stockMinimo() : 1);
        p.setUbicacion(req.ubicacion());
        p.setPortadaUrl(req.portadaUrl());
        p.setContraportadaUrl(req.contraportadaUrl());
        p.setDescripcion(req.descripcion());
        p.setTracklist(req.tracklist());
        p.setDiscogsReleaseId(req.discogsReleaseId());
        p.setDestacado(req.destacado());
        p.setActivo(req.activo());
        p.setCategoria(cat);
    }
}
