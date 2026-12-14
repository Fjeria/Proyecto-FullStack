import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { formatCLP } from '../../utils/promoCalculator';

const ESTADOS = ['PENDIENTE', 'PAGADO', 'EN_PREPARACION', 'LISTO_RETIRO', 'DESPACHADO', 'ENTREGADO', 'CANCELADO'];

export default function AdminOrdenesPage() {
  const { isAdmin } = useAuth();
  const [ordenes, setOrdenes] = useState([]);
  const [boletaDetalle, setBoletaDetalle] = useState(null);

  const cargar = () => {
    api.get('/admin/ordenes').then((res) => setOrdenes(res.data || [])).catch(() => {});
  };

  useEffect(() => {
    cargar();
  }, []);

  const cambiarEstado = async (id, estadoPedido) => {
    await api.patch(`/admin/ordenes/${id}/estado`, { estadoPedido });
    cargar();
  };

  const copiarResumen = (b) => {
    const texto = `Aguja & Surco · Orden ${b.numeroOrden}\nCliente: ${b.clienteNombre}\nEntrega: ${b.metodoEntrega}\nEstado: ${b.estadoPedido}\nTotal: ${formatCLP(b.total)}`;
    navigator.clipboard?.writeText(texto);
    alert('Resumen copiado para responder por WhatsApp o Instagram.');
  };

  return (
    <div>
      <h1 className="h3 fw-bold mb-3">Órdenes &amp; Boletas (Online + POS)</h1>
      <div className="table-responsive gm-scroll-list bg-white rounded shadow-sm p-2">
        <table className="table table-sm align-middle mb-0">
          <thead className="table-dark">
            <tr>
              <th>Orden</th>
              <th>Canal</th>
              <th>Cliente</th>
              <th>Entrega / Pago</th>
              <th>Total</th>
              <th>Estado</th>
              <th>Atención</th>
            </tr>
          </thead>
          <tbody>
            {ordenes.map((b) => (
              <tr key={b.id}>
                <td className="small fw-bold">{b.numeroOrden}</td>
                <td><span className={`badge ${b.canal === 'POS' ? 'bg-info text-dark' : 'bg-dark'}`}>{b.canal}</span></td>
                <td className="small">
                  <div className="fw-semibold">{b.clienteNombre}</div>
                  <div className="text-muted">{b.clienteTelefono || b.clienteEmail || '—'}</div>
                </td>
                <td className="small">
                  <div>{b.metodoEntrega}</div>
                  <div className="text-muted">{b.metodoPago} ({b.estadoPago})</div>
                </td>
                <td className="small fw-bold">{formatCLP(b.total)}</td>
                <td>
                  {isAdmin ? (
                    <select
                      className="form-select form-select-sm"
                      value={b.estadoPedido}
                      onChange={(e) => cambiarEstado(b.id, e.target.value)}
                    >
                      {ESTADOS.map((est) => <option key={est} value={est}>{est}</option>)}
                    </select>
                  ) : (
                    <span className="badge bg-secondary">{b.estadoPedido}</span>
                  )}
                </td>
                <td className="d-flex gap-1 flex-wrap">
                  <button type="button" className="btn btn-sm btn-outline-dark" onClick={() => setBoletaDetalle(b)}>
                    Ver boleta
                  </button>
                  <button type="button" className="btn btn-sm btn-outline-success" onClick={() => copiarResumen(b)}>
                    Copiar WhatsApp
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {boletaDetalle && (
        <div className="card p-4 border-dark shadow-sm mt-4">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h2 className="h5 fw-bold mb-0">Detalle de Boleta: {boletaDetalle.numeroOrden}</h2>
            <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setBoletaDetalle(null)}>
              Cerrar
            </button>
          </div>
          <div className="row g-2 small mb-3">
            <div className="col-md-4"><strong>Cliente:</strong> {boletaDetalle.clienteNombre}</div>
            <div className="col-md-4"><strong>Correo:</strong> {boletaDetalle.clienteEmail || '—'}</div>
            <div className="col-md-4"><strong>Teléfono:</strong> {boletaDetalle.clienteTelefono || '—'}</div>
            <div className="col-md-4"><strong>Canal:</strong> {boletaDetalle.canal}</div>
            <div className="col-md-4"><strong>Entrega:</strong> {boletaDetalle.metodoEntrega}</div>
            <div className="col-md-4"><strong>Dirección:</strong> {[boletaDetalle.direccion, boletaDetalle.comuna, boletaDetalle.region].filter(Boolean).join(', ') || 'Retiro / Presencial'}</div>
          </div>
          <div className="table-responsive">
            <table className="table table-sm table-bordered mb-2">
              <thead className="table-light">
                <tr>
                  <th>Producto</th>
                  <th>Cant.</th>
                  <th>Precio Unit.</th>
                  <th>Descuento</th>
                  <th>Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {(boletaDetalle.detalles || []).map((d) => (
                  <tr key={d.id}>
                    <td className="small">{d.producto?.artista} — {d.producto?.titulo}</td>
                    <td className="small">{d.cantidad}</td>
                    <td className="small">{formatCLP(d.precioUnitario)}</td>
                    <td className="small text-success">-{formatCLP(d.descuentoProrrateado)}</td>
                    <td className="small fw-bold">{formatCLP(d.subtotalLinea)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <div className="text-end small">
            <div>Subtotal: {formatCLP(boletaDetalle.subtotal)}</div>
            <div className="text-success">Descuento total: -{formatCLP(boletaDetalle.descuentoTotal)}</div>
            <div className="fs-5 fw-bold">Total: {formatCLP(boletaDetalle.total)}</div>
          </div>
        </div>
      )}
    </div>
  );
}
