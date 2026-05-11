import { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  TextInput,
  Alert,
} from 'react-native';
import { tema } from '@/lib/tema';
import {
  cargarFrases,
  agregarFrase,
  eliminarFrase,
  type Frase,
} from '@/lib/storage';

export default function FrasesScreen() {
  const [frases, setFrases] = useState<Frase[]>([]);
  const [nueva, setNueva] = useState('');

  useEffect(() => {
    cargarFrases().then(setFrases);
  }, []);

  const onAgregar = async () => {
    const t = nueva.trim();
    if (!t) return;
    const actualizadas = await agregarFrase(t);
    setFrases(actualizadas);
    setNueva('');
  };

  const onEliminar = (id: string, texto: string) => {
    Alert.alert(
      'Eliminar frase',
      `¿Quieres eliminar "${texto}"?`,
      [
        { text: 'Cancelar', style: 'cancel' },
        {
          text: 'Eliminar',
          style: 'destructive',
          onPress: async () => {
            const actualizadas = await eliminarFrase(id);
            setFrases(actualizadas);
          },
        },
      ]
    );
  };

  return (
    <View style={styles.contenedor}>
      <ScrollView contentContainerStyle={{ padding: 20, paddingBottom: 40 }}>
        <Text style={styles.tituloSeccion}>AGREGAR NUEVA</Text>
        <View style={styles.tarjetaInput}>
          <TextInput
            style={styles.input}
            value={nueva}
            onChangeText={setNueva}
            placeholder="Escribe una frase que uses seguido…"
            placeholderTextColor={tema.textoTerciario}
            multiline
            autoCapitalize="sentences"
          />
          <Pressable
            onPress={onAgregar}
            disabled={!nueva.trim()}
            style={({ pressed }) => [
              styles.botonAgregar,
              !nueva.trim() && styles.botonAgregarDeshabilitado,
              pressed && styles.botonPresionado,
            ]}
          >
            <Text style={styles.textoBotonAgregar}>Agregar</Text>
          </Pressable>
        </View>

        <Text style={styles.tituloSeccion}>TUS FRASES ({frases.length})</Text>
        {frases
          .sort((a, b) => b.usos - a.usos)
          .map((f) => (
            <View key={f.id} style={styles.itemFrase}>
              <View style={{ flex: 1 }}>
                <Text style={styles.textoFrase}>{f.texto}</Text>
                <Text style={styles.usos}>
                  {f.usos === 0
                    ? 'Sin usar todavía'
                    : f.usos === 1
                    ? 'Usada 1 vez'
                    : `Usada ${f.usos} veces`}
                </Text>
              </View>
              <Pressable
                onPress={() => onEliminar(f.id, f.texto)}
                hitSlop={12}
                style={styles.botonEliminar}
              >
                <Text style={styles.textoEliminar}>Eliminar</Text>
              </Pressable>
            </View>
          ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    flex: 1,
    backgroundColor: tema.bg,
  },
  tituloSeccion: {
    fontSize: 11,
    fontWeight: '700',
    color: tema.textoTerciario,
    letterSpacing: 1.5,
    marginTop: 24,
    marginBottom: 8,
  },
  tarjetaInput: {
    backgroundColor: tema.bgSecundario,
    borderRadius: tema.radio,
    padding: 12,
  },
  input: {
    color: tema.texto,
    fontSize: 16,
    padding: 8,
    minHeight: 60,
    textAlignVertical: 'top',
  },
  botonAgregar: {
    backgroundColor: tema.acento,
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  botonAgregarDeshabilitado: {
    backgroundColor: tema.bgTerciario,
  },
  botonPresionado: {
    opacity: 0.85,
    transform: [{ scale: 0.98 }],
  },
  textoBotonAgregar: {
    color: tema.acentoTexto,
    fontWeight: '700',
    fontSize: 16,
    letterSpacing: 0.5,
  },
  itemFrase: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: tema.bgSecundario,
    padding: 16,
    borderRadius: tema.radio,
    marginBottom: 8,
  },
  textoFrase: {
    color: tema.texto,
    fontSize: 16,
    fontWeight: '500',
  },
  usos: {
    color: tema.textoTerciario,
    fontSize: 12,
    marginTop: 4,
  },
  botonEliminar: {
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  textoEliminar: {
    color: tema.error,
    fontSize: 14,
    fontWeight: '600',
  },
});
