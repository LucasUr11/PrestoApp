import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { Colors, Spacing } from '@/constants/theme';
import { usePerfil } from '@/context/PerfilContext';
import { globalStyles } from '@/styles/globalStyles';
import { Perfil } from '@/utils/perfil';

const PerfilScreen = () => {
  const { perfil, setPerfil } = usePerfil();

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

        <View style={globalStyles.card}>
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
      </ScrollView>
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
});

export default PerfilScreen;