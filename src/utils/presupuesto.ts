import { ItemExtra } from "./calculoItemsExtra";
import { DatosPorTrabajo } from "./calculoPorTrabajo";
import { Cliente } from "./clientes";
import { DatosHoras } from "./FuncionesPorHoras";

export type Modo = 'horas' | 'trabajo';

export type FormularioGuardado = {
    datosHoras: DatosHoras,
    datosPorTrabajo: DatosPorTrabajo,
    tipoTrabajoId: string | null,
    items: ItemExtra[],
}

export type Presupuesto = {
    id: string,
    fecha: string,
    cliente: Cliente | null,
    modo: Modo,
    descripcion: string,
    itemExtra: ItemExtra[],
    total: number,
    notaPrivada: string,
    nombreEstudio: string,
    formulario?: FormularioGuardado,
};

export type DatosPresupuesto = Omit<Presupuesto, 'id' | 'fecha'>;

// Función para armar el presupuesto con los datos del diseñador.-
export const armarPresupuesto = (datos: DatosPresupuesto): Presupuesto => ({
    ...datos,
    id: Date.now().toString(),
    fecha: new Date().toISOString(),
    itemExtra: datos.itemExtra.filter((item) => item.activo),
    notaPrivada: datos.notaPrivada.trim(),
});

// Función para agregar el presupuesto al historial.-
export const agregarPresupuesto = (lista: Presupuesto[], nuevo: Presupuesto): Presupuesto[] => 
[nuevo, ...lista]; // Del más actual al más antiguo.-

// Funcion para reemplazar el presupuesto.-
export const reemplazarPresupuesto = (lista: Presupuesto[], actualizado: Presupuesto): Presupuesto[] =>
    lista.map((p) => (p.id === actualizado.id ? actualizado : p));

// Función para que no se pueda enviar presupuestos con total en 0.-
export type Aviso = {
    titulo: string,
    mensaje: string,
    bloquea: boolean,
};

// Revisa si algo falta antes de generar; devuelve null si está todo bien.-
export const revisarPresupuesto = (total: number, hayCliente: boolean): Aviso | null => {
    if (total <= 0) {
        return {
            titulo: 'El total está en cero',
            mensaje: 'Cargá la tarifa y las horas, o el precio base, antes de generar el presupuesto.',
            bloquea: true,
        };
    }
    if (!hayCliente) {
        return {
            titulo: 'No elegiste cliente',
            mensaje: 'El presupuesto va a salir como "Sin cliente". ¿Querés generarlo igual?',
            bloquea: false,
        };
    }
    return null;
};