import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { formatCLP, formatMilesCL, parseMilesCL } from '../../utils/promoCalculator';
import { GOLDMINE_GRADES } from '../../utils/goldmineGrades';

const EMPTY_FORM = {
  sku: '',
  codigoBarras: '',
  codigoCatalogo: '',
  artista: '',
  titulo: '',
  formato: 'VINILO',
  anio: '',
  sello: '',
  pais: '',
  genero: '',
  estilo: '',
  condicionTipo: 'NUEVO',
  condicionDisco: 'M',
  condicionCaratula: 'M',
  precioCompra: 0,
  precioVenta: 0,
  precioOferta: '',
  enOferta: false,
  stock: 1,
  stockMinimo: 1,
  ubicacion: '',
  portadaUrl: '',
  descripcion: '',
  tracklist: '',
  discogsReleaseId: null,
  destacado: false,
  activo: true,
  categoriaId: 1
};

export default function AdminProductosPage() {
  const { isAdmin } = useAuth();
  const [productos, setProductos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [soloCriticos, setSoloCriticos] = useState(false);
  const [filtroLista, setFiltroLista] = useState('');
  const [pagina, setPagina] = useState(1);
  const POR_PAGINA = 10;

  // Discogs + Escáner + Buscador por texto
  const [eanInput, setEanInput] = useState('');
  const [textQuery, setTextQuery] = useState('');
  const [discogsMsg, setDiscogsMsg] = useState('');
  const [ediciones, setEdiciones] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [detalleProducto, setDetalleProducto] = useState(null);
  const [msg, setMsg] = useState('');

  const cargar = () => {
    const endpoint = soloCriticos ? '/admin/productos/criticos' : '/admin/productos';
    api.get(endpoint).then((res) => setProductos(res.data || [])).catch(() => {});
    api.get('/categorias').then((res) => setCategorias(res.data || [])).catch(() => {});
  };

  useEffect(() => {
    setPagina(1);
    cargar();
  }, [soloCriticos]);

  const productosFiltrados = productos.filter((p) => {
    if (!filtroLista.trim()) return true;
    const q = filtroLista.toLowerCase();
    return `${p.sku || ''} ${p.codigoBarras || ''} ${p.artista || ''} ${p.titulo || ''} ${p.sello || ''}`
      .toLowerCase()
      .includes(q);
  });
  const totalPaginas = Math.max(1, Math.ceil(productosFiltrados.length / POR_PAGINA));
  const paginaActual = Math.min(pagina, totalPaginas);
  const productosVisibles = productosFiltrados.slice(
    (paginaActual - 1) * POR_PAGINA,
    paginaActual * POR_PAGINA
  );

  const consultarDiscogs = async (e) => {
    e.preventDefault();
    if (!eanInput.trim()) return;
    setDiscogsMsg('Consultando Discogs por código de barras...');
    setEdiciones([]);
    try {
      const res = await api.get(`/discogs/barcode/${encodeURIComponent(eanInput.trim())}`);
      setDiscogsMsg(res.data.mensaje);
      setEdiciones(res.data.ediciones || []);
      setForm((prev) => ({ ...prev, codigoBarras: eanInput.trim() }));
    } catch {
      setDiscogsMsg('No se pudo consultar Discogs. Prueba buscando por texto o ingresa manualmente.');
    }
  };

  const buscarDiscogsPorTexto = async (e) => {
    e.preventDefault();
    if (!textQuery.trim()) return;
    setDiscogsMsg('Buscando en Discogs por artista / álbum...');
    setEdiciones([]);
    try {
      const res = await api.get(`/discogs/search?q=${encodeURIComponent(textQuery.trim())}`);
      setDiscogsMsg(res.data.mensaje);
      setEdiciones(res.data.ediciones || []);
    } catch {
      setDiscogsMsg('No se pudo buscar en Discogs en este momento. Continúa con ingreso manual.');
    }
  };

  const seleccionarEdicion = async (ed) => {
    setForm((prev) => ({
      ...prev,
      sku: prev.sku || `GM-${ed.releaseId || Date.now()}`,
      codigoBarras: ed.codigoBarras || prev.codigoBarras,
      codigoCatalogo: ed.codigoCatalogo || '',
      artista: ed.artista || '',
      titulo: ed.titulo || '',
      formato: ed.formato?.toUpperCase().includes('CD')
        ? 'CD'
        : ed.formato?.toUpperCase().includes('CASSETTE')
        ? 'CASSETTE'
        : 'VINILO',
      anio: ed.anio || '',
      sello: ed.sello || '',
      pais: ed.pais || '',
      genero: ed.genero || '',
      estilo: ed.estilo || '',
      portadaUrl: ed.portadaUrl || '',
      discogsReleaseId: ed.releaseId || null
    }));
    setEdiciones([]);

    if (ed.releaseId) {
      setDiscogsMsg('Obteniendo portada en alta calidad y lista de canciones desde Discogs...');
      try {
        const det = await api.get(`/discogs/release/${ed.releaseId}`);
        setForm((prev) => ({
          ...prev,
          tracklist: det.data?.tracklist || prev.tracklist,
          portadaUrl: det.data?.portadaUrl || prev.portadaUrl
        }));
        const countTracks = det.data?.tracks?.length || 0;
        setDiscogsMsg(
          `Edición cargada con portada HD${countTracks > 0 ? ` y ${countTracks} canciones` : ''} desde Discogs.`
        );
      } catch {
        setDiscogsMsg('Edición cargada (no se pudo obtener el detalle completo).');
      }
    }
  };

  const guardarProducto = async (e) => {
    e.preventDefault();
    setMsg('');
    try {
      const payload = {
        ...form,
        anio: form.anio ? Number(form.anio) : null,
        precioCompra: Number(form.precioCompra || 0),
        precioVenta: Number(form.precioVenta),
        precioOferta: form.precioOferta ? Number(form.precioOferta) : null,
        stock: Number(form.stock),
        stockMinimo: Number(form.stockMinimo || 1),
        categoriaId: Number(form.categoriaId)
      };
      if (editingId) {
        await api.put(`/admin/productos/${editingId}`, payload);
        setMsg('Producto actualizado correctamente.');
      } else {
        await api.post('/admin/productos', payload);
        setMsg('Producto creado en inventario.');
      }
      setForm(EMPTY_FORM);
      setEditingId(null);
      cargar();
    } catch (err) {
      setMsg(err.response?.data?.message || 'Error al guardar producto.');
    }
  };

  const registrarMovimiento = async (productoId, tipo) => {
    const cant = Number(prompt(`Cantidad para ${tipo}:`, '1'));
    if (!cant) return;
    const motivo = prompt('Motivo:', tipo) || tipo;
    try {
      await api.post('/admin/movimientos', { productoId, tipo, cantidad: cant, motivo });
      cargar();
    } catch (err) {
      alert(err.response?.data?.message || 'No se pudo registrar movimiento');
    }
  };

  return (
    <div>
      <div className="d-flex justify-content-between align-items-center mb-3 flex-wrap gap-2">
        <h1 className="h3 fw-bold mb-0">Inventario &amp; Discogs API</h1>
        <div className="form-check form-switch">
          <input
            id="criticosSwitch"
            type="checkbox"
            className="form-check-input"
            checked={soloCriticos}
            onChange={(e) => setSoloCriticos(e.target.checked)}
          />
          <label htmlFor="criticosSwitch" className="form-check-label small fw-bold">
            Solo productos críticos (bajo stock / agotados)
          </label>
        </div>
      </div>

      {isAdmin && (
        <div className="card p-3 border-0 shadow-sm mb-4">
          <h2 className="h6 fw-bold mb-2">1. Buscar en Discogs (por código de barras o por nombre)</h2>
          <div className="row g-2 mb-2">
            <div className="col-lg-6">
              <form onSubmit={consultarDiscogs} className="d-flex gap-2">
                <input
                  type="text"
                  className="form-control form-control-sm"
                  placeholder="Escanear o escribir código EAN/UPC..."
                  value={eanInput}
                  onChange={(e) => setEanInput(e.target.value)}
                />
                <button type="submit" className="btn btn-sm gm-btn-pink text-nowrap">
                  Buscar EAN
                </button>
              </form>
            </div>
            <div className="col-lg-6">
              <form onSubmit={buscarDiscogsPorTexto} className="d-flex gap-2">
                <input
                  type="text"
                  className="form-control form-control-sm"
                  placeholder="Sin código: buscar por artista, álbum o catálogo..."
                  value={textQuery}
                  onChange={(e) => setTextQuery(e.target.value)}
                />
                <button type="submit" className="btn btn-sm gm-btn-black text-nowrap">
                  Buscar texto
                </button>
              </form>
            </div>
          </div>
          {discogsMsg && <div className="small text-muted mb-2">{discogsMsg}</div>}

          {ediciones.length > 0 && (
            <div className="list-group mb-3">
              {ediciones.map((ed) => (
                <button
                  key={ed.releaseId}
                  type="button"
                  className="list-group-item list-group-item-action d-flex flex-wrap justify-content-between align-items-center gap-2 small"
                  onClick={() => seleccionarEdicion(ed)}
                >
                  <div className="d-flex align-items-center gap-2">
                    {ed.portadaUrl && (
                      <img
                        src={ed.portadaUrl}
                        alt={ed.titulo}
                        className="rounded border flex-shrink-0"
                        style={{ width: 44, height: 44, objectFit: 'cover' }}
                      />
                    )}
                    <span>
                      <strong>{ed.artista} — {ed.titulo}</strong> ({ed.anio || 's/a'}) · {ed.sello} · {ed.pais} [{ed.codigoCatalogo || 's/cat'}]
                    </span>
                  </div>
                  <span className={`badge ${ed.yaExisteEnInventario ? 'bg-warning text-dark' : 'bg-dark'}`}>
                    {ed.yaExisteEnInventario ? 'Ya existe en inventario' : 'Seleccionar'}
                  </span>
                </button>
              ))}
            </div>
          )}

          <h2 className="h6 fw-bold mt-2 mb-2">2. {editingId ? 'Editar producto' : 'Ingreso / Edición comercial'}</h2>
          {msg && <div className="alert alert-info py-2 small">{msg}</div>}
          <form onSubmit={guardarProducto} className="row g-2">
            {/* Vista previa de portada y URL editable */}
            <div className="col-12 mb-2">
              <div className="d-flex flex-wrap align-items-center gap-3 p-2 bg-light rounded border">
                <img
                  src={form.portadaUrl || 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=300'}
                  alt="Vista previa portada"
                  className="rounded border flex-shrink-0"
                  style={{ width: 88, height: 88, objectFit: 'cover' }}
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=300';
                  }}
                />
                <div className="flex-grow-1" style={{ minWidth: 220 }}>
                  <label htmlFor="prodPortadaUrl" className="form-label small fw-semibold mb-1">
                    Imagen de portada (se carga en HD desde Discogs o puedes pegar una URL mejor)
                  </label>
                  <input
                    id="prodPortadaUrl"
                    type="url"
                    className="form-control form-control-sm"
                    placeholder="https://..."
                    value={form.portadaUrl || ''}
                    onChange={(e) => setForm({ ...form, portadaUrl: e.target.value })}
                  />
                </div>
              </div>
            </div>
            <div className="col-md-2">
              <input className="form-control form-control-sm" placeholder="SKU *" required value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} />
            </div>
            <div className="col-md-3">
              <input className="form-control form-control-sm" placeholder="Artista *" required value={form.artista} onChange={(e) => setForm({ ...form, artista: e.target.value })} />
            </div>
            <div className="col-md-3">
              <input className="form-control form-control-sm" placeholder="Álbum / Título *" required value={form.titulo} onChange={(e) => setForm({ ...form, titulo: e.target.value })} />
            </div>
            <div className="col-md-2">
              <select className="form-select form-select-sm" value={form.formato} onChange={(e) => setForm({ ...form, formato: e.target.value })}>
                <option value="VINILO">VINILO</option>
                <option value="CD">CD</option>
                <option value="CASSETTE">CASSETTE</option>
                <option value="ACCESORIO">ACCESORIO</option>
                <option value="SERVICIO">SERVICIO</option>
              </select>
            </div>
            <div className="col-md-2">
              <select className="form-select form-select-sm" value={form.categoriaId} onChange={(e) => setForm({ ...form, categoriaId: e.target.value })}>
                {categorias.map((c) => <option key={c.id} value={c.id}>{c.nombre}</option>)}
              </select>
            </div>

            <div className="col-md-2">
              <label htmlFor="prodCondTipo" className="form-label small fw-semibold mb-1">Condición</label>
              <select
                id="prodCondTipo"
                className="form-select form-select-sm"
                value={form.condicionTipo}
                onChange={(e) => {
                  const nextTipo = e.target.value;
                  setForm({
                    ...form,
                    condicionTipo: nextTipo,
                    condicionDisco: nextTipo === 'NUEVO' ? 'M' : (form.condicionDisco === 'M' ? 'VG+' : form.condicionDisco),
                    condicionCaratula: nextTipo === 'NUEVO' ? 'M' : (form.condicionCaratula === 'M' ? 'VG+' : form.condicionCaratula)
                  });
                }}
              >
                <option value="NUEVO">NUEVO</option>
                <option value="EPOCA">DE ÉPOCA (Usado)</option>
              </select>
            </div>
            <div className="col-md-5">
              <label htmlFor="prodGoldmineDisco" className="form-label small fw-semibold mb-1">
                Goldmine Disco {form.condicionTipo !== 'EPOCA' && <span className="text-muted fw-normal">(solo De época)</span>}
              </label>
              <select
                id="prodGoldmineDisco"
                className="form-select form-select-sm"
                disabled={form.condicionTipo !== 'EPOCA'}
                value={form.condicionDisco}
                onChange={(e) => setForm({ ...form, condicionDisco: e.target.value })}
              >
                {GOLDMINE_GRADES.map((g) => (
                  <option key={g.code} value={g.code}>
                    {g.label} — {g.desc}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-md-5">
              <label htmlFor="prodGoldmineCaratula" className="form-label small fw-semibold mb-1">
                Goldmine Carátula {form.condicionTipo !== 'EPOCA' && <span className="text-muted fw-normal">(solo De época)</span>}
              </label>
              <select
                id="prodGoldmineCaratula"
                className="form-select form-select-sm"
                disabled={form.condicionTipo !== 'EPOCA'}
                value={form.condicionCaratula}
                onChange={(e) => setForm({ ...form, condicionCaratula: e.target.value })}
              >
                {GOLDMINE_GRADES.map((g) => (
                  <option key={g.code} value={g.code}>
                    {g.label} — {g.desc}
                  </option>
                ))}
              </select>
            </div>
            <div className="col-md-4">
              <label htmlFor="prodPrecio" className="form-label small fw-semibold mb-1">Precio Venta (CLP) *</label>
              <div className="input-group input-group-sm">
                <span className="input-group-text fw-bold">$</span>
                <input
                  id="prodPrecio"
                  type="text"
                  inputMode="numeric"
                  className="form-control"
                  placeholder="Ej. 34.990"
                  required
                  value={form.precioVenta ? formatMilesCL(form.precioVenta) : ''}
                  onChange={(e) => setForm({ ...form, precioVenta: parseMilesCL(e.target.value) })}
                />
              </div>
            </div>
            <div className="col-md-4">
              <label htmlFor="prodStock" className="form-label small fw-semibold mb-1">Stock *</label>
              <input id="prodStock" type="number" className="form-control form-control-sm" placeholder="Stock *" required value={form.stock} onChange={(e) => setForm({ ...form, stock: e.target.value })} />
            </div>
            <div className="col-12">
              <label htmlFor="prodTracklist" className="form-label small fw-semibold mb-1">
                Lista de canciones (se autocompleta desde Discogs, una por línea)
              </label>
              <textarea
                id="prodTracklist"
                rows={3}
                className="form-control form-control-sm"
                placeholder="Ej.&#10;A1. Take On Me (3:46)&#10;A2. Hunting High and Low (3:45)"
                value={form.tracklist || ''}
                onChange={(e) => setForm({ ...form, tracklist: e.target.value })}
              />
            </div>
            <div className="col-md-4 d-flex align-items-end">
              <button type="submit" className="btn btn-sm gm-btn-black w-100">
                {editingId ? 'Guardar cambios' : 'Guardar producto'}
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="bg-white rounded shadow-sm p-3">
        <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
          <div className="small fw-bold">
            Inventario ({productosFiltrados.length} {productosFiltrados.length === 1 ? 'producto' : 'productos'})
          </div>
          <input
            type="search"
            className="form-control form-control-sm"
            style={{ maxWidth: 300 }}
            placeholder="Filtrar lista por artista, álbum o SKU..."
            value={filtroLista}
            onChange={(e) => {
              setFiltroLista(e.target.value);
              setPagina(1);
            }}
          />
        </div>

        <div className="table-responsive gm-scroll-list">
          <table className="table table-sm table-hover align-middle mb-0">
            <thead className="table-dark">
              <tr>
                <th>SKU / EAN</th>
                <th>Artista &amp; Título</th>
                <th>Formato / Condición</th>
                <th>Precio</th>
                <th>Stock</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {productosVisibles.map((p) => (
                <tr key={p.id}>
                  <td className="small">
                    <div className="fw-bold">{p.sku}</div>
                    <div className="text-muted">{p.codigoBarras || '—'}</div>
                  </td>
                  <td className="small">
                    <div className="fw-bold">{p.artista} — {p.titulo}</div>
                    <div className="text-muted">{p.sello} {p.anio ? `(${p.anio})` : ''}</div>
                  </td>
                  <td className="small">
                    <span className="badge bg-dark me-1">{p.formato}</span>
                    <span>{p.condicionTipo === 'EPOCA' ? `${p.condicionDisco}/${p.condicionCaratula}` : 'Nuevo'}</span>
                  </td>
                  <td className="small fw-bold">{formatCLP(p.precioVenta)}</td>
                  <td>
                    <span className={`badge ${p.stock <= 0 ? 'bg-danger' : p.stock <= p.stockMinimo ? 'bg-warning text-dark' : 'bg-success'}`}>
                      {p.stock}
                    </span>
                  </td>
                  <td className="d-flex gap-1 flex-wrap">
                    <button
                      type="button"
                      className="btn btn-sm btn-outline-info"
                      onClick={() => setDetalleProducto(p)}
                    >
                      Ver detalle
                    </button>
                    {isAdmin && (
                      <>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-dark"
                          onClick={() => {
                            setEditingId(p.id);
                            setForm({ ...p, categoriaId: p.categoria?.id || 1 });
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-success"
                          onClick={() => registrarMovimiento(p.id, 'INGRESO')}
                        >
                          +Stock
                        </button>
                        <button
                          type="button"
                          className="btn btn-sm btn-outline-warning"
                          onClick={() => registrarMovimiento(p.id, 'AJUSTE')}
                        >
                          Ajuste
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
              {productosVisibles.length === 0 && (
                <tr>
                  <td colSpan={6} className="text-center small text-muted py-4">
                    No hay productos que coincidan con el filtro.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {totalPaginas > 1 && (
          <div className="d-flex justify-content-between align-items-center mt-3 pt-2 border-top small">
            <span className="text-muted">
              Página {paginaActual} de {totalPaginas}
            </span>
            <div className="d-flex gap-2">
              <button
                type="button"
                className="btn btn-sm btn-outline-dark"
                disabled={paginaActual <= 1}
                onClick={() => setPagina((prev) => Math.max(1, prev - 1))}
              >
                ← Anterior
              </button>
              <button
                type="button"
                className="btn btn-sm btn-outline-dark"
                disabled={paginaActual >= totalPaginas}
                onClick={() => setPagina((prev) => Math.min(totalPaginas, prev + 1))}
              >
                Siguiente →
              </button>
            </div>
          </div>
        )}
      </div>

      {detalleProducto && (
        <div className="card p-3 border-dark shadow-sm mt-4">
          <div className="d-flex justify-content-between align-items-center mb-2">
            <h2 className="h5 fw-bold mb-0">
              Detalle de Producto: {detalleProducto.artista} — {detalleProducto.titulo}
            </h2>
            <button type="button" className="btn btn-sm btn-outline-secondary" onClick={() => setDetalleProducto(null)}>
              Cerrar
            </button>
          </div>
          <div className="row g-2 small">
            <div className="col-md-4"><strong>SKU:</strong> {detalleProducto.sku}</div>
            <div className="col-md-4"><strong>EAN/UPC:</strong> {detalleProducto.codigoBarras || '—'}</div>
            <div className="col-md-4"><strong>Catálogo:</strong> {detalleProducto.codigoCatalogo || '—'}</div>
            <div className="col-md-4"><strong>Formato:</strong> {detalleProducto.formato}</div>
            <div className="col-md-4"><strong>Sello / País / Año:</strong> {[detalleProducto.sello, detalleProducto.pais, detalleProducto.anio].filter(Boolean).join(' · ') || '—'}</div>
            <div className="col-md-4"><strong>Goldmine (Disco / Carátula):</strong> {detalleProducto.condicionDisco} / {detalleProducto.condicionCaratula}</div>
            <div className="col-md-4"><strong>Precio Venta:</strong> {formatCLP(detalleProducto.precioVenta)}</div>
            <div className="col-md-4"><strong>Stock / Mínimo:</strong> {detalleProducto.stock} / {detalleProducto.stockMinimo}</div>
            <div className="col-md-4"><strong>Ubicación en tienda:</strong> {detalleProducto.ubicacion || '—'}</div>
          </div>
        </div>
      )}
    </div>
  );
}
