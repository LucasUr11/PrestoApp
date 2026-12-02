import { guardarDatos, leerDatos } from "@/utils/almacenamiento";
import { Perfil, PERFIL_INICIAL } from "@/utils/perfil";
import { createContext, Dispatch, ReactNode, SetStateAction, useContext, useEffect, useState } from "react";

type PerfilContextType = {
    perfil: Perfil,
    setPerfil: Dispatch<SetStateAction<Perfil>>
};

const CLAVE = 'presto:perfil';

const PerfilContext = createContext<PerfilContextType | null>(null);

export const PerfilProvider = ({ children }: { children: ReactNode}) => {
    const [perfil, setPerfil] = useState<Perfil>(PERFIL_INICIAL);
    const [cargado, setCargado] = useState(false);

    useEffect(() => {
        leerDatos<Perfil>(CLAVE).then((guardado) => {
            if (guardado) setPerfil({ ...PERFIL_INICIAL, ...guardado});
            setCargado(true);
        })
    }, []);

    useEffect(() => {
        if (cargado) guardarDatos(CLAVE, perfil);
    }, [perfil, cargado]);

    return (
        <PerfilContext value={{ perfil, setPerfil }}>
            {children}
        </PerfilContext>
    )
}

export const usePerfil = () => {
    const ctx = useContext(PerfilContext);
    if (!ctx) throw new Error('usePerfil debe usarse dentro de PerfilProvider.');
    return ctx;
}