import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { formatCLP } from '../../utils/promoCalculator';

export default function AdminReportesPage() {
  const [ordenes, setOrdenes] = useState([]);
  const [criticos, setCriticos] = useState([]);
  const [movimientos, setMovimientos] = useState([]);

  useEffect(() => {
    api.get('/admin/ordenes').then((res) => setOrdenes(res.data || [])).catch(() => {});
    api.get('/admin/productos/criticos').then((res) => setCriticos(res.data || [])).catch(() => {});
    api.get('/admin/movimientos').then((res) => setMovimientos(res.data || [])).catch(() => {});
  }, []);

  const validas = ordenes.filter((o) => o.estadoPedido !== 'CANCELADO');
  const totalOnline = validas.filter((o) => o.canal === 'ONLINE').reduce((s, o) => s + (o.total || 0), 0);
  const totalPos = validas.filter((o) => o.canal === 'POS').reduce((s, o) => s + (o.total || 0), 0);
  const totalDescuentos = validas.reduce((s, o) => s + (o.descuentoTotal || 0), 0);

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
        <h1 className="h3 fw-bold mb-0">Reportes Comerciales e Inventario</h1>
        <button type="button" className="btn btn-sm gm-btn-black no-print" onClick={() => window.print()}>
          Imprimir / Guardar PDF
        </button>
      </div>

      <div className="row g-3 mb-4">
        <div className="col-md-3">
          <div className="card p-3 border-0 shadow-sm">
            <div className="small text-muted">Ventas Online</div>
            <div className="h4 fw-bold mb-0">{formatCLP(totalOnline)}</div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card p-3 border-0 shadow-sm">
            <div className="small text-muted">Ventas Físicas (POS)</div>
            <div className="h4 fw-bold mb-0">{formatCLP(totalPos)}</div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card p-3 border-0 shadow-sm">
            <div className="small text-muted">Total Acumulado</div>
            <div className="h4 fw-bold text-success mb-0">{formatCLP(totalOnline + totalPos)}</div>
          </div>
        </div>
        <div className="col-md-3">
          <div className="card p-3 border-0 shadow-sm">
            <div className="small text-muted">Ahorro en Tripacks / Promos</div>
            <div className="h4 fw-bold text-danger mb-0">{formatCLP(totalDescuentos)}</div>
          </div>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-lg-6">
          <div className="card p-3 border-0 shadow-sm">
            <h2 className="h6 fw-bold mb-2">Inventario Crítico ({criticos.length})</h2>
            <div className="table-responsive">
              <table className="table table-sm mb-0">
                <thead>
                  <tr>
                    <th>SKU</th>
                    <th>Producto</th>
                    <th>Stock</th>
                    <th>Mínimo</th>
                  </tr>
                </thead>
                <tbody>
                  {criticos.map((p) => (
                    <tr key={p.id}>
                      <td className="small">{p.sku}</td>
                      <td className="small">{p.artista} — {p.titulo}</td>
                      <td className="small fw-bold text-danger">{p.stock}</td>
                      <td className="small">{p.stockMinimo}</td>
                    </tr>
                  ))}
                  {criticos.length === 0 && (
                    <tr><td colSpan={4} className="small text-muted">Sin productos críticos.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="col-lg-6">
          <div className="card p-3 border-0 shadow-sm">
            <h2 className="h6 fw-bold mb-2">Historial Reciente de Movimientos ({movimientos.length})</h2>
            <div className="table-responsive">
              <table className="table table-sm mb-0">
                <thead>
                  <tr>
                    <th>Fecha</th>
                    <th>Origen</th>
                    <th>Tipo</th>
                    <th>Producto</th>
                    <th>Delta</th>
                  </tr>
                </thead>
                <tbody>
                  {movimientos.slice(0, 15).map((m) => (
                    <tr key={m.id}>
                      <td className="small">{new Date(m.fecha).toLocaleDateString('es-CL')}</td>
                      <td className="small"><span className="badge bg-secondary">{m.origen}</span></td>
                      <td className="small">{m.tipo}</td>
                      <td className="small">{m.producto?.titulo}</td>
                      <td className={`small fw-bold ${m.cantidadDelta < 0 ? 'text-danger' : 'text-success'}`}>
                        {m.cantidadDelta > 0 ? `+${m.cantidadDelta}` : m.cantidadDelta}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
