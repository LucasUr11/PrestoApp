import { CrearPresupuesto } from '@/components/CrearPresupuesto';
import { usePresupuestos } from '@/context/PresupuestoContext';

const HomeScreen = () => {
  const { reinicios } = usePresupuestos();
  return <CrearPresupuesto key={reinicios} />;
};

export default HomeScreen;
