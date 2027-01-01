import { useEffect, useState } from 'react';
import { Alert, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { Colors, FontSize, FontWeight, Radius, Spacing } from '@/constants/theme';
import { globalStyles } from '@/styles/globalStyles';

import { useClientes } from '@/context/ClientesContext';
import { usePerfil } from '@/context/PerfilContext';
import { calculoItemsExtra, ItemExtra } from '@/utils/calculoItemsExtra';
import { calculoPorTrabajo, CampoTexto, Complejidad, DatosPorTrabajo } from '@/utils/calculoPorTrabajo';
import { agregarCliente, crearCliente, DatosCliente } from '@/utils/clientes';
import { convertirAString } from '@/utils/convertirAString';
import { calculoPorHoras, DatosHoras } from '@/utils/FuncionesPorHoras';
import { Modo, Presupuesto, reemplazarPresupuesto, revisarPresupuesto } from '@/utils/presupuesto';
import { useRouter } from 'expo-router';
import { CalculoPorHoras } from './CalculoPorHoras';
import { CalculoPorTrabajo } from './CalculoPorTrabajo';
import { FormularioCliente } from './FormularioCliente';
import { ItemsExtra } from './ItemsExtra';
import { SegmentedControl } from './SegmentedControl';

import { usePresupuestos } from '@/context/PresupuestoContext';
import { useTipoTrabajos } from '@/context/TipoTrabajoContext';
import { agregarPresupuesto, armarPresupuesto } from '@/utils/presupuesto';

export type Props = {
  inicial?: Presupuesto;
};

const ITEMS_INICIALES: ItemExtra[] = [
  { id: '1', nombre: 'Revisiones', valor: '', activo: false, personalizado: false },
  { id: '2', nombre: 'Urgencia', valor: '', activo: false, personalizado: false },
];

// Valores iniciales de cada formulario.-
const DATOS_HORAS_VACIO: DatosHoras = {
  tarifa: '', tiempoEstimado: '', costosExtras: ''
}

const DATOS_POR_TRABAJO_VACIOS: DatosPorTrabajo = {
  precioBase: '', complejidad: 'simple', costosExtras: '',
}

export const CrearPresupuesto = ({ inicial }: Props) => {
  const router = useRouter();

  /* 
    ///////////////// CONTEXT /////////////////
 */

  const formulario = inicial?.formulario;
  const { clientes, setClientes } = useClientes();
  const { setPresupuestos, reiniciarFormulario } = usePresupuestos();
  const { tipoTrabajos } = useTipoTrabajos();
  const { perfil } = usePerfil();

  /* 
      ///////////////// ESTADOS /////////////////
  */

  // Estado para el Formulario.-
  const [mostrarFormulario, setMostrarFormulario] = useState(false);

  // Estados para cambiar los Clientes.-
  const [clienteId, setClienteId] = useState<string | null>(inicial?.cliente?.id ?? null);
  const [mostrarSelector, setMostrarSelector] = useState(false);

  const [tipoTrabajoId, setTipoTrabajoId] = useState<string | null>(formulario?.tipoTrabajoId ?? null);

  // Estados para calcular el precio por hora.-
  const [datosHoras, setDatosHoras] = useState<DatosHoras>(formulario?.datosHoras ?? DATOS_HORAS_VACIO);

  // Estado para reemplazar el presupuesto.-
  const [presupuestoId, setPresupuestoId] = useState<string | null>(inicial?.id ?? null);

  // El efecto actua cuando cambia 'perfil.tarifaHora', incluye el momento en el que termina de cargarse al abrir la app.-
  useEffect(() => {
    if (perfil.tarifaHora === '') return
    setDatosHoras((actuales) =>
      actuales.tarifa === '' ? { ...actuales, tarifa: perfil.tarifaHora } : actuales
    );
  }, [perfil.tarifaHora]);

  // Estados para calcular el precio por tipo de trabajo.-
  const [datosPorTrabajo, setDatosPorTrabajo] = useState<DatosPorTrabajo>(formulario?.datosPorTrabajo ?? DATOS_POR_TRABAJO_VACIOS);

  // Estado para que elegir el Modo (horas / trabajo).-
  const [modo, setModo] = useState<Modo>(inicial?.modo ?? 'horas');

  // Estados para la Nota Privada.-
  const [notaPrivada, setNotaPrivada] = useState(inicial?.notaPrivada ?? '');

  // Estado para ItemsExtra.-
  const [items, setItems] = useState<ItemExtra[]>(formulario?.items ?? ITEMS_INICIALES);

  /* 
      ///////////////// FUNCIONES /////////////////
  */

  // Función para Guardar al Cliente.-
  const guardarCliente = (datos: DatosCliente) => {
    const nuevo = crearCliente(datos);
    setClientes((actuales) => agregarCliente(actuales, nuevo));
    setClienteId(nuevo.id);
    setMostrarFormulario(false);
  };

  // Si el cliente del presupuesto ya no está en la lista, se usa la copia que guardó.-
  const clienteGuardado = inicial?.cliente?.id === clienteId ? (inicial?.cliente ?? undefined) : undefined;
  const clienteElegido = clientes.find((c) => c.id === clienteId) ?? clienteGuardado;

  // Función para calcular por hora.-
  const cambiarCamposHoras = (campo: keyof DatosHoras, texto: string) => {
    setDatosHoras((actuales) => ({ ...actuales, [campo]: texto }));
  };

  // Función para calcular por tipo de trabajo.-
  const cambiarCamposPorTrabajo = (campo: CampoTexto, texto: string) => {
    setDatosPorTrabajo((actuales) => ({ ...actuales, [campo]: texto }));
  };

  // Función para cambiar la complejidad.-
  const cambiarComplejidad = (nuevaComplejidad: Complejidad) => {
    setDatosPorTrabajo((actuales) => ({ ...actuales, complejidad: nuevaComplejidad }));
  };

  // Funciones para calcular el total del presupuesto.-
  const totalHoras = calculoPorHoras(datosHoras.tarifa, datosHoras.tiempoEstimado, datosHoras.costosExtras);
  const totalTrabajo = calculoPorTrabajo(datosPorTrabajo.precioBase, datosPorTrabajo.complejidad, datosPorTrabajo.costosExtras);
  const total = (modo === 'horas' ? totalHoras : totalTrabajo) + calculoItemsExtra(items);

  // Convierte a 'String' y a moneda local el precio total.-
  const aString: string = convertirAString(total);

  // Generar el presupuesto.-
  const generarPresupuesto = () => {
    const tipoElegido = tipoTrabajos.find((t) => t.id === tipoTrabajoId);

    const armado = armarPresupuesto({
      cliente: clienteElegido ?? null, // '??' convierte el 'undefined' en 'null'.-
      modo,
      descripcion: modo === 'horas' ? 'Trabajo por horas' : (tipoElegido?.nombre ?? 'Trabajo por tipo'),
      itemExtra: items,
      total,
      notaPrivada,
      nombreEstudio: perfil.nombreEstudio,
      formulario: { datosHoras, datosPorTrabajo, tipoTrabajoId, items },
    });

    // Si este formulario ya generó un presupuesto, se actualiza ese; si no, se agrega uno nuevo.-
    const presupuesto = presupuestoId ? { ...armado, id: presupuestoId } : armado;

    setPresupuestos((actuales) =>
      presupuestoId
        ? reemplazarPresupuesto(actuales, presupuesto)
        : agregarPresupuesto(actuales, presupuesto)
    );
    setPresupuestoId(presupuesto.id);
    router.push({ pathname: '/vista-previa', params: { id: presupuesto.id, nuevo: '1' } });
  }

  // Función para reiniciar el formulario.-
  const confirmarEmpezarNuevo = () => {
    Alert.alert(
      'Empezar uno nuevo',
      'Vas a perder los cambios de este formulario. El presupuesto guardado no se borra.',
      [
        { text: 'Seguir editando', style: 'cancel' },
        { text: 'Empezar de cero', style: 'destructive', onPress: reiniciarFormulario },
      ]
    );
  };

  // Función para bloquear el presupuesto si falta algo.-
  const alTocarGenerar = () => {
    const aviso = revisarPresupuesto(total, clienteElegido !== undefined);

    if (!aviso) {
      generarPresupuesto();
      return;
    }

    if (aviso.bloquea) {
      Alert.alert(aviso.titulo, aviso.mensaje);
      return;
    }

    Alert.alert(aviso.titulo, aviso.mensaje, [
      { text: 'Revisar', style: 'cancel' },
      { text: 'Generar igual', onPress: generarPresupuesto },
    ]);
  };

  return (
    <View style={globalStyles.screen}>
      <ScrollView
        automaticallyAdjustKeyboardInsets
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.header}>
          <Text style={globalStyles.title}>Nuevo Presupuesto</Text>
          <Text style={globalStyles.subtitle}>Calculá y enviá en pocos pasos</Text>
        </View>

        {presupuestoId !== null && (
          <View style={styles.aviso}>
            <Text style={globalStyles.body}>Estás editando un presupuesto ya generado</Text>
            <Pressable onPress={confirmarEmpezarNuevo} hitSlop={8}>
              <Text style={globalStyles.linkButtonText}>Empezar uno nuevo</Text>
            </Pressable>
          </View>
        )}

        {/* Cargar cliente.- */}
        <View style={globalStyles.card}>
          <Text style={globalStyles.label}>Cliente</Text>
          <Pressable
            onPress={() => setMostrarSelector(true)}
            style={globalStyles.selectField}
          >
            <Text
              style={clienteElegido ? globalStyles.selectFieldText : globalStyles.selectFieldPlaceholder}
              numberOfLines={1}
            >
              {clienteElegido ? clienteElegido.nombreApellido : 'Elegir cliente del historial'}
            </Text>
            <Text style={globalStyles.muted}>▼</Text>
          </Pressable>
          <Pressable
            onPress={() => setMostrarFormulario(true)}
            hitSlop={8}
          >
            <Text style={globalStyles.linkButtonText}>+ Crear cliente nuevo</Text>
          </Pressable>
        </View>

        {/* Cálculos.- */}
        <View style={globalStyles.section}>
          <Text style={globalStyles.sectionTitle}>Tipo de cálculo</Text>
          <SegmentedControl
            options={[
              { value: 'horas', label: 'Por horas' },
              { value: 'trabajo', label: 'Por tipo de trabajo' }
            ]}
            value={modo}
            onChange={setModo}
          />

          {modo === 'horas'
            ? <CalculoPorHoras
              datos={datosHoras}
              cambiarCampos={cambiarCamposHoras}
            />
            : <CalculoPorTrabajo
              datos={datosPorTrabajo}
              cambiarCampos={cambiarCamposPorTrabajo}
              cambiarComplejidad={cambiarComplejidad}
              tipoTrabajoId={tipoTrabajoId}
              setTipoTrabajoId={setTipoTrabajoId}
            />
          }
        </View>

        {/* Notas Privadas.- */}
        <View style={globalStyles.section}>
          <Text style={globalStyles.sectionTitle}>Notas privadas</Text>
          <View style={globalStyles.field}>
            <TextInput
              value={notaPrivada}
              onChangeText={setNotaPrivada}
              placeholder="No irá en el presupuesto"
              style={[globalStyles.textInput, globalStyles.textInputMultiline]}
              multiline={true}
              placeholderTextColor={Colors.placeholder}
            />
          </View>
        </View>

        {/* Ítems Extra.- */}
        <ItemsExtra
          items={items}
          setItems={setItems}
        />

        {/* Total + Botón de Generar PDF.- */}
        <View style={styles.totalCard}>
          <View style={styles.totalRow}>
            <View style={styles.totalInfo}>
              <Text style={styles.totalLabel}>Total estimado</Text>
              <Text style={styles.totalAmount}>{aString}</Text>
            </View>
            <Pressable
              onPress={alTocarGenerar}
              style={({ pressed }) => [
                globalStyles.primaryButton,
                pressed && globalStyles.primaryButtonPressed,
              ]}
            >
              <Text style={globalStyles.primaryButtonText}>Generar PDF</Text>
            </Pressable>
          </View>
        </View>
      </ScrollView>

      {/* MODALES.- */}
      <Modal
        visible={mostrarFormulario}
        animationType='slide'
        presentationStyle='pageSheet'
        onRequestClose={() => setMostrarFormulario(false)}
      >
        <FormularioCliente
          onGuardar={guardarCliente}
          onCancelar={() => setMostrarFormulario(false)}
        />
      </Modal>

      <Modal
        visible={mostrarSelector}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setMostrarSelector(false)}
      >
        <View style={globalStyles.modalScreen}>
          <View style={globalStyles.modalHeader}>
            <Text style={globalStyles.title}>Elegir cliente</Text>
            <Text style={globalStyles.subtitle}>Seleccioná un cliente del historial</Text>
          </View>

          <ScrollView contentContainerStyle={globalStyles.modalContent} keyboardShouldPersistTaps="handled">
            {clientes.length === 0 ? (
              <View style={globalStyles.emptyState}>
                <Text style={globalStyles.emptyStateTitle}>Todavía no hay clientes</Text>
                <Text style={globalStyles.emptyStateText}>
                  Creá un cliente nuevo para poder seleccionarlo en tus presupuestos.
                </Text>
              </View>
            ) : (
              <View style={globalStyles.section}>
                {clientes.map((cliente) => {
                  const selected = cliente.id === clienteId;
                  return (
                    <Pressable
                      key={cliente.id}
                      onPress={() => {
                        setClienteId(cliente.id);
                        setMostrarSelector(false);
                      }}
                      style={[globalStyles.listItem, selected && globalStyles.listItemActive]}
                    >
                      <View style={styles.listItemContent}>
                        <Text style={globalStyles.listItemText}>{cliente.nombreApellido}</Text>
                        {!!cliente.empresa && (
                          <Text style={globalStyles.listItemMeta}>{cliente.empresa}</Text>
                        )}
                      </View>
                      {selected && <Text style={styles.selectedMark}>✓</Text>}
                    </Pressable>
                  );
                })}
              </View>
            )}

            <View style={globalStyles.modalActions}>
              <Pressable
                onPress={() => setMostrarSelector(false)}
                style={globalStyles.secondaryButton}
              >
                <Text style={globalStyles.secondaryButtonText}>Cerrar</Text>
              </Pressable>
            </View>
          </ScrollView>
        </View>
      </Modal>
    </View>
  );
};

const styles = StyleSheet.create({
  content: {
    gap: Spacing['2xl'],
    paddingHorizontal: Spacing.xl,
    paddingTop: Spacing.lg,
    paddingBottom: Spacing['3xl'],
  },
  header: {
    gap: Spacing.xs,
  },
  totalCard: {
    backgroundColor: Colors.surface,
    borderRadius: Radius.lg,
    borderWidth: 1,
    borderColor: Colors.border,
    padding: Spacing.lg,
    shadowColor: Colors.shadow,
    shadowOpacity: 0.04,
    shadowRadius: 10,
    shadowOffset: { width: 0, height: 4 },
    elevation: 1,
  },
  totalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.lg,
  },
  totalInfo: {
    flex: 1,
    gap: Spacing.xs,
  },
  totalLabel: {
    fontSize: FontSize.sm,
    fontWeight: FontWeight.medium,
    color: Colors.textSecondary,
  },
  totalAmount: {
    fontSize: FontSize['3xl'],
    fontWeight: FontWeight.bold,
    color: Colors.primary,
    letterSpacing: -0.5,
  },
  tabBar: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: Colors.divider,
    backgroundColor: Colors.surface,
    paddingHorizontal: Spacing.lg,
    paddingTop: Spacing.sm,
    paddingBottom: Spacing.lg,
  },
  tabItem: {
    alignItems: 'center',
    gap: Spacing.xs,
    minWidth: 72,
  },
  tabIcon: {
    fontSize: FontSize.lg,
    color: Colors.textMuted,
  },
  tabIconActive: {
    fontSize: FontSize.lg,
    color: Colors.primary,
  },
  tabLabel: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.medium,
    color: Colors.textMuted,
  },
  tabLabelActive: {
    fontSize: FontSize.xs,
    fontWeight: FontWeight.semibold,
    color: Colors.primary,
  },
  listItemContent: {
    flex: 1,
    gap: 2,
  },
  selectedMark: {
    fontSize: FontSize.md,
    fontWeight: FontWeight.bold,
    color: Colors.primary,
  },
  aviso: {
    borderWidth: 1,
    borderColor: Colors.primary,
    borderRadius: 12,
    padding: Spacing.lg,
    gap: Spacing.xs,
  },
});
