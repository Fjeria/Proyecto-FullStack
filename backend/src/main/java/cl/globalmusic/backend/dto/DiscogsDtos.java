package cl.globalmusic.backend.dto;

import java.util.List;

public class DiscogsDtos {

    public record DiscogsEditionDto(
            Long releaseId,
            String artista,
            String titulo,
            Integer anio,
            String sello,
            String pais,
            String formato,
            String genero,
            String estilo,
            String codigoCatalogo,
            String codigoBarras,
            String portadaUrl,
            boolean yaExisteEnInventario
    ) {}

    public record DiscogsSearchResponse(
            boolean disponible,
            String mensaje,
            List<DiscogsEditionDto> ediciones
    ) {}
}
