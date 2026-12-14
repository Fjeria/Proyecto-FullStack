package cl.globalmusic.backend.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.NotNull;
import java.util.List;

public class CheckoutDtos {

    public record CartItemRequest(
            @NotNull Long productoId,
            @NotNull @Min(1) Integer cantidad
    ) {}

    public record QuoteRequest(
            @NotEmpty @Valid List<CartItemRequest> items,
            String metodoEntrega
    ) {}

    public record QuoteLine(
            Long productoId,
            String sku,
            String artista,
            String titulo,
            String formato,
            Integer cantidad,
            Integer precioUnitario,
            Integer descuentoProrrateado,
            Integer subtotalLinea
    ) {}

    public record QuoteResponse(
            List<QuoteLine> lines,
            Integer subtotal,
            Integer descuentoTotal,
            Integer costoEnvio,
            Integer total,
            boolean envioGratisPorPromo,
            List<String> promocionesAplicadas
    ) {}

    public record CheckoutOnlineRequest(
            @NotEmpty @Valid List<CartItemRequest> items,
            @NotBlank String clienteNombre,
            @NotBlank String clienteEmail,
            @NotBlank String clienteTelefono,
            String clienteRut,
            @NotBlank String metodoEntrega,
            String region,
            String comuna,
            String direccion,
            String depto,
            String indicaciones,
            @NotBlank String metodoPago
    ) {}

    public record PosVentaRequest(
            @NotEmpty @Valid List<CartItemRequest> items,
            String clienteNombre,
            String clienteEmail,
            String clienteTelefono,
            @NotBlank String metodoPago
    ) {}
}
