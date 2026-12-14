import React from 'react';
import { Link } from 'react-router-dom';
import { formatCLP, getPrecioEfectivo } from '../utils/promoCalculator';

export default function ProductCard({ producto, onAddToCart }) {
  const precioEfectivo = getPrecioEfectivo(producto);
  const sinStock = (producto.stock ?? 0) <= 0;

  return (
    <article className="gm-product-card">
      <Link to={`/producto/${producto.id}`} className="text-decoration-none">
        <img
          src={producto.portadaUrl || 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=600'}
          alt={`${producto.artista} - ${producto.titulo}`}
          className="gm-product-cover"
          loading="lazy"
          onError={(e) => {
            e.currentTarget.onerror = null;
            e.currentTarget.src = 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=600';
          }}
        />
      </Link>
      <div className="p-3 d-flex flex-column flex-grow-1">
        <div className="d-flex justify-content-between align-items-center mb-1 gap-1 flex-wrap">
          <span className="badge bg-dark text-white">{producto.formato}</span>
          <span className="gm-goldmine-pill">
            {producto.condicionTipo === 'EPOCA'
              ? `Época · ${producto.condicionDisco || 'VG+'}/${producto.condicionCaratula || 'VG+'}`
              : 'Nuevo'}
          </span>
        </div>

        <Link to={`/producto/${producto.id}`} className="text-decoration-none text-dark mt-1">
          <div className="small text-muted fw-semibold">{producto.artista}</div>
          <h3 className="h6 fw-bold mb-1">{producto.titulo}</h3>
        </Link>

        <div className="small text-muted mb-2">
          {[producto.sello, producto.anio].filter(Boolean).join(' · ')}
        </div>

        <div className="mt-auto pt-2 border-top d-flex flex-wrap align-items-center justify-content-between gap-2">
          <div>
            {producto.enOferta && producto.precioOferta ? (
              <div>
                <span className="text-decoration-line-through text-muted small me-1">
                  {formatCLP(producto.precioVenta)}
                </span>
                <span className="fw-bold text-danger">{formatCLP(precioEfectivo)}</span>
              </div>
            ) : (
              <span className="fw-bold">{formatCLP(precioEfectivo)}</span>
            )}
            <div className="small text-muted">
              {sinStock ? 'Agotado' : `Stock: ${producto.stock}`}
            </div>
          </div>

          <button
            type="button"
            className="btn btn-sm gm-btn-black"
            disabled={sinStock}
            onClick={() => onAddToCart(producto)}
          >
            {sinStock ? 'Sin stock' : 'Añadir'}
          </button>
        </div>
      </div>
    </article>
  );
}
