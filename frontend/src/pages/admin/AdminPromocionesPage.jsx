import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { formatCLP, formatMilesCL, parseMilesCL } from '../../utils/promoCalculator';

export default function AdminPromocionesPage() {
  const [promos, setPromos] = useState([]);
  const [form, setForm] = useState({
    nombre: '',
    descripcion: '',
    tipo: 'TRIPACK_FORMATO',
    formatoAplicable: 'VINILO',
    cantidadMinima: 3,
    descuentoFijo: 10000,
    descuentoPorcentual: 0,
    incluyeEnvioGratis: true,
    acumulable: true,
    activa: true
  });

  const cargar = () => {
    api.get('/admin/promociones').then((res) => setPromos(res.data || [])).catch(() => {});
  };

  useEffect(() => {
    cargar();
  }, []);

  const crear = async (e) => {
    e.preventDefault();
    await api.post('/admin/promociones', form);
    setForm({ ...form, nombre: '', descripcion: '' });
    cargar();
  };

  const toggleActiva = async (p) => {
    await api.put(`/admin/promociones/${p.id}`, { ...p, activa: !p.activa });
    cargar();
  };

  return (
    <div>
      <h1 className="h3 fw-bold mb-3">Promociones &amp; Tripacks Configurables</h1>
      <p className="small text-muted">
        El mismo motor de promociones aplica automáticamente tanto en la Tienda Online como en el POS físico.
      </p>

      <div className="card p-3 border-0 shadow-sm mb-4">
        <h2 className="h6 fw-bold mb-2">Crear nueva promoción / Tripack</h2>
        <form onSubmit={crear} className="row g-2">
          <div className="col-md-3">
            <input className="form-control form-control-sm" placeholder="Nombre *" required value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} />
          </div>
          <div className="col-md-2">
            <select className="form-select form-select-sm" value={form.tipo} onChange={(e) => setForm({ ...form, tipo: e.target.value })}>
              <option value="TRIPACK_FORMATO">TRIPACK_FORMATO</option>
              <option value="PACK_PREDEFINIDO">PACK_PREDEFINIDO</option>
              <option value="DESCUENTO_PORCENTUAL">DESCUENTO_PORCENTUAL</option>
              <option value="DESCUENTO_FIJO">DESCUENTO_FIJO</option>
            </select>
          </div>
          <div className="col-md-2">
            <select className="form-select form-select-sm" value={form.formatoAplicable} onChange={(e) => setForm({ ...form, formatoAplicable: e.target.value })}>
              <option value="VINILO">VINILO</option>
              <option value="CD">CD</option>
              <option value="CASSETTE">CASSETTE</option>
            </select>
          </div>
          <div className="col-md-1">
            <input type="number" className="form-control form-control-sm" placeholder="Min" value={form.cantidadMinima} onChange={(e) => setForm({ ...form, cantidadMinima: Number(e.target.value) })} />
          </div>
          <div className="col-md-2">
            <div className="input-group input-group-sm">
              <span className="input-group-text fw-bold">$</span>
              <input
                type="text"
                inputMode="numeric"
                className="form-control"
                placeholder="10.000"
                value={form.descuentoFijo ? formatMilesCL(form.descuentoFijo) : ''}
                onChange={(e) => setForm({ ...form, descuentoFijo: parseMilesCL(e.target.value) })}
              />
            </div>
          </div>
          <div className="col-md-2">
            <button type="submit" className="btn btn-sm gm-btn-pink w-100">Crear Promo</button>
          </div>
        </form>
      </div>

      <div className="table-responsive bg-white rounded shadow-sm p-2">
        <table className="table table-sm align-middle mb-0">
          <thead className="table-dark">
            <tr>
              <th>Nombre</th>
              <th>Tipo</th>
              <th>Formato / Min</th>
              <th>Descuento</th>
              <th>Envío gratis</th>
              <th>Estado</th>
            </tr>
          </thead>
          <tbody>
            {promos.map((p) => (
              <tr key={p.id}>
                <td className="small fw-bold">{p.nombre}</td>
                <td className="small">{p.tipo}</td>
                <td className="small">{p.formatoAplicable || 'Todos'} · mín {p.cantidadMinima}</td>
                <td className="small fw-bold">
                  {p.descuentoFijo ? formatCLP(p.descuentoFijo) : `${p.descuentoPorcentual}%`}
                </td>
                <td className="small">{p.incluyeEnvioGratis ? 'Sí' : 'No'}</td>
                <td>
                  <button
                    type="button"
                    className={`btn btn-sm ${p.activa ? 'btn-success' : 'btn-outline-secondary'}`}
                    onClick={() => toggleActiva(p)}
                  >
                    {p.activa ? 'Activa' : 'Inactiva'}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
