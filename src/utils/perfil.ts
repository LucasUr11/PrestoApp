export type Perfil = {
    nombreEstudio: string,
    tarifaHora: string,
    mensajeFavorito: string
};

export const PERFIL_INICIAL: Perfil = {
    nombreEstudio: '',
    tarifaHora: '', // 'aNumero' lo convertira a numero cuando haga falta.-
    mensajeFavorito: 'Hola, te paso el presupuesto del que hablamos.'
}