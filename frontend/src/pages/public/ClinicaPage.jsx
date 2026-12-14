import React, { useState } from 'react';
import { useCart } from '../../context/CartContext';

export default function ClinicaPage() {
  const { addItem } = useCart();
  const [diagnostico, setDiagnostico] = useState({ ruido: 'si', polvo: 'si', estatica: 'no' });

  const recomiendaLavado = diagnostico.ruido === 'si' || diagnostico.polvo === 'si';

  const agregarServicio = (titulo, precio) => {
    addItem(
      {
        id: precio === 9990 ? 11 : 12,
        sku: precio === 9990 ? 'LAVADO-4' : 'LAVADO-8',
        artista: 'Clínica del Vinilo',
        titulo,
        formato: 'SERVICIO',
        precioVenta: precio,
        stock: 99
      },
      1
    );
  };

  return (
    <main className="container py-4">
      <span className="gm-badge-pink mb-2 d-inline-block">CLÍNICA DEL VINILO · PROVIDENCIA</span>
      <h1 className="gm-display h2 mb-3">Lavado Ultrasónico &amp; Escuela del Vinilo</h1>

      <div className="row g-4 mb-5">
        <div className="col-md-6">
          <div className="card h-100 border-dark">
            <div className="card-body">
              <h2 className="h4 fw-bold">Pack 4 Vinilos — $9.990</h2>
              <p className="text-muted small">
                Limpieza profunda por cavitación ultrasónica + secado seguro. Mínimo 4 vinilos con reserva previa en Av. Los Cerezos 1420, Local 4.
              </p>
              <button
                type="button"
                className="btn gm-btn-black"
                onClick={() => agregarServicio('Lavado Ultrasónico (4 Vinilos)', 9990)}
              >
                Agregar Pack 4 Vinilos
              </button>
            </div>
          </div>
        </div>
        <div className="col-md-6">
          <div className="card h-100 border-dark">
            <div className="card-body">
              <h2 className="h4 fw-bold">Pack 8 Vinilos — $15.980</h2>
              <p className="text-muted small">
                Ideal para restaurar tu colección de época y eliminar suciedad incrustada en los surcos.
              </p>
              <button
                type="button"
                className="btn gm-btn-pink"
                onClick={() => agregarServicio('Lavado Ultrasónico (8 Vinilos)', 15980)}
              >
                Agregar Pack 8 Vinilos
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Diagnóstico rápido */}
      <section className="bg-light p-4 rounded border">
        <h2 className="h5 fw-bold mb-3">Diagnóstico rápido en 3 preguntas</h2>
        <div className="row g-3">
          <div className="col-md-4">
            <label className="form-label small fw-bold">¿Escuchas frituras o ruido de fondo?</label>
            <select
              className="form-select form-select-sm"
              value={diagnostico.ruido}
              onChange={(e) => setDiagnostico({ ...diagnostico, ruido: e.target.value })}
            >
              <option value="si">Sí</option>
              <option value="no">No</option>
            </select>
          </div>
          <div className="col-md-4">
            <label className="form-label small fw-bold">¿Tiene polvo visible o huellas?</label>
            <select
              className="form-select form-select-sm"
              value={diagnostico.polvo}
              onChange={(e) => setDiagnostico({ ...diagnostico, polvo: e.target.value })}
            >
              <option value="si">Sí</option>
              <option value="no">No</option>
            </select>
          </div>
          <div className="col-md-4">
            <label className="form-label small fw-bold">¿Atrae pelusas por estática?</label>
            <select
              className="form-select form-select-sm"
              value={diagnostico.estatica}
              onChange={(e) => setDiagnostico({ ...diagnostico, estatica: e.target.value })}
            >
              <option value="si">Sí</option>
              <option value="no">No</option>
            </select>
          </div>
        </div>
        <div className="alert alert-dark mt-3 mb-0 small">
          {recomiendaLavado
            ? 'Resultado: Recomendamos lavado ultrasónico para proteger tu aguja y recuperar la fidelidad del surco.'
            : 'Resultado: Tu disco está en buen estado superficial; usa cepillo de fibra de carbono antes de cada reproducción.'}
        </div>
      </section>
    </main>
  );
}
