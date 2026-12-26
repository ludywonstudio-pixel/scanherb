# Checklist de Publicación — ScanHerb v1.0.0

## Antes de enviar (común)
- [ ] Publicar `public/privacy.html` en `https://scanherb.com/privacy.html` y `public/terms.html` en `https://scanherb.com/terms.html`.
- [ ] Configurar `VITE_REVENUECAT_PUBLIC_SDK_KEY`, `VITE_SUPABASE_URL` y `VITE_SUPABASE_ANON_KEY` en entorno de build / GitHub Secrets.
- [ ] Crear productos `scanherb_pro_monthly` ($4.99), `scanherb_pro_annual` ($39.99), `scanherb_pro_family` ($59.99) y `scanherb_pro_founder` ($99.00) y vincularlos al entitlement `premium` en RevenueCat.
- [ ] Ejecutar capturas reales de la app (teléfono + tablet) mostrando Escáner, Ficha verificada, Preparaciones, Calculadora dual, Diario de Alquimia y Centro Legal.
- [ ] Ejecutar `npm test` y confirmar 100% en verde.

## Google Play Console (Android)
- [x] Proyecto nativo `android/` con Capacitor (`com.ludywonstudio.scanherb`, `targetSdkVersion 35`).
- [x] `AndroidManifest.xml` limpio (`INTERNET`, `CAMERA`, `ACCESS_COARSE_LOCATION`, `com.android.vending.BILLING`, `usesCleartextTraffic="false"`).
- [x] Ícono `512x512` (`public/icons/icon-512.png`) y Gráfico destacado `1024x500` (`store/assets/google-play-feature-graphic-1024x500.png`).
- [x] Ficha ES/EN y Data Safety en `store/google-play/`.
- [ ] Firmar `app-release.aab` con tu upload keystore y subir a Internal Testing.

## App Store Connect (Apple iOS)
- [x] Proyecto nativo `ios/` con Capacitor (`com.ludywonstudio.scanherb`).
- [x] `Info.plist` con textos en español de permisos y `ITSAppUsesNonExemptEncryption = false`.
- [x] Manifiesto obligatorio `ios/App/App/PrivacyInfo.xcprivacy`.
- [x] Ícono opaco sin transparencia `1024x1024` (`store/assets/appstore-icon-1024.png`).
- [x] Ficha ES/EN, Nutrition Labels y App Review Notes en `store/apple/`.
- [ ] Abrir `ios/App/App.xcworkspace` en Xcode (macOS) o usar el workflow `.github/workflows/ios-release.yml` para Archive y TestFlight.
