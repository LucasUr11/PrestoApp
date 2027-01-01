import { CrearPresupuesto } from '@/components/CrearPresupuesto';
import { usePresupuestos } from '@/context/PresupuestoContext';

const HomeScreen = () => {
  const { reinicios, presupuestos, editandoId } = usePresupuestos();
  const inicial = presupuestos.find((p) => p.id === editandoId && p.formulario !== undefined);

  return <CrearPresupuesto key={reinicios} inicial={inicial} />;
};

export default HomeScreen;
