import { useCallback, useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter, useFocusEffect } from 'expo-router';
import { activateKeepAwakeAsync, deactivateKeepAwake } from 'expo-keep-awake';
import { tema } from '@/lib/tema';
import { hablar, detener } from '@/lib/tts';
import {
  cargarFrases,
  cargarHistorial,
  cargarConfig,
  incrementarUso,
  agregarAHistorial,
  type Frase,
  type Config,
} from '@/lib/storage';

export default function Pantalla() {
  const router = useRouter();
  const inputRef = useRef<TextInput>(null);
  const [texto, setTexto] = useState('');
  const [frases, setFrases] = useState<Frase[]>([]);
  const [historial, setHistorial] = useState<string[]>([]);
  const [config, setConfig] = useState<Config | null>(null);
  const [hablando, setHablando] = useState(false);

  // Cargar datos al enfocar la pantalla (vuelve de modales)
  useFocusEffect(
    useCallback(() => {
      (async () => {
        const [f, h, c] = await Promise.all([
          cargarFrases(),
          cargarHistorial(),
          cargarConfig(),
        ]);
        setFrases(f);
        setHistorial(h);
        setConfig(c);
      })();
    }, [])
  );

  // Pantalla siempre encendida mientras la app está abierta (uso en la mesa)
  useEffect(() => {
    activateKeepAwakeAsync('voz-inclusiva');
    return () => {
      deactivateKeepAwake('voz-inclusiva');
    };
  }, []);

  // Foco automático al abrir
  useEffect(() => {
    const t = setTimeout(() => inputRef.current?.focus(), 300);
    return () => clearTimeout(t);
  }, []);

  // Ordenar frases por uso (más usadas primero)
  const frasesOrdenadas = [...frases].sort((a, b) => b.usos - a.usos);

  const reproducir = async (textoARed: string, idFrase?: string) => {
    const t = textoARed.trim();
    if (!t) return;

    setHablando(true);
    await hablar(t, {
      voiceId: config?.voiceId,
      rate: config?.rate ?? 1.0,
      pitch: config?.pitch ?? 1.0,
      onDone: () => setHablando(false),
      onError: () => setHablando(false),
    });

    // Guardar en historial
    const nuevoHistorial = await agregarAHistorial(t);
    setHistorial(nuevoHistorial);

    // Si era frase frecuente, incrementar uso
    if (idFrase) {
      const nuevasFrases = await incrementarUso(idFrase);
      setFrases(nuevasFrases);
    }
  };

  const onHablarPress = () => {
    if (hablando) {
      detener();
      setHablando(false);
      return;
    }
    reproducir(texto);
    setTexto('');
  };

  const onSubmitEditing = () => {
    if (config?.autoSpeakOnEnter) {
      reproducir(texto);
      setTexto('');
      // Mantener teclado abierto
      inputRef.current?.focus();
    }
  };

  return (
    <SafeAreaView style={styles.contenedor} edges={['top']}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        keyboardVerticalOffset={0}
      >
        {/* Header con accesos */}
        <View style={styles.header}>
          <Text style={styles.titulo}>Voz Inclusiva</Text>
          <View style={styles.headerBotones}>
            <Pressable
              onPress={() => router.push('/frases')}
              style={styles.iconoHeader}
              hitSlop={12}
            >
              <Text style={styles.iconoTexto}>★</Text>
            </Pressable>
            <Pressable
              onPress={() => router.push('/configuracion')}
              style={styles.iconoHeader}
              hitSlop={12}
            >
              <Text style={styles.iconoTexto}>⚙</Text>
            </Pressable>
          </View>
        </View>

        {/* Frases frecuentes */}
        <View style={styles.seccion}>
          <Text style={styles.tituloSeccion}>FRASES FRECUENTES</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.scrollHorizontal}
          >
            {frasesOrdenadas.map((f) => (
              <Pressable
                key={f.id}
                onPress={() => reproducir(f.texto, f.id)}
                style={({ pressed }) => [
                  styles.chipFrase,
                  pressed && styles.chipFrasePresionado,
                ]}
              >
                <Text style={styles.chipTexto} numberOfLines={2}>
                  {f.texto}
                </Text>
              </Pressable>
            ))}
          </ScrollView>
        </View>

        {/* Historial reciente */}
        {historial.length > 0 && (
          <View style={styles.seccion}>
            <Text style={styles.tituloSeccion}>ÚLTIMAS DICHAS</Text>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={styles.scrollHorizontal}
            >
              {historial.slice(0, 6).map((h, i) => (
                <Pressable
                  key={`${i}-${h}`}
                  onPress={() => reproducir(h)}
                  style={({ pressed }) => [
                    styles.chipHistorial,
                    pressed && styles.chipHistorialPresionado,
                  ]}
                >
                  <Text style={styles.chipHistorialTexto} numberOfLines={2}>
                    {h}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Input principal */}
        <View style={styles.areaInput}>
          <TextInput
            ref={inputRef}
            style={styles.input}
            value={texto}
            onChangeText={setTexto}
            placeholder="Escribe lo que quieres decir…"
            placeholderTextColor={tema.textoTerciario}
            multiline
            autoCorrect
            autoCapitalize="sentences"
            returnKeyType="send"
            blurOnSubmit={false}
            onSubmitEditing={onSubmitEditing}
            textAlignVertical="top"
          />
        </View>

        {/* Botón hablar */}
        <View style={styles.areaBoton}>
          <Pressable
            onPress={onHablarPress}
            style={({ pressed }) => [
              styles.botonHablar,
              hablando && styles.botonHablando,
              pressed && styles.botonPresionado,
            ]}
          >
            <Text
              style={[
                styles.textoBoton,
                hablando && styles.textoBotonHablando,
              ]}
            >
              {hablando ? 'DETENER' : 'HABLAR'}
            </Text>
          </Pressable>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  contenedor: {
    flex: 1,
    backgroundColor: tema.bg,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 12,
  },
  titulo: {
    fontSize: 22,
    fontWeight: '700',
    color: tema.texto,
    letterSpacing: -0.5,
  },
  headerBotones: {
    flexDirection: 'row',
    gap: 16,
  },
  iconoHeader: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: tema.bgSecundario,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconoTexto: {
    fontSize: 20,
    color: tema.texto,
  },
  seccion: {
    marginBottom: 8,
  },
  tituloSeccion: {
    fontSize: 11,
    fontWeight: '700',
    color: tema.textoTerciario,
    letterSpacing: 1.5,
    paddingHorizontal: 20,
    marginBottom: 8,
  },
  scrollHorizontal: {
    paddingHorizontal: 16,
    gap: 8,
  },
  chipFrase: {
    backgroundColor: tema.bgTerciario,
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderRadius: tema.radio,
    marginRight: 8,
    maxWidth: 240,
    minHeight: 56,
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: tema.borde,
  },
  chipFrasePresionado: {
    backgroundColor: tema.acento,
    borderColor: tema.acento,
    transform: [{ scale: 0.97 }],
  },
  chipTexto: {
    color: tema.texto,
    fontSize: 16,
    fontWeight: '500',
  },
  chipHistorial: {
    backgroundColor: 'transparent',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: tema.radio,
    marginRight: 8,
    maxWidth: 240,
    borderWidth: 1,
    borderColor: tema.borde,
  },
  chipHistorialPresionado: {
    backgroundColor: tema.bgSecundario,
    transform: [{ scale: 0.97 }],
  },
  chipHistorialTexto: {
    color: tema.textoSecundario,
    fontSize: 14,
  },
  areaInput: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 12,
    paddingBottom: 8,
  },
  input: {
    flex: 1,
    backgroundColor: tema.bgSecundario,
    borderRadius: tema.radioGrande,
    padding: 20,
    fontSize: 24,
    lineHeight: 32,
    color: tema.texto,
    fontWeight: '500',
  },
  areaBoton: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 20,
  },
  botonHablar: {
    backgroundColor: tema.acento,
    height: 80,
    borderRadius: tema.radioGrande,
    alignItems: 'center',
    justifyContent: 'center',
  },
  botonHablando: {
    backgroundColor: tema.error,
  },
  botonPresionado: {
    transform: [{ scale: 0.98 }],
    opacity: 0.9,
  },
  textoBoton: {
    fontSize: 24,
    fontWeight: '800',
    color: tema.acentoTexto,
    letterSpacing: 2,
  },
  textoBotonHablando: {
    color: tema.texto,
  },
});
