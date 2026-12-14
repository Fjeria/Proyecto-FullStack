import React from 'react';
import { Link } from 'react-router-dom';
import { InstagramIcon, WhatsAppIcon } from './Icons';

export default function Footer() {
  return (
    <footer className="gm-footer py-5 mt-5 no-print">
      <div className="container">
        <div className="row g-4">
          <div className="col-md-4">
            <h5 className="gm-display text-white mb-2">AGUJA &amp; SURCO®</h5>
            <p className="small mb-2">
              Disquería especializada en vinilos nuevos y de época, CDs, cassettes, accesorios de audio y Clínica del Vinilo.
            </p>
            <p className="small text-secondary mb-0">
              Av. Los Cerezos 1420, Local 4 · Galería El Mirador · Providencia, Santiago, Chile.
            </p>
            <p className="small text-secondary">Lunes a domingo · 12–15 y 16–20 h</p>
          </div>
          <div className="col-md-4">
            <h6 className="gm-condensed text-white mb-2">Secciones</h6>
            <ul className="list-unstyled small d-flex flex-column gap-1">
              <li><Link to="/catalogo?formato=VINILO" className="text-decoration-none text-light">Vinilos</Link></li>
              <li><Link to="/catalogo?formato=CD" className="text-decoration-none text-light">CDs</Link></li>
              <li><Link to="/ofertas" className="text-decoration-none text-light">Ofertas &amp; Tripacks</Link></li>
              <li><Link to="/clinica" className="text-decoration-none text-light">Clínica del Vinilo</Link></li>
              <li><Link to="/nosotros" className="text-decoration-none text-light">Nosotros</Link></li>
            </ul>
          </div>
          <div className="col-md-4">
            <h6 className="gm-condensed text-white mb-2">Atención y Redes</h6>
            <div className="d-flex flex-column gap-2 small">
              <div className="d-flex align-items-center gap-2">
                <a
                  href="https://www.instagram.com/agujaysurco.demo/"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="Instagram @agujaysurco.demo"
                  title="Instagram @agujaysurco.demo"
                  className="btn btn-sm btn-outline-light d-inline-flex align-items-center justify-content-center p-2"
                >
                  <InstagramIcon size={18} />
                </a>
                <a
                  href="https://wa.me/56955501234"
                  target="_blank"
                  rel="noreferrer"
                  aria-label="WhatsApp +56 9 5550 1234"
                  title="WhatsApp +56 9 5550 1234"
                  className="btn btn-sm btn-outline-success d-inline-flex align-items-center justify-content-center p-2"
                >
                  <WhatsAppIcon size={18} />
                </a>
              </div>
              <Link to="/contacto" className="text-light text-decoration-none">
                Formulario de contacto y envíos
              </Link>
            </div>
          </div>
        </div>
        <hr className="border-secondary my-4" />
        <div className="d-flex justify-content-between small text-secondary flex-wrap gap-2">
          <span>© {new Date().getFullYear()} Aguja &amp; Surco Chile · Todos los derechos reservados.</span>
          <span>Envíos por Starken a todo Chile y Retiro en Providencia.</span>
        </div>
      </div>
    </footer>
  );
}
