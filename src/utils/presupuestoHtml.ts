import { aNumero } from "./aNumber";
import { calculoItemsExtra } from "./calculoItemsExtra";
import { convertirAString } from "./convertirAString";
import { Presupuesto } from "./presupuesto";

const COLOR = '#6E45F5';

// Evita que un signo erroneo por el usuario rompa con el documento ("<" o "&").-
const escaparHtml = (texto: string): string =>
    texto
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');

export const armarHtml = (presupuesto: Presupuesto): string => {
    const extras = calculoItemsExtra(presupuesto.itemExtra);
    const importeBase = presupuesto.total - extras;
    const fecha = new Date(presupuesto.fecha).toLocaleDateString('es-AR');
    const estudio = escaparHtml(presupuesto.nombreEstudio || 'Tu estudio');
    const cliente = escaparHtml(presupuesto.cliente ? presupuesto.cliente.nombreApellido : 'Sin cliente');
    const descripcion = escaparHtml(presupuesto.descripcion);

    const filaExtras = presupuesto.itemExtra
        .map((item) => `
            <tr>
      <td>${escaparHtml(item.nombre || 'Sin nombre')}</td>
      <td class="importe">${convertirAString(aNumero(item.valor))}</td>
    </tr>`)
        .join('');

    return `<!DOCTYPE html>
<html lang="es">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<style>
  body { font-family: Helvetica, Arial, sans-serif; color: #1a1a24; margin: 0; padding: 32px; }
  .fila { display: flex; justify-content: space-between; align-items: center; }
  .marca { font-size: 26px; font-weight: bold; color: ${COLOR}; }
  .muted { color: #737585; font-size: 13px; }
  hr { border: none; border-top: 1px solid #e3e3ea; margin: 20px 0; }
  table { width: 100%; border-collapse: collapse; }
  td { padding: 8px 0; font-size: 15px; }
  .importe { text-align: right; }
  .total { font-size: 28px; font-weight: bold; color: ${COLOR}; }
</style>
</head>
<body>
  <div class="fila">
    <div class="marca">${estudio}</div>
    <div class="muted">${fecha}</div>
  </div>
  <hr />
  <div class="muted">Para</div>
  <div style="font-size: 17px;">${cliente}</div>
  <hr />
  <table>
    <tr>
      <td>${descripcion}</td>
      <td class="importe">${convertirAString(importeBase)}</td>
    </tr>${filaExtras}
  </table>
  <hr />
  <div class="fila">
    <div>Total</div>
    <div class="total">${convertirAString(presupuesto.total)}</div>
  </div>
</body>
</html>`;
}