import React, { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { isValidEmail, isValidPersonName } from '../../utils/validators';

const BLOG_POSTS = [
  {
    id: '1',
    titulo: 'Cómo leer la escala Goldmine en vinilos de época',
    fecha: '10 Dic 2026',
    resumen: 'Aprende la diferencia entre Mint, Near Mint y Very Good Plus para comprar discos usados con confianza.',
    contenido:
      'En Aguja & Surco evaluamos por separado la condición del disco y de su carátula. Un disco VG+ conserva excelente fidelidad sonora con mínimas marcas superficiales que no afectan la reproducción.'
  },
  {
    id: '2',
    titulo: 'Por qué el lavado ultrasónico alarga la vida de tu aguja',
    fecha: '05 Dic 2026',
    resumen: 'La suciedad microscópica en el surco desgasta prematuramente la cápsula y genera ruido estático.',
    contenido:
      'Mediante ondas ultrasónicas en agua destilada, las microburbujas desprenden residuos sin dañar el vinilo. Recomendamos lavar todo disco de época antes de su primera reproducción.'
  }
];

export function NosotrosPage() {
  return (
    <main className="container py-4">
      <span className="gm-badge-pink mb-2 d-inline-block">PROVIDENCIA · SANTIAGO</span>
      <h1 className="gm-display h2 mb-3">Sobre Aguja &amp; Surco</h1>
      <div className="row g-4">
        <div className="col-md-7">
          <p>
            Aguja &amp; Surco es una disquería especializada ubicada en <strong>Av. Los Cerezos 1420, Local 4 (Galería El Mirador)</strong>,
            en Providencia. Nos dedicamos a preservar y difundir la cultura de los formatos físicos:
            vinilos nuevos y de época, CDs, cassettes y accesorios de audio.
          </p>
          <p>
            Cada disco usado es revisado visual y auditivamente bajo estándar <strong>Goldmine</strong> (carátula y soporte por separado)
            y limpiado en nuestra <strong>Clínica del Vinilo</strong> mediante lavado ultrasónico.
          </p>
        </div>
        <div className="col-md-5">
          <div className="p-3 bg-light border rounded">
            <h2 className="h6 fw-bold">Visítanos</h2>
            <p className="small mb-1">Av. Los Cerezos 1420, Local 4, Galería El Mirador, Providencia, Santiago.</p>
            <p className="small mb-2">Horario: Lunes a domingo · 12–15 y 16–20 h.</p>
            <a href="https://wa.me/56955501234" target="_blank" rel="noreferrer" className="btn btn-sm btn-success me-2">
              WhatsApp +56 9 5550 1234
            </a>
            <a href="https://www.instagram.com/agujaysurco.demo/" target="_blank" rel="noreferrer" className="btn btn-sm btn-outline-dark">
              Instagram
            </a>
          </div>
        </div>
      </div>
    </main>
  );
}

export function BlogPage() {
  return (
    <main className="container py-4">
      <h1 className="gm-display h2 mb-4">Blog &amp; Cultura Musical</h1>
      <div className="row g-3">
        {BLOG_POSTS.map((post) => (
          <div key={post.id} className="col-md-6">
            <article className="card h-100 border">
              <div className="card-body">
                <div className="small text-muted mb-1">{post.fecha}</div>
                <h2 className="h5 fw-bold">{post.titulo}</h2>
                <p className="small text-muted">{post.resumen}</p>
                <Link to={`/blog/${post.id}`} className="btn btn-sm gm-btn-black">
                  Leer artículo →
                </Link>
              </div>
            </article>
          </div>
        ))}
      </div>
    </main>
  );
}

export function BlogDetailPage() {
  const { id } = useParams();
  const post = BLOG_POSTS.find((p) => p.id === id) || BLOG_POSTS[0];
  return (
    <main className="container py-4" style={{ maxWidth: 760 }}>
      <Link to="/blog" className="small text-dark">← Volver al blog</Link>
      <h1 className="gm-display h2 mt-2 mb-2">{post.titulo}</h1>
      <div className="small text-muted mb-3">{post.fecha}</div>
      <p className="lead fs-6">{post.resumen}</p>
      <p>{post.contenido}</p>
    </main>
  );
}

export function ContactoPage() {
  const [form, setForm] = useState({ nombre: '', email: '', asunto: '', mensaje: '' });
  const [touched, setTouched] = useState({});
  const [errors, setErrors] = useState({});
  const [sent, setSent] = useState(false);

  const computeErrors = (data) => {
    const e = {};
    if (!data.nombre.trim()) {
      e.nombre = 'Ingresa tu nombre completo.';
    } else if (!isValidPersonName(data.nombre)) {
      e.nombre = 'Ingresa un nombre válido (solo letras, mínimo 3 caracteres).';
    }

    if (!data.email.trim()) {
      e.email = 'El correo electrónico es obligatorio.';
    } else if (!isValidEmail(data.email)) {
      e.email = 'Ingresa un correo válido (ej. nombre@gmail.com o nombre@dominio.cl).';
    }

    if (!data.mensaje.trim()) {
      e.mensaje = 'Escribe tu consulta.';
    } else if (data.mensaje.trim().length < 10) {
      e.mensaje = 'Cuéntanos tu consulta con al menos 10 caracteres.';
    }
    return e;
  };

  const handleChange = (field, value) => {
    const next = { ...form, [field]: value };
    setForm(next);
    if (touched[field]) {
      setErrors(computeErrors(next));
    }
  };

  const handleBlur = (field) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setErrors(computeErrors(form));
  };

  const handleSubmit = (ev) => {
    ev.preventDefault();
    setTouched({ nombre: true, email: true, asunto: true, mensaje: true });
    const nextErrors = computeErrors(form);
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;
    setSent(true);
  };

  return (
    <main className="container py-4" style={{ maxWidth: 720 }}>
      <h1 className="gm-display h2 mb-2">Contacto, Envíos y Devoluciones</h1>
      <p className="text-muted small mb-4">
        También puedes escribirnos directo a WhatsApp (+56 9 5550 1234) o Instagram (@agujaysurco.demo).
      </p>

      {sent ? (
        <div className="alert alert-success">
          ¡Mensaje enviado! Te responderemos a la brevedad a <strong>{form.email.trim()}</strong>.
        </div>
      ) : (
        <form onSubmit={handleSubmit} noValidate className="card p-4 border">
          <div className="mb-3">
            <label htmlFor="cNombre" className="form-label fw-semibold">Nombre completo *</label>
            <input
              id="cNombre"
              type="text"
              autoComplete="name"
              placeholder="Ej. Camila Rojas"
              className={`form-control ${
                touched.nombre ? (errors.nombre ? 'is-invalid' : 'is-valid') : ''
              }`}
              value={form.nombre}
              onChange={(e) => handleChange('nombre', e.target.value)}
              onBlur={() => handleBlur('nombre')}
            />
            {errors.nombre && <div className="invalid-feedback">{errors.nombre}</div>}
          </div>

          <div className="mb-3">
            <label htmlFor="cEmail" className="form-label fw-semibold">Correo electrónico *</label>
            <input
              id="cEmail"
              type="email"
              autoComplete="email"
              placeholder="nombre@ejemplo.cl"
              className={`form-control ${
                touched.email ? (errors.email ? 'is-invalid' : 'is-valid') : ''
              }`}
              value={form.email}
              onChange={(e) => handleChange('email', e.target.value)}
              onBlur={() => handleBlur('email')}
            />
            <div className="form-text">Ejemplo: usuario@gmail.com o contacto@empresa.cl</div>
            {errors.email && <div className="invalid-feedback">{errors.email}</div>}
          </div>

          <div className="mb-3">
            <label htmlFor="cAsunto" className="form-label fw-semibold">Asunto (opcional)</label>
            <input
              id="cAsunto"
              type="text"
              placeholder="Consulta de disco, Starken o Lavado Ultrasónico"
              className="form-control"
              value={form.asunto}
              onChange={(e) => handleChange('asunto', e.target.value)}
            />
          </div>

          <div className="mb-3">
            <label htmlFor="cMensaje" className="form-label fw-semibold">Mensaje *</label>
            <textarea
              id="cMensaje"
              rows={4}
              maxLength={500}
              placeholder="Escribe tu consulta (mínimo 10 caracteres)..."
              className={`form-control ${
                touched.mensaje ? (errors.mensaje ? 'is-invalid' : 'is-valid') : ''
              }`}
              value={form.mensaje}
              onChange={(e) => handleChange('mensaje', e.target.value)}
              onBlur={() => handleBlur('mensaje')}
            />
            <div className="form-text">{form.mensaje.trim().length}/500 caracteres</div>
            {errors.mensaje && <div className="invalid-feedback">{errors.mensaje}</div>}
          </div>

          <button type="submit" className="btn gm-btn-pink">Enviar consulta</button>
        </form>
      )}
    </main>
  );
}
