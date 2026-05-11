import * as Speech from 'expo-speech';
import * as Haptics from 'expo-haptics';
import { Audio } from 'expo-av';

// Configurar audio para que suene SIEMPRE, incluso con el iPhone en silencio
// Esto es crítico para uso de Voz Inclusiva en la mesa
let audioConfigurado = false;
async function configurarAudio() {
  if (audioConfigurado) return;
  try {
    await Audio.setAudioModeAsync({
      playsInSilentModeIOS: true,
      staysActiveInBackground: false,
      shouldDuckAndroid: true,
      playThroughEarpieceAndroid: false,
    });
    audioConfigurado = true;
  } catch (e) {
    console.error('Error configurando audio', e);
  }
}

export type Voz = {
  identifier: string;
  name: string;
  language: string;
  quality: string;
};

export async function obtenerVocesEspanol(): Promise<Voz[]> {
  try {
    const todas = await Speech.getAvailableVoicesAsync();
    return todas
      .filter((v) => v.language.startsWith('es'))
      .map((v) => ({
        identifier: v.identifier,
        name: v.name,
        language: v.language,
        quality: v.quality,
      }))
      .sort((a, b) => {
        const score = (q: string) =>
          q === 'Enhanced' ? 2 : q === 'Premium' ? 3 : 1;
        return score(b.quality) - score(a.quality);
      });
  } catch (e) {
    console.error('Error obteniendo voces', e);
    return [];
  }
}

export type OpcionesHablar = {
  voiceId?: string | null;
  rate?: number;
  pitch?: number;
  onStart?: () => void;
  onDone?: () => void;
  onError?: (err: Error) => void;
};

export async function hablar(
  texto: string,
  opciones: OpcionesHablar = {}
): Promise<void> {
  if (!texto.trim()) return;

  // Configurar audio antes de hablar
  await configurarAudio();

  try {
    await Speech.stop();
  } catch {}

  try {
    await Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
  } catch {}

  Speech.speak(texto, {
    language: 'es-CL',
    voice: opciones.voiceId || undefined,
    rate: opciones.rate ?? 1.0,
    pitch: opciones.pitch ?? 1.0,
    volume: 1.0,
    onStart: opciones.onStart,
    onDone: async () => {
      try {
        await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
      } catch {}
      opciones.onDone?.();
    },
    onError: (err) => {
      console.error('Error TTS', err);
      opciones.onError?.(err as Error);
    },
  });
}

export async function detener(): Promise<void> {
  try {
    await Speech.stop();
  } catch {}
}

export async function estaHablando(): Promise<boolean> {
  try {
    return await Speech.isSpeakingAsync();
  } catch {
    return false;
  }
}