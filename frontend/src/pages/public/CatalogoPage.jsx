import React, { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../../services/api';
import { FALLBACK_PRODUCTOS } from '../../data/fallbackCatalog';
import { useCart } from '../../context/CartContext';
import ProductCard from '../../components/ProductCard';

export default function CatalogoPage({ soloOfertas = false }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const [productos, setProductos] = useState(FALLBACK_PRODUCTOS);
  const [condicionFilter, setCondicionFilter] = useState('TODOS');
  const [generoFilter, setGeneroFilter] = useState('TODOS');
  const { addItem } = useCart();

  const formatoParam = searchParams.get('formato') || 'TODOS';
  const queryParam = searchParams.get('q') || '';
  const promoParam = searchParams.get('promo') || '';

  useEffect(() => {
    const endpoint = soloOfertas ? '/productos/ofertas' : '/productos';
    api
      .get(endpoint)
      .then((res) => {
        if (Array.isArray(res.data) && res.data.length > 0) {
          setProductos(res.data);
        }
      })
      .catch(() => {});
  }, [soloOfertas]);

  const generosDisponibles = useMemo(() => {
    const set = new Set(productos.map((p) => p.genero).filter(Boolean));
    return ['TODOS', ...Array.from(set)];
  }, [productos]);

  const filtrados = useMemo(() => {
    return productos.filter((p) => {
      if (soloOfertas && !p.enOferta) return false;
      if (formatoParam !== 'TODOS' && p.formato !== formatoParam) return false;
      if (promoParam === 'tripack' && !['VINILO', 'CD'].includes(p.formato)) return false;
      if (condicionFilter !== 'TODOS' && p.condicionTipo !== condicionFilter) return false;
      if (generoFilter !== 'TODOS' && p.genero !== generoFilter) return false;
      if (queryParam) {
        const q = queryParam.toLowerCase();
        const texto = `${p.artista} ${p.titulo} ${p.genero || ''} ${p.sello || ''} ${p.sku || ''} ${p.codigoBarras || ''}`.toLowerCase();
        if (!texto.includes(q)) return false;
      }
      return true;
    });
  }, [productos, soloOfertas, formatoParam, promoParam, condicionFilter, generoFilter, queryParam]);

  const setFormato = (fmt) => {
    const next = new URLSearchParams(searchParams);
    if (fmt === 'TODOS') next.delete('formato');
    else next.set('formato', fmt);
    setSearchParams(next);
  };

  return (
    <main className="container py-4">
      <div className="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4 border-bottom pb-3">
        <div>
          <h1 className="gm-display h2 mb-1">
            {soloOfertas
              ? 'Ofertas Especiales'
              : promoParam === 'tripack'
              ? 'Arma tu Tripack (Vinilos -$10.000 / CDs -$7.500)'
              : 'Catálogo Aguja & Surco'}
          </h1>
          <p className="text-muted small mb-0">
            {filtrados.length} resultados disponibles · Stock sincronizado en tiempo real con tienda física
          </p>
        </div>

        <div className="d-flex flex-wrap gap-2">
          {['TODOS', 'VINILO', 'CD', 'CASSETTE', 'ACCESORIO'].map((fmt) => (
            <button
              key={fmt}
              type="button"
              className={`btn btn-sm ${formatoParam === fmt ? 'gm-btn-pink' : 'btn-outline-dark'}`}
              onClick={() => setFormato(fmt)}
            >
              {fmt === 'TODOS' ? 'Todos' : fmt}
            </button>
          ))}
        </div>
      </div>

      {/* Filtros adicionales */}
      <div className="row g-2 mb-4 align-items-center bg-light p-3 rounded border">
        <div className="col-md-4">
          <label htmlFor="condicionSelect" className="form-label small fw-bold mb-1">
            Condición
          </label>
          <select
            id="condicionSelect"
            className="form-select form-select-sm"
            value={condicionFilter}
            onChange={(e) => setCondicionFilter(e.target.value)}
          >
            <option value="TODOS">Nuevos y De época</option>
            <option value="NUEVO">Solo Nuevos</option>
            <option value="EPOCA">Solo De época (Usados)</option>
          </select>
        </div>
        <div className="col-md-4">
          <label htmlFor="generoSelect" className="form-label small fw-bold mb-1">
            Género musical
          </label>
          <select
            id="generoSelect"
            className="form-select form-select-sm"
            value={generoFilter}
            onChange={(e) => setGeneroFilter(e.target.value)}
          >
            {generosDisponibles.map((g) => (
              <option key={g} value={g}>
                {g === 'TODOS' ? 'Todos los géneros' : g}
              </option>
            ))}
          </select>
        </div>
        <div className="col-md-4">
          <label htmlFor="qFilter" className="form-label small fw-bold mb-1">
            Filtro rápido
          </label>
          <input
            id="qFilter"
            type="text"
            className="form-control form-control-sm"
            placeholder="Artista, álbum, sello..."
            value={queryParam}
            onChange={(e) => {
              const next = new URLSearchParams(searchParams);
              if (e.target.value) next.set('q', e.target.value);
              else next.delete('q');
              setSearchParams(next);
            }}
          />
        </div>
      </div>

      {filtrados.length === 0 ? (
        <div className="alert alert-secondary text-center py-5">
          No encontramos discos con los filtros seleccionados. Prueba limpiando tu búsqueda.
        </div>
      ) : (
        <div className="row g-3">
          {filtrados.map((p) => (
            <div key={p.id} className="col-6 col-md-4 col-lg-3">
              <ProductCard producto={p} onAddToCart={(prod) => addItem(prod, 1)} />
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
