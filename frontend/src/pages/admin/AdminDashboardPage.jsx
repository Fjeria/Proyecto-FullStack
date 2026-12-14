import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { formatCLP } from '../../utils/promoCalculator';

export default function AdminDashboardPage() {
  const [resumen, setResumen] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api
      .get('/admin/dashboard')
      .then((res) => setResumen(res.data))
      .catch(() => setError('Conecta el backend Spring Boot en :8080 para ver métricas en vivo.'));
  }, []);

  return (
    <div>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-4">
        <h1 className="h3 fw-bold mb-0">Panel de Administración · Aguja &amp; Surco</h1>
        <div className="d-flex flex-wrap gap-2">
          <Link to="/admin/pos" className="btn btn-sm gm-btn-pink">+ Venta Física (POS)</Link>
          <Link to="/admin/productos" className="btn btn-sm gm-btn-black">+ Agregar Producto / Discogs</Link>
          <Link to="/admin/categorias" className="btn btn-sm btn-outline-dark">Categorías</Link>
          <Link to="/admin/ordenes" className="btn btn-sm btn-outline-dark">Revisar Pedidos</Link>
          <Link to="/admin/promociones" className="btn btn-sm btn-outline-dark">Promociones</Link>
          <Link to="/admin/reportes" className="btn btn-sm btn-outline-dark">Reportes</Link>
        </div>
      </div>

      {error && <div className="alert alert-warning small">{error}</div>}

      <div className="row g-3 mb-4">
        <div className="col-6 col-lg-3">
          <div className="card p-3 border-0 shadow-sm">
            <div className="small text-muted">Ventas del día</div>
            <div className="h4 fw-bold mb-0">{formatCLP(resumen?.ventasDelDiaTotal || 0)}</div>
            <div className="small text-success">{resumen?.ventasDelDiaCount || 0} boleta(s)</div>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="card p-3 border-0 shadow-sm">
            <div className="small text-muted">Pedidos pendientes</div>
            <div className="h4 fw-bold mb-0">{resumen?.pedidosPendientes || 0}</div>
            <div className="small text-muted">Por preparar / despachar</div>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="card p-3 border-0 shadow-sm">
            <div className="small text-muted">Productos disponibles</div>
            <div className="h4 fw-bold mb-0">{resumen?.productosDisponibles || 0}</div>
            <div className="small text-warning">Bajo stock: {resumen?.productosBajoStock || 0}</div>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="card p-3 border-0 shadow-sm">
            <div className="small text-muted">Productos agotados / Usuarios</div>
            <div className="h4 fw-bold text-danger mb-0">{resumen?.productosAgotados || 0} <span className="fs-6 text-dark fw-normal">/ {resumen?.totalUsuarios || 0} usuarios</span></div>
            <div className="small text-muted">Stock en 0 · Cuentas registradas</div>
          </div>
        </div>
      </div>

      <div className="row g-4">
        <div className="col-lg-6">
          <div className="card p-3 border-0 shadow-sm h-100">
            <h2 className="h6 fw-bold mb-3">Productos críticos (bajo stock o agotados)</h2>
            <div className="table-responsive">
              <table className="table table-sm align-middle mb-0">
                <thead>
                  <tr>
                    <th>SKU</th>
                    <th>Disco</th>
                    <th>Stock</th>
                  </tr>
                </thead>
                <tbody>
                  {(resumen?.criticos || []).slice(0, 8).map((p) => (
                    <tr key={p.id}>
                      <td className="small">{p.sku}</td>
                      <td className="small fw-semibold">{p.artista} — {p.titulo}</td>
                      <td>
                        <span className={`badge ${p.stock === 0 ? 'bg-danger' : 'bg-warning text-dark'}`}>
                          {p.stock}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {(!resumen?.criticos || resumen.criticos.length === 0) && (
                    <tr><td colSpan={3} className="small text-muted">Sin productos críticos.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>

        <div className="col-lg-6">
          <div className="card p-3 border-0 shadow-sm h-100">
            <h2 className="h6 fw-bold mb-3">Últimos movimientos de inventario</h2>
            <div className="table-responsive">
              <table className="table table-sm align-middle mb-0">
                <thead>
                  <tr>
                    <th>Origen</th>
                    <th>Tipo</th>
                    <th>Producto</th>
                    <th>Delta</th>
                  </tr>
                </thead>
                <tbody>
                  {(resumen?.ultimosMovimientos || []).slice(0, 8).map((m) => (
                    <tr key={m.id}>
                      <td><span className="badge bg-secondary">{m.origen}</span></td>
                      <td className="small">{m.tipo}</td>
                      <td className="small">{m.producto?.titulo}</td>
                      <td className={`small fw-bold ${m.cantidadDelta < 0 ? 'text-danger' : 'text-success'}`}>
                        {m.cantidadDelta > 0 ? `+${m.cantidadDelta}` : m.cantidadDelta}
                      </td>
                    </tr>
                  ))}
                  {(!resumen?.ultimosMovimientos || resumen.ultimosMovimientos.length === 0) && (
                    <tr><td colSpan={4} className="small text-muted">Sin movimientos recientes.</td></tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
