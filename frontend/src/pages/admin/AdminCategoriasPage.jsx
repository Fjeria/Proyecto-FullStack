import React, { useEffect, useState } from 'react';
import api from '../../services/api';

const EMPTY_CAT = { nombre: '', slug: '', descripcion: '', activa: true };

export default function AdminCategoriasPage() {
  const [categorias, setCategorias] = useState([]);
  const [form, setForm] = useState(EMPTY_CAT);
  const [editingId, setEditingId] = useState(null);
  const [msg, setMsg] = useState('');

  const cargar = () => {
    api.get('/admin/categorias').then((res) => setCategorias(res.data || [])).catch(() => {});
  };

  useEffect(() => {
    cargar();
  }, []);

  const guardar = async (e) => {
    e.preventDefault();
    setMsg('');
    const slug = form.slug.trim() || form.nombre.toLowerCase().replace(/\s+/g, '-');
    const payload = { ...form, slug };
    try {
      if (editingId) {
        await api.put(`/admin/categorias/${editingId}`, payload);
        setMsg('Categoría actualizada correctamente.');
      } else {
        await api.post('/admin/categorias', payload);
        setMsg('Categoría creada correctamente.');
      }
      setForm(EMPTY_CAT);
      setEditingId(null);
      cargar();
    } catch (err) {
      setMsg(err.response?.data?.message || 'Error al guardar categoría.');
    }
  };

  const desactivar = async (id) => {
    await api.delete(`/admin/categorias/${id}`);
    cargar();
  };

  return (
    <div>
      <h1 className="h3 fw-bold mb-3">Gestión de Categorías</h1>
      {msg && <div className="alert alert-info py-2 small">{msg}</div>}

      <div className="card p-3 border-0 shadow-sm mb-4">
        <h2 className="h6 fw-bold mb-2">{editingId ? 'Editar categoría' : 'Nueva categoría'}</h2>
        <form onSubmit={guardar} className="row g-2">
          <div className="col-md-3">
            <input
              className="form-control form-control-sm"
              placeholder="Nombre *"
              required
              value={form.nombre}
              onChange={(e) => setForm({ ...form, nombre: e.target.value })}
            />
          </div>
          <div className="col-md-3">
            <input
              className="form-control form-control-sm"
              placeholder="Slug (ej. vinilos-jazz)"
              value={form.slug}
              onChange={(e) => setForm({ ...form, slug: e.target.value })}
            />
          </div>
          <div className="col-md-4">
            <input
              className="form-control form-control-sm"
              placeholder="Descripción"
              value={form.descripcion}
              onChange={(e) => setForm({ ...form, descripcion: e.target.value })}
            />
          </div>
          <div className="col-md-2 d-flex gap-1">
            <button type="submit" className="btn btn-sm gm-btn-pink flex-grow-1">
              {editingId ? 'Guardar' : 'Crear'}
            </button>
            {editingId && (
              <button
                type="button"
                className="btn btn-sm btn-outline-secondary"
                onClick={() => {
                  setEditingId(null);
                  setForm(EMPTY_CAT);
                }}
              >
                ✕
              </button>
            )}
          </div>
        </form>
      </div>

      <div className="table-responsive bg-white rounded shadow-sm p-2">
        <table className="table table-sm align-middle mb-0">
          <thead className="table-dark">
            <tr>
              <th>Nombre</th>
              <th>Slug</th>
              <th>Descripción</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {categorias.map((c) => (
              <tr key={c.id}>
                <td className="small fw-bold">{c.nombre}</td>
                <td className="small text-muted">{c.slug}</td>
                <td className="small">{c.descripcion || '—'}</td>
                <td>
                  <span className={`badge ${c.activa ? 'bg-success' : 'bg-secondary'}`}>
                    {c.activa ? 'Activa' : 'Inactiva'}
                  </span>
                </td>
                <td className="d-flex gap-1">
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-dark"
                    onClick={() => {
                      setEditingId(c.id);
                      setForm({ nombre: c.nombre, slug: c.slug, descripcion: c.descripcion || '', activa: c.activa });
                    }}
                  >
                    Editar
                  </button>
                  {c.activa && (
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-danger"
                      onClick={() => desactivar(c.id)}
                    >
                      Desactivar
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
