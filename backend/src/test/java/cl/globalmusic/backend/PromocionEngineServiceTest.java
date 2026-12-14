package cl.globalmusic.backend;

import cl.globalmusic.backend.dto.CheckoutDtos.QuoteResponse;
import cl.globalmusic.backend.entity.Producto;
import cl.globalmusic.backend.entity.Promocion;
import cl.globalmusic.backend.entity.enums.FormatoProducto;
import cl.globalmusic.backend.entity.enums.TipoPromocion;
import cl.globalmusic.backend.repository.PromocionRepository;
import cl.globalmusic.backend.service.PromocionEngineService;
import cl.globalmusic.backend.service.PromocionEngineService.ItemEvaluado;
import org.junit.jupiter.api.Test;
import org.mockito.Mockito;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

class PromocionEngineServiceTest {

    @Test
    void aplicaTripackTresVinilosConDescuentoYEnvioGratis() {
        PromocionRepository repo = Mockito.mock(PromocionRepository.class);
        Promocion tripack = new Promocion();
        tripack.setId(1L);
        tripack.setNombre("Tripack 3 Vinilos");
        tripack.setTipo(TipoPromocion.TRIPACK_FORMATO);
        tripack.setFormatoAplicable(FormatoProducto.VINILO);
        tripack.setCantidadMinima(3);
        tripack.setDescuentoFijo(10000);
        tripack.setIncluyeEnvioGratis(true);
        tripack.setAcumulable(true);
        tripack.setActiva(true);

        Mockito.when(repo.findByActivaTrueOrderByIdAsc()).thenReturn(List.of(tripack));
        PromocionEngineService engine = new PromocionEngineService(repo);

        Producto v1 = vinilo(1L, 34990);
        Producto v2 = vinilo(2L, 44990);
        Producto v3 = vinilo(3L, 49990);

        QuoteResponse res = engine.calcularCotizacion(
                List.of(new ItemEvaluado(v1, 1), new ItemEvaluado(v2, 1), new ItemEvaluado(v3, 1)),
                "STARKEN_DOMICILIO"
        );

        assertEquals(129970, res.subtotal());
        assertEquals(10000, res.descuentoTotal());
        assertEquals(119970, res.total());
        assertTrue(res.envioGratisPorPromo());
        assertEquals(10000, res.lines().stream().mapToInt(l -> l.descuentoProrrateado()).sum());
    }

    private Producto vinilo(Long id, int precio) {
        Producto p = new Producto();
        p.setId(id);
        p.setSku("SKU-" + id);
        p.setArtista("Artista");
        p.setTitulo("Disco " + id);
        p.setFormato(FormatoProducto.VINILO);
        p.setPrecioVenta(precio);
        return p;
    }
}
