import React, { useEffect, useState } from 'react';
import api from '../../services/api';
import { FALLBACK_CATEGORIAS, FALLBACK_PRODUCTOS } from '../../data/fallbackCatalog';
import { useCart } from '../../context/CartContext';
import ProductCard from '../../components/ProductCard';

export default function CategoriasPage() {
  const [categorias, setCategorias] = useState(FALLBACK_CATEGORIAS);
  const [productos, setProductos] = useState(FALLBACK_PRODUCTOS);
  const [selectedId, setSelectedId] = useState(FALLBACK_CATEGORIAS[0].id);
  const { addItem } = useCart();

  useEffect(() => {
    api
      .get('/categorias')
      .then((res) => {
        if (Array.isArray(res.data) && res.data.length > 0) {
          setCategorias(res.data);
          setSelectedId(res.data[0].id);
        }
      })
      .catch(() => {});

    api
      .get('/productos')
      .then((res) => {
        if (Array.isArray(res.data) && res.data.length > 0) {
          setProductos(res.data);
        }
      })
      .catch(() => {});
  }, []);

  const activa = categorias.find((c) => c.id === selectedId) || categorias[0];
  const filtrados = productos.filter((p) => p.categoria?.id === selectedId);

  return (
    <main className="container py-4">
      <h1 className="gm-display h2 mb-2">Categorías</h1>
      <p className="text-muted small mb-4">
        Selecciona una categoría para explorar los discos, accesorios o servicios disponibles.
      </p>

      <div className="row g-3 mb-4">
        {categorias.map((c) => (
          <div key={c.id} className="col-6 col-md-4 col-lg">
            <button
              type="button"
              onClick={() => setSelectedId(c.id)}
              className={`w-100 text-start p-3 rounded border h-100 overflow-hidden text-break ${
                selectedId === c.id ? 'bg-dark text-white border-dark' : 'bg-light text-dark'
              }`}
            >
              <div className="gm-condensed fw-bold fs-5">{c.nombre}</div>
              <div className={`small ${selectedId === c.id ? 'text-light' : 'text-muted'}`}>
                {c.descripcion || 'Ver productos'}
              </div>
            </button>
          </div>
        ))}
      </div>

      <section>
        <div className="d-flex justify-content-between align-items-center mb-3 border-bottom pb-2">
          <h2 className="h4 fw-bold mb-0">{activa?.nombre}</h2>
          <span className="badge bg-dark">{filtrados.length} producto(s)</span>
        </div>

        {filtrados.length === 0 ? (
          <div className="alert alert-secondary">No hay productos registrados en esta categoría.</div>
        ) : (
          <div className="row g-3">
            {filtrados.map((p) => (
              <div key={p.id} className="col-6 col-md-4 col-lg-3">
                <ProductCard producto={p} onAddToCart={(prod) => addItem(prod, 1)} />
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
