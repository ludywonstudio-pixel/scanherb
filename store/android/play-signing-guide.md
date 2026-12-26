# Guía de Firma y Release — Android (Google Play Console)

## 1. Generar Keystore de subida (una sola vez, fuera del repo)
```powershell
keytool -genkey -v -keystore "$HOME\scanherb-upload.jks" -keyalg RSA -keysize 2048 -validity 10000 -alias scanherb-upload
```
> **IMPORTANTE:** Nunca subas archivos `.jks` o `.keystore` a GitHub. Guárdalos en un gestor seguro de contraseñas y respaldo cifrado.

## 2. Configurar variables de entorno o GitHub Secrets
- `SCANHERB_KEYSTORE_PATH` (ruta local al `.jks`) o `ANDROID_KEYSTORE_BASE64` (en GitHub Actions)
- `SCANHERB_KEYSTORE_PASSWORD`
- `SCANHERB_KEY_ALIAS` (`scanherb-upload`)
- `SCANHERB_KEY_PASSWORD`

## 3. Compilar el App Bundle (`.aab`) para Google Play
```powershell
npm run build:web
npx cap sync android
cd android
.\gradlew.bat bundleRelease
```
El archivo resultante estará en:
`android/app/build/outputs/bundle/release/app-release.aab`

## 4. Subir a Google Play Console
1. Crea la app `com.ludywonstudio.scanherb` en Google Play Console.
2. Activa **Play App Signing**.
3. Sube `app-release.aab` en **Pruebas internas (Internal Testing)** antes de Producción.
4. Copia textos desde `store/google-play/STORE_LISTING_ES_EN.md`, respuestas desde `DATA_SAFETY_AND_DECLARATIONS.md`, e ícono (`public/icons/icon-512.png`) + gráfico destacado (`store/assets/google-play-feature-graphic-1024x500.png`).
