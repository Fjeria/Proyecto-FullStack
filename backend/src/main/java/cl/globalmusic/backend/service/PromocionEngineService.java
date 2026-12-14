package cl.globalmusic.backend.service;

import cl.globalmusic.backend.dto.CheckoutDtos.QuoteLine;
import cl.globalmusic.backend.dto.CheckoutDtos.QuoteResponse;
import cl.globalmusic.backend.entity.Producto;
import cl.globalmusic.backend.entity.Promocion;
import cl.globalmusic.backend.entity.enums.TipoPromocion;
import cl.globalmusic.backend.repository.PromocionRepository;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

/**
 * Motor único de promociones y Tripacks compartido entre la Tienda Online y el POS físico.
 * Garantiza que ambos canales calculen exactamente los mismos descuentos y prorrateos.
 */
@Service
public class PromocionEngineService {

    private final PromocionRepository promocionRepository;

    public PromocionEngineService(PromocionRepository promocionRepository) {
        this.promocionRepository = promocionRepository;
    }

    public record ItemEvaluado(Producto producto, int cantidad) {}

    public QuoteResponse calcularCotizacion(List<ItemEvaluado> items, String metodoEntrega) {
        if (items == null || items.isEmpty()) {
            return new QuoteResponse(List.of(), 0, 0, 0, 0, false, List.of());
        }

        int subtotal = items.stream()
                .mapToInt(i -> i.producto().getPrecioEfectivo() * i.cantidad())
                .sum();

        LocalDate hoy = LocalDate.now();
        List<Promocion> activas = promocionRepository.findByActivaTrueOrderByIdAsc().stream()
                .filter(p -> (p.getFechaInicio() == null || !hoy.isBefore(p.getFechaInicio())))
                .filter(p -> (p.getFechaFin() == null || !hoy.isAfter(p.getFechaFin())))
                .toList();

        int descuentoTotal = 0;
        boolean envioGratisPorPromo = false;
        List<String> aplicadas = new ArrayList<>();
        boolean nonStackableApplied = false;

        for (Promocion promo : activas) {
            if (nonStackableApplied && !promo.isAcumulable()) {
                continue;
            }

            List<ItemEvaluado> elegibles = filtrarElegibles(items, promo);
            int unidadesElegibles = elegibles.stream().mapToInt(ItemEvaluado::cantidad).sum();
            if (unidadesElegibles < promo.getCantidadMinima()) {
                continue;
            }

            int montoDescuento = calcularDescuentoPromo(promo, elegibles, unidadesElegibles);
            if (montoDescuento > 0) {
                descuentoTotal += montoDescuento;
                aplicadas.add(promo.getNombre() + " (-$" + montoDescuento + ")");
                if (promo.isIncluyeEnvioGratis()) {
                    envioGratisPorPromo = true;
                }
                if (!promo.isAcumulable()) {
                    nonStackableApplied = true;
                }
            }
        }

        if (descuentoTotal > subtotal) {
            descuentoTotal = subtotal;
        }

        // Prorratear descuento proporcionalmente entre las líneas (igual que /api/checkout/quote)
        List<QuoteLine> lines = prorratearLineas(items, subtotal, descuentoTotal);

        // Costo de envío: Retiro / POS = $0; Starken = por pagar al recibir ($0 en boleta) o gratis por Tripack
        int costoEnvio = 0;
        int total = Math.max(0, subtotal - descuentoTotal + costoEnvio);

        return new QuoteResponse(lines, subtotal, descuentoTotal, costoEnvio, total, envioGratisPorPromo, aplicadas);
    }

    private List<ItemEvaluado> filtrarElegibles(List<ItemEvaluado> items, Promocion promo) {
        Set<Long> idsPermitidos = parseIds(promo.getProductosParticipantesIds());

        return items.stream().filter(i -> {
            Producto p = i.producto();
            if (!idsPermitidos.isEmpty() && !idsPermitidos.contains(p.getId())) {
                return false;
            }
            if (promo.getFormatoAplicable() != null && p.getFormato() != promo.getFormatoAplicable()) {
                return false;
            }
            if (promo.getCategoriaId() != null && (p.getCategoria() == null || !Objects.equals(p.getCategoria().getId(), promo.getCategoriaId()))) {
                return false;
            }
            return true;
        }).toList();
    }

    private int calcularDescuentoPromo(Promocion promo, List<ItemEvaluado> elegibles, int unidadesElegibles) {
        int subtotalElegible = elegibles.stream()
                .mapToInt(i -> i.producto().getPrecioEfectivo() * i.cantidad())
                .sum();

        TipoPromocion tipo = promo.getTipo();
        return switch (tipo) {
            case TRIPACK_FORMATO, PACK_PREDEFINIDO, DESCUENTO_FIJO -> {
                // Para Tripack clásico (cada pack de cantidadMinima o 1 vez por pedido según regla)
                yield promo.getDescuentoFijo() != null ? promo.getDescuentoFijo() : 0;
            }
            case DESCUENTO_PORCENTUAL -> {
                int pct = promo.getDescuentoPorcentual() != null ? promo.getDescuentoPorcentual() : 0;
                yield (int) Math.round(subtotalElegible * (pct / 100.0));
            }
            case PRECIO_PACK -> {
                if (promo.getPrecioEspecialPack() != null && subtotalElegible > promo.getPrecioEspecialPack()) {
                    yield subtotalElegible - promo.getPrecioEspecialPack();
                }
                yield 0;
            }
        };
    }

    private List<QuoteLine> prorratearLineas(List<ItemEvaluado> items, int subtotal, int descuentoTotal) {
        List<QuoteLine> lines = new ArrayList<>();
        int descuentoRestante = descuentoTotal;

        for (int idx = 0; idx < items.size(); idx++) {
            ItemEvaluado item = items.get(idx);
            Producto p = item.producto();
            int precioUnit = p.getPrecioEfectivo();
            int brutoLinea = precioUnit * item.cantidad();

            int descLinea;
            if (descuentoTotal == 0 || subtotal == 0) {
                descLinea = 0;
            } else if (idx == items.size() - 1) {
                descLinea = descuentoRestante;
            } else {
                descLinea = (int) Math.round((brutoLinea * 1.0 / subtotal) * descuentoTotal);
                descLinea = Math.min(descLinea, descuentoRestante);
            }
            descuentoRestante -= descLinea;

            lines.add(new QuoteLine(
                    p.getId(),
                    p.getSku(),
                    p.getArtista(),
                    p.getTitulo(),
                    p.getFormato().name(),
                    item.cantidad(),
                    precioUnit,
                    descLinea,
                    Math.max(0, brutoLinea - descLinea)
            ));
        }
        return lines;
    }

    private Set<Long> parseIds(String csv) {
        if (csv == null || csv.isBlank()) {
            return Set.of();
        }
        return Arrays.stream(csv.split(","))
                .map(String::trim)
                .filter(s -> !s.isEmpty())
                .map(Long::parseLong)
                .collect(Collectors.toSet());
    }
}
