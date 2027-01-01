import { guardarDatos, leerDatos } from "@/utils/almacenamiento";
import { Presupuesto } from "@/utils/presupuesto";
import { createContext, Dispatch, ReactNode, SetStateAction, useContext, useEffect, useState } from "react";

type PresupuestoContextType = {
    presupuestos: Presupuesto[],
    setPresupuestos: Dispatch<SetStateAction<Presupuesto[]>>
    reinicios: number,
    reiniciarFormulario: () => void,
    editandoId: string | null,
    editarPresupuesto: (id: string) => void,
};

const CLAVE = 'presto:presupuestos';

const PresupuestoContext = createContext<PresupuestoContextType | null>(null);

export const PresupuestoProvider = ({ children }: { children: ReactNode}) => {
    const [presupuestos, setPresupuestos] = useState<Presupuesto[]>([]);
    const [cargado, setCargado] = useState(false);
    const [reinicios, setReinicios] = useState(0);
    const [editandoId, setEditandoId] = useState<string | null>(null)

    const reiniciarFormulario = () => {
        setEditandoId(null);
        setReinicios((n) => n + 1);
    };

    const editarPresupuesto = (id: string) => {
        setEditandoId(id);
        setReinicios((n) => n + 1);
    }

    useEffect(() => {
        leerDatos<Presupuesto[]>(CLAVE).then((guardados) => {
            if (guardados) setPresupuestos(guardados);
            setCargado(true);
        });
    }, []);

    useEffect(() => {
        if (cargado) guardarDatos(CLAVE, presupuestos);
    }, [presupuestos, cargado]);

    return (
        <PresupuestoContext value={{ presupuestos, setPresupuestos, reinicios, reiniciarFormulario, editandoId, editarPresupuesto }}>
            {children}
        </PresupuestoContext>
    )
}

export const usePresupuestos = () => {
    const ctx = useContext(PresupuestoContext);
    if (!ctx) throw new Error('usePresupuestos debe usarse dentro de PresupuestoProvider.');
    return ctx;
}