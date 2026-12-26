# ScanHerb — Inteligencia Botánica

**Ludywon Studio** · `scanherb.com` · Versión `1.0.0`

Aplicación educativa, cultural y de bienestar general para explorar especies botánicas, consultar referencias académicas reales (**PubMed** y **Kew Gardens / POWO**), revisar perfiles preventivos de toxicidad y aprender sobre preparaciones tradicionales con una interfaz limpia inspirada en Apple Human Interface Guidelines.

> **Aviso legal:** ScanHerb no constituye consejo médico, diagnóstico, prescripción ni tratamiento profesional. La IA puede cometer errores al identificar plantas. Verifica siempre cualquier planta silvestre con un experto calificado.

## Estructura principal
- `App.tsx`, `components/`, `services/`, `tests/`: aplicación React 19 + TypeScript + Vite 6.
- `android/`: proyecto nativo Android (Capacitor, `com.ludywonstudio.scanherb`, `targetSdkVersion 35`).
- `ios/`: proyecto nativo Apple iOS (Capacitor, `Info.plist`, `PrivacyInfo.xcprivacy`).
- `public/`: `manifest.json`, íconos PNG y páginas legales listas para publicar (`privacy.html`, `terms.html`).
- `store/`: activos gráficos (`1024x1024`, `1024x500`), fichas ES/EN de **Google Play Console** y **App Store Connect**, Data Safety, guía de firma y [RELEASE_CHECKLIST.md](store/RELEASE_CHECKLIST.md).
- `.github/workflows/`: CI, build `.aab` de Android y validación Xcode en macOS.

## Comandos
```bash
npm install
npm test            # Ejecuta pruebas unitarias con Vitest
npm run lint        # Verificación TypeScript (tsc --noEmit)
npm run build:web   # Compila dist/ para web y Capacitor
npm run cap:sync    # Sincroniza dist/ hacia android/ e ios/
```

## Publicación en tiendas
Consulta [store/RELEASE_CHECKLIST.md](store/RELEASE_CHECKLIST.md) y [store/android/play-signing-guide.md](store/android/play-signing-guide.md).
