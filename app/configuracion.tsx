import { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Pressable,
  ScrollView,
  Switch,
} from 'react-native';
import Slider from '@react-native-community/slider';
import { tema } from '@/lib/tema';
import { cargarConfig, guardarConfig, type Config } from '@/lib/storage';
import { obtenerVocesEspanol, hablar, type Voz } from '@/lib/tts';

export default function ConfiguracionScreen() {
  const [config, setConfig] = useState<Config | null>(null);
  const [voces, setVoces] = useState<Voz[]>([]);

  useEffect(() => {
    (async () => {
      const [c, v] = await Promise.all([cargarConfig(), obtenerVocesEspanol()]);
      setConfig(c);
      setVoces(v);
    })();
  }, []);

  const actualizar = async (cambios: Partial<Config>) => {
    if (!config) return;
    const nueva = { ...config, ...cambios };
    setConfig(nueva);
    await guardarConfig(nueva);
  };

  const probarVoz = (voiceId: string | null) => {
    hablar('Hola, así suena esta voz', {
      voiceId,
      rate: config?.rate,
      pitch: config?.pitch,
    });
  };

  if (!config) return null;

  return (
    <ScrollView style={styles.contenedor} contentContainerStyle={{ padding: 20 }}>
      <Text style={styles.tituloSeccion}>VELOCIDAD</Text>
      <View style={styles.tarjeta}>
        <Text style={styles.valorActual}>{config.rate.toFixed(2)}x</Text>
        <Slider
          minimumValue={0.5}
          maximumValue={1.5}
          value={config.rate}
          onSlidingComplete={(v) => actualizar({ rate: v })}
          minimumTrackTintColor={tema.acento}
          maximumTrackTintColor={tema.borde}
          thumbTintColor={tema.acento}
        />
        <View style={styles.etiquetasSlider}>
          <Text style={styles.etiquetaSlider}>Lento</Text>
          <Text style={styles.etiquetaSlider}>Normal</Text>
          <Text style={styles.etiquetaSlider}>Rápido</Text>
        </View>
      </View>

      <Text style={styles.tituloSeccion}>TONO</Text>
      <View style={styles.tarjeta}>
        <Text style={styles.valorActual}>{config.pitch.toFixed(2)}</Text>
        <Slider
          minimumValue={0.7}
          maximumValue={1.3}
          value={config.pitch}
          onSlidingComplete={(v) => actualizar({ pitch: v })}
          minimumTrackTintColor={tema.acento}
          maximumTrackTintColor={tema.borde}
          thumbTintColor={tema.acento}
        />
        <View style={styles.etiquetasSlider}>
          <Text style={styles.etiquetaSlider}>Grave</Text>
          <Text style={styles.etiquetaSlider}>Normal</Text>
          <Text style={styles.etiquetaSlider}>Agudo</Text>
        </View>
      </View>

      <Text style={styles.tituloSeccion}>HABLAR AL PRESIONAR ENTER</Text>
      <View style={styles.tarjeta}>
        <View style={styles.fila}>
          <Text style={styles.textoFila}>Reproducir automáticamente</Text>
          <Switch
            value={config.autoSpeakOnEnter}
            onValueChange={(v) => actualizar({ autoSpeakOnEnter: v })}
            trackColor={{ false: tema.borde, true: tema.acento }}
            thumbColor={tema.texto}
          />
        </View>
        <Text style={styles.descripcion}>
          Cuando esté activado, al presionar la tecla enter del teclado se
          reproduce el texto sin tocar el botón.
        </Text>
      </View>

      <Text style={styles.tituloSeccion}>VOZ</Text>
      <View style={styles.tarjeta}>
        <Text style={styles.descripcion}>
          Para mejores voces, ve a Ajustes del iPhone → Accesibilidad → Contenido
          leído → Voces → Español, y descarga las voces "Mejorada" o "Premium".
        </Text>
      </View>

      <Pressable
        onPress={() => {
          actualizar({ voiceId: null });
          probarVoz(null);
        }}
        style={[
          styles.itemVoz,
          !config.voiceId && styles.itemVozSeleccionado,
        ]}
      >
        <View style={{ flex: 1 }}>
          <Text style={styles.nombreVoz}>Predeterminada del sistema</Text>
          <Text style={styles.detalleVoz}>Voz por defecto del idioma</Text>
        </View>
        {!config.voiceId && <Text style={styles.check}>✓</Text>}
      </Pressable>

      {voces.map((v) => (
        <Pressable
          key={v.identifier}
          onPress={() => {
            actualizar({ voiceId: v.identifier });
            probarVoz(v.identifier);
          }}
          style={[
            styles.itemVoz,
            config.voiceId === v.identifier && styles.itemVozSeleccionado,
          ]}
        >
          <View style={{ flex: 1 }}>
            <Text style={styles.nombreVoz}>{v.name}</Text>
            <Text style={styles.detalleVoz}>
              {v.language} · {v.quality}
            </Text>
          </View>
          {config.voiceId === v.identifier && (
            <Text style={styles.check}>✓</Text>
          )}
        </Pressable>
      ))}

      <View style={{ height: 40 }} />
    </ScrollView>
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
  tarjeta: {
    backgroundColor: tema.bgSecundario,
    borderRadius: tema.radio,
    padding: 16,
  },
  valorActual: {
    color: tema.acento,
    fontSize: 28,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 8,
  },
  etiquetasSlider: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 4,
  },
  etiquetaSlider: {
    color: tema.textoTerciario,
    fontSize: 11,
  },
  fila: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  textoFila: {
    color: tema.texto,
    fontSize: 16,
    flex: 1,
  },
  descripcion: {
    color: tema.textoSecundario,
    fontSize: 13,
    marginTop: 8,
    lineHeight: 18,
  },
  itemVoz: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: tema.bgSecundario,
    padding: 16,
    borderRadius: tema.radio,
    marginTop: 8,
    borderWidth: 1,
    borderColor: tema.borde,
  },
  itemVozSeleccionado: {
    borderColor: tema.acento,
  },
  nombreVoz: {
    color: tema.texto,
    fontSize: 16,
    fontWeight: '600',
  },
  detalleVoz: {
    color: tema.textoTerciario,
    fontSize: 12,
    marginTop: 2,
  },
  check: {
    color: tema.acento,
    fontSize: 22,
    fontWeight: '700',
  },
});
