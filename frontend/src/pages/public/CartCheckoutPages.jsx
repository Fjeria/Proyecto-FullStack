import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import api from '../../services/api';
import { formatCLP, getPrecioEfectivo } from '../../utils/promoCalculator';
import { isValidEmail } from '../../utils/validators';

export function CartPage() {
  const { items, resumen, updateCantidad, removeItem, clearCart } = useCart();

  return (
    <main className="container py-4">
      <h1 className="gm-display h2 mb-3">Carrito de Compras</h1>
      {items.length === 0 ? (
        <div className="alert alert-secondary py-5 text-center">
          <p className="mb-3">Tu carrito está vacío.</p>
          <Link to="/catalogo" className="btn gm-btn-black">Explorar discos</Link>
        </div>
      ) : (
        <div className="row g-4">
          <div className="col-lg-8">
            {resumen.vinilosParaTripack > 0 && resumen.vinilosParaTripack < 3 && (
              <div className="alert alert-info py-2 small">
                Te falta(n) <strong>{resumen.vinilosParaTripack}</strong> vinilo(s) para activar el{' '}
                <strong>Tripack (-$10.000 + envío gratis)</strong>.
              </div>
            )}
            <div className="table-responsive">
              <table className="table align-middle border">
                <thead className="table-dark">
                  <tr>
                    <th>Producto</th>
                    <th>Precio</th>
                    <th style={{ width: 120 }}>Cantidad</th>
                    <th>Subtotal</th>
                    <th></th>
                  </tr>
                </thead>
                <tbody>
                  {items.map(({ producto, cantidad }) => {
                    const unit = getPrecioEfectivo(producto);
                    return (
                      <tr key={producto.id}>
                        <td>
                          <div className="fw-bold">{producto.artista} — {producto.titulo}</div>
                          <div className="small text-muted">{producto.formato} · Stock: {producto.stock}</div>
                        </td>
                        <td>{formatCLP(unit)}</td>
                        <td>
                          <input
                            type="number"
                            min={1}
                            max={producto.stock || 99}
                            className="form-control form-control-sm"
                            value={cantidad}
                            onChange={(e) => updateCantidad(producto.id, Number(e.target.value))}
                          />
                        </td>
                        <td className="fw-bold">{formatCLP(unit * cantidad)}</td>
                        <td>
                          <button
                            type="button"
                            className="btn btn-sm btn-outline-danger"
                            onClick={() => removeItem(producto.id)}
                          >
                            Eliminar
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <button type="button" className="btn btn-sm btn-outline-secondary" onClick={clearCart}>
              Vaciar carrito
            </button>
          </div>

          <div className="col-lg-4">
            <div className="card p-4 border-dark">
              <h2 className="h5 fw-bold mb-3">Resumen</h2>
              <div className="d-flex justify-content-between mb-2">
                <span>Subtotal</span>
                <span>{formatCLP(resumen.subtotal)}</span>
              </div>
              {resumen.descuentoTotal > 0 && (
                <div className="d-flex justify-content-between text-success fw-semibold mb-2">
                  <span>Descuentos aplicados</span>
                  <span>-{formatCLP(resumen.descuentoTotal)}</span>
                </div>
              )}
              {resumen.promocionesAplicadas.map((p) => (
                <div key={p} className="small text-success mb-1">✓ {p}</div>
              ))}
              {resumen.envioGratisPorPromo && (
                <div className="small text-success fw-bold mb-2">✓ Envío gratis incluido por Tripack</div>
              )}
              <hr />
              <div className="d-flex justify-content-between fs-5 fw-bold mb-3">
                <span>Total</span>
                <span>{formatCLP(resumen.total)}</span>
              </div>
              <Link to="/checkout" className="btn gm-btn-pink w-100">
                Continuar al pago →
              </Link>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

export function CheckoutPage() {
  const { user } = useAuth();
  const { items, resumen, clearCart } = useCart();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    clienteNombre: user ? `${user.nombre} ${user.apellido}`.trim() : '',
    clienteEmail: user?.email || '',
    clienteTelefono: user?.telefono || '',
    clienteRut: user?.rut || '',
    metodoEntrega: 'RETIRO_TIENDA',
    region: user?.region || 'Región Metropolitana de Santiago',
    comuna: user?.comuna || '',
    direccion: user?.direccion || '',
    depto: user?.depto || '',
    indicaciones: '',
    metodoPago: 'MERCADO_PAGO'
  });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        clienteNombre: prev.clienteNombre || `${user.nombre} ${user.apellido}`.trim(),
        clienteEmail: prev.clienteEmail || user.email || '',
        clienteTelefono: prev.clienteTelefono || user.telefono || '',
        clienteRut: prev.clienteRut || user.rut || '',
        region: prev.region || user.region || 'Región Metropolitana de Santiago',
        comuna: prev.comuna || user.comuna || '',
        direccion: prev.direccion || user.direccion || '',
        depto: prev.depto || user.depto || ''
      }));
    }
  }, [user]);

  const validate = () => {
    const e = {};
    if (!form.clienteNombre.trim()) e.clienteNombre = 'Nombre obligatorio.';
    if (!isValidEmail(form.clienteEmail)) e.clienteEmail = 'Ingresa un correo válido (ej. nombre@correo.cl).';
    if (!form.clienteTelefono.trim()) e.clienteTelefono = 'Teléfono con WhatsApp obligatorio.';
    if (form.metodoEntrega === 'STARKEN_DOMICILIO') {
      if (!form.clienteRut.trim()) e.clienteRut = 'RUT obligatorio para despacho Starken.';
      if (!form.comuna.trim()) e.comuna = 'Comuna obligatoria.';
      if (!form.direccion.trim()) e.direccion = 'Dirección obligatoria.';
    }
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleConfirm = async (ev) => {
    ev.preventDefault();
    setApiError('');
    if (items.length === 0) return;
    if (!validate()) return;

    setSubmitting(true);
    try {
      const payload = {
        ...form,
        items: items.map((i) => ({ productoId: i.producto.id, cantidad: i.cantidad }))
      };
      const res = await api.post('/checkout/comprar', payload);
      const boleta = res.data.boleta;
      const mp = res.data.mercadoPago;
      clearCart();
      if (mp?.configured && mp?.initPoint) {
        window.location.href = mp.initPoint;
      } else {
        navigate('/compra-exitosa', { state: { boleta, mercadoPago: mp } });
      }
    } catch (err) {
      const msg = err.response?.data?.message || 'No se pudo procesar el pedido.';
      setApiError(msg);
      navigate('/compra-error', { state: { error: msg, form, items, resumen } });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <main className="container py-4">
      <h1 className="gm-display h2 mb-3">Finalizar Compra</h1>
      <div className="row g-4">
        <div className="col-lg-7">
          <form onSubmit={handleConfirm} noValidate className="card p-4 border">
            {apiError && <div className="alert alert-danger">{apiError}</div>}
            <h2 className="h5 fw-bold mb-3">1. Tus datos</h2>
            <div className="row g-3 mb-4">
              <div className="col-md-6">
                <label htmlFor="chkNombre" className="form-label small fw-bold">Nombre completo *</label>
                <input
                  id="chkNombre"
                  type="text"
                  autoComplete="name"
                  placeholder="Ej. Camila Rojas"
                  className={`form-control ${errors.clienteNombre ? 'is-invalid' : ''}`}
                  value={form.clienteNombre}
                  onChange={(e) => setForm({ ...form, clienteNombre: e.target.value })}
                />
                {errors.clienteNombre && <div className="invalid-feedback">{errors.clienteNombre}</div>}
              </div>
              <div className="col-md-6">
                <label htmlFor="chkEmail" className="form-label small fw-bold">Correo electrónico *</label>
                <input
                  id="chkEmail"
                  type="email"
                  autoComplete="email"
                  placeholder="nombre@ejemplo.cl"
                  className={`form-control ${errors.clienteEmail ? 'is-invalid' : ''}`}
                  value={form.clienteEmail}
                  onChange={(e) => setForm({ ...form, clienteEmail: e.target.value })}
                />
                {errors.clienteEmail && <div className="invalid-feedback">{errors.clienteEmail}</div>}
              </div>
              <div className="col-md-6">
                <label htmlFor="chkTel" className="form-label small fw-bold">WhatsApp *</label>
                <input
                  id="chkTel"
                  type="tel"
                  autoComplete="tel"
                  placeholder="+56 9 5550 1234"
                  className={`form-control ${errors.clienteTelefono ? 'is-invalid' : ''}`}
                  value={form.clienteTelefono}
                  onChange={(e) => setForm({ ...form, clienteTelefono: e.target.value })}
                />
                {errors.clienteTelefono && <div className="invalid-feedback">{errors.clienteTelefono}</div>}
              </div>
            </div>

            <h2 className="h5 fw-bold mb-3">2. Método de entrega</h2>
            <div className="mb-3">
              <select
                className="form-select"
                value={form.metodoEntrega}
                onChange={(e) => setForm({ ...form, metodoEntrega: e.target.value })}
              >
                <option value="RETIRO_TIENDA">Retiro en Aguja &amp; Surco® · Providencia (Av. Los Cerezos 1420, Local 4)</option>
                <option value="STARKEN_DOMICILIO">Starken a domicilio · Todo Chile</option>
              </select>
            </div>

            {form.metodoEntrega === 'STARKEN_DOMICILIO' && (
              <div className="row g-3 mb-4 bg-light p-3 rounded border">
                <div className="col-md-6">
                  <label className="form-label small fw-bold">RUT destinatario *</label>
                  <input
                    type="text"
                    placeholder="12.345.678-9"
                    className={`form-control ${errors.clienteRut ? 'is-invalid' : ''}`}
                    value={form.clienteRut}
                    onChange={(e) => setForm({ ...form, clienteRut: e.target.value })}
                  />
                  {errors.clienteRut && <div className="invalid-feedback">{errors.clienteRut}</div>}
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-bold">Región *</label>
                  <input
                    type="text"
                    className="form-control"
                    value={form.region}
                    onChange={(e) => setForm({ ...form, region: e.target.value })}
                  />
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-bold">Comuna *</label>
                  <input
                    type="text"
                    className={`form-control ${errors.comuna ? 'is-invalid' : ''}`}
                    value={form.comuna}
                    onChange={(e) => setForm({ ...form, comuna: e.target.value })}
                  />
                  {errors.comuna && <div className="invalid-feedback">{errors.comuna}</div>}
                </div>
                <div className="col-md-6">
                  <label className="form-label small fw-bold">Dirección *</label>
                  <input
                    type="text"
                    className={`form-control ${errors.direccion ? 'is-invalid' : ''}`}
                    value={form.direccion}
                    onChange={(e) => setForm({ ...form, direccion: e.target.value })}
                  />
                  {errors.direccion && <div className="invalid-feedback">{errors.direccion}</div>}
                </div>
              </div>
            )}

            <h2 className="h5 fw-bold mb-3">3. Medio de pago</h2>
            <div className="mb-4">
              <select
                className="form-select"
                value={form.metodoPago}
                onChange={(e) => setForm({ ...form, metodoPago: e.target.value })}
              >
                <option value="MERCADO_PAGO">Mercado Pago (Tarjeta débito / crédito)</option>
                <option value="TRANSFERENCIA">Transferencia bancaria</option>
              </select>
            </div>

            <button type="submit" className="btn gm-btn-pink w-100 py-2" disabled={submitting}>
              {submitting ? 'Confirmando pedido...' : `Confirmar pedido · ${formatCLP(resumen.total)}`}
            </button>
          </form>
        </div>

        <div className="col-lg-5">
          <div className="card p-4 bg-light border">
            <h2 className="h5 fw-bold mb-3">Detalle del pedido</h2>
            {items.map(({ producto, cantidad }) => (
              <div key={producto.id} className="d-flex justify-content-between small mb-2">
                <span>{cantidad}x {producto.artista} — {producto.titulo}</span>
                <span className="fw-semibold">{formatCLP(getPrecioEfectivo(producto) * cantidad)}</span>
              </div>
            ))}
            <hr />
            <div className="d-flex justify-content-between small">
              <span>Subtotal</span>
              <span>{formatCLP(resumen.subtotal)}</span>
            </div>
            {resumen.descuentoTotal > 0 && (
              <div className="d-flex justify-content-between small text-success fw-bold">
                <span>Descuento Tripack / Promo</span>
                <span>-{formatCLP(resumen.descuentoTotal)}</span>
              </div>
            )}
            <div className="d-flex justify-content-between fs-5 fw-bold mt-2">
              <span>Total</span>
              <span>{formatCLP(resumen.total)}</span>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

export function CompraExitosaPage() {
  const { state } = useLocation();
  const boleta = state?.boleta;
  const mp = state?.mercadoPago;
  const [emailSent, setEmailSent] = useState(false);

  return (
    <main className="container py-5" style={{ maxWidth: 720 }}>
      <div className="card p-4 border-success">
        <h1 className="h3 text-success fw-bold mb-2">✓ Pedido registrado correctamente</h1>
        {boleta ? (
          <>
            <p className="mb-3">Número de orden: <strong>{boleta.numeroOrden}</strong></p>
            <div className="small mb-3">
              <div><strong>Cliente:</strong> {boleta.clienteNombre} ({boleta.clienteEmail})</div>
              <div><strong>Entrega:</strong> {boleta.metodoEntrega}</div>
              <div><strong>Pago:</strong> {boleta.metodoPago} ({boleta.estadoPago})</div>
            </div>
            {mp && !mp.configured && mp.message && (
              <div className="alert alert-warning small">{mp.message}</div>
            )}
            {emailSent && (
              <div className="alert alert-success py-2 small">
                Boleta enviada a <strong>{boleta.clienteEmail}</strong>.
              </div>
            )}
            <div className="table-responsive">
              <table className="table table-sm table-bordered">
                <thead>
                  <tr>
                    <th>Producto</th>
                    <th>Cant.</th>
                    <th>Subtotal</th>
                  </tr>
                </thead>
                <tbody>
                  {(boleta.detalles || []).map((d) => (
                    <tr key={d.id}>
                      <td>{d.producto?.artista} — {d.producto?.titulo}</td>
                      <td>{d.cantidad}</td>
                      <td>{formatCLP(d.subtotalLinea)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="fs-5 fw-bold text-end mb-3">Total: {formatCLP(boleta.total)}</div>
            <div className="d-flex flex-wrap gap-2 no-print">
              <button type="button" className="btn btn-outline-dark" onClick={() => window.print()}>
                Imprimir boleta en PDF
              </button>
              <button
                type="button"
                className="btn btn-outline-success"
                onClick={() => setEmailSent(true)}
              >
                Enviar boleta por email
              </button>
              <Link to="/catalogo" className="btn gm-btn-pink">Seguir comprando</Link>
            </div>
          </>
        ) : (
          <Link to="/" className="btn gm-btn-black">Volver al inicio</Link>
        )}
      </div>
    </main>
  );
}

export function CompraErrorPage() {
  const { state } = useLocation();
  const items = state?.items || [];
  const form = state?.form;
  const resumen = state?.resumen;

  return (
    <main className="container py-5" style={{ maxWidth: 720 }}>
      <div className="card p-4 border-danger">
        <h1 className="h3 text-danger fw-bold mb-2">✕ No se pudo realizar el pago</h1>
        <p className="text-muted">{state?.error || 'Ocurrió un problema al procesar la orden.'}</p>

        {form && (
          <div className="bg-light p-3 rounded border small mb-3">
            <div><strong>Cliente:</strong> {form.clienteNombre} ({form.clienteEmail})</div>
            <div><strong>Entrega:</strong> {form.metodoEntrega}</div>
            {form.direccion && <div><strong>Dirección:</strong> {form.direccion}, {form.comuna}</div>}
          </div>
        )}

        {items.length > 0 && (
          <div className="table-responsive mb-3">
            <table className="table table-sm table-bordered">
              <thead>
                <tr>
                  <th>Producto</th>
                  <th>Cant.</th>
                  <th>Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {items.map(({ producto, cantidad }) => (
                  <tr key={producto.id}>
                    <td>{producto.artista} — {producto.titulo}</td>
                    <td>{cantidad}</td>
                    <td>{formatCLP(getPrecioEfectivo(producto) * cantidad)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {resumen && (
              <div className="fw-bold text-end">Total intentado: {formatCLP(resumen.total)}</div>
            )}
          </div>
        )}

        <div className="d-flex gap-2">
          <Link to="/checkout" className="btn gm-btn-pink">Volver a realizar el pago</Link>
          <Link to="/carrito" className="btn btn-outline-dark">Revisar carrito</Link>
        </div>
      </div>
    </main>
  );
}
