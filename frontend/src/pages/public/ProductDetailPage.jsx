import React, { useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../../services/api';
import { FALLBACK_PRODUCTOS } from '../../data/fallbackCatalog';
import { useCart } from '../../context/CartContext';
import { formatCLP, getPrecioEfectivo } from '../../utils/promoCalculator';
import { getGoldmineInfo } from '../../utils/goldmineGrades';

export default function ProductDetailPage() {
  const { id } = useParams();
  const { addItem } = useCart();
  const [producto, setProducto] = useState(() =>
    FALLBACK_PRODUCTOS.find((p) => String(p.id) === String(id)) || null
  );
  const [added, setAdded] = useState(false);

  // Reproductor integrado de muestras de 30s
  const [tracks, setTracks] = useState([]);
  const [loadingTracks, setLoadingTracks] = useState(false);
  const [activeTrackIdx, setActiveTrackIdx] = useState(null);
  const audioRef = useRef(null);

  useEffect(() => {
    setActiveTrackIdx(null);
    setTracks([]);
    api
      .get(`/productos/${id}`)
      .then((res) => setProducto(res.data))
      .catch(() => {});

    setLoadingTracks(true);
    api
      .get(`/productos/${id}/previews`)
      .then((res) => setTracks(Array.isArray(res.data) ? res.data : []))
      .catch(() => setTracks([]))
      .finally(() => setLoadingTracks(false));
  }, [id]);

  if (!producto) {
    return (
      <main className="container py-5 text-center">
        <p>Producto no encontrado.</p>
        <Link to="/catalogo" className="btn gm-btn-black">
          Volver al catálogo
        </Link>
      </main>
    );
  }

  const precioEfectivo = getPrecioEfectivo(producto);
  const activeTrack = activeTrackIdx !== null ? tracks[activeTrackIdx] : null;

  const handleAdd = () => {
    addItem(producto, 1);
    setAdded(true);
    setTimeout(() => setAdded(false), 2000);
  };

  const togglePlayTrack = (idx) => {
    if (activeTrackIdx === idx) {
      if (audioRef.current) {
        audioRef.current.pause();
      }
      setActiveTrackIdx(null);
    } else {
      setActiveTrackIdx(idx);
    }
  };

  return (
    <main className="container py-4">
      <nav aria-label="breadcrumb" className="mb-3">
        <ol className="breadcrumb small">
          <li className="breadcrumb-item"><Link to="/">Inicio</Link></li>
          <li className="breadcrumb-item"><Link to="/catalogo">Catálogo</Link></li>
          <li className="breadcrumb-item active">{producto.titulo}</li>
        </ol>
      </nav>

      <div className="row g-4">
        <div className="col-md-5">
          <img
            src={producto.portadaUrl || 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=600'}
            alt={`${producto.artista} - ${producto.titulo}`}
            className="img-fluid rounded border w-100"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=600';
            }}
          />
          {producto.contraportadaUrl && (
            <img
              src={producto.contraportadaUrl}
              alt="Carátula / Galleta"
              className="img-fluid rounded border mt-2 w-100"
            />
          )}
        </div>

        <div className="col-md-7">
          <div className="d-flex gap-2 mb-2 flex-wrap">
            <span className="badge bg-dark">{producto.formato}</span>
            <span className="gm-badge-pink">
              {producto.condicionTipo === 'EPOCA' ? 'De época' : 'Nuevo sellado'}
            </span>
            {producto.enOferta && <span className="badge bg-danger">Oferta</span>}
          </div>

          <div className="text-muted fw-semibold">{producto.artista}</div>
          <h1 className="gm-display h2 mb-2">{producto.titulo}</h1>

          <div className="fs-3 fw-bold mb-3">
            {producto.enOferta && producto.precioOferta ? (
              <>
                <span className="text-decoration-line-through text-muted fs-5 me-2">
                  {formatCLP(producto.precioVenta)}
                </span>
                <span className="text-danger">{formatCLP(precioEfectivo)}</span>
              </>
            ) : (
              formatCLP(precioEfectivo)
            )}
          </div>

          <p className="mb-3">{producto.descripcion || 'Disponible en Aguja & Surco y tienda online.'}</p>

          {/* Escala Goldmine separada con descripción clara para clientes */}
          <div className="card bg-light border mb-3">
            <div className="card-body py-2 px-3 small">
              <div className="row g-2">
                <div className="col-12 col-sm-6">
                  <strong>Disco / Soporte (Goldmine):</strong>{' '}
                  <span className="badge bg-dark">{getGoldmineInfo(producto.condicionDisco).label}</span>
                  <div className="text-muted mt-1">{getGoldmineInfo(producto.condicionDisco).desc}</div>
                </div>
                <div className="col-12 col-sm-6">
                  <strong>Carátula (Goldmine):</strong>{' '}
                  <span className="badge bg-dark">{getGoldmineInfo(producto.condicionCaratula).label}</span>
                  <div className="text-muted mt-1">{getGoldmineInfo(producto.condicionCaratula).desc}</div>
                </div>
                <div className="col-6"><strong>Sello:</strong> {producto.sello || '—'}</div>
                <div className="col-6"><strong>País / Año:</strong> {[producto.pais, producto.anio].filter(Boolean).join(' · ') || '—'}</div>
                <div className="col-6"><strong>Catálogo / SKU:</strong> {producto.codigoCatalogo || producto.sku}</div>
                <div className="col-6"><strong>Stock disponible:</strong> {producto.stock > 0 ? `${producto.stock} unidad(es)` : 'Agotado'}</div>
              </div>
            </div>
          </div>

          {producto.condicionTipo === 'EPOCA' && (
            <div className="alert alert-info py-2 small">
              Este disco de época incluye <strong>lavado ultrasónico profesional</strong> en nuestra Clínica del Vinilo.
            </div>
          )}

          <div className="d-flex flex-wrap gap-2 mb-4">
            <button
              type="button"
              className="btn gm-btn-pink px-4"
              disabled={producto.stock <= 0}
              onClick={handleAdd}
            >
              {producto.stock <= 0 ? 'Agotado' : added ? 'Agregado al carrito ✓' : 'Agregar al carrito'}
            </button>
          </div>

          {/* Lista de canciones con reproductor integrado (sin salir de la web) */}
          {['VINILO', 'CD', 'CASSETTE', 'DCC'].includes(producto.formato) && (
            <section className="card border-dark">
              <div className="card-header bg-dark text-white d-flex justify-content-between align-items-center py-2">
                <span className="fw-bold small">Lista de canciones · Escuchar muestras (30s)</span>
                {loadingTracks && <span className="small text-secondary">Cargando muestras...</span>}
              </div>

              {activeTrack?.previewUrl && (
                <div className="p-3 bg-light border-bottom">
                  <div className="small fw-bold mb-1">
                    Reproduciendo: {activeTrack.position ? `${activeTrack.position}. ` : ''}{activeTrack.title}
                  </div>
                  <audio
                    ref={audioRef}
                    key={activeTrack.previewUrl}
                    src={activeTrack.previewUrl}
                    controls
                    autoPlay
                    className="w-100"
                    onEnded={() => setActiveTrackIdx(null)}
                  />
                </div>
              )}

              <div className="list-group list-group-flush">
                {tracks.length > 0 ? (
                  tracks.map((t, idx) => {
                    const isPlaying = activeTrackIdx === idx;
                    return (
                      <div
                        key={`${t.position}-${t.title}-${idx}`}
                        className={`list-group-item d-flex justify-content-between align-items-center gap-2 py-2 ${
                          isPlaying ? 'bg-light' : ''
                        }`}
                      >
                        <div className="small">
                          <span className="text-muted fw-bold me-2">{t.position || idx + 1}.</span>
                          <span className="fw-semibold">{t.title}</span>
                          {t.duration && <span className="text-muted ms-2">({t.duration})</span>}
                        </div>

                        {t.previewUrl ? (
                          <button
                            type="button"
                            className={`btn btn-sm ${isPlaying ? 'gm-btn-pink' : 'btn-outline-dark'} text-nowrap`}
                            onClick={() => togglePlayTrack(idx)}
                          >
                            {isPlaying ? '⏸ Pausar' : '▶ Escuchar'}
                          </button>
                        ) : (
                          <span className="badge bg-secondary">Sin muestra</span>
                        )}
                      </div>
                    );
                  })
                ) : !loadingTracks ? (
                  <div className="p-3 small text-muted">
                    {producto.tracklist ? (
                      <pre className="mb-0" style={{ whiteSpace: 'pre-wrap' }}>{producto.tracklist}</pre>
                    ) : (
                      'No se encontraron muestras disponibles para esta edición.'
                    )}
                  </div>
                ) : null}
              </div>
            </section>
          )}
        </div>
      </div>
    </main>
  );
}
