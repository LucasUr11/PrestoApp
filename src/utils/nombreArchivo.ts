import { Presupuesto } from "./presupuesto";

// Deja solo letras, números y guiones, para que sea un nombre de archivo seguro.-
const limpiar = (texto: string): string =>
    texto
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '')  // saca los acentos
        .replace(/[^a-zA-Z0-9]+/g, '-')   // todo lo raro pasa a guion
        .replace(/^-+|-+$/g, '');         // saca guiones de los extremos

export const nombreArchivoPdf = (presupuesto: Presupuesto): string => {
    const fecha = new Date(presupuesto.fecha);
    const dia = [
        fecha.getFullYear(),
        String(fecha.getMonth() + 1).padStart(2, '0'),
        String(fecha.getDate()).padStart(2, '0'),
    ].join('-');

    const cliente = limpiar(presupuesto.cliente ? presupuesto.cliente.nombreApellido : '');

    return ['Presupuesto', cliente, dia].filter((parte)=> parte !== '').join('-') + '.pdf';
};