package cl.globalmusic.backend.controller;

import cl.globalmusic.backend.dto.CheckoutDtos.*;
import cl.globalmusic.backend.entity.Boleta;
import cl.globalmusic.backend.entity.Usuario;
import cl.globalmusic.backend.repository.BoletaRepository;
import cl.globalmusic.backend.repository.UsuarioRepository;
import cl.globalmusic.backend.service.MercadoPagoService;
import cl.globalmusic.backend.service.VentaService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.persistence.EntityNotFoundException;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1")
@Tag(name = "Checkout y Pedidos Online", description = "Cotización con motor de promociones, creación de pedidos e integración Mercado Pago")
public class CheckoutController {

    private final VentaService ventaService;
    private final MercadoPagoService mercadoPagoService;
    private final BoletaRepository boletaRepository;
    private final UsuarioRepository usuarioRepository;

    @Value("${app.cors.allowed-origins:http://localhost:5173}")
    private String allowedOrigins;

    public CheckoutController(
            VentaService ventaService,
            MercadoPagoService mercadoPagoService,
            BoletaRepository boletaRepository,
            UsuarioRepository usuarioRepository) {
        this.ventaService = ventaService;
        this.mercadoPagoService = mercadoPagoService;
        this.boletaRepository = boletaRepository;
        this.usuarioRepository = usuarioRepository;
    }

    @GetMapping("/checkout/config")
    @Operation(summary = "Consultar configuración de medios de pago disponibles")
    public Map<String, Object> config() {
        return Map.of(
                "mercadoPagoConfigured", mercadoPagoService.isConfigured(),
                "publicKey", mercadoPagoService.getPublicKey() != null ? mercadoPagoService.getPublicKey() : "",
                "transferenciaDisponible", true,
                "retiroTiendaDisponible", true,
                "starkenDisponible", true
        );
    }

    @PostMapping("/checkout/quote")
    @Operation(summary = "Calcular cotización y descuentos Tripack en tiempo real")
    public QuoteResponse quote(@Valid @RequestBody QuoteRequest req) {
        return ventaService.cotizar(req);
    }

    @PostMapping("/checkout/comprar")
    @Operation(summary = "Confirmar compra online, descontar stock y generar preferencia de pago si aplica")
    public ResponseEntity<Map<String, Object>> comprar(
            @Valid @RequestBody CheckoutOnlineRequest req,
            Authentication auth) {
        String emailAuth = auth != null ? auth.getName() : null;
        Boleta boleta = ventaService.crearVentaOnline(req, emailAuth);

        Map<String, Object> mpInfo = Map.of("configured", false);
        if ("MERCADO_PAGO".equalsIgnoreCase(req.metodoPago())) {
            String frontendOrigin = allowedOrigins.split(",")[0].trim();
            mpInfo = mercadoPagoService.crearPreferencia(boleta, frontendOrigin);
        }

        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                "boleta", boleta,
                "mercadoPago", mpInfo
        ));
    }

    @GetMapping("/checkout/orden/{numeroOrden}")
    @Operation(summary = "Consultar detalle de una orden por número")
    public Boleta obtenerOrden(@PathVariable String numeroOrden) {
        return boletaRepository.findByNumeroOrden(numeroOrden)
                .orElseThrow(() -> new EntityNotFoundException("Orden no encontrada: " + numeroOrden));
    }

    @GetMapping("/mis-pedidos")
    @Operation(summary = "Listar historial de pedidos del cliente autenticado")
    public List<Boleta> misPedidos(Authentication auth) {
        Usuario u = usuarioRepository.findByEmail(auth.getName())
                .orElseThrow(() -> new EntityNotFoundException("Usuario no encontrado"));
        return boletaRepository.findByUsuarioIdOrderByFechaDesc(u.getId());
    }
}
