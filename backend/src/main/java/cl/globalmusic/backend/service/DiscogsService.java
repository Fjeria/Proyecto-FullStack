package cl.globalmusic.backend.service;

import cl.globalmusic.backend.dto.DiscogsDtos.DiscogsEditionDto;
import cl.globalmusic.backend.dto.DiscogsDtos.DiscogsSearchResponse;
import cl.globalmusic.backend.repository.ProductoRepository;
import com.fasterxml.jackson.databind.JsonNode;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpHeaders;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

/**
 * Integración server-side con Discogs API para buscar por código de barras (EAN/UPC)
 * o por texto (artista/álbum/catálogo), obteniendo portada en alta resolución y tracklist.
 */
@Service
public class DiscogsService {

    private final ProductoRepository productoRepository;
    private final RestClient restClient;
    private final String discogsToken;
    private final String userAgent;

    public DiscogsService(
            ProductoRepository productoRepository,
            @Value("${app.discogs.token:}") String discogsToken,
            @Value("${app.discogs.user-agent:AgujaYSurcoDemo/1.0}") String userAgent) {
        this.productoRepository = productoRepository;
        this.discogsToken = discogsToken;
        this.userAgent = userAgent;
        this.restClient = RestClient.builder()
                .baseUrl("https://api.discogs.com")
                .build();
    }

    public DiscogsSearchResponse buscarPorCodigoBarras(String barcode) {
        if (barcode == null || barcode.isBlank()) {
            return new DiscogsSearchResponse(false, "Debes ingresar o escanear un código de barras válido.", List.of());
        }
        return ejecutarBusqueda("barcode", barcode.trim(), barcode.trim());
    }

    public DiscogsSearchResponse buscarPorTexto(String query) {
        if (query == null || query.isBlank()) {
            return new DiscogsSearchResponse(false, "Ingresa artista, álbum o código de catálogo para buscar en Discogs.", List.of());
        }
        return ejecutarBusqueda("q", query.trim(), null);
    }

    private DiscogsSearchResponse ejecutarBusqueda(String paramName, String paramValue, String barcodeValue) {
        if (discogsToken == null || discogsToken.isBlank()) {
            return new DiscogsSearchResponse(
                    false,
                    "DISCOGS_TOKEN no está configurado en el servidor. Puedes ingresar el producto manualmente.",
                    List.of()
            );
        }

        try {
            JsonNode root = restClient.get()
                    .uri(uriBuilder -> uriBuilder
                            .path("/database/search")
                            .queryParam(paramName, paramValue)
                            .queryParam("type", "release")
                            .queryParam("per_page", 12)
                            .build())
                    .header(HttpHeaders.AUTHORIZATION, "Discogs token=" + discogsToken)
                    .header(HttpHeaders.USER_AGENT, userAgent)
                    .retrieve()
                    .body(JsonNode.class);

            List<DiscogsEditionDto> ediciones = new ArrayList<>();
            if (root != null && root.has("results")) {
                for (JsonNode r : root.get("results")) {
                    Long releaseId = r.path("id").asLong(0);
                    String fullTitle = r.path("title").asText("");
                    String[] parts = fullTitle.split(" - ", 2);
                    String artista = parts.length > 1 ? parts[0].trim() : "Varios Artistas";
                    String titulo = parts.length > 1 ? parts[1].trim() : fullTitle;

                    Integer anio = r.hasNonNull("year") && !r.get("year").asText().isBlank()
                            ? parseYear(r.get("year").asText())
                            : null;

                    String sello = firstText(r.path("label"));
                    String pais = r.path("country").asText(null);
                    String formato = firstText(r.path("format"));
                    String genero = firstText(r.path("genre"));
                    String estilo = firstText(r.path("style"));
                    String catno = r.path("catno").asText(null);
                    String portada = r.path("cover_image").asText(r.path("thumb").asText(null));
                    String barcodeDetectado = barcodeValue != null ? barcodeValue : firstText(r.path("barcode"));

                    boolean yaExiste = releaseId > 0 && productoRepository.findByDiscogsReleaseId(releaseId).isPresent();

                    ediciones.add(new DiscogsEditionDto(
                            releaseId, artista, titulo, anio, sello, pais,
                            formato, genero, estilo, catno, barcodeDetectado, portada, yaExiste
                    ));
                }
            }

            String msg = ediciones.isEmpty()
                    ? "No se encontraron ediciones en Discogs para \"" + paramValue + "\". Prueba buscando por artista/álbum o ingresa manualmente."
                    : "Se encontraron " + ediciones.size() + " ediciones en Discogs.";
            return new DiscogsSearchResponse(true, msg, ediciones);

        } catch (Exception ex) {
            return new DiscogsSearchResponse(
                    false,
                    "No se pudo conectar con Discogs en este momento (" + ex.getMessage() + "). Continúa con ingreso manual.",
                    List.of()
            );
        }
    }

    public Map<String, Object> obtenerDetalleRelease(Long releaseId) {
        if (releaseId == null || releaseId <= 0 || discogsToken == null || discogsToken.isBlank()) {
            return Map.of("disponible", false, "tracklist", "", "tracks", List.of(), "portadaUrl", "");
        }
        try {
            JsonNode root = restClient.get()
                    .uri("/releases/{id}", releaseId)
                    .header(HttpHeaders.AUTHORIZATION, "Discogs token=" + discogsToken)
                    .header(HttpHeaders.USER_AGENT, userAgent)
                    .retrieve()
                    .body(JsonNode.class);

            List<Map<String, String>> tracks = new ArrayList<>();
            StringBuilder sb = new StringBuilder();
            if (root != null && root.has("tracklist") && root.get("tracklist").isArray()) {
                for (JsonNode t : root.get("tracklist")) {
                    String type = t.path("type_").asText("track");
                    if (!"track".equalsIgnoreCase(type)) continue;
                    String pos = t.path("position").asText("").trim();
                    String title = t.path("title").asText("").trim();
                    String dur = t.path("duration").asText("").trim();
                    if (title.isBlank()) continue;

                    tracks.add(Map.of("position", pos, "title", title, "duration", dur));
                    if (!sb.isEmpty()) sb.append("\n");
                    if (!pos.isBlank()) sb.append(pos).append(". ");
                    sb.append(title);
                    if (!dur.isBlank()) sb.append(" (").append(dur).append(")");
                }
            }

            // Extraer imagen principal en alta resolución desde images[]
            String portadaHd = "";
            if (root != null && root.has("images") && root.get("images").isArray()) {
                for (JsonNode img : root.get("images")) {
                    String uri = img.path("uri").asText("");
                    if ("primary".equalsIgnoreCase(img.path("type").asText("")) && !uri.isBlank()) {
                        portadaHd = uri;
                        break;
                    }
                    if (portadaHd.isBlank() && !uri.isBlank()) {
                        portadaHd = uri;
                    }
                }
            }

            Map<String, Object> res = new HashMap<>();
            res.put("disponible", true);
            res.put("tracklist", sb.toString());
            res.put("tracks", tracks);
            res.put("portadaUrl", portadaHd);
            return res;
        } catch (Exception ex) {
            return Map.of("disponible", false, "tracklist", "", "tracks", List.of(), "portadaUrl", "", "mensaje", ex.getMessage());
        }
    }

    private String firstText(JsonNode arrayNode) {
        if (arrayNode != null && arrayNode.isArray() && !arrayNode.isEmpty()) {
            return arrayNode.get(0).asText();
        }
        return null;
    }

    private Integer parseYear(String val) {
        try {
            return Integer.parseInt(val.replaceAll("[^0-9]", "").substring(0, 4));
        } catch (Exception e) {
            return null;
        }
    }
}
