import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';

export default function AdminPerfilPage() {
  const { user, refreshSession } = useAuth();
  const [status, setStatus] = useState('');

  const handleRefresh = async () => {
    setStatus('');
    try {
      await refreshSession();
      setStatus('Token JWT renovado correctamente.');
    } catch {
      setStatus('No se pudo renovar el token JWT.');
    }
  };

  return (
    <div style={{ maxWidth: 640 }}>
      <h1 className="h3 fw-bold mb-3">Mi Perfil</h1>
      <div className="card p-4 border-0 shadow-sm">
        <div className="mb-2"><strong>Nombre:</strong> {user?.nombre} {user?.apellido}</div>
        <div className="mb-2"><strong>Correo:</strong> {user?.email}</div>
        <div className="mb-2">
          <strong>Rol asignado:</strong>{' '}
          <span className="badge bg-dark">
            {user?.rol === 'AYUDANTE' ? 'VENDEDOR / AYUDANTE' : user?.rol}
          </span>
        </div>
        <div className="mb-3"><strong>Teléfono:</strong> {user?.telefono || '—'}</div>

        {status && <div className="alert alert-info py-2 small">{status}</div>}

        <div>
          <button type="button" className="btn btn-sm gm-btn-black" onClick={handleRefresh}>
            Renovar sesión segura (JWT Refresh)
          </button>
        </div>
      </div>
    </div>
  );
}
