package cl.globalmusic.backend.dto;

import cl.globalmusic.backend.entity.MovimientoInventario;
import cl.globalmusic.backend.entity.Producto;
import cl.globalmusic.backend.entity.enums.CondicionTipo;
import cl.globalmusic.backend.entity.enums.FormatoProducto;
import cl.globalmusic.backend.entity.enums.TipoMovimiento;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import java.util.List;

public class InventarioDtos {

    public record ProductoRequest(
            @NotBlank String sku,
            String codigoBarras,
            String codigoCatalogo,
            @NotBlank String artista,
            @NotBlank String titulo,
            @NotNull FormatoProducto formato,
            Integer anio,
            String sello,
            String pais,
            String genero,
            String estilo,
            @NotNull CondicionTipo condicionTipo,
            String condicionDisco,
            String condicionCaratula,
            @Min(0) Integer precioCompra,
            @NotNull @Min(0) Integer precioVenta,
            Integer precioOferta,
            boolean enOferta,
            @NotNull @Min(0) Integer stock,
            @Min(0) Integer stockMinimo,
            String ubicacion,
            String portadaUrl,
            String contraportadaUrl,
            String descripcion,
            String tracklist,
            Long discogsReleaseId,
            boolean destacado,
            boolean activo,
            @NotNull Long categoriaId
    ) {}

    public record MovimientoRequest(
            @NotNull Long productoId,
            @NotNull TipoMovimiento tipo,
            @NotNull Integer cantidad,
            String motivo
    ) {}

    public record DashboardResumen(
            long ventasDelDiaCount,
            long ventasDelDiaTotal,
            long pedidosPendientes,
            long productosDisponibles,
            long productosBajoStock,
            long productosAgotados,
            long totalUsuarios,
            List<Producto> criticos,
            List<MovimientoInventario> ultimosMovimientos
    ) {}
}
