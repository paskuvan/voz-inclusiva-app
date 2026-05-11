# Voz Inclusiva — App nativa

App de texto a voz pensada para uso real en la mesa familiar. Escribes, presionas enter (o el botón grande), y tu familia te escucha.

## Instalación

Requisitos: Node 20+, un iPhone con la app **Expo Go** instalada desde App Store.

```bash
cd voz-inclusiva-app
npm install
npx expo start
```

Al iniciar verás un código QR en la terminal. Lo escaneas con la cámara del iPhone y se abre en Expo Go.

## Estructura

```
voz-inclusiva-app/
├── app/
│   ├── _layout.tsx         # Layout raíz con navegación
│   ├── index.tsx           # Pantalla principal (entrada de texto)
│   ├── configuracion.tsx   # Voces, velocidad, tono
│   └── frases.tsx          # Gestión de frases frecuentes
├── lib/
│   ├── tts.ts              # Lógica de text-to-speech
│   ├── storage.ts          # AsyncStorage (frases, historial, config)
│   └── tema.ts             # Tema visual
├── app.json
├── package.json
└── tsconfig.json
```

## Funcionalidades de la Fase 1

- **Entrada de texto grande**, con foco automático al abrir
- **Botón HABLAR** que reproduce con feedback háptico
- **Enter para hablar** sin botón (configurable)
- **Frases frecuentes** preconfiguradas y editables, ordenadas por uso real
- **Historial** de las últimas 10 frases dichas, reproducibles con un toque
- **Selector de voz** con todas las voces en español del iPhone
- **Velocidad y tono** ajustables
- **Pantalla siempre encendida** mientras usas la app (clave en la mesa)
- **Tema oscuro** por defecto para uso prolongado sin cansar la vista

## Mejorar la voz en iPhone

Por defecto iOS usa la voz "compacta" (sintética y robótica). Para escuchar la diferencia:

1. Ajustes → Accesibilidad → Contenido leído → Voces → Español
2. Descarga "Mónica (Mejorada)" o "Paulina (Mejorada)" o cualquiera con tag "Premium"
3. Abre Voz Inclusiva → ⚙ Configuración → selecciona la voz mejorada
4. Las voces Premium son **mucho** más naturales

## Probar antes de publicar

Antes de pasar al EAS Build y App Store, úsala una semana en la vida real (en la mesa, con tu familia). Anota:

- ¿Qué frases nuevas agregaste?
- ¿La velocidad por defecto está bien?
- ¿El historial es útil o estorba?
- ¿Algún gesto te falta?

Con esos aprendizajes iteramos antes de empaquetar para App Store.

## Próximos pasos sugeridos

**Fase 2:** Carpetas de frases por contexto (familia, trabajo, médico), búsqueda dentro de frases, iconos por categoría.

**Fase 3:** Widget de iOS con las 3 frases más usadas en pantalla de inicio, Atajos de Siri ("Hey Siri, voz inclusiva di X"), Share Sheet desde otras apps.

**Fase 4:** Build de producción con EAS, TestFlight, App Store.
