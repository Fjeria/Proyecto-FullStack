package cl.globalmusic.backend.service;

import cl.globalmusic.backend.entity.Boleta;
import com.fasterxml.jackson.databind.JsonNode;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.List;
import java.util.Map;

/**
 * Integración real con la API de Checkout Pro de Mercado Pago.
 * Requiere MP_ACCESS_TOKEN configurado en el entorno del backend.
 */
@Service
public class MercadoPagoService {

    private final String accessToken;
    private final String publicKey;
    private final RestClient restClient;

    public MercadoPagoService(
            @Value("${app.mercadopago.access-token:}") String accessToken,
            @Value("${app.mercadopago.public-key:}") String publicKey) {
        this.accessToken = accessToken;
        this.publicKey = publicKey;
        this.restClient = RestClient.builder()
                .baseUrl("https://api.mercadopago.com")
                .build();
    }

    public boolean isConfigured() {
        return accessToken != null && !accessToken.isBlank();
    }

    public String getPublicKey() {
        return publicKey;
    }

    public Map<String, Object> crearPreferencia(Boleta boleta, String frontendBaseUrl) {
        if (!isConfigured()) {
            return Map.of(
                    "configured", false,
                    "message", "MP_ACCESS_TOKEN no configurado en el servidor. Configure sus credenciales de Mercado Pago para generar el enlace de pago."
            );
        }

        List<Map<String, Object>> items = boleta.getDetalles().stream().map(d -> Map.<String, Object>of(
                "id", d.getProducto().getSku(),
                "title", d.getProducto().getArtista() + " - " + d.getProducto().getTitulo(),
                "quantity", d.getCantidad(),
                "currency_id", "CLP",
                "unit_price", Math.max(1, d.getSubtotalLinea() / d.getCantidad())
        )).toList();

        Map<String, Object> body = Map.of(
                "items", items,
                "external_reference", boleta.getNumeroOrden(),
                "back_urls", Map.of(
                        "success", frontendBaseUrl + "/compra-exitosa?orden=" + boleta.getNumeroOrden(),
                        "failure", frontendBaseUrl + "/compra-error?orden=" + boleta.getNumeroOrden(),
                        "pending", frontendBaseUrl + "/compra-exitosa?orden=" + boleta.getNumeroOrden()
                ),
                "auto_return", "approved"
        );

        JsonNode res = restClient.post()
                .uri("/checkout/preferences")
                .header(HttpHeaders.AUTHORIZATION, "Bearer " + accessToken)
                .contentType(MediaType.APPLICATION_JSON)
                .body(body)
                .retrieve()
                .body(JsonNode.class);

        String prefId = res != null ? res.path("id").asText() : "";
        String initPoint = res != null ? res.path("init_point").asText() : "";
        String sandboxInitPoint = res != null ? res.path("sandbox_init_point").asText() : "";

        return Map.of(
                "configured", true,
                "preferenceId", prefId,
                "initPoint", initPoint,
                "sandboxInitPoint", sandboxInitPoint
        );
    }
}
