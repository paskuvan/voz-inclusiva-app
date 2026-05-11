import AsyncStorage from '@react-native-async-storage/async-storage';

const KEYS = {
  FRASES: 'voz_inclusiva_frases_v1',
  HISTORIAL: 'voz_inclusiva_historial_v1',
  CONFIG: 'voz_inclusiva_config_v1',
};

export type Frase = {
  id: string;
  texto: string;
  usos: number;
  creadaEn: number;
};

export type Config = {
  voiceId: string | null;
  rate: number; // 0.1 - 2.0 (1.0 = normal)
  pitch: number; // 0.5 - 2.0
  autoSpeakOnEnter: boolean;
};

const FRASES_DEFAULT: Frase[] = [
  { id: '1', texto: 'Pásame la sal, por favor', usos: 0, creadaEn: Date.now() },
  { id: '2', texto: '¿Qué dijiste?', usos: 0, creadaEn: Date.now() },
  { id: '3', texto: 'No entendí, repite por favor', usos: 0, creadaEn: Date.now() },
  { id: '4', texto: 'Voy al baño, ya vuelvo', usos: 0, creadaEn: Date.now() },
  { id: '5', texto: 'Rico, gracias', usos: 0, creadaEn: Date.now() },
  { id: '6', texto: '¿Hay más?', usos: 0, creadaEn: Date.now() },
  { id: '7', texto: 'No, gracias', usos: 0, creadaEn: Date.now() },
  { id: '8', texto: 'Sí, por favor', usos: 0, creadaEn: Date.now() },
];

const CONFIG_DEFAULT: Config = {
  voiceId: null,
  rate: 1.0,
  pitch: 1.0,
  autoSpeakOnEnter: true,
};

export async function cargarFrases(): Promise<Frase[]> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.FRASES);
    if (!raw) {
      await AsyncStorage.setItem(KEYS.FRASES, JSON.stringify(FRASES_DEFAULT));
      return FRASES_DEFAULT;
    }
    return JSON.parse(raw);
  } catch (e) {
    console.error('Error cargando frases', e);
    return FRASES_DEFAULT;
  }
}

export async function guardarFrases(frases: Frase[]): Promise<void> {
  await AsyncStorage.setItem(KEYS.FRASES, JSON.stringify(frases));
}

export async function incrementarUso(id: string): Promise<Frase[]> {
  const frases = await cargarFrases();
  const actualizadas = frases.map((f) =>
    f.id === id ? { ...f, usos: f.usos + 1 } : f
  );
  await guardarFrases(actualizadas);
  return actualizadas;
}

export async function agregarFrase(texto: string): Promise<Frase[]> {
  const frases = await cargarFrases();
  const nueva: Frase = {
    id: String(Date.now()),
    texto: texto.trim(),
    usos: 0,
    creadaEn: Date.now(),
  };
  const actualizadas = [...frases, nueva];
  await guardarFrases(actualizadas);
  return actualizadas;
}

export async function eliminarFrase(id: string): Promise<Frase[]> {
  const frases = await cargarFrases();
  const actualizadas = frases.filter((f) => f.id !== id);
  await guardarFrases(actualizadas);
  return actualizadas;
}

export async function cargarHistorial(): Promise<string[]> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.HISTORIAL);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

export async function agregarAHistorial(texto: string): Promise<string[]> {
  const historial = await cargarHistorial();
  // Quitar duplicado si existe, ponerlo arriba, máximo 10
  const sinDuplicado = historial.filter((t) => t !== texto);
  const nuevo = [texto, ...sinDuplicado].slice(0, 10);
  await AsyncStorage.setItem(KEYS.HISTORIAL, JSON.stringify(nuevo));
  return nuevo;
}

export async function limpiarHistorial(): Promise<void> {
  await AsyncStorage.setItem(KEYS.HISTORIAL, JSON.stringify([]));
}

export async function cargarConfig(): Promise<Config> {
  try {
    const raw = await AsyncStorage.getItem(KEYS.CONFIG);
    if (!raw) return CONFIG_DEFAULT;
    return { ...CONFIG_DEFAULT, ...JSON.parse(raw) };
  } catch {
    return CONFIG_DEFAULT;
  }
}

export async function guardarConfig(config: Config): Promise<void> {
  await AsyncStorage.setItem(KEYS.CONFIG, JSON.stringify(config));
}
