import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import { FALLBACK_PRODUCTOS } from '../../data/fallbackCatalog';
import { useCart } from '../../context/CartContext';
import ProductCard from '../../components/ProductCard';
import { formatCLP, getPrecioEfectivo } from '../../utils/promoCalculator';

export default function HomePage() {
  const [productos, setProductos] = useState(FALLBACK_PRODUCTOS);
  const { addItem } = useCart();

  useEffect(() => {
    api
      .get('/productos')
      .then((res) => {
        if (Array.isArray(res.data) && res.data.length > 0) {
          setProductos(res.data);
        }
      })
      .catch(() => { });
  }, []);

  const vinilosDisponibles = productos.filter((p) => p.formato === 'VINILO' && p.stock > 0);
  const tripackSugerido = vinilosDisponibles.slice(0, 3);
  const totalTripackBruto = tripackSugerido.reduce((s, p) => s + getPrecioEfectivo(p), 0);
  const totalTripackFinal = Math.max(0, totalTripackBruto - 10000);

  const handleAgregarTripack = () => {
    tripackSugerido.forEach((p) => addItem(p, 1));
  };

  return (
    <main>
      {/* Hero Split estilo Global Music */}
      <section className="gm-hero py-4 py-lg-5">
        <div className="container">
          <div className="row g-4 align-items-stretch">
            <div className="col-lg-6">
              <div className="gm-hero-media h-100 p-4 p-lg-5 d-flex flex-column justify-content-between"
                style={{
                  backgroundImage:
                    'linear-gradient(180deg, rgba(12,12,12,0.45) 0%, rgba(12,12,12,0.92) 100%), url("https://images.unsplash.com/photo-1483412033650-1015ddeb83d1?w=1000")',
                  backgroundSize: 'cover',
                  backgroundPosition: 'center'
                }}>
                <div>
                  <span className="gm-badge-pink mb-3 d-inline-block">PROVIDENCIA · AV. LOS CEREZOS 1420, LOCAL 4</span>
                  <h1 className="gm-display gm-hero-title text-white mb-3">NO ES SOLO MÚSICA </h1>
                  <p className="text-light mb-4">
                    Vinilos nuevos y de época lavados ultrasónicamente, CDs, cassettes y accesorios para tu tornamesa.
                    Armando cultura musical desde Santiago.
                  </p>
                </div>
                <div className="d-flex flex-wrap gap-2">
                  <Link to="/catalogo?formato=VINILO" className="btn gm-btn-pink px-4">
                    Explorar Vinilos
                  </Link>
                  <Link to="/clinica" className="btn btn-outline-light px-4">
                    Clínica del Vinilo
                  </Link>
                </div>
              </div>
            </div>

            <div className="col-lg-6">
              <div className="gm-tripack-card p-4 h-100 d-flex flex-column justify-content-between">
                <div>
                  <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
                    <span className="gm-badge-pink">TRIPACK DEL DÍA · 3 VINILOS</span>
                    <span className="fw-bold text-success small">Ahorras $10.000 + Envío gratis</span>
                  </div>
                  <h2 className="h4 fw-bold mb-3">Selección curada para tu tornamesa</h2>

                  {tripackSugerido.length > 0 ? (
                    <div className="row g-2 mb-3">
                      {tripackSugerido.map((v) => (
                        <div key={v.id} className="col-12 col-sm-4">
                          <div className="border rounded p-2 h-100 bg-light d-flex d-sm-block align-items-center gap-2">
                            <img
                              src={v.portadaUrl}
                              alt={v.titulo}
                              className="rounded mb-sm-2 gm-tripack-thumb"
                            />
                            <div className="min-w-0">
                              <div className="small fw-bold text-truncate">{v.artista}</div>
                              <div className="small text-muted text-truncate">{v.titulo}</div>
                              <div className="small fw-semibold mt-1">{formatCLP(getPrecioEfectivo(v))}</div>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="alert alert-light border small text-muted mb-3">
                      Aún no hay vinilos ingresados en el catálogo. Escanea tus discos desde <strong>Panel Admin → Inventario &amp; Discogs</strong> para activar el Tripack del día.
                    </div>
                  )}
                </div>

                <div className="border-top pt-3 d-flex flex-wrap align-items-center justify-content-between gap-2">
                  <div>
                    <span className="text-decoration-line-through text-muted me-2">
                      {formatCLP(totalTripackBruto)}
                    </span>
                    <span className="fs-4 fw-bold">{formatCLP(totalTripackFinal)}</span>
                    <div className="small text-muted">O arma tu propio Tripack mezclando 3 vinilos en el catálogo</div>
                  </div>
                  <button
                    type="button"
                    className="btn gm-btn-black px-4 w-100 w-sm-auto"
                    onClick={handleAgregarTripack}
                    disabled={tripackSugerido.length < 3}
                  >
                    Agregar los 3 al carrito
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Accesos por Categoría */}
      <section className="py-5">
        <div className="container">
          <div className="d-flex justify-content-between align-items-end mb-3">
            <h2 className="gm-display h3 mb-0">Categorías</h2>
            <Link to="/catalogo" className="text-dark fw-semibold small">
              Ver todo el catálogo →
            </Link>
          </div>
          <div className="row g-3">
            {[
              { label: 'Vinilos', to: '/catalogo?formato=VINILO', desc: 'Nuevos sellados y de época Goldmine' },
              { label: 'CDs', to: '/catalogo?formato=CD', desc: 'Tripack 3 CDs -$7.500' },
              { label: 'Cassettes', to: '/catalogo?formato=CASSETTE', desc: 'Cassettes de época probados' },
              { label: 'Accesorios', to: '/catalogo?formato=ACCESORIO', desc: 'Agujas, cepillos, fundas y repuestos' }
            ].map((c) => (
              <div key={c.label} className="col-6 col-md-3">
                <Link to={c.to} className="text-decoration-none text-dark">
                  <div className="p-3 border rounded bg-light h-100">
                    <h3 className="h5 gm-condensed fw-bold mb-1">{c.label}</h3>
                    <p className="small text-muted mb-0">{c.desc}</p>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Destacados */}
      <section className="py-4 bg-light border-top border-bottom">
        <div className="container">
          <div className="d-flex justify-content-between align-items-center mb-3">
            <h2 className="gm-display h3 mb-0">Recomendados en tienda</h2>
            <Link to="/ofertas" className="btn btn-sm gm-btn-pink">
              Ver Ofertas
            </Link>
          </div>
          {productos.length === 0 ? (
            <div className="alert alert-light border text-center py-4 small text-muted">
              El catálogo está limpio y listo para recibir tus discos reales desde <strong>Panel Admin → Inventario &amp; Discogs</strong>.
            </div>
          ) : (
            <div className="row g-3">
              {productos.slice(0, 8).map((p) => (
                <div key={p.id} className="col-6 col-md-4 col-lg-3">
                  <ProductCard producto={p} onAddToCart={(prod) => addItem(prod, 1)} />
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Clínica del Vinilo */}
      <section className="py-5">
        <div className="container">
          <div className="row g-4 align-items-center">
            <div className="col-lg-6">
              <span className="gm-badge-pink mb-2 d-inline-block">CLÍNICA DEL VINILO</span>
              <h2 className="gm-display h2 mb-3">Lavado ultrasónico profesional</h2>
              <p className="text-muted">
                Cada vinilo de época que entra a Aguja &amp; Surco pasa por limpieza ultrasónica para recuperar rango
                dinámico y eliminar estática. También ofrecemos el servicio para tu colección personal en tienda.
              </p>
              <Link to="/clinica" className="btn gm-btn-black">
                Ver tarifas y diagnóstico →
              </Link>
            </div>
            <div className="col-lg-6">
              <div className="card border-dark bg-light p-4">
                <h3 className="h5 fw-bold mb-3">Tarifas de Lavado Ultrasónico</h3>
                <div className="d-flex justify-content-between align-items-center border-bottom pb-2 mb-2">
                  <div>
                    <div className="fw-bold">Pack 4 Vinilos</div>
                    <div className="small text-muted">Limpieza profunda + secado seguro</div>
                  </div>
                  <span className="fw-bold fs-5">$9.990</span>
                </div>
                <div className="d-flex justify-content-between align-items-center">
                  <div>
                    <div className="fw-bold">Pack 8 Vinilos</div>
                    <div className="small text-muted">Ideal para restaurar tu colección</div>
                  </div>
                  <span className="fw-bold fs-5">$15.980</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
