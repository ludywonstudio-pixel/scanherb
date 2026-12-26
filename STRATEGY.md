# Estrategia de Monetización ScanHerb: El Codex Premium

## 1. Matriz de Características (Tiers)

| Característica | Gratuito (Buscador de Brotes) | Premium (Maestro Alquimista) |
| :--- | :---: | :---: |
| **Identificación Fotográfica** | ✅ Ilimitada | ✅ Ilimitada |
| **Alertas de Seguridad (General)** | ✅ | ✅ |
| **Filtro Regional (Geolocation)** | ❌ | ✅ (Previene Falsos Positivos Locales) |
| **Historial (Codex)** | 5 registros | ♾️ Ilimitado |
| **Sinterizador AI (Fórmulas)** | ❌ (Solo ver demos) | ✅ (Personalización Bio-perfil) |
| **Mentor Herbi (Chat)** | Básico | ✅ Avanzado (Interacciones Medicamentosas) |
| **Laboratorio Maestro** | Métodos Básicos | ✅ Recetas de Grado Farmacéutico |
| **Molecula Flow (AR Preview)** | ❌ | ✅ (Visualización Bioquímica) |

---

## 2. Plan de Precios y Psicología (Anchoring)

### Estrategia: El Efecto Anclaje
Presentamos dos opciones para forzar al cerebro a elegir la anual como el "camino lógico":

1.  **Mensual: $9.99 USD**
    *   *Psicología:* Se percibe como un compromiso bajo pero costoso a largo plazo ($120/año). Ideal para usuarios esporádicos o con "miedo al compromiso".
2.  **Anual: $59.99 USD** (Equivale a **$4.99/mes**)
    *   *Psicología:* **Efecto de Ahorro Percibido (50%)**. Al anclar el precio mensual en $9.99, los $4.99 se sienten como una ganga. Es el "Precio del Cuidador": menos de lo que cuesta un suplemento herbolario al mes para proteger a toda la familia.

---

## 3. Puntos de Contacto para Conversión (Herbi Insights)

He implementado 3 disparadores psicológicos dentro del flujo de la app:

1.  **El "Fear of Missing Safety" (Miedo a la Inseguridad):**
    *   *Disparador:* Cuando un usuario escanea una planta con apariencia similar a una tóxica.
    *   *Mensaje de Herbi:* "Detecto plantas tóxicas muy similares al perejil en tu zona. El Filtro Regional Premium podría salvarte de un susto. ¿Quieres activar la protección geográfica?"

2.  **El "Expert Curiosity" (Recompensa de Conocimiento):**
    *   *Disparador:* Al intentar usar el Laboratorio sin ser premium.
    *   *Mensaje de Herbi:* "Tengo una fórmula maestra para tu perfil biométrico, pero se encuentra bajo llave en el Codex Premium. ¿Te gustaría verla?"

3.  **El "Limit Friction" (Fricción de Almacenamiento):**
    *   *Disparador:* Cuando el usuario intenta guardar su 6to hallazgo.
    *   *Mensaje de Herbi:* "Tu jardín de sabiduría está lleno. Expande tu Codex al infinito y conserva cada secreto botánico con Premium."

---

## 4. Matriz de Validación de IA (Confidence Scores)

Para garantizar la seguridad médica, hemos definido que el sistema no dará recomendaciones de ingesta si el **Confidence Score** es menor a:

*   **Identificación Botánica:** > 0.92 (92%)
*   **Interacción Medicamentosa:** > 0.98 (98% - Basado en base de datos determinística)
*   **Recomendación de Dosis:** > 0.95 (Ajustada por peso/edad)

Si el score es menor, el sistema forzará un mensaje de: **"Espécimen No Verificado: Consulta a un botánico local antes de procesar".**
