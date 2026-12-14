import React, { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { MenuIcon, VinylIcon } from '../../components/Icons';

export default function AdminLayout() {
  const { user, isAdmin, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  const closeMenu = () => setMenuOpen(false);

  return (
    <div className="container-fluid">
      <div className="row">
        <aside className="col-12 col-md-3 col-lg-2 gm-admin-sidebar p-3 d-flex flex-column no-print">
          <div className="d-flex justify-content-between align-items-center pb-2 border-bottom border-secondary">
            <div>
              <div className="gm-display text-white h5 mb-0 d-inline-flex align-items-center gap-2">
                <VinylIcon size={18} />
                <span>AGUJA &amp; SURCO</span>
              </div>
              <div className="small text-secondary">
                {user?.nombre} ·{' '}
                <span className="text-warning">
                  {user?.rol === 'AYUDANTE' ? 'VENDEDOR / AYUDANTE' : user?.rol}
                </span>
              </div>
            </div>
            <button
              type="button"
              className="btn btn-sm btn-outline-light d-md-none d-inline-flex align-items-center gap-1"
              aria-expanded={menuOpen}
              aria-label="Abrir menú de administración"
              onClick={() => setMenuOpen((o) => !o)}
            >
              <MenuIcon size={16} />
              <span>Menú</span>
            </button>
          </div>

          <div className={`${menuOpen ? 'd-flex' : 'd-none'} d-md-flex flex-column flex-grow-1 mt-3`}>
            <nav className="d-flex flex-column gap-1 flex-grow-1" aria-label="Menú administrativo">
              {isAdmin && (
                <NavLink to="/admin" end className="gm-admin-link" onClick={closeMenu}>
                  Dashboard
                </NavLink>
              )}
              <NavLink to="/admin/pos" className="gm-admin-link" onClick={closeMenu}>
                POS (Venta Física)
              </NavLink>
              <NavLink to="/admin/productos" className="gm-admin-link" onClick={closeMenu}>
                {isAdmin ? 'Inventario & Discogs' : 'Productos (Consulta)'}
              </NavLink>
              <NavLink to="/admin/ordenes" className="gm-admin-link" onClick={closeMenu}>
                Órdenes / Boletas
              </NavLink>
              {isAdmin && (
                <>
                  <NavLink to="/admin/categorias" className="gm-admin-link" onClick={closeMenu}>
                    Categorías
                  </NavLink>
                  <NavLink to="/admin/promociones" className="gm-admin-link" onClick={closeMenu}>
                    Promociones &amp; Tripacks
                  </NavLink>
                  <NavLink to="/admin/usuarios" className="gm-admin-link" onClick={closeMenu}>
                    Usuarios y Roles
                  </NavLink>
                  <NavLink to="/admin/reportes" className="gm-admin-link" onClick={closeMenu}>
                    Reportes
                  </NavLink>
                  <NavLink to="/admin/perfil" className="gm-admin-link" onClick={closeMenu}>
                    Mi Perfil
                  </NavLink>
                </>
              )}
            </nav>

            <div className="pt-3 mt-3 border-top border-secondary d-flex flex-column gap-2">
              <Link to="/" className="btn btn-sm btn-outline-light" onClick={closeMenu}>
                Ir a la Tienda
              </Link>
              <button type="button" onClick={logout} className="btn btn-sm btn-outline-danger">
                Cerrar Sesión
              </button>
            </div>
          </div>
        </aside>

        <main className="col-12 col-md-9 col-lg-10 p-3 p-md-4 bg-light min-vh-100">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
