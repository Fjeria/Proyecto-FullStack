/**
 * Validaciones estrictas compartidas para formularios de Contacto, Registro, Login y Checkout.
 */
const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)*\.[a-zA-Z]{2,}$/;
const NAME_REGEX = /^[a-zA-ZÁÉÍÓÚáéíóúÑñÜü\s'-]{3,80}$/;

export function isValidEmail(email) {
  if (!email) return false;
  const trimmed = email.trim();
  if (trimmed.includes('..')) return false;
  return EMAIL_REGEX.test(trimmed);
}

export function isValidPersonName(name) {
  if (!name) return false;
  return NAME_REGEX.test(name.trim());
}
