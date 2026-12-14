package cl.globalmusic.backend.controller;

import cl.globalmusic.backend.dto.CheckoutDtos.PosVentaRequest;
import cl.globalmusic.backend.dto.CheckoutDtos.QuoteRequest;
import cl.globalmusic.backend.dto.CheckoutDtos.QuoteResponse;
import cl.globalmusic.backend.entity.Boleta;
import cl.globalmusic.backend.entity.Producto;
import cl.globalmusic.backend.repository.ProductoRepository;
import cl.globalmusic.backend.service.VentaService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1/pos")
@Tag(name = "Punto de Venta (POS)", description = "Búsqueda rápida, lectura de código de barras y ventas presenciales con descuento inmediato de stock")
public class PosController {

    private final ProductoRepository productoRepository;
    private final VentaService ventaService;

    public PosController(ProductoRepository productoRepository, VentaService ventaService) {
        this.productoRepository = productoRepository;
        this.ventaService = ventaService;
    }

    @GetMapping("/buscar")
    @Operation(summary = "Búsqueda instantánea para POS por artista, título, SKU o código de barras")
    public List<Producto> buscar(@RequestParam String q) {
        return productoRepository.searchGlobal(q.trim());
    }

    @GetMapping("/barcode/{ean}")
    @Operation(summary = "Buscar producto en inventario local por código de barras escaneado")
    public List<Producto> buscarPorBarcode(@PathVariable String ean) {
        return productoRepository.findByCodigoBarrasAndActivoTrue(ean.trim());
    }

    @PostMapping("/cotizar")
    @Operation(summary = "Cotizar carrito POS usando el mismo motor de promociones y Tripacks de la tienda online")
    public QuoteResponse cotizar(@Valid @RequestBody QuoteRequest req) {
        return ventaService.cotizar(req);
    }

    @PostMapping("/ventas")
    @Operation(summary = "Confirmar venta física en POS y descontar stock inmediatamente")
    public ResponseEntity<Boleta> registrarVenta(@Valid @RequestBody PosVentaRequest req, Authentication auth) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ventaService.crearVentaPos(req, auth.getName()));
    }
}
