/**
 * Utilidad compartida de cálculo de promociones y Tripacks para previsualización inmediata en UI.
 * La validación autoritativa siempre se ejecuta en el backend (/api/v1/checkout/quote o /api/v1/pos/cotizar).
 */
export function formatCLP(value) {
  return '$' + Math.round(value || 0).toLocaleString('es-CL');
}

export function formatMilesCL(value) {
  if (value === '' || value === null || value === undefined) return '';
  const digits = String(value).replace(/\D/g, '');
  if (!digits) return '';
  return Number(digits).toLocaleString('es-CL');
}

export function parseMilesCL(value) {
  const digits = String(value || '').replace(/\D/g, '');
  return digits ? Number(digits) : 0;
}

export function getPrecioEfectivo(producto) {
  if (producto.enOferta && producto.precioOferta && producto.precioOferta > 0) {
    return producto.precioOferta;
  }
  return producto.precioVenta || 0;
}

export function calcularResumenCarritoLocal(items, promociones = []) {
  const subtotal = items.reduce(
    (acc, item) => acc + getPrecioEfectivo(item.producto) * item.cantidad,
    0
  );

  const activas = promociones.length > 0
    ? promociones.filter((p) => p.activa)
    : [
        {
          id: 1,
          nombre: 'Tripack 3 Vinilos',
          tipo: 'TRIPACK_FORMATO',
          formatoAplicable: 'VINILO',
          cantidadMinima: 3,
          descuentoFijo: 10000,
          incluyeEnvioGratis: true,
          acumulable: true,
          activa: true
        },
        {
          id: 2,
          nombre: 'Tripack 3 CDs',
          tipo: 'TRIPACK_FORMATO',
          formatoAplicable: 'CD',
          cantidadMinima: 3,
          descuentoFijo: 7500,
          incluyeEnvioGratis: false,
          acumulable: true,
          activa: true
        }
      ];

  let descuentoTotal = 0;
  let envioGratis = false;
  const aplicadas = [];
  let nonStackableApplied = false;

  for (const promo of activas) {
    if (nonStackableApplied && !promo.acumulable) continue;
    const elegibles = items.filter((i) => {
      if (promo.formatoAplicable && i.producto.formato !== promo.formatoAplicable) return false;
      if (promo.categoriaId && i.producto.categoria?.id !== promo.categoriaId) return false;
      return true;
    });
    const unidades = elegibles.reduce((sum, i) => sum + i.cantidad, 0);
    if (unidades < (promo.cantidadMinima || 1)) continue;

    let desc = 0;
    const subElegible = elegibles.reduce(
      (sum, i) => sum + getPrecioEfectivo(i.producto) * i.cantidad,
      0
    );

    if (promo.tipo === 'DESCUENTO_PORCENTUAL') {
      desc = Math.round(subElegible * ((promo.descuentoPorcentual || 0) / 100));
    } else if (promo.tipo === 'PRECIO_PACK' && promo.precioEspecialPack) {
      desc = Math.max(0, subElegible - promo.precioEspecialPack);
    } else {
      desc = promo.descuentoFijo || 0;
    }

    if (desc > 0) {
      descuentoTotal += desc;
      aplicadas.push(`${promo.nombre} (-${formatCLP(desc)})`);
      if (promo.incluyeEnvioGratis) envioGratis = true;
      if (!promo.acumulable) nonStackableApplied = true;
    }
  }

  descuentoTotal = Math.min(descuentoTotal, subtotal);
  const vinilosCount = items
    .filter((i) => i.producto.formato === 'VINILO')
    .reduce((sum, i) => sum + i.cantidad, 0);

  return {
    subtotal,
    descuentoTotal,
    total: Math.max(0, subtotal - descuentoTotal),
    envioGratisPorPromo: envioGratis,
    promocionesAplicadas: aplicadas,
    vinilosParaTripack: Math.max(0, 3 - vinilosCount)
  };
}
