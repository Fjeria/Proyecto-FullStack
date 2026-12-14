package cl.globalmusic.backend.service;

import cl.globalmusic.backend.entity.Producto;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestClient;

import java.text.Normalizer;
import java.util.*;

/**
 * Obtiene muestras de audio de 30 segundos (m4a) vía iTunes Search API sin salir de la web.
 * Cruza el tracklist guardado del producto (ej. importado desde Discogs) con las muestras disponibles.
 */
@Service
public class AudioPreviewService {

    private final RestClient restClient;
    private final ObjectMapper objectMapper;

    public AudioPreviewService(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
        this.restClient = RestClient.builder()
                .baseUrl("https://itunes.apple.com")
                .build();
    }

    public record TrackPreviewDto(
            String position,
            String title,
            String duration,
            String previewUrl
    ) {}

    public List<TrackPreviewDto> obtenerPreviewsParaProducto(Producto producto) {
        if (producto == null || producto.getArtista() == null || producto.getTitulo() == null) {
            return List.of();
        }

        List<Map<String, String>> itunesTracks = buscarEnItunes(producto.getArtista() + " " + producto.getTitulo());
        List<TrackPreviewDto> parsedTracklist = parseTracklist(producto.getTracklist());

        // Si el producto tiene tracklist (ej. desde Discogs), asociamos previewUrl a cada canción
        if (!parsedTracklist.isEmpty()) {
            List<TrackPreviewDto> resultado = new ArrayList<>();
            for (TrackPreviewDto track : parsedTracklist) {
                String preview = encontrarPreview(track.title(), itunesTracks);
                if (preview == null) {
                    // Segundo intento puntual por artista + canción
                    List<Map<String, String>> fallback = buscarEnItunes(producto.getArtista() + " " + track.title());
                    preview = encontrarPreview(track.title(), fallback);
                    if (preview == null && !fallback.isEmpty()) {
                        preview = fallback.get(0).get("previewUrl");
                    }
                }
                resultado.add(new TrackPreviewDto(track.position(), track.title(), track.duration(), preview));
            }
            return resultado;
        }

        // Si el producto aún no tiene tracklist guardado, devolvemos las canciones encontradas en iTunes
        List<TrackPreviewDto> fallbackList = new ArrayList<>();
        int idx = 1;
        for (Map<String, String> t : itunesTracks) {
            fallbackList.add(new TrackPreviewDto(
                    String.valueOf(idx++),
                    t.getOrDefault("title", ""),
                    t.getOrDefault("duration", ""),
                    t.get("previewUrl")
            ));
        }
        return fallbackList;
    }

    private List<Map<String, String>> buscarEnItunes(String term) {
        try {
            String raw = restClient.get()
                    .uri(uriBuilder -> uriBuilder
                            .path("/search")
                            .queryParam("term", term)
                            .queryParam("entity", "song")
                            .queryParam("country", "CL")
                            .queryParam("limit", 25)
                            .build())
                    .retrieve()
                    .body(String.class);

            if (raw == null || raw.isBlank()) return List.of();
            JsonNode root = objectMapper.readTree(raw);
            List<Map<String, String>> list = new ArrayList<>();
            if (root.has("results") && root.get("results").isArray()) {
                for (JsonNode r : root.get("results")) {
                    String preview = r.path("previewUrl").asText("");
                    String title = r.path("trackName").asText("");
                    long millis = r.path("trackTimeMillis").asLong(0);
                    if (title.isBlank() || preview.isBlank()) continue;
                    list.add(Map.of(
                            "title", title,
                            "previewUrl", preview,
                            "duration", formatMillis(millis)
                    ));
                }
            }
            return list;
        } catch (Exception ex) {
            return List.of();
        }
    }

    private String encontrarPreview(String trackTitle, List<Map<String, String>> candidates) {
        String target = normalize(trackTitle);
        if (target.isBlank()) return null;

        for (Map<String, String> c : candidates) {
            String cand = normalize(c.get("title"));
            if (cand.equals(target) || cand.contains(target) || target.contains(cand)) {
                return c.get("previewUrl");
            }
        }
        return null;
    }

    private List<TrackPreviewDto> parseTracklist(String raw) {
        if (raw == null || raw.isBlank()) return List.of();
        List<TrackPreviewDto> list = new ArrayList<>();
        String[] lines = raw.split("\\r?\\n");
        int counter = 1;
        for (String line : lines) {
            String trimmed = line.trim();
            if (trimmed.isBlank()) continue;

            String pos = String.valueOf(counter++);
            String rest = trimmed;

            // Detecta prefijo tipo "A1. " o "1. " o "B2 - "
            java.util.regex.Matcher mPos = java.util.regex.Pattern.compile("^([A-Za-z]?\\d+)[.\\-)]\\s*(.+)$").matcher(trimmed);
            if (mPos.matches()) {
                pos = mPos.group(1);
                rest = mPos.group(2).trim();
            }

            String duration = "";
            java.util.regex.Matcher mDur = java.util.regex.Pattern.compile("^(.+?)\\s*\\((\\d{1,2}:\\d{2})\\)$").matcher(rest);
            if (mDur.matches()) {
                rest = mDur.group(1).trim();
                duration = mDur.group(2);
            }

            list.add(new TrackPreviewDto(pos, rest, duration, null));
        }
        return list;
    }

    private String normalize(String text) {
        if (text == null) return "";
        String n = Normalizer.normalize(text, Normalizer.Form.NFD).replaceAll("\\p{M}", "");
        return n.toLowerCase().replaceAll("\\(.*?\\)", "").replaceAll("[^a-z0-9 ]", "").trim();
    }

    private String formatMillis(long millis) {
        if (millis <= 0) return "";
        long secs = millis / 1000;
        return String.format("%d:%02d", secs / 60, secs % 60);
    }
}
