import { useRouter } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { Colors, FontSize, FontWeight, Spacing } from "@/constants/theme";
import { usePresupuestos } from "@/context/PresupuestoContext";
import { globalStyles } from "@/styles/globalStyles";
import { convertirAString } from "@/utils/convertirAString";

const HistorialScreen = () => {
    const router = useRouter();
    const { presupuestos, editarPresupuesto } = usePresupuestos();

    const editar = (id: string) => {
        editarPresupuesto(id);
        router.navigate('/');
    };

    return (
        <View style={globalStyles.screen}>
            <ScrollView
                contentContainerStyle={[globalStyles.screenContent, styles.content]}
                showsVerticalScrollIndicator={false}
            >
                <View style={styles.barra}>
                    <Pressable
                        onPress={() => router.back()}
                        style={globalStyles.pillButton}
                    >
                        <Text style={globalStyles.pillButtonText}>‹ Nuevo</Text>
                    </Pressable>
                    <Text style={globalStyles.sectionTitle}>Historial</Text>
                </View>

                {presupuestos.length === 0 ? (
                    <Text style={globalStyles.body}>Todavía no hay presupuestos</Text>
                ) : (
                    presupuestos.map((p) => (
                        <Pressable
                            key={p.id}
                            style={styles.tarjeta}
                        >
                            <View style={styles.fila}>
                                <Text style={globalStyles.body}>
                                    {p.cliente ? p.cliente.nombreApellido : 'Sin cliente'}
                                </Text>
                                <Text style={styles.total}>{convertirAString(p.total)}</Text>
                            </View>
                            <Text style={globalStyles.muted}>
                                {p.descripcion} • {new Date(p.fecha).toLocaleDateString('es-AR')}
                            </Text>
                            
                            {p.formulario !== undefined && (
                                <Pressable onPress={() => editar(p.id)} hitSlop={8}>
                                    <Text style={globalStyles.linkButtonText}>Editar</Text>
                                </Pressable>
                            )}
                        </Pressable>
                    ))
                )}
            </ScrollView>
        </View>
    )
}

const styles = StyleSheet.create({
    content: {
        gap: Spacing.lg,
    },
    barra: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: Spacing.lg,
    },
    tarjeta: {
        backgroundColor: Colors.surface,
        borderWidth: 1,
        borderColor: Colors.border,
        borderRadius: 16,
        padding: Spacing.lg,
        gap: Spacing.xs,
    },
    fila: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        gap: Spacing.sm,
    },
    total: {
        fontSize: FontSize.xl,
        fontWeight: FontWeight.bold,
        color: Colors.primary,
    },
});

export default HistorialScreen;