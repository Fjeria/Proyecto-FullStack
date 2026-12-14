import React from 'react';
import ReactDOM from 'react-dom/client';
import { MemoryRouter } from 'react-router-dom';
import { act } from 'react';
import ProductCard from '../src/components/ProductCard';
import ClinicaPage from '../src/pages/public/ClinicaPage';
import { ContactoPage } from '../src/pages/public/InfoPages';
import { CartProvider } from '../src/context/CartContext';
import { calcularResumenCarritoLocal } from '../src/utils/promoCalculator';

describe('Aguja & Surco Frontend - Suite de Pruebas Unitarias (Jasmine)', () => {
  let container;

  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
  });

  afterEach(() => {
    document.body.removeChild(container);
    container = null;
  });

  const renderComponent = (ui) => {
    const root = ReactDOM.createRoot(container);
    act(() => {
      root.render(<MemoryRouter>{ui}</MemoryRouter>);
    });
    return root;
  };

  const sampleVinilo = {
    id: 1,
    sku: 'GM-VIN-001',
    artista: 'a-ha',
    titulo: 'Hunting High and Low',
    formato: 'VINILO',
    anio: 1985,
    sello: 'Warner Bros.',
    condicionTipo: 'EPOCA',
    condicionDisco: 'VG+',
    condicionCaratula: 'VG+',
    precioVenta: 34990,
    enOferta: false,
    stock: 1
  };

  it('1. Renderiza correctamente ProductCard con artista, título y condición Goldmine', () => {
    renderComponent(<ProductCard producto={sampleVinilo} onAddToCart={() => {}} />);
    expect(container.textContent).toContain('a-ha');
    expect(container.textContent).toContain('Hunting High and Low');
    expect(container.textContent).toContain('VG+/VG+');
  });

  it('2. Renderizado condicional: muestra Agotado y deshabilita botón cuando stock es 0', () => {
    const agotado = { ...sampleVinilo, stock: 0 };
    renderComponent(<ProductCard producto={agotado} onAddToCart={() => {}} />);
    const btn = container.querySelector('button');
    expect(btn.disabled).toBeTrue();
    expect(btn.textContent).toContain('Sin stock');
    expect(container.textContent).toContain('Agotado');
  });

  it('3. Renderiza precio oferta y precio tachado cuando enOferta es true', () => {
    const oferta = { ...sampleVinilo, enOferta: true, precioOferta: 29990 };
    renderComponent(<ProductCard producto={oferta} onAddToCart={() => {}} />);
    expect(container.querySelector('.text-decoration-line-through').textContent).toContain('34.990');
    expect(container.querySelector('.text-danger').textContent).toContain('29.990');
  });

  it('4. Simulación de evento click y props: ejecuta spy onAddToCart con el producto', () => {
    const spy = jasmine.createSpy('onAddToCart');
    renderComponent(<ProductCard producto={sampleVinilo} onAddToCart={spy} />);
    const btn = container.querySelector('button');
    act(() => {
      btn.click();
    });
    expect(spy).toHaveBeenCalledWith(sampleVinilo);
  });

  it('5. Motor de promociones: aplica -$10.000 y envío gratis en Tripack de 3 vinilos', () => {
    const items = [
      { producto: { id: 1, formato: 'VINILO', precioVenta: 34990 }, cantidad: 1 },
      { producto: { id: 2, formato: 'VINILO', precioVenta: 44990 }, cantidad: 1 },
      { producto: { id: 3, formato: 'VINILO', precioVenta: 49990 }, cantidad: 1 }
    ];
    const res = calcularResumenCarritoLocal(items);
    expect(res.subtotal).toBe(129970);
    expect(res.descuentoTotal).toBe(10000);
    expect(res.total).toBe(119970);
    expect(res.envioGratisPorPromo).toBeTrue();
  });

  it('6. Motor de promociones: aplica -$7.500 en Tripack de 3 CDs sin envío gratis', () => {
    const items = [
      { producto: { id: 10, formato: 'CD', precioVenta: 9990 }, cantidad: 1 },
      { producto: { id: 11, formato: 'CD', precioVenta: 14990 }, cantidad: 1 },
      { producto: { id: 12, formato: 'CD', precioVenta: 19990 }, cantidad: 1 }
    ];
    const res = calcularResumenCarritoLocal(items);
    expect(res.subtotal).toBe(44970);
    expect(res.descuentoTotal).toBe(7500);
    expect(res.total).toBe(37470);
    expect(res.envioGratisPorPromo).toBeFalse();
  });

  it('7. Motor de promociones: calcula correctamente vinilos faltantes para Tripack', () => {
    const items = [{ producto: { id: 1, formato: 'VINILO', precioVenta: 35000 }, cantidad: 2 }];
    const res = calcularResumenCarritoLocal(items);
    expect(res.descuentoTotal).toBe(0);
    expect(res.vinilosParaTripack).toBe(1);
  });

  it('8. Validación de formulario ContactoPage: muestra mensajes de error si se envía vacío o con correo inválido', () => {
    renderComponent(<ContactoPage />);
    const emailInput = container.querySelector('#cEmail');
    const form = container.querySelector('form');
    act(() => {
      const inputSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      inputSetter.call(emailInput, 'correo-malo');
      emailInput.dispatchEvent(new Event('input', { bubbles: true }));
    });
    act(() => {
      form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    });
    expect(container.textContent).toContain('Ingresa tu nombre completo');
    expect(container.textContent).toContain('Ingresa un correo válido');
  });

  it('9. Gestión de state en ContactoPage: permite enviar cuando los campos son válidos', () => {
    renderComponent(<ContactoPage />);
    const nombreInput = container.querySelector('#cNombre');
    const emailInput = container.querySelector('#cEmail');
    const msgInput = container.querySelector('#cMensaje');
    const form = container.querySelector('form');

    const setInputValue = (el, val) => {
      const setter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value')?.set
        || Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value')?.set;
      setter.call(el, val);
      el.dispatchEvent(new Event('input', { bubbles: true }));
    };

    act(() => {
      const inputSetter = Object.getOwnPropertyDescriptor(window.HTMLInputElement.prototype, 'value').set;
      const areaSetter = Object.getOwnPropertyDescriptor(window.HTMLTextAreaElement.prototype, 'value').set;
      inputSetter.call(nombreInput, 'Camila Rojas');
      nombreInput.dispatchEvent(new Event('input', { bubbles: true }));
      inputSetter.call(emailInput, 'camila@agujaysurco.cl');
      emailInput.dispatchEvent(new Event('input', { bubbles: true }));
      areaSetter.call(msgInput, 'Consulta por lavado ultrasónico de 4 vinilos.');
      msgInput.dispatchEvent(new Event('input', { bubbles: true }));
    });

    act(() => {
      form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    });

    expect(container.textContent).toContain('¡Mensaje enviado!');
    expect(container.textContent).toContain('camila@agujaysurco.cl');
  });

  it('10. Clínica del Vinilo: cambia recomendación según el estado del diagnóstico', () => {
    renderComponent(
      <CartProvider>
        <ClinicaPage />
      </CartProvider>
    );
    expect(container.textContent).toContain('Recomendamos lavado ultrasónico');
    const selects = container.querySelectorAll('select');
    act(() => {
      selects[0].value = 'no';
      selects[0].dispatchEvent(new Event('change', { bubbles: true }));
      selects[1].value = 'no';
      selects[1].dispatchEvent(new Event('change', { bubbles: true }));
    });
    expect(container.textContent).toContain('Tu disco está en buen estado superficial');
  });
});
