# Google Play Console — Data Safety, Declaraciones y Productos

## 1. Data Safety (Seguridad de los Datos)
| Pregunta | Respuesta |
|---|---|
| ¿La app recopila o comparte datos de usuario? | **Recopilación mínima opcional** (no venta ni publicidad dirigida). |
| ¿Los datos se cifran en tránsito? | **Sí** (HTTPS / TLS). |
| ¿Ofrece mecanismo de eliminación de datos? | **Sí** (`Perfil → Borrar datos locales` + correo `soporte@scanherb.com`). |
| Ubicación aproximada | **Opcional** — funcionalidad de referencias regionales (no compartida con terceros para ads). |
| Fotos / Cámara | **Opcional** — solo cuando el usuario captura/sube una planta. |
| Información financiera | **Ninguna recopilada por ScanHerb** (procesada por Google Play Billing). |
| Datos de salud / médicos | **No** (se eliminaron campos de peso, edad y metabolismo). |

## 2. Declaraciones Obligatorias
- **Health Apps Declaration:** Marcar que la app **NO** provee diagnóstico, prescripción ni tratamiento médico; es exclusivamente educativa, cultural y de referencia botánica.
- **AI-Generated Content:** Indicar que usa IA para asistir en educación botánica, con descargo legal obligatorio en el Onboarding y pie fijo en cada ficha/preparación.
- **Público objetivo:** **18+** (o mayores con supervisión). No diseñada para niños.
- **Anuncios:** Sin anuncios en ScanHerb Pro (indicar según configuración activa de la versión).

## 3. Productos en Google Play Billing / RevenueCat
| Plan | Product ID sugerido | Tipo | Precio USD |
|---|---|---|---|
| Mensual | `scanherb_pro_monthly` | Suscripción mensual | `$4.99` |
| Anual | `scanherb_pro_annual` | Suscripción anual | `$39.99` |
| Familiar | `scanherb_pro_family` | Suscripción anual | `$59.99` |
| Founder | `scanherb_pro_founder` | Compra única (Non-consumable) | `$99.00` |

Entitlement en RevenueCat: **`premium`**.
Configurar variable de entorno `VITE_REVENUECAT_PUBLIC_SDK_KEY` antes de generar el build de producción.
