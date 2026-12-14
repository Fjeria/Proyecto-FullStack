import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import Header from './components/Header';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';

import HomePage from './pages/public/HomePage';
import CatalogoPage from './pages/public/CatalogoPage';
import CategoriasPage from './pages/public/CategoriasPage';
import ProductDetailPage from './pages/public/ProductDetailPage';
import ClinicaPage from './pages/public/ClinicaPage';
import { BlogDetailPage, BlogPage, ContactoPage, NosotrosPage } from './pages/public/InfoPages';
import { LoginPage, MisPedidosPage, RegisterPage } from './pages/public/AuthPages';
import { CartPage, CheckoutPage, CompraErrorPage, CompraExitosaPage } from './pages/public/CartCheckoutPages';

import AdminLayout from './pages/admin/AdminLayout';
import AdminDashboardPage from './pages/admin/AdminDashboardPage';
import PosPage from './pages/admin/PosPage';
import AdminProductosPage from './pages/admin/AdminProductosPage';
import AdminCategoriasPage from './pages/admin/AdminCategoriasPage';
import AdminPromocionesPage from './pages/admin/AdminPromocionesPage';
import AdminOrdenesPage from './pages/admin/AdminOrdenesPage';
import AdminUsuariosPage from './pages/admin/AdminUsuariosPage';
import AdminReportesPage from './pages/admin/AdminReportesPage';
import AdminPerfilPage from './pages/admin/AdminPerfilPage';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [pathname]);
  return null;
}

function AdminHomeRedirect() {
  const { isAdmin } = useAuth();
  return isAdmin ? <AdminDashboardPage /> : <Navigate to="/admin/pos" replace />;
}

function PublicLayout({ children }) {
  return (
    <div className="d-flex flex-column min-vh-100">
      <Header />
      <div className="flex-grow-1">{children}</div>
      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <ScrollToTop />
          <Routes>
            {/* Tienda Pública */}
            <Route path="/" element={<PublicLayout><HomePage /></PublicLayout>} />
            <Route path="/categorias" element={<PublicLayout><CategoriasPage /></PublicLayout>} />
            <Route path="/catalogo" element={<PublicLayout><CatalogoPage /></PublicLayout>} />
            <Route path="/ofertas" element={<PublicLayout><CatalogoPage soloOfertas /></PublicLayout>} />
            <Route path="/producto/:id" element={<PublicLayout><ProductDetailPage /></PublicLayout>} />
            <Route path="/clinica" element={<PublicLayout><ClinicaPage /></PublicLayout>} />
            <Route path="/nosotros" element={<PublicLayout><NosotrosPage /></PublicLayout>} />
            <Route path="/blog" element={<PublicLayout><BlogPage /></PublicLayout>} />
            <Route path="/blog/:id" element={<PublicLayout><BlogDetailPage /></PublicLayout>} />
            <Route path="/contacto" element={<PublicLayout><ContactoPage /></PublicLayout>} />
            <Route path="/login" element={<PublicLayout><LoginPage /></PublicLayout>} />
            <Route path="/registro" element={<PublicLayout><RegisterPage /></PublicLayout>} />
            <Route path="/carrito" element={<PublicLayout><CartPage /></PublicLayout>} />
            <Route path="/checkout" element={<PublicLayout><CheckoutPage /></PublicLayout>} />
            <Route path="/compra-exitosa" element={<PublicLayout><CompraExitosaPage /></PublicLayout>} />
            <Route path="/compra-error" element={<PublicLayout><CompraErrorPage /></PublicLayout>} />
            <Route
              path="/mis-pedidos"
              element={
                <ProtectedRoute allowedRoles={['CLIENTE', 'AYUDANTE', 'ADMIN']}>
                  <PublicLayout><MisPedidosPage /></PublicLayout>
                </ProtectedRoute>
              }
            />

            {/* Panel Administrativo y POS con restricciones por Rol */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={['ADMIN', 'AYUDANTE']}>
                  <AdminLayout />
                </ProtectedRoute>
              }
            >
              <Route index element={<AdminHomeRedirect />} />
              <Route path="pos" element={<PosPage />} />
              <Route path="productos" element={<AdminProductosPage />} />
              <Route path="ordenes" element={<AdminOrdenesPage />} />
              <Route
                path="categorias"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN']}>
                    <AdminCategoriasPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="promociones"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN']}>
                    <AdminPromocionesPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="usuarios"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN']}>
                    <AdminUsuariosPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="reportes"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN']}>
                    <AdminReportesPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="perfil"
                element={
                  <ProtectedRoute allowedRoles={['ADMIN']}>
                    <AdminPerfilPage />
                  </ProtectedRoute>
                }
              />
            </Route>
          </Routes>
        </BrowserRouter>
      </CartProvider>
    </AuthProvider>
  );
}
