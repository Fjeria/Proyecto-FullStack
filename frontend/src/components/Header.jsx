import React, { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { formatCLP } from '../utils/promoCalculator';
import { CartIcon, InstagramIcon, SearchIcon, VinylIcon, WhatsAppIcon } from './Icons';

export default function Header() {
  const { user, canAccessAdmin, logout } = useAuth();
  const { totalItems, resumen } = useCart();
  const [search, setSearch] = useState('');
  const navigate = useNavigate();

  const handleSearch = (e) => {
    e.preventDefault();
    const q = search.trim();
    navigate(q ? `/catalogo?q=${encodeURIComponent(q)}` : '/catalogo');
  };

  return (
    <header className="gm-sticky-desktop no-print">
      <div className="gm-header-top py-2">
        <div className="container d-flex flex-wrap align-items-center justify-content-between gap-2">
          <Link to="/" className="gm-logo order-1">
            <VinylIcon size={22} />
            <span>AGUJA &amp; SURCO®</span>
          </Link>

          <form
            onSubmit={handleSearch}
            className="d-flex flex-grow-1 mx-lg-4 gm-search-form order-3 order-lg-2"
            role="search"
          >
            <input
              type="search"
              className="form-control form-control-sm bg-dark text-white border-secondary"
              style={{ minWidth: 0 }}
              placeholder="Buscar artista, álbum, género o código..."
              aria-label="Buscar discos"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button type="submit" className="btn btn-sm gm-btn-pink ms-2 d-inline-flex align-items-center gap-1 flex-shrink-0 text-nowrap">
              <SearchIcon size={15} />
              <span className="d-none d-sm-inline">Buscar</span>
            </button>
          </form>

          <div className="d-flex align-items-center gap-2 flex-wrap order-2 order-lg-3">
            <a
              href="https://www.instagram.com/agujaysurco.demo/"
              target="_blank"
              rel="noreferrer"
              aria-label="Instagram @agujaysurco.demo"
              title="Instagram @agujaysurco.demo"
              className="btn btn-sm btn-outline-light d-inline-flex align-items-center justify-content-center p-1 px-2"
            >
              <InstagramIcon size={17} />
            </a>
            <a
              href="https://wa.me/56955501234"
              target="_blank"
              rel="noreferrer"
              aria-label="WhatsApp +56 9 5550 1234"
              title="WhatsApp +56 9 5550 1234"
              className="btn btn-sm btn-outline-success d-inline-flex align-items-center justify-content-center p-1 px-2"
            >
              <WhatsAppIcon size={17} />
            </a>

            {user ? (
              <div className="d-flex align-items-center gap-1 gap-sm-2">
                {canAccessAdmin && (
                  <Link to="/admin" className="btn btn-sm btn-warning fw-bold text-nowrap">
                    {user.rol === 'ADMIN' ? 'Admin' : 'Panel'}
                  </Link>
                )}
                <Link to="/mis-pedidos" className="btn btn-sm btn-outline-light d-none d-sm-inline-block">
                  {user.nombre}
                </Link>
                <button type="button" onClick={logout} className="btn btn-sm btn-outline-secondary text-white">
                  Salir
                </button>
              </div>
            ) : (
              <div className="d-flex align-items-center gap-1">
                <Link to="/login" className="btn btn-sm btn-outline-light">
                  Ingresar
                </Link>
                <Link to="/registro" className="btn btn-sm gm-btn-pink d-none d-sm-inline-block">
                  Crear cuenta
                </Link>
              </div>
            )}

            <Link to="/carrito" className="btn btn-sm gm-btn-pink d-inline-flex align-items-center gap-1 text-nowrap">
              <CartIcon size={15} />
              <span>({totalItems})</span>
              <span className="badge bg-dark text-white d-none d-sm-inline">{formatCLP(resumen.total)}</span>
            </Link>
          </div>
        </div>
      </div>

      <nav className="gm-header-strip" aria-label="Navegación principal">
        <div className="container d-flex align-items-center">
          <NavLink to="/categorias" className="gm-strip-link">
            Categorías
          </NavLink>
          <NavLink to="/catalogo?promo=tripack" className="gm-strip-link">
            Tripacks
          </NavLink>
          <NavLink to="/catalogo?formato=VINILO" className="gm-strip-link">
            Vinilos
          </NavLink>
          <NavLink to="/catalogo?formato=CD" className="gm-strip-link">
            CDs
          </NavLink>
          <NavLink to="/catalogo?formato=CASSETTE" className="gm-strip-link">
            Cassettes
          </NavLink>
          <NavLink to="/catalogo?formato=ACCESORIO" className="gm-strip-link">
            Accesorios
          </NavLink>
          <NavLink to="/ofertas" className="gm-strip-link">
            Ofertas
          </NavLink>
          <NavLink to="/clinica" className="gm-strip-link">
            Clínica del Vinilo
          </NavLink>
          <NavLink to="/nosotros" className="gm-strip-link">
            Nosotros
          </NavLink>
          <NavLink to="/blog" className="gm-strip-link">
            Blog
          </NavLink>
          <NavLink to="/contacto" className="gm-strip-link">
            Contacto
          </NavLink>
        </div>
      </nav>
    </header>
  );
}
