package cl.globalmusic.backend;

import cl.globalmusic.backend.dto.CheckoutDtos.CartItemRequest;
import cl.globalmusic.backend.dto.CheckoutDtos.PosVentaRequest;
import cl.globalmusic.backend.entity.Boleta;
import cl.globalmusic.backend.entity.Categoria;
import cl.globalmusic.backend.entity.Producto;
import cl.globalmusic.backend.entity.enums.CondicionTipo;
import cl.globalmusic.backend.entity.enums.FormatoProducto;
import cl.globalmusic.backend.repository.CategoriaRepository;
import cl.globalmusic.backend.repository.ProductoRepository;
import cl.globalmusic.backend.service.VentaService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;

import java.util.List;

import static org.junit.jupiter.api.Assertions.*;

@SpringBootTest
class VentaServiceIntegrationTest {

    @Autowired
    private VentaService ventaService;

    @Autowired
    private ProductoRepository productoRepository;

    @Autowired
    private CategoriaRepository categoriaRepository;

    @Test
    void ventaPosDescuentaStockInmediatamente() {
        Categoria cat = categoriaRepository.findBySlug("vinilos").orElseThrow();
        Producto p = new Producto();
        p.setSku("TEST-POS-001");
        p.setArtista("Artista Test");
        p.setTitulo("Disco Test");
        p.setFormato(FormatoProducto.VINILO);
        p.setCondicionTipo(CondicionTipo.NUEVO);
        p.setPrecioVenta(35000);
        p.setStock(5);
        p.setCategoria(cat);
        p = productoRepository.save(p);

        int stockInicial = p.getStock();

        Boleta boleta = ventaService.crearVentaPos(
                new PosVentaRequest(
                        List.of(new CartItemRequest(p.getId(), 1)),
                        "Cliente Prueba",
                        null,
                        null,
                        "TARJETA_POS"
                ),
                "ayudante@agujaysurco.cl"
        );

        assertNotNull(boleta.getId());
        assertTrue(boleta.getNumeroOrden().startsWith("GM-POS-"));

        Producto actualizado = productoRepository.findById(p.getId()).orElseThrow();
        assertEquals(stockInicial - 1, actualizado.getStock());
    }
}
