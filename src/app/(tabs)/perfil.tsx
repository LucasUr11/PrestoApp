import { useState } from 'react';
import { Alert, Modal, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { FormularioCliente } from '@/components/FormularioCliente';
import { SegmentedControl } from '@/components/SegmentedControl';
import { Colors, Spacing } from '@/constants/theme';
import { useClientes } from '@/context/ClientesContext';
import { usePerfil } from '@/context/PerfilContext';
import { globalStyles } from '@/styles/globalStyles';
import { actualizarCliente, agregarCliente, Cliente, crearCliente, DatosCliente, quitarClientes } from '@/utils/clientes';
import { Perfil } from '@/utils/perfil';

const PerfilScreen = () => {
  const { perfil, setPerfil } = usePerfil();
  const { clientes, setClientes } = useClientes();

  // Guarda a quien se está editando o 'null' si se está creanodo uno nuevo.-
  const [clienteEnEdicion, setClienteEnEdicion] = useState<Cliente | null>(null)
  const [mostrarFormulario, setMostrarFormulario] = useState(false);

  const abrirNuevo = () => {
    setClienteEnEdicion(null);
    setMostrarFormulario(true);
  };

  const abrirEdicion = (cliente: Cliente) => {
    setClienteEnEdicion(cliente);
    setMostrarFormulario(true);
  };

  const guardarCliente = (datos: DatosCliente) => {
    if (clienteEnEdicion) {
      setClientes((actuales) => actualizarCliente(actuales, clienteEnEdicion.id, datos));
    } else {
      setClientes((actuales) => agregarCliente(actuales, crearCliente(datos)));
    }
    setMostrarFormulario(false);
  };

  // Eliminar clientes.-
  const confirmarEliminar = (id: string, nombre: string) => {
    Alert.alert(
      'Eliminar cliente',
      `¿Querés eliminar a ${nombre}? Los presupuesto que hiciste no se borran.`,
      [
        { text: 'Eliminar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: () => setClientes((actuales) => quitarClientes(actuales, id)),
        },
      ]
    );
  }

  const cambiarCampo = (campo: keyof Perfil, texto: string) => {
    setPerfil((actuales) => ({ ...actuales, [campo]: texto }));
  };

  return (
    <View style={globalStyles.screen}>
      <ScrollView
        automaticallyAdjustKeyboardInsets
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={[globalStyles.screenContent, styles.content]}
        showsVerticalScrollIndicator={false}
      >
        <Text style={globalStyles.title}>Perfil</Text>

        <View style={globalStyles.card}>
          <View style={styles.field}>
            <Text style={globalStyles.label}>Nombre del estudio</Text>
            <TextInput
              value={perfil.nombreEstudio}
              onChangeText={(t) => cambiarCampo('nombreEstudio', t)}
              autoCapitalize='words'
              placeholder="Ej. Estudio Lucas"
              placeholderTextColor={Colors.placeholder}
              style={globalStyles.textInput}
            />
          </View>

          <View style={styles.field}>
            <Text style={globalStyles.label}>Tarifa por hora</Text>
            <TextInput
              value={perfil.tarifaHora}
              onChangeText={(t) => cambiarCampo('tarifaHora', t)}
              keyboardType="decimal-pad"
              placeholder="0"
              placeholderTextColor={Colors.placeholder}
              style={globalStyles.textInput}
            />
          </View>
        </View>

        {/* MONEDA + MENSAJE FAVORITO PARA ENVIAR.- */}
        <View style={globalStyles.card}>

          {/* MONEDA.- */}
          <View style={styles.field}>
            <Text style={globalStyles.label}>Moneda</Text>
            <SegmentedControl
              options={[
                { value: 'ARS', label: 'Pesos' },
                { value: 'USD', label: 'Dólares' },
                { value: 'EUR', label: 'Euros' },
              ]}
              value={perfil.moneda}
              onChange={(m) => setPerfil((actuales) => ({ ...actuales, moneda: m }))}
            />
          </View>

          {/* MENSAJE.- */}
          <View style={styles.field}>
            <Text style={globalStyles.label}>Mensaje favorito</Text>
            <TextInput
              value={perfil.mensajeFavorito}
              onChangeText={(t) => cambiarCampo('mensajeFavorito', t)}
              multiline
              placeholder="Ej: Hola, te paso el presupuesto que hablamos."
              placeholderTextColor={Colors.placeholder}
              style={[globalStyles.textInput, styles.mensaje]}
            />
            <Text style={globalStyles.muted}>
              Es el texto que acompaña al presupuesto cuando lo enviás.
            </Text>
          </View>
        </View>

        {/* LISTA DE CLIENTES.- */}
        <View style={styles.seccionClientes}>

          <View style={styles.filaTitulo}>
            <Text style={globalStyles.sectionTitle}>Clientes</Text>
            <Text style={globalStyles.muted}>{clientes.length} en total</Text>
          </View>

          {clientes.length === 0 ? (
            <Text style={globalStyles.body}>Todavia no hay clientes</Text>
          ) : (
            clientes.map((cliente) => (
              <View
                key={cliente.id}
                style={styles.tarjetaCliente}
              >
                <View style={styles.datosCliente}>
                  <Text style={globalStyles.body}>{cliente.nombreApellido}</Text>
                  {cliente.empresa !== '' && (
                    <Text style={globalStyles.muted}>{cliente.empresa}</Text>
                  )}
                </View>

                <View style={styles.acciones}>
                  <Pressable onPress={() => abrirEdicion(cliente)} hitSlop={8}>
                    <Text style={globalStyles.linkButtonText}>Editar</Text>
                  </Pressable>
                  <Pressable onPress={() => confirmarEliminar(cliente.id, cliente.nombreApellido)} hitSlop={8}>
                    <Text style={globalStyles.linkButtonText}>Eliminar</Text>
                  </Pressable>
                </View>
              </View>
            ))
          )}

          <Pressable
            onPress={() => abrirNuevo()}
            style={globalStyles.primaryButton}
          >
            <Text style={globalStyles.primaryButtonText}>+ Agregar cliente</Text>
          </Pressable>

        </View>
      </ScrollView>

      <Modal
        visible={mostrarFormulario}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setMostrarFormulario(false)}
      >
        <FormularioCliente
          inicial={clienteEnEdicion ?? undefined}
          onGuardar={guardarCliente}
          onCancelar={() => setMostrarFormulario(false)}
        />
      </Modal>
    </View>
  )
};

const styles = StyleSheet.create({
  content: {
    gap: Spacing.lg,
  },
  field: {
    gap: Spacing.sm,
  },
  mensaje: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  seccionClientes: {
    gap: Spacing.sm,
  },
  filaTitulo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  tarjetaCliente: {
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
    borderRadius: 16,
    padding: Spacing.lg,
    gap: Spacing.xs,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  datosCliente: {
    flex: 1,
    gap: Spacing.xs,
  },
  acciones: {
    flexDirection: 'row',
    gap: Spacing.lg,
  },
});

export default PerfilScreen;