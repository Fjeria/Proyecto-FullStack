import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';
import { formatCLP } from '../../utils/promoCalculator';
import { isValidEmail } from '../../utils/validators';

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!isValidEmail(email) || password.length < 4) {
      setError('Ingresa un correo válido (ej. nombre@dominio.cl) y tu contraseña.');
      return;
    }
    setSubmitting(true);
    try {
      const u = await login(email, password);
      if (u.rol === 'ADMIN' || u.rol === 'AYUDANTE') {
        navigate('/admin');
      } else {
        navigate('/');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'No se pudo iniciar sesión. Verifica tus credenciales.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="container py-5" style={{ maxWidth: 460 }}>
      <h1 className="gm-display h2 mb-3 text-center">Iniciar Sesión</h1>
      <form onSubmit={handleSubmit} noValidate className="card p-4 border">
        {error && <div className="alert alert-danger py-2 small">{error}</div>}
        <div className="mb-3">
          <label htmlFor="loginEmail" className="form-label fw-semibold">Correo electrónico</label>
          <input
            id="loginEmail"
            type="email"
            autoComplete="email"
            placeholder="tu@correo.cl"
            className="form-control"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>
        <div className="mb-3">
          <label htmlFor="loginPass" className="form-label fw-semibold">Contraseña</label>
          <input
            id="loginPass"
            type="password"
            autoComplete="current-password"
            placeholder="••••••"
            className="form-control"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>
        <button type="submit" className="btn gm-btn-black w-100" disabled={submitting}>
          {submitting ? 'Ingresando...' : 'Ingresar'}
        </button>

        <div className="mt-3 pt-3 border-top">
          <div className="small text-muted fw-semibold mb-2 text-center">
            Autocompletar credenciales de prueba:
          </div>
          <div className="d-flex flex-wrap gap-2 justify-content-center">
            <button
              type="button"
              className="btn btn-sm btn-outline-dark"
              onClick={() => {
                setEmail('admin@agujaysurco.cl');
                setPassword('Admin2026!');
                setError('');
              }}
            >
              Admin
            </button>
            <button
              type="button"
              className="btn btn-sm btn-outline-dark"
              onClick={() => {
                setEmail('ayudante@agujaysurco.cl');
                setPassword('Ayudante2026!');
                setError('');
              }}
            >
              Vendedor / Ayudante
            </button>
            <button
              type="button"
              className="btn btn-sm btn-outline-dark"
              onClick={() => {
                setEmail('cliente@agujaysurco.cl');
                setPassword('Cliente2026!');
                setError('');
              }}
            >
              Cliente
            </button>
          </div>
        </div>

        <div className="text-center small mt-3">
          ¿No tienes cuenta? <Link to="/registro">Crear cuenta</Link>
        </div>
      </form>
    </main>
  );
}

export function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    nombre: '',
    apellido: '',
    email: '',
    password: '',
    telefono: '',
    rut: '',
    region: 'Región Metropolitana de Santiago',
    comuna: '',
    direccion: ''
  });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');

  const validate = () => {
    const e = {};
    if (!form.nombre.trim()) e.nombre = 'El nombre es obligatorio.';
    if (!form.apellido.trim()) e.apellido = 'El apellido es obligatorio.';
    if (!isValidEmail(form.email)) e.email = 'Correo inválido (ej. nombre@correo.cl).';
    if (form.password.length < 6) e.password = 'La contraseña debe tener al menos 6 caracteres.';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();
    setApiError('');
    if (!validate()) return;
    try {
      await register(form);
      navigate('/');
    } catch (err) {
      setApiError(err.response?.data?.message || 'Error al registrar cuenta.');
    }
  };

  return (
    <main className="container py-4" style={{ maxWidth: 620 }}>
      <h1 className="gm-display h2 mb-3">Crear Cuenta Aguja &amp; Surco</h1>
      <form onSubmit={handleSubmit} noValidate className="card p-4 border">
        {apiError && <div className="alert alert-danger py-2 small">{apiError}</div>}
        <div className="row g-3">
          <div className="col-md-6">
            <label htmlFor="rNombre" className="form-label fw-semibold">Nombre *</label>
            <input
              id="rNombre"
              type="text"
              autoComplete="given-name"
              className={`form-control ${errors.nombre ? 'is-invalid' : ''}`}
              value={form.nombre}
              onChange={(e) => setForm({ ...form, nombre: e.target.value })}
            />
            {errors.nombre && <div className="invalid-feedback">{errors.nombre}</div>}
          </div>
          <div className="col-md-6">
            <label htmlFor="rApellido" className="form-label fw-semibold">Apellido *</label>
            <input
              id="rApellido"
              type="text"
              autoComplete="family-name"
              className={`form-control ${errors.apellido ? 'is-invalid' : ''}`}
              value={form.apellido}
              onChange={(e) => setForm({ ...form, apellido: e.target.value })}
            />
            {errors.apellido && <div className="invalid-feedback">{errors.apellido}</div>}
          </div>
          <div className="col-md-6">
            <label htmlFor="rEmail" className="form-label fw-semibold">Correo *</label>
            <input
              id="rEmail"
              type="email"
              autoComplete="email"
              placeholder="nombre@ejemplo.cl"
              className={`form-control ${errors.email ? 'is-invalid' : ''}`}
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
            />
            {errors.email && <div className="invalid-feedback">{errors.email}</div>}
          </div>
          <div className="col-md-6">
            <label htmlFor="rPass" className="form-label fw-semibold">Contraseña (mín. 6) *</label>
            <input
              id="rPass"
              type="password"
              autoComplete="new-password"
              className={`form-control ${errors.password ? 'is-invalid' : ''}`}
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
            />
            {errors.password && <div className="invalid-feedback">{errors.password}</div>}
          </div>
          <div className="col-md-6">
            <label htmlFor="rTel" className="form-label fw-semibold">WhatsApp / Teléfono</label>
            <input
              id="rTel"
              type="tel"
              autoComplete="tel"
              placeholder="+56 9 ..."
              className="form-control"
              value={form.telefono}
              onChange={(e) => setForm({ ...form, telefono: e.target.value })}
            />
          </div>
          <div className="col-md-6">
            <label htmlFor="rRut" className="form-label fw-semibold">RUT (para Starken)</label>
            <input
              id="rRut"
              type="text"
              placeholder="12.345.678-9"
              className="form-control"
              value={form.rut}
              onChange={(e) => setForm({ ...form, rut: e.target.value })}
            />
          </div>
          <div className="col-md-6">
            <label htmlFor="rComuna" className="form-label fw-semibold">Comuna</label>
            <input
              id="rComuna"
              type="text"
              className="form-control"
              value={form.comuna}
              onChange={(e) => setForm({ ...form, comuna: e.target.value })}
            />
          </div>
          <div className="col-md-6">
            <label htmlFor="rDir" className="form-label fw-semibold">Dirección</label>
            <input
              id="rDir"
              type="text"
              autoComplete="street-address"
              className="form-control"
              value={form.direccion}
              onChange={(e) => setForm({ ...form, direccion: e.target.value })}
            />
          </div>
        </div>
        <button type="submit" className="btn gm-btn-pink mt-4 w-100">Crear cuenta</button>
      </form>
    </main>
  );
}

export function MisPedidosPage() {
  const [pedidos, setPedidos] = useState([]);

  useEffect(() => {
    api.get('/mis-pedidos').then((res) => setPedidos(res.data || [])).catch(() => {});
  }, []);

  return (
    <main className="container py-4">
      <h1 className="gm-display h2 mb-3">Mis Pedidos</h1>
      {pedidos.length === 0 ? (
        <div className="alert alert-secondary">Aún no tienes pedidos registrados en tu cuenta.</div>
      ) : (
        <div className="table-responsive">
          <table className="table table-bordered align-middle">
            <thead className="table-dark">
              <tr>
                <th>Orden</th>
                <th>Fecha</th>
                <th>Entrega</th>
                <th>Estado</th>
                <th>Total</th>
              </tr>
            </thead>
            <tbody>
              {pedidos.map((b) => (
                <tr key={b.id}>
                  <td className="fw-bold">{b.numeroOrden}</td>
                  <td>{new Date(b.fecha).toLocaleString('es-CL')}</td>
                  <td>{b.metodoEntrega}</td>
                  <td><span className="badge bg-dark">{b.estadoPedido}</span></td>
                  <td className="fw-bold">{formatCLP(b.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
