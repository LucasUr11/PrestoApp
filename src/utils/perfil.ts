export type Perfil = {
    nombreEstudio: string,
    tarifaHora: string,
};

export const PERFIL_INICIAL: Perfil = {
    nombreEstudio: '',
    tarifaHora: '', // 'aNumero' lo convertira a numero cuando haga falta.-
}