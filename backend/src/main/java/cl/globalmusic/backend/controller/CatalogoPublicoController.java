package cl.globalmusic.backend.controller;

import cl.globalmusic.backend.entity.Categoria;
import cl.globalmusic.backend.entity.Producto;
import cl.globalmusic.backend.entity.Promocion;
import cl.globalmusic.backend.entity.enums.FormatoProducto;
import cl.globalmusic.backend.repository.CategoriaRepository;
import cl.globalmusic.backend.repository.ProductoRepository;
import cl.globalmusic.backend.repository.PromocionRepository;
import cl.globalmusic.backend.service.AudioPreviewService;
import cl.globalmusic.backend.service.AudioPreviewService.TrackPreviewDto;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.persistence.EntityNotFoundException;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/v1")
@Tag(name = "Catálogo Público", description = "Consulta de productos, categorías, ofertas y promociones activas")
public class CatalogoPublicoController {

    private final ProductoRepository productoRepository;
    private final CategoriaRepository categoriaRepository;
    private final PromocionRepository promocionRepository;
    private final AudioPreviewService audioPreviewService;

    public CatalogoPublicoController(
            ProductoRepository productoRepository,
            CategoriaRepository categoriaRepository,
            PromocionRepository promocionRepository,
            AudioPreviewService audioPreviewService) {
        this.productoRepository = productoRepository;
        this.categoriaRepository = categoriaRepository;
        this.promocionRepository = promocionRepository;
        this.audioPreviewService = audioPreviewService;
    }

    @GetMapping("/productos")
    @Operation(summary = "Listar productos activos (filtrable por formato, categoría o búsqueda global)")
    public List<Producto> listarProductos(
            @RequestParam(required = false) FormatoProducto formato,
            @RequestParam(required = false) Long categoriaId,
            @RequestParam(required = false) String q) {
        if (q != null && !q.isBlank()) {
            return productoRepository.searchGlobal(q.trim());
        }
        if (formato != null) {
            return productoRepository.findByFormatoAndActivoTrueOrderByArtistaAsc(formato);
        }
        if (categoriaId != null) {
            return productoRepository.findByCategoriaIdAndActivoTrue(categoriaId);
        }
        return productoRepository.findByActivoTrueOrderByArtistaAscTituloAsc();
    }

    @GetMapping("/productos/ofertas")
    @Operation(summary = "Listar productos en oferta")
    public List<Producto> listarOfertas() {
        return productoRepository.findByEnOfertaTrueAndActivoTrue();
    }

    @GetMapping("/productos/{id}")
    @Operation(summary = "Obtener ficha completa de un producto")
    public Producto obtenerProducto(@PathVariable Long id) {
        return productoRepository.findById(id)
                .filter(Producto::isActivo)
                .orElseThrow(() -> new EntityNotFoundException("Producto no encontrado"));
    }

    @GetMapping("/productos/{id}/previews")
    @Operation(summary = "Obtener listado de canciones con muestras de audio de 30s para reproducir en la web")
    public List<TrackPreviewDto> obtenerPreviews(@PathVariable Long id) {
        Producto producto = productoRepository.findById(id)
                .filter(Producto::isActivo)
                .orElseThrow(() -> new EntityNotFoundException("Producto no encontrado"));
        return audioPreviewService.obtenerPreviewsParaProducto(producto);
    }

    @GetMapping("/categorias")
    @Operation(summary = "Listar categorías activas")
    public List<Categoria> listarCategorias() {
        return categoriaRepository.findAll().stream().filter(Categoria::isActiva).toList();
    }

    @GetMapping("/promociones/activas")
    @Operation(summary = "Listar promociones y Tripacks activos")
    public List<Promocion> listarPromocionesActivas() {
        return promocionRepository.findByActivaTrueOrderByIdAsc();
    }
}
