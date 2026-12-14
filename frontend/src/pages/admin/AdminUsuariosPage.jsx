import React, { useEffect, useState } from 'react';
import api from '../../services/api';

const EMPTY_USER = { nombre: '', apellido: '', email: '', password: '', telefono: '', rol: 'CLIENTE' };

export default function AdminUsuariosPage() {
  const [usuarios, setUsuarios] = useState([]);
  const [historial, setHistorial] = useState([]);
  const [selectedUser, setSelectedUser] = useState(null);
  const [form, setForm] = useState(EMPTY_USER);
  const [editingId, setEditingId] = useState(null);
  const [msg, setMsg] = useState('');

  const cargar = () => {
    api.get('/admin/usuarios').then((res) => setUsuarios(res.data || [])).catch(() => {});
  };

  useEffect(() => {
    cargar();
  }, []);

  const guardarUsuario = async (e) => {
    e.preventDefault();
    setMsg('');
    try {
      if (editingId) {
        await api.put(`/admin/usuarios/${editingId}`, form);
        setMsg('Usuario actualizado correctamente.');
      } else {
        await api.post('/admin/usuarios', form);
        setMsg('Usuario creado correctamente.');
      }
      setForm(EMPTY_USER);
      setEditingId(null);
      cargar();
    } catch (err) {
      setMsg(err.response?.data?.message || 'No se pudo guardar el usuario.');
    }
  };

  const cambiarRol = async (id, rol) => {
    await api.patch(`/admin/usuarios/${id}/rol`, { rol });
    cargar();
  };

  const verHistorial = async (u) => {
    setSelectedUser(u);
    const res = await api.get(`/admin/usuarios/${u.id}/historial`);
    setHistorial(res.data || []);
  };

  return (
    <div>
      <h1 className="h3 fw-bold mb-3">Usuarios y Permisos</h1>
      {msg && <div className="alert alert-info py-2 small">{msg}</div>}

      <div className="card p-3 border-0 shadow-sm mb-4">
        <h2 className="h6 fw-bold mb-2">{editingId ? 'Editar usuario' : 'Nuevo usuario'}</h2>
        <form onSubmit={guardarUsuario} className="row g-2">
          <div className="col-md-2">
            <input className="form-control form-control-sm" placeholder="Nombre *" required value={form.nombre} onChange={(e) => setForm({ ...form, nombre: e.target.value })} />
          </div>
          <div className="col-md-2">
            <input className="form-control form-control-sm" placeholder="Apellido *" required value={form.apellido} onChange={(e) => setForm({ ...form, apellido: e.target.value })} />
          </div>
          <div className="col-md-2">
            <input type="email" className="form-control form-control-sm" placeholder="Correo *" required disabled={Boolean(editingId)} value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          </div>
          {!editingId && (
            <div className="col-md-2">
              <input type="password" className="form-control form-control-sm" placeholder="Contraseña *" required value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
            </div>
          )}
          <div className="col-md-2">
            <select className="form-select form-select-sm" value={form.rol} onChange={(e) => setForm({ ...form, rol: e.target.value })}>
              <option value="ADMIN">ADMIN</option>
              <option value="AYUDANTE">VENDEDOR / AYUDANTE</option>
              <option value="CLIENTE">CLIENTE</option>
            </select>
          </div>
          <div className="col-12 col-md-2 d-flex gap-1">
            <button type="submit" className="btn btn-sm gm-btn-pink flex-grow-1">
              {editingId ? 'Guardar' : 'Crear'}
            </button>
          </div>
        </form>
      </div>

      <div className="table-responsive bg-white rounded shadow-sm p-2 mb-4">
        <table className="table table-sm align-middle mb-0">
          <thead className="table-dark">
            <tr>
              <th>Nombre</th>
              <th>Correo</th>
              <th>Rol</th>
              <th>Acciones</th>
            </tr>
          </thead>
          <tbody>
            {usuarios.map((u) => (
              <tr key={u.id}>
                <td className="small fw-bold">{u.nombre} {u.apellido}</td>
                <td className="small">{u.email}</td>
                <td>
                  <select
                    className="form-select form-select-sm"
                    style={{ maxWidth: 190 }}
                    value={u.rol}
                    onChange={(e) => cambiarRol(u.id, e.target.value)}
                  >
                    <option value="ADMIN">ADMIN</option>
                    <option value="AYUDANTE">VENDEDOR / AYUDANTE</option>
                    <option value="CLIENTE">CLIENTE</option>
                  </select>
                </td>
                <td className="d-flex gap-1">
                  <button
                    type="button"
                    className="btn btn-sm btn-outline-dark"
                    onClick={() => {
                      setEditingId(u.id);
                      setForm({ nombre: u.nombre, apellido: u.apellido, email: u.email, password: '', telefono: u.telefono || '', rol: u.rol });
                    }}
                  >
                    Editar
                  </button>
                  <button type="button" className="btn btn-sm btn-outline-info" onClick={() => verHistorial(u)}>
                    Ver compras
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {selectedUser && (
        <div className="card p-3 border-0 shadow-sm">
          <h2 className="h6 fw-bold">Historial de compras: {selectedUser.nombre} {selectedUser.apellido}</h2>
          {historial.length === 0 ? (
            <p className="small text-muted mb-0">Sin compras registradas.</p>
          ) : (
            <ul className="small mb-0">
              {historial.map((h) => (
                <li key={h.id}>{h.numeroOrden} — ${h.total} ({h.estadoPedido})</li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
