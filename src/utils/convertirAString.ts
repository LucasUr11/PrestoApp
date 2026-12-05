import { Moneda } from "./perfil"

export const convertirAString = (numero: number, moneda: Moneda = 'ARS'): string => {
    return numero.toLocaleString('es-AR', {
        style: 'currency',
        currency: 'ARS',
        minimumFractionDigits: 2
    })
}