import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { calcularResumenCarritoLocal, formatCLP, getPrecioEfectivo } from '../../utils/promoCalculator';

export default function PosPage() {
  const [query, setQuery] = useState('');
  const [barcode, setBarcode] = useState('');
  const [resultados, setResultados] = useState([]);
  const [ticket, setTicket] = useState([]);
  const [promociones, setPromociones] = useState([]);
  const [metodoPago, setMetodoPago] = useState('TARJETA_POS');
  const [clienteNombre, setClienteNombre] = useState('');
  const [feedback, setFeedback] = useState({ type: '', text: '' });

  useEffect(() => {
    api.get('/productos').then((res) => setResultados(res.data || [])).catch(() => {});
    api.get('/promociones/activas').then((res) => setPromociones(res.data || [])).catch(() => {});
  }, []);

  const buscarInstantaneo = async (q) => {
    setQuery(q);
    if (!q.trim()) {
      api.get('/productos').then((res) => setResultados(res.data || [])).catch(() => {});
      return;
    }
    try {
      const res = await api.get(`/pos/buscar?q=${encodeURIComponent(q.trim())}`);
      setResultados(res.data || []);
    } catch {
      // Fallback filtro local
    }
  };

  const escanearCodigo = async (e) => {
    e.preventDefault();
    if (!barcode.trim()) return;
    try {
      const res = await api.get(`/pos/barcode/${encodeURIComponent(barcode.trim())}`);
      if (res.data && res.data.length > 0) {
        agregarAlTicket(res.data[0]);
        setBarcode('');
        setFeedback({ type: 'success', text: `Escaneado: ${res.data[0].artista} - ${res.data[0].titulo}` });
      } else {
        setFeedback({ type: 'warning', text: `No se encontró producto con código ${barcode}` });
      }
    } catch {
      setFeedback({ type: 'danger', text: 'Error al consultar código de barras.' });
    }
  };

  const agregarAlTicket = (producto) => {
    if (producto.stock <= 0) return;
    setTicket((prev) => {
      const idx = prev.findIndex((i) => i.producto.id === producto.id);
      if (idx >= 0) {
        const next = [...prev];
        next[idx] = { ...next[idx], cantidad: Math.min(producto.stock, next[idx].cantidad + 1) };
        return next;
      }
      return [...prev, { producto, cantidad: 1 }];
    });
  };

  const resumen = calcularResumenCarritoLocal(ticket, promociones);

  const confirmarVenta = async () => {
    if (ticket.length === 0) return;
    try {
      const res = await api.post('/pos/ventas', {
        items: ticket.map((i) => ({ productoId: i.producto.id, cantidad: i.cantidad })),
        clienteNombre: clienteNombre || 'Cliente Presencial',
        metodoPago
      });
      setFeedback({
        type: 'success',
        text: `Venta registrada (${res.data.numeroOrden}) por ${formatCLP(res.data.total)}. Stock descontado.`
      });
      setTicket([]);
      setClienteNombre('');
      api.get('/productos').then((r) => setResultados(r.data || [])).catch(() => {});
    } catch (err) {
      setFeedback({ type: 'danger', text: err.response?.data?.message || 'Error al registrar venta POS.' });
    }
  };

  return (
    <div>
      <h1 className="h3 fw-bold mb-3">Punto de Venta Físico (POS) · Tienda</h1>
      {feedback.text && <div className={`alert alert-${feedback.type} py-2 small`}>{feedback.text}</div>}

      <div className="row g-4">
        <div className="col-lg-7">
          <div className="card p-3 border-0 shadow-sm mb-3">
            <form onSubmit={escanearCodigo} className="row g-2 mb-2">
              <div className="col-8">
                <input
                  type="text"
                  className="form-control form-control-sm"
                  placeholder="Escanear código de barras (EAN/UPC) y presionar Enter..."
                  value={barcode}
                  onChange={(e) => setBarcode(e.target.value)}
                  autoFocus
                />
              </div>
              <div className="col-4">
                <button type="submit" className="btn btn-sm gm-btn-pink w-100">Agregar EAN</button>
              </div>
            </form>
            <input
              type="search"
              className="form-control form-control-sm"
              placeholder="Buscar por artista, álbum, SKU o género..."
              value={query}
              onChange={(e) => buscarInstantaneo(e.target.value)}
            />
          </div>

          <div className="table-responsive gm-scroll-list bg-white rounded shadow-sm p-2">
            <table className="table table-sm table-hover align-middle mb-0">
              <thead className="table-dark">
                <tr>
                  <th>Disco</th>
                  <th>Formato</th>
                  <th>Stock</th>
                  <th>Precio</th>
                  <th></th>
                </tr>
              </thead>
              <tbody>
                {resultados.slice(0, 15).map((p) => (
                  <tr key={p.id}>
                    <td className="small">
                      <div className="fw-bold">{p.artista} — {p.titulo}</div>
                      <div className="text-muted">{p.sku}</div>
                    </td>
                    <td><span className="badge bg-secondary">{p.formato}</span></td>
                    <td className="small fw-bold">{p.stock}</td>
                    <td className="small">{formatCLP(getPrecioEfectivo(p))}</td>
                    <td>
                      <button
                        type="button"
                        className="btn btn-sm gm-btn-black"
                        disabled={p.stock <= 0}
                        onClick={() => agregarAlTicket(p)}
                      >
                        +
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="col-lg-5">
          <div className="card p-3 border-dark shadow-sm">
            <h2 className="h5 fw-bold mb-3">Ticket de Venta Actual</h2>
            {ticket.length === 0 ? (
              <p className="small text-muted">Escanea o agrega productos para iniciar la venta.</p>
            ) : (
              <ul className="list-group list-group-flush mb-3">
                {ticket.map(({ producto, cantidad }) => (
                  <li key={producto.id} className="list-group-item px-0 d-flex justify-content-between align-items-center">
                    <div className="small">
                      <div className="fw-bold">{producto.artista} — {producto.titulo}</div>
                      <div className="text-muted">{cantidad} x {formatCLP(getPrecioEfectivo(producto))}</div>
                    </div>
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-danger"
                      onClick={() => setTicket((prev) => prev.filter((i) => i.producto.id !== producto.id))}
                    >
                      ✕
                    </button>
                  </li>
                ))}
              </ul>
            )}

            <div className="border-top pt-2 mb-3 small">
              <div className="d-flex justify-content-between">
                <span>Subtotal</span>
                <span>{formatCLP(resumen.subtotal)}</span>
              </div>
              {resumen.descuentoTotal > 0 && (
                <div className="d-flex justify-content-between text-success fw-bold">
                  <span>Promociones / Tripack</span>
                  <span>-{formatCLP(resumen.descuentoTotal)}</span>
                </div>
              )}
              <div className="d-flex justify-content-between fs-4 fw-bold mt-2">
                <span>Total a cobrar</span>
                <span>{formatCLP(resumen.total)}</span>
              </div>
            </div>

            <div className="mb-2">
              <label className="form-label small fw-bold mb-1">Cliente (opcional)</label>
              <input
                type="text"
                className="form-control form-control-sm"
                placeholder="Cliente Presencial"
                value={clienteNombre}
                onChange={(e) => setClienteNombre(e.target.value)}
              />
            </div>

            <div className="mb-3">
              <label className="form-label small fw-bold mb-1">Método de pago</label>
              <select
                className="form-select form-select-sm"
                value={metodoPago}
                onChange={(e) => setMetodoPago(e.target.value)}
              >
                <option value="TARJETA_POS">Tarjeta (Débito / Crédito)</option>
                <option value="EFECTIVO_POS">Efectivo</option>
                <option value="TRANSFERENCIA">Transferencia</option>
              </select>
            </div>

            <button
              type="button"
              className="btn gm-btn-pink w-100 fw-bold"
              disabled={ticket.length === 0}
              onClick={confirmarVenta}
            >
              Confirmar Venta Física
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
