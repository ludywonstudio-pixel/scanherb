import { PlantAnalysis, AlchemicalSynthesis, Ingredient } from '../types';

const LEGAL_NOTE =
  'Nota: Esta información y preparación tienen fines puramente educativos, culturales y de bienestar general; no constituyen consejo médico, diagnóstico ni tratamiento profesional.';

const buildLinks = (scientificName: string) => [
  {
    source: 'PubMed',
    url: `https://pubmed.ncbi.nlm.nih.gov/?term=${encodeURIComponent(scientificName)}`,
  },
  {
    source: 'Kew Gardens (POWO)',
    url: `https://powo.science.kew.org/results?q=${encodeURIComponent(scientificName)}`,
  },
];

const buildStandardDetailedUsage = (commonName: string, scientificName: string, compound: string, culturalSummary: string) => ({
  historical: [
    {
      title: 'Infusión Tradicional en la Cultura',
      description: culturalSummary,
      tutorialSteps: [
        `Reunir material vegetal seco de ${commonName} debidamente identificado.`,
        'Verter agua caliente (85–90 °C), tapar y dejar reposar de 5 a 8 minutos.',
        `Colar antes de servir. ${LEGAL_NOTE}`,
      ],
    },
    {
      title: 'Aromaterapia e Historia Popular',
      description: `Referencias históricas describen el uso aromático de ${commonName} en hogares y jardines tradicionales.`,
      tutorialSteps: [
        'Colocar flores u hojas secas en un saquito de tela transpirable.',
        'Disfrutar de su aroma suave en espacios ventilados.',
        `Suspender ante cualquier molestia. ${LEGAL_NOTE}`,
      ],
    },
    {
      title: 'Presencia en la Herbolaria Clásica',
      description: `${commonName} (${scientificName}) aparece documentada en diversos compendios botánicos europeos y americanos.`,
      tutorialSteps: [
        'Consultar su ficha taxonómica oficial en Kew Gardens (POWO).',
        'Explorar literatura académica revisada por pares en PubMed.',
        LEGAL_NOTE,
      ],
    },
  ],
  scientific: [
    {
      title: `Compuesto Documentado: ${compound}`,
      description: `Estudios en PubMed exploran la composición química de ${scientificName}, incluyendo la presencia de ${compound}.`,
      tutorialSteps: [
        'Revisión fitoquímica descriptiva en bases académicas públicas.',
        'Esta referencia no afirma tratar ni prevenir enfermedades.',
      ],
    },
    {
      title: 'Identificación Taxonómica',
      description: `Clasificación verificada en fuentes botánicas públicas bajo el nombre científico ${scientificName}.`,
      tutorialSteps: [
        'Comparar rasgos morfológicos con referencias oficiales.',
        'Nunca ingerir una planta silvestre sin verificación de un experto calificado.',
      ],
    },
    {
      title: 'Precauciones Documentadas',
      description: 'Consulta siempre a tu médico antes de combinar plantas con medicamentos o en caso de alergias.',
      tutorialSteps: [
        'Revisar la sección de toxicidad y posibles interacciones.',
        'Ante embarazo, lactancia o uso en menores, consultar supervisión médica profesional.',
      ],
    },
  ],
  botanicalAdults: [
    {
      title: 'Infusión Tradicional de Cocina',
      description: `Preparación estándar de referencia cultural para disfrutar el aroma y sabor de ${commonName}.`,
      tutorialSteps: [
        'Ingredientes: 1 cucharadita (~1.5 g) de planta seca por 1 taza (200 ml) de agua caliente.',
        'Pasos: verter agua caliente, tapar de 5 a 8 minutos y colar.',
        LEGAL_NOTE,
      ],
    },
    {
      title: 'Uso Aromático Ambiental',
      description: 'Referencia tradicional para perfumar infusiones de ambiente o popurrís secos.',
      tutorialSteps: [
        'Reunir flores u hojas completamente secas.',
        'Colocar en un cuenco o difusor sin ingerir.',
        LEGAL_NOTE,
      ],
    },
    {
      title: 'Conservación en Despensa',
      description: 'Buenas prácticas generales para conservar el aroma del material seco.',
      tutorialSteps: [
        'Guardar en frasco hermético de vidrio ámbar o en lugar oscuro.',
        'Mantener en espacio fresco y seco (< 60 % humedad relativa).',
      ],
    },
  ],
  botanicalChildren: [
    {
      title: 'Advertencia para Infantes y Embarazo',
      description:
        'No se recomienda la automedicación ni preparaciones caseras para bebés, niños pequeños, embarazo, lactancia o uso ocular sin supervisión médica profesional.',
      tutorialSteps: [
        'Consultar siempre al pediatra o profesional de la salud.',
        'Evitar cualquier preparación casera en ojos o lactantes.',
      ],
    },
  ],
});

export const BOTANICAL_CATALOG: PlantAnalysis[] = [
  {
    scientificName: 'Matricaria chamomilla',
    commonName: 'Manzanilla',
    family: 'Asteraceae',
    description:
      'Planta herbácea anual aromática de flores blancas con centro amarillo. Muy apreciada históricamente en infusiones de sobremesa y aromaterapia suave.',
    properties: ['Aromática', 'Relajante', 'Confort digestivo', 'Infusión tradicional'],
    ethnobotanicalProperties: ['Aromática', 'Relajante', 'Confort digestivo', 'Infusión tradicional'],
    ethnobotanicalDetails: [
      {
        property: 'Relajante',
        levelOfEvidence: 'Tradicional',
        description:
          'Se ha utilizado tradicionalmente en infusiones calientes asociadas con momentos de calma y descanso nocturno.',
      },
      {
        property: 'Confort digestivo',
        levelOfEvidence: 'Tradicional',
        description:
          'Asociada en la herbolaria popular con el disfrute de una bebida suave después de las comidas.',
      },
      {
        property: 'Aromática',
        levelOfEvidence: 'Científico',
        description:
          'Sus flores contienen compuestos volátiles como bisabolol y flavonoides como la apigenina, descritos en literatura de PubMed.',
      },
    ],
    traditionalUses: ['Infusión de sobremesa', 'Aromaterapia suave', 'Cocina botánica'],
    traditionalDetails: [
      {
        use: 'Infusión de sobremesa',
        history: 'Una de las infusiones herbales más extendidas en la tradición europea y latinoamericana.',
        preparation: 'Verter agua caliente sobre 1 cucharadita de flores secas, reposar 5–7 minutos tapada y colar.',
        caution: 'Personas con sensibilidad a la familia Asteraceae deben evitar su uso sin orientación médica.',
      },
      {
        use: 'Aromaterapia suave',
        history: 'Sus capítulos florales secos se empleaban tradicionalmente en saquitos aromáticos para el hogar.',
        preparation: 'Secar las flores a la sombra y guardar en bolsitas de algodón o lino.',
      },
    ],
    detailedUsage: buildStandardDetailedUsage(
      'Manzanilla',
      'Matricaria chamomilla',
      'Apigenina',
      'Tradicionalmente preparada como infusión floral aromática en tardes tranquilas y sobremesas.'
    ),
    culinaryUses: ['Infusiones aromáticas', 'Postres suaves y helados artesanales', 'Jarabes culinarios'],
    precautions: [
      'Posible sensibilidad cruzada en personas alérgicas a plantas de la familia Asteraceae (ambrosía, margaritas).',
      'Consulta siempre a tu médico antes de combinar plantas con medicamentos (especialmente anticoagulantes o sedantes).',
      'No se recomienda realizar uso ocular casero ni administrarla a bebés sin supervisión médica profesional.',
    ],
    toxicity: 'Baja',
    safetyFlags: { pregnancySafe: false, lactationSafe: false, childrenSafe: false },
    scientificEvidence:
      'La literatura académica en PubMed documenta la presencia de flavonoides (como apigenina) y sesquiterpenos (como bisabolol) en los capítulos florales de Matricaria chamomilla. Estas referencias son descriptivas y no constituyen afirmación de tratamiento médico.',
    scientificLinks: buildLinks('Matricaria chamomilla'),
    infusionGuides: [
      {
        part: 'Flor',
        ratio: '1:100',
        householdMeasurement: '1 cucharadita (~1.5 g) por taza (200 ml)',
        time: '5–7 min',
        temperature: '85–90 °C',
        method: 'Infusión',
        baseGramsDry: 1.5,
        baseWaterMl: 200,
        usageScope: 'Culinaria',
        tempVisualCue: 'Antes de romper hervor (~85–90 °C): vapor suave y burbujas medianas en la base.',
        flavorProfile: ['Floral', 'Suave', 'Dulce ligero'],
        overExtractionTip: 'No superar 8 min para evitar notas ligeramente amargas en el fondo.',
        pairings: [
          { name: 'Infusión floral de tarde', partnerPlant: 'Lavanda', note: 'Perfil floral relajante clásico' },
          { name: 'Sobremesa refrescante', partnerPlant: 'Menta', note: 'Equilibrio suave y fresco' },
        ],
        shelfLife: 'Consumir preferentemente el mismo día (máx. 24 h refrigerada).',
        discardSigns: ['Olor agrio o fermentado', 'Turbidez inusual', 'Película superficial'],
        detailedInstructions:
          'Ingredientes: 1 cucharadita (~1.5 g) de flores secas y 200 ml de agua caliente.\nPaso a paso: Calentar el agua antes del hervor, verter sobre las flores, tapar de 5 a 7 minutos y colar.\n' +
          LEGAL_NOTE,
        pharmacologyNote: 'Referencia tradicional; evitar hervir directamente los pétalos para conservar su aroma.',
        prosAndCons: 'Sabor floral suave. Evitar en caso de alergia a asteráceas.',
      },
      {
        part: 'Flor',
        ratio: '1:120',
        householdMeasurement: '1 cucharadita (~1.5 g) por 200 ml de agua fría',
        time: '240 min',
        temperature: 'Fría / ambiente',
        method: 'Maceración en frío',
        baseGramsDry: 1.5,
        baseWaterMl: 200,
        usageScope: 'Culinaria',
        tempVisualCue: 'Agua fría filtrada sin calentar; dejar reposar en refrigeración 4–6 horas.',
        flavorProfile: ['Aromática', 'Cítrica sutil', 'Muy suave'],
        overExtractionTip: 'Colar antes de 12 h para mantener frescura y evitar amargor.',
        pairings: [
          { name: 'Jarra fría de verano', partnerPlant: 'Jengibre', note: 'Toque especiado y ligero' },
        ],
        shelfLife: 'Hasta 24 horas refrigerada en jarra tapada.',
        discardSigns: ['Olor ácido', 'Burbujas de fermentación', 'Sedimento espeso'],
        detailedInstructions:
          'Ingredientes: 1 cucharadita (~1.5 g) de flores secas y 200 ml de agua fría.\nPaso a paso: Reunir en frasco limpio, refrigerar tapado entre 4 y 6 horas, colar fino y servir fría.\n' +
          LEGAL_NOTE,
        pharmacologyNote: 'Conserva matices florales delicados en climas cálidos.',
        prosAndCons: 'Sin calor; perfil menos amargo.',
      },
      {
        part: 'Flor',
        ratio: '1:60',
        householdMeasurement: '2 cucharaditas (~3 g) en 200 ml de agua caliente',
        time: '5 min',
        temperature: '95–100 °C',
        method: 'Baño de vapor aromático',
        baseGramsDry: 3,
        baseWaterMl: 200,
        usageScope: 'Aromática',
        tempVisualCue: 'Hervor suave con vapor constante; retirar del fuego antes de acercar.',
        flavorProfile: ['Floral', 'Balsámico suave'],
        overExtractionTip: 'No acercar demasiado el rostro ni usar con niños pequeños.',
        shelfLife: 'Uso inmediato en una sola sesión.',
        discardSigns: ['No reutilizar el agua fría ni guardar para el día siguiente'],
        detailedInstructions:
          'Ingredientes: 2 cucharaditas (~3 g) de flores secas y 200 ml de agua muy caliente (escalable para cuenco amplio).\nPaso a paso: Verter en recipiente amplio fuera del fuego, dejar salir vapor suave en estancia ventilada y desechar al enfriar.\n' +
          LEGAL_NOTE,
        pharmacologyNote: 'Práctica tradicional únicamente aromática y ambiental.',
        prosAndCons: 'Perfuma el ambiente suavemente. No ingerir el residuo.',
      },
    ],
    masterPreparations: [
      {
        title: 'Oleato Aromático de Manzanilla',
        subtitle: 'Referencia histórica en aceite',
        description: 'Maceración tradicional de flores secas en aceite vegetal para uso aromático o cosmética artesanal.',
        criticalNote: 'Asegurarse de que las flores estén completamente secas antes de macerar para evitar humedad.',
        iconType: 'oil',
        categoryTag: 'Solo uso externo',
        techniqueType: 'Oleato',
        defaultRatio: 5,
        mediumLabel: 'Aceite vegetal (oliva o almendras)',
        culturalOrigin: 'Tradición herbolaria mediterránea y europea.',
        macerationMethods: {
          cold: {
            duration: '21–30 días a la sombra',
            durationDays: 28,
            notes: 'Conserva matices aromáticos delicados sin calor. Agitar suavemente cada 2–3 días.',
            equipment: ['Frasco ámbar limpio', 'Flores secas', 'Aceite vegetal', 'Gasa fina'],
          },
          warmBath: {
            duration: '2–3 horas al Baño María suave',
            durationDays: 1,
            notes: 'Opción histórica rápida a fuego mínimo (< 50 °C), sin hervir el aceite ni tapar herméticamente.',
            equipment: ['Olla para baño María', 'Recipiente de vidrio', 'Colador de tela'],
          },
        },
        shelfLife: '6–12 meses en frasco ámbar fresco y oscuro.',
        discardSigns: ['Olor rancio', 'Turbidez blanquecina', 'Gotas de humedad o moho'],
        equipmentNeeded: ['Flores secas de manzanilla', 'Aceite de oliva o almendras', 'Frasco de vidrio ámbar', 'Gasa fina'],
        macerationDuration: '28 días',
        expectedYield: '100 ml aprox. (con 20 g en 1:5)',
        fullStepByStep: [
          'Comprobar que las flores estén completamente secas al tacto.',
          'Colocarlas en un frasco de vidrio limpio y seco.',
          'Cubrir totalmente con aceite vegetal (ej. 20 g secos por 100 ml en proporción 1:5).',
          'Macerar según la técnica elegida y filtrar con gasa fina.',
          'Etiquetar con especie, fecha y proporción artesanal.',
        ],
        intendedUse: 'Aromaterapia y referencia histórica de cosmética artesanal',
      },
      {
        title: 'Compresa Externa de Manzanilla',
        subtitle: 'Referencia histórica de uso externo',
        description: 'Paño limpio humedecido en infusión tibia de flores, únicamente para referencia cultural externa en piel sana.',
        criticalNote: 'No aplicar sobre ojos, heridas abiertas ni en bebés sin supervisión médica.',
        iconType: 'topical',
        categoryTag: 'Solo uso externo',
        techniqueType: 'Compresa externa',
        defaultRatio: 10,
        mediumLabel: 'Agua tibia filtrada',
        culturalOrigin: 'Herbolaria doméstica clásica europea.',
        shelfLife: 'Preparar y descartar en el mismo momento.',
        discardSigns: ['No guardar paños húmedos', 'Suspender ante enrojecimiento o alergia a Asteraceae'],
        equipmentNeeded: ['Flores secas de manzanilla', 'Agua filtrada', 'Gasa o paño de algodón limpio'],
        macerationDuration: '1 día',
        expectedYield: '200 ml para humedecer paño',
        fullStepByStep: [
          'Preparar una infusión suave de 10 g por 100 ml o proporción ligera 1:10.',
          'Dejar entibiar y colar muy bien para evitar restos vegetales.',
          'Humedecer un paño limpio y descartar tras un solo uso.',
        ],
        intendedUse: 'Referencia histórica externa únicamente en piel intacta (no ocular)',
      },
    ],
    natureStatus: {
      isEdible: true,
      isMedicinal: false,
      isToxic: false,
      usageNote: 'Especie tradicionalmente utilizada en infusiones suaves, gastronomía aromática e historia herbolaria.',
    },
    drugInteractions: [
      { drug: 'Anticoagulantes', effect: 'Se recomienda consultar a su médico antes de combinar.', severity: 'Moderada' },
    ],
    historicalIndications: ['Infusión floral tradicional', 'Aromaterapia doméstica'],
    activePrinciples: [
      { name: 'Apigenina', percentage: 12 },
      { name: 'Alfa-bisabolol', percentage: 8 },
      { name: 'Camazuleno', percentage: 5 },
      { name: 'Flavonoides totales', percentage: 18 },
    ],
    harvestSeason: {
      months: ['Abril', 'Mayo', 'Junio', 'Julio'],
      bestTimeOfDay: 'Mañana despejada',
      instructions: 'Se recolectan los capítulos florales abiertos cuando el rocío ya se ha secado.',
    },
    isExpertVerified: true,
  },
  {
    scientificName: 'Lavandula angustifolia',
    commonName: 'Lavanda',
    family: 'Lamiaceae',
    description:
      'Arbusto aromático perenne originario del Mediterráneo, reconocido por sus espigas de flores violetas y su fragancia floral clásica.',
    properties: ['Aromática', 'Relajante', 'Ambientación', 'Cocina botánica'],
    ethnobotanicalProperties: ['Aromática', 'Relajante', 'Ambientación', 'Cocina botánica'],
    ethnobotanicalDetails: [
      {
        property: 'Aromática',
        levelOfEvidence: 'Científico',
        description: 'PubMed documenta compuestos aromáticos como linalool y acetato de linalilo en sus flores.',
      },
      {
        property: 'Relajante',
        levelOfEvidence: 'Tradicional',
        description: 'Asociada históricamente con rituales de calma, baños aromáticos y saquitos para el descanso.',
      },
    ],
    traditionalUses: ['Aromaterapia', 'Saquitos aromáticos', 'Infusiones florales'],
    traditionalDetails: [
      {
        use: 'Aromaterapia',
        history: 'Utilizada desde la antigüedad mediterránea para perfumar estancias, ropas y baños.',
        preparation: 'Colocar espigas secas en un saquito de tela o en agua caliente para aromatizar el ambiente.',
      },
    ],
    detailedUsage: buildStandardDetailedUsage(
      'Lavanda',
      'Lavandula angustifolia',
      'Linalool',
      'Ampliamente asociada con la perfumería tradicional, los saquitos de lino y las infusiones aromáticas.'
    ),
    culinaryUses: ['Azúcar aromatizada con lavanda', 'Repostería artesanal', 'Mezcla Hierbas de Provenza'],
    precautions: [
      'Usar con moderación en cocina por su aroma intenso.',
      'No ingerir aceites esenciales puros sin orientación profesional.',
      'Consulta siempre a tu médico ante embarazo, lactancia o alergias.',
    ],
    toxicity: 'Baja',
    safetyFlags: { pregnancySafe: false, lactationSafe: false, childrenSafe: false },
    scientificEvidence:
      'Literatura académica en PubMed describe la presencia de linalool y acetato de linalilo como principales constituyentes aromáticos de Lavandula angustifolia.',
    scientificLinks: buildLinks('Lavandula angustifolia'),
    infusionGuides: [
      {
        part: 'Flor',
        ratio: '1:150',
        householdMeasurement: '1/2 cucharadita (~1 g) por taza (200 ml)',
        time: '5 min',
        temperature: '85 °C',
        method: 'Infusión',
        baseGramsDry: 1,
        baseWaterMl: 200,
        usageScope: 'Culinaria',
        tempVisualCue: 'Antes del hervor (~85 °C): vapor ligero y burbujas pequeñas en el fondo.',
        flavorProfile: ['Floral intenso', 'Herbáceo', 'Perfumado'],
        overExtractionTip: 'Usar poca flor y retirar a los 5 min para evitar notas jabonosas.',
        pairings: [
          { name: 'Infusión floral de tarde', partnerPlant: 'Manzanilla', note: 'Aroma suave y equilibrado' },
        ],
        shelfLife: 'Consumir el mismo día.',
        discardSigns: ['Olor alterado', 'Turbidez'],
        detailedInstructions:
          'Ingredientes: 1/2 cucharadita (~1 g) de flores secas culinarias y 200 ml de agua caliente.\nPaso a paso: Verter el agua, tapar 5 minutos y colar.\n' +
          LEGAL_NOTE,
        pharmacologyNote: 'Usar poca cantidad para evitar notas amargas.',
        prosAndCons: 'Aroma floral intenso y elegante.',
      },
      {
        part: 'Flor',
        ratio: '1:100',
        householdMeasurement: '1 cucharadita (~1.2 g) por 200 ml de agua',
        time: '180 min',
        temperature: 'Solar tibia',
        method: 'Infusión solar',
        baseGramsDry: 1.2,
        baseWaterMl: 200,
        usageScope: 'Aromática',
        tempVisualCue: 'Exposición solar suave (2–3 horas) en frasco de vidrio tapado.',
        flavorProfile: ['Floral dulce', 'Delicado'],
        overExtractionTip: 'Mantener tapado y retirar antes de que el agua se enturbie.',
        pairings: [
          { name: 'Agua floral aromática', partnerPlant: 'Romero', note: 'Nota mediterránea fresca' },
        ],
        shelfLife: 'Consumir o usar aromáticamente en el mismo día.',
        discardSigns: ['Burbujas inesperadas', 'Olor fermentado'],
        detailedInstructions:
          'Ingredientes: 1 cucharadita (~1.2 g) de espigas secas y 200 ml de agua limpia.\nPaso a paso: Colocar en frasco de vidrio al sol suave de 2 a 3 horas, colar y disfrutar de su aroma.\n' +
          LEGAL_NOTE,
        pharmacologyNote: 'Técnica cultural de extracción muy suave.',
        prosAndCons: 'Ideal para ambientación o bebidas florales suaves.',
      },
    ],
    masterPreparations: [
      {
        title: 'Oleato Aromático de Lavanda',
        subtitle: 'Referencia histórica',
        description: 'Maceración aromática de flores secas en aceite vegetal.',
        criticalNote: 'Mantener en lugar fresco y oscuro.',
        iconType: 'oil',
        categoryTag: 'Aromática',
        techniqueType: 'Oleato',
        defaultRatio: 5,
        mediumLabel: 'Aceite de almendras o jojoba',
        culturalOrigin: 'Provenza y cuenca mediterránea.',
        macerationMethods: {
          cold: {
            duration: '21 días a la sombra',
            durationDays: 21,
            notes: 'Aroma floral más limpio; agitar con suavidad cada pocos días.',
            equipment: ['Flores secas', 'Aceite portador', 'Frasco ámbar', 'Gasa'],
          },
          warmBath: {
            duration: '2 horas al Baño María suave',
            durationDays: 1,
            notes: 'Calor muy bajo sin hervir para maceración rápida.',
            equipment: ['Olla baño María', 'Frasco de vidrio', 'Colador fino'],
          },
        },
        shelfLife: '6–12 meses en frasco ámbar.',
        discardSigns: ['Olor rancio', 'Turbidez', 'Humedad o moho'],
        equipmentNeeded: ['Flores secas de lavanda', 'Aceite de almendras o jojoba', 'Frasco ámbar'],
        macerationDuration: '21 días',
        expectedYield: '100 ml aprox. (con 20 g en 1:5)',
        fullStepByStep: [
          'Llenar el frasco limpio con flores completamente secas.',
          'Cubrir con aceite vegetal de referencia.',
          'Reposar según método seleccionado y colar con tela fina.',
        ],
        intendedUse: 'Aromaterapia y cosmética artesanal',
      },
      {
        title: 'Saquitos y Azúcar Aromático de Lavanda',
        subtitle: 'Oficio tradicional de hogar y cocina',
        description: 'Versión clásica de repostería (azúcar aromatizado) o saquitos de lino para cajones y estancias.',
        criticalNote: 'Emplear exclusivamente lavanda culinaria limpia para el azúcar aromático.',
        iconType: 'topical',
        categoryTag: 'Culinaria',
        techniqueType: 'Sal o azúcar aromático',
        defaultRatio: 10,
        mediumLabel: 'Azúcar de caña (equiv. en g)',
        culturalOrigin: 'Repostería y hogar tradicional europeo.',
        shelfLife: '6 meses en frasco hermético seco.',
        discardSigns: ['Humedad o grumos', 'Olor a moho'],
        equipmentNeeded: ['Flores secas culinarias', 'Azúcar o bolsita de lino', 'Frasco hermético'],
        macerationDuration: '14 días',
        expectedYield: '200 g de azúcar aromático',
        fullStepByStep: [
          'Mezclar flores secas limpias con azúcar seca en frasco hermético.',
          'Agitar cada 2 días durante 2 semanas para perfumar los cristales.',
          'Tamizar antes de usar en repostería o guardar en saquitos de tela para aromatizar.',
        ],
        intendedUse: 'Gastronomía aromática y ambientación de hogar',
      },
    ],
    natureStatus: {
      isEdible: true,
      isMedicinal: false,
      isToxic: false,
      usageNote: 'Valorada culturalmente en aromaterapia, repostería y jardinería.',
    },
    drugInteractions: [],
    historicalIndications: ['Perfumería histórica', 'Baños aromáticos'],
    activePrinciples: [
      { name: 'Linalool', percentage: 35 },
      { name: 'Acetato de linalilo', percentage: 30 },
      { name: 'Alcanfor (trazas)', percentage: 2 },
    ],
    harvestSeason: {
      months: ['Junio', 'Julio', 'Agosto'],
      bestTimeOfDay: 'Mañana',
      instructions: 'Se cortan las espigas cuando la mitad de las flores están abiertas.',
    },
    isExpertVerified: true,
  },
  {
    scientificName: 'Mentha piperita',
    commonName: 'Menta',
    family: 'Lamiaceae',
    description:
      'Hierba aromática vivaz de hojas verdes oscuras y aroma refrescante. Clásica en infusiones de sobremesa, gastronomía y coctelería sin alcohol.',
    properties: ['Refrescante', 'Aromática', 'Confort digestivo', 'Culinaria'],
    ethnobotanicalProperties: ['Refrescante', 'Aromática', 'Confort digestivo', 'Culinaria'],
    ethnobotanicalDetails: [
      {
        property: 'Refrescante',
        levelOfEvidence: 'Científico',
        description: 'Contiene mentol y mentona, responsables de su característico aroma fresco documentado en PubMed.',
      },
      {
        property: 'Confort digestivo',
        levelOfEvidence: 'Tradicional',
        description: 'Tradicionalmente servida en té caliente o frío después de las comidas.',
      },
    ],
    traditionalUses: ['Té de menta', 'Cocina fresca', 'Aromaterapia'],
    traditionalDetails: [
      {
        use: 'Té de menta',
        history: 'Bebida culturalmente emblemática en el norte de África, Oriente Medio y Europa.',
        preparation: 'Infusionar hojas frescas o secas en agua caliente durante 5 minutos.',
      },
    ],
    detailedUsage: buildStandardDetailedUsage(
      'Menta',
      'Mentha piperita',
      'Mentol',
      'Popularizada globalmente como infusión refrescante de sobremesa e ingrediente culinario versátil.'
    ),
    culinaryUses: ['Tés fríos y calientes', 'Ensaladas y salsas', 'Postres con chocolate'],
    precautions: [
      'Personas con reflujo o sensibilidad gástrica deben moderar su consumo.',
      'Evitar aceites esenciales concentrados cerca del rostro en niños pequeños.',
      'Consulta siempre a tu médico ante medicamentos o embarazo.',
    ],
    toxicity: 'Baja',
    safetyFlags: { pregnancySafe: false, lactationSafe: false, childrenSafe: false },
    scientificEvidence:
      'Referencias en PubMed describen el mentol y la mentona como compuestos aromáticos clave en las hojas de Mentha piperita.',
    scientificLinks: buildLinks('Mentha piperita'),
    infusionGuides: [
      {
        part: 'Hoja',
        ratio: '1:100',
        householdMeasurement: '1 cucharadita (~1.5 g) o 5 hojas frescas por taza (200 ml)',
        time: '5 min',
        temperature: '90 °C',
        method: 'Infusión',
        baseGramsDry: 1.5,
        baseWaterMl: 200,
        usageScope: 'Culinaria',
        tempVisualCue: 'Antes de romper hervor (~90 °C): vapor claro y burbujas pequeñas ascendentes.',
        flavorProfile: ['Mentolado', 'Refrescante', 'Limpio'],
        overExtractionTip: 'Tapar durante los 5 min para retener su aroma fresco.',
        pairings: [
          { name: 'Infusión especiada fresca', partnerPlant: 'Jengibre', note: 'Contraste cálido y refrescante' },
          { name: 'Sobremesa clásica', partnerPlant: 'Manzanilla', note: 'Mezcla herbal equilibrada' },
        ],
        shelfLife: 'Consumir el mismo día.',
        discardSigns: ['Color pardo oscuro', 'Olor agrio'],
        detailedInstructions:
          'Ingredientes: 1 cucharadita (~1.5 g) de hojas secas (o 5 hojas frescas) y 200 ml de agua caliente.\nPaso a paso: Verter el agua caliente, tapar 5 minutos y colar.\n' +
          LEGAL_NOTE,
        pharmacologyNote: 'Tapar la taza ayuda a conservar el aroma fresco del mentol.',
        prosAndCons: 'Sabor intenso y refrescante.',
      },
      {
        part: 'Hoja',
        ratio: '1:100',
        householdMeasurement: '6 hojas frescas en 200 ml de agua fría',
        time: '180 min',
        temperature: 'Fría / ambiente',
        method: 'Maceración en frío',
        baseGramsDry: 1.5,
        baseWaterMl: 200,
        usageScope: 'Culinaria',
        tempVisualCue: 'Agua fría refrigerada; machacar suavemente las hojas con cuchara de madera.',
        flavorProfile: ['Refrescante', 'Herbáceo dulce'],
        overExtractionTip: 'Retirar las hojas al día siguiente para evitar sabor metálico.',
        pairings: [
          { name: 'Bebida fría herbal', partnerPlant: 'Caléndula', note: 'Color dorado y frescor' },
        ],
        shelfLife: '24–48 horas refrigerada.',
        discardSigns: ['Hojas viscosas', 'Turbidez'],
        detailedInstructions:
          'Ingredientes: 6 hojas frescas limpias y 200 ml de agua fría.\nPaso a paso: Presionar levemente las hojas, cubrir con agua fría, refrigerar 3 horas y colar.\n' +
          LEGAL_NOTE,
        pharmacologyNote: 'Ideal para hidratación aromática sin azúcares.',
        prosAndCons: 'Muy refrescante en verano.',
      },
    ],
    masterPreparations: [
      {
        title: 'Melito o Jarabe Culinario de Menta',
        subtitle: 'Tradición culinaria con miel',
        description: 'Infusión aromática de hojas frescas mezclada con miel o azúcar para limonadas y postres.',
        criticalNote: 'No dar miel a niños menores de 1 año.',
        iconType: 'aqueous',
        categoryTag: 'Culinaria',
        techniqueType: 'Jarabe / Melito',
        defaultRatio: 5,
        mediumLabel: 'Miel líquida o sirope base',
        culturalOrigin: 'Cocina tradicional de Oriente Medio y Mediterráneo.',
        macerationMethods: {
          cold: {
            duration: '7 días en refrigeración',
            durationDays: 7,
            notes: 'Macerar hojas limpias y secas en miel en frasco de vidrio.',
            equipment: ['Frasco limpio', 'Miel cruda', 'Cuchara seca'],
          },
          warmBath: {
            duration: '1 hora tibia (no hervir)',
            durationDays: 1,
            notes: 'Entibiar ligeramente el líquido para integrar mejor el aroma.',
            equipment: ['Cazo pequeño', 'Colador fino', 'Botella de vidrio'],
          },
        },
        shelfLife: '2–3 semanas en refrigeración (jarabe) o 2 meses (melito seco).',
        discardSigns: ['Burbujas de fermentación', 'Olor avinagrado', 'Moho'],
        equipmentNeeded: ['Hojas de menta', 'Miel o agua con azúcar', 'Frasco hermético'],
        macerationDuration: '7 días',
        expectedYield: '100 ml aprox. (con 20 g en 1:5)',
        fullStepByStep: [
          'Lavar y secar muy bien las hojas.',
          'Verter miel o sirope tibio sobre la planta.',
          'Dejar reposar y colar antes de conservar en frío.',
        ],
        intendedUse: 'Endulzante aromático para bebidas y repostería',
      },
    ],
    natureStatus: {
      isEdible: true,
      isMedicinal: false,
      isToxic: false,
      usageNote: 'Especie culinaria y aromática de amplia tradición cultural.',
    },
    drugInteractions: [],
    historicalIndications: ['Té tradicional de sobremesa', 'Condimento aromático'],
    activePrinciples: [
      { name: 'Mentol', percentage: 40 },
      { name: 'Mentona', percentage: 22 },
      { name: 'Ácido rosmarínico', percentage: 6 },
    ],
    harvestSeason: {
      months: ['Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre'],
      bestTimeOfDay: 'Mañana',
      instructions: 'Recolectar las hojas jóvenes antes de la floración plena.',
    },
    isExpertVerified: true,
  },
  {
    scientificName: 'Salvia rosmarinus',
    commonName: 'Romero',
    family: 'Lamiaceae',
    description:
      'Arbusto leñoso aromático perenne de hojas finas y resinosas. Imprescindible en la gastronomía mediterránea y en la historia botánica.',
    properties: ['Aromática', 'Culinaria', 'Vigorizante sensorial', 'Infusión tradicional'],
    ethnobotanicalProperties: ['Aromática', 'Culinaria', 'Vigorizante sensorial', 'Infusión tradicional'],
    traditionalUses: ['Condimento mediterráneo', 'Infusión aromática', 'Aceites culinarios'],
    detailedUsage: buildStandardDetailedUsage(
      'Romero',
      'Salvia rosmarinus',
      'Ácido rosmarínico',
      'Tradicionalmente asociado a la cocina mediterránea, aceites aromatizados y herbarios clásicos.'
    ),
    culinaryUses: ['Asados y panes artesanales', 'Aceite de oliva aromatizado', 'Infusiones herbales'],
    precautions: [
      'Usar en cantidades culinarias habituales; evitar preparaciones concentradas sin orientación profesional.',
      'Consulta a tu médico si tomas medicamentos o estás embarazada.',
    ],
    toxicity: 'Baja',
    safetyFlags: { pregnancySafe: false, lactationSafe: false, childrenSafe: false },
    scientificEvidence:
      'PubMed y Kew Gardens documentan la presencia de ácido rosmarínico, carnosol y cineol en Salvia rosmarinus.',
    scientificLinks: buildLinks('Salvia rosmarinus'),
    infusionGuides: [
      {
        part: 'Hoja',
        ratio: '1:100',
        householdMeasurement: '1 cucharadita (~1.5 g) o 1 ramita pequeña por taza (200 ml)',
        time: '6–8 min',
        temperature: '90 °C',
        method: 'Infusión',
        baseGramsDry: 1.5,
        baseWaterMl: 200,
        usageScope: 'Culinaria',
        tempVisualCue: 'Antes de romper hervor (~90 °C): burbujas medianas y vapor constante.',
        flavorProfile: ['Resinoso', 'Pino', 'Herbal intenso'],
        overExtractionTip: 'No exceder 8 min para mantener un sabor balanceado.',
        pairings: [
          { name: 'Infusión mediterránea', partnerPlant: 'Lavanda', note: 'Aroma de jardín seco' },
          { name: 'Caldo o bebida cálida', partnerPlant: 'Jengibre', note: 'Nota intensa y especiada' },
        ],
        shelfLife: 'Consumir el mismo día.',
        discardSigns: ['Olor rancio o fermentado', 'Turbidez'],
        detailedInstructions:
          'Ingredientes: 1 cucharadita (~1.5 g) de hojas secas de romero y 200 ml de agua caliente.\nPaso a paso: Infusionar tapado 6–8 minutos y colar.\n' +
          LEGAL_NOTE,
        pharmacologyNote: 'Referencia tradicional de sabor herbal intenso.',
        prosAndCons: 'Aroma mediterráneo persistente.',
      },
      {
        part: 'Hoja',
        ratio: '1:40',
        householdMeasurement: '2 cucharaditas (~3 g) por 200 ml de caldo o aceite de cocina',
        time: '12 min',
        temperature: '85–95 °C',
        method: 'Uso culinario',
        baseGramsDry: 3,
        baseWaterMl: 200,
        usageScope: 'Culinaria',
        tempVisualCue: 'Fuego bajo constante; no dejar que el aceite humee.',
        flavorProfile: ['Salado aromático', 'Amaderado', 'Mediterráneo'],
        overExtractionTip: 'Retirar las ramitas si se tuestan demasiado para evitar amargor.',
        pairings: [
          { name: 'Salsa aromática', partnerPlant: 'Menta', note: 'Ideal para verduras asadas' },
        ],
        shelfLife: 'Caldos: 2 días en frío. Aceites con hierba seca: 1–2 semanas.',
        discardSigns: ['Olor agrio', 'Humedad o moho en frasco'],
        detailedInstructions:
          'Ingredientes: 2 cucharaditas (~3 g) de romero seco y 200 ml de base culinaria.\nPaso a paso: Aromatizar suavemente a fuego bajo 12 minutos, retirar ramitas y servir.\n' +
          LEGAL_NOTE,
        pharmacologyNote: 'Aplicación clásica de la gastronomía mediterránea.',
        prosAndCons: 'Aporta carácter aromático inmediato.',
      },
    ],
    masterPreparations: [
      {
        title: 'Vinagre Herbal de Romero (Oximiel)',
        subtitle: 'Tradición culinaria de conservas',
        description: 'Maceración tradicional de ramitas secas en vinagre de manzana para aliños o cocina histórica.',
        criticalNote: 'Usar recipientes de vidrio con tapa plástica o no metálica para evitar corrosión.',
        iconType: 'hydroalcoholic',
        categoryTag: 'Culinaria',
        techniqueType: 'Oximiel / Vinagre herbal',
        defaultRatio: 10,
        mediumLabel: 'Vinagre de manzana o vino',
        culturalOrigin: 'Recetarios culinarios y conventuales europeos.',
        macerationMethods: {
          cold: {
            duration: '21–28 días en lugar fresco',
            durationDays: 21,
            notes: 'Agitar suavemente cada dos días y filtrar antes de embotellar.',
            equipment: ['Botella de vidrio', 'Tapa no metálica', 'Vinagre natural', 'Colador'],
          },
          warmBath: {
            duration: '2 horas tibio (no hervir)',
            durationDays: 1,
            notes: 'Templar el vinagre acelera la extracción aromática.',
            equipment: ['Cazo de acero inoxidable', 'Embudo', 'Botella limpia'],
          },
        },
        shelfLife: 'Hasta 6 meses en lugar fresco y oscuro.',
        discardSigns: ['Olor mohoso', 'Película extraña (diferente de la madre del vinagre)'],
        equipmentNeeded: ['Romero seco', 'Vinagre de manzana', 'Frasco con tapa plástica'],
        macerationDuration: '21 días',
        expectedYield: '200 ml aprox. (con 20 g en 1:10)',
        fullStepByStep: [
          'Introducir el romero seco en botella limpia.',
          'Cubrir completamente con vinagre de manzana.',
          'Reposar 3 semanas lejos de la luz y colar.',
        ],
        intendedUse: 'Aderezos culinarios y referencia histórica',
      },
    ],
    natureStatus: { isEdible: true, isMedicinal: false, isToxic: false, usageNote: 'Hierba culinaria clásica.' },
    drugInteractions: [],
    historicalIndications: ['Gastronomía mediterránea', 'Ambientación herbal'],
    activePrinciples: [
      { name: 'Ácido rosmarínico', percentage: 16 },
      { name: '1,8-Cineol', percentage: 28 },
      { name: 'Carnosol', percentage: 8 },
    ],
    harvestSeason: { months: ['Todo el año'], bestTimeOfDay: 'Mañana', instructions: 'Cortar ramitas tiernas.' },
    isExpertVerified: true,
  },
  {
    scientificName: 'Zingiber officinale',
    commonName: 'Jengibre',
    family: 'Zingiberaceae',
    description:
      'Rizoma aromático de sabor cálido y ligeramente picante, fundamental en la cocina asiática y en infusiones invernales tradicionales.',
    properties: ['Culinaria', 'Especiada', 'Confort digestivo', 'Infusión tradicional'],
    ethnobotanicalProperties: ['Culinaria', 'Especiada', 'Confort digestivo', 'Infusión tradicional'],
    traditionalUses: ['Infusión con limón', 'Gastronomía asiática', 'Panadería especiada'],
    detailedUsage: buildStandardDetailedUsage(
      'Jengibre',
      'Zingiber officinale',
      'Gingerol',
      'Utilizado durante siglos como especia culinaria y en bebidas calientes aromáticas.'
    ),
    culinaryUses: ['Salteados y sopas', 'Té especiado chai', 'Galletas y mermeladas'],
    precautions: [
      'Moderar su consumo si se toman medicamentos anticoagulantes; consultar siempre al médico.',
      'Puede resultar intenso en paladares o estómagos sensibles.',
    ],
    toxicity: 'Baja',
    safetyFlags: { pregnancySafe: false, lactationSafe: false, childrenSafe: false },
    scientificEvidence:
      'Literatura en PubMed analiza los gingeroles y shogaoles como los principales compuestos característicos del rizoma de Zingiber officinale.',
    scientificLinks: buildLinks('Zingiber officinale'),
    infusionGuides: [
      {
        part: 'Rizoma',
        ratio: '1:50',
        householdMeasurement: '2–3 rodajas finas frescas (~4 g) por taza (200 ml)',
        time: '10 min',
        temperature: '95–100 °C',
        method: 'Decocción',
        baseGramsDry: 2,
        baseWaterMl: 200,
        usageScope: 'Culinaria',
        tempVisualCue: 'Hervor suave constante (~95–100 °C) con tapadera semiabierta.',
        flavorProfile: ['Especiado', 'Cálido', 'Ligeramente picante'],
        overExtractionTip: 'Si prefieres un perfil más suave, retira del fuego a los 6–7 min.',
        pairings: [
          { name: 'Infusión fresca y cálida', partnerPlant: 'Menta', note: 'Contraste cítrico-picante' },
          { name: 'Bebida dorada de sobremesa', partnerPlant: 'Caléndula', note: 'Aroma floral especiado' },
        ],
        shelfLife: 'Consumir el mismo día (o 24 h refrigerada).',
        discardSigns: ['Olor agrio', 'Turbidez densa'],
        detailedInstructions:
          'Ingredientes: 2–3 rodajas finas de jengibre fresco y 200 ml de agua.\nPaso a paso: Hervir suavemente 8–10 minutos, reposar y colar.\n' +
          LEGAL_NOTE,
        pharmacologyNote: 'Los rizomas requieren algo más de tiempo en agua caliente.',
        prosAndCons: 'Sabor cálido y reconfortante.',
      },
      {
        part: 'Rizoma',
        ratio: '1:80',
        householdMeasurement: '3 rodajas finas (~4 g) por 200 ml de base de caldo o salteado',
        time: '8 min',
        temperature: '90–100 °C',
        method: 'Uso culinario',
        baseGramsDry: 2,
        baseWaterMl: 200,
        usageScope: 'Culinaria',
        tempVisualCue: 'Cocción suave en caldo o salteado rápido hasta liberar aroma.',
        flavorProfile: ['Umami especiado', 'Cítrico cálido'],
        overExtractionTip: 'Cortar fino para liberar aroma sin dominar el plato.',
        pairings: [
          { name: 'Caldo aromático casero', partnerPlant: 'Romero', note: 'Base herbal profunda' },
        ],
        shelfLife: 'Caldo refrigerado hasta 48 horas.',
        discardSigns: ['Olor fermentado', 'Separación extraña'],
        detailedInstructions:
          'Ingredientes: 3 rodajas finas de rizoma y 200 ml de caldo vegetal.\nPaso a paso: Cocer a fuego bajo 8 minutos y colar o servir al gusto.\n' +
          LEGAL_NOTE,
        pharmacologyNote: 'Pilar culinario en Asia y el Caribe.',
        prosAndCons: 'Muy versátil en cocina salada y dulce.',
      },
    ],
    masterPreparations: [
      {
        title: 'Oximiel Especiado de Jengibre',
        subtitle: 'Preparación histórica dulce-ácida',
        description: 'Combinación tradicional de jengibre rallado, miel y vinagre de manzana como base aromática.',
        criticalNote: 'No ofrecer miel a bebés menores de 1 año. Moderar si se toman anticoagulantes.',
        iconType: 'hydroalcoholic',
        categoryTag: 'Culinaria',
        techniqueType: 'Oximiel / Vinagre herbal',
        defaultRatio: 5,
        mediumLabel: 'Mezcla 1:1 de miel y vinagre',
        culturalOrigin: 'Tradición greco-mediterránea clásica.',
        macerationMethods: {
          cold: {
            duration: '14 días en despensa fresca',
            durationDays: 14,
            notes: 'Agitar suavemente cada día durante las primeras dos semanas.',
            equipment: ['Frasco de vidrio', 'Tapa plástica', 'Gasa de filtrado'],
          },
        },
        shelfLife: '2–3 meses refrigerado.',
        discardSigns: ['Burbujas excesivas', 'Moho en superficie', 'Olor rancio'],
        equipmentNeeded: ['Jengibre limpio', 'Miel líquida', 'Vinagre de manzana', 'Frasco limpio'],
        macerationDuration: '14 días',
        expectedYield: '100 ml aprox. (con 20 g en 1:5)',
        fullStepByStep: [
          'Rallar o laminar el jengibre seco o limpio en frasco.',
          'Cubrir con mezcla de miel y vinagre de manzana.',
          'Reposar 14 días agitando suavemente y filtrar.',
        ],
        intendedUse: 'Bebidas diluidas, aderezos y tradición culinaria',
      },
    ],
    natureStatus: { isEdible: true, isMedicinal: false, isToxic: false, usageNote: 'Especia culinaria tradicional.' },
    drugInteractions: [{ drug: 'Warfarina', effect: 'Consultar siempre al médico antes de combinar.', severity: 'Alta' }],
    historicalIndications: ['Especia tradicional', 'Infusión invernal'],
    activePrinciples: [
      { name: 'Gingerol', percentage: 20 },
      { name: 'Shogaol', percentage: 9 },
      { name: 'Zingibereno', percentage: 14 },
    ],
    harvestSeason: { months: ['Octubre', 'Noviembre', 'Diciembre'], bestTimeOfDay: 'Cualquiera', instructions: 'Rizoma maduro.' },
    isExpertVerified: true,
  },
  {
    scientificName: 'Calendula officinalis',
    commonName: 'Caléndula',
    family: 'Asteraceae',
    description:
      'Planta floral de vivos tonos naranjas y amarillos. Muy presente en jardinería ornamental, cocina colorida y referencias históricas de cosmética artesanal.',
    properties: ['Ornamental', 'Aromática', 'Cosmética artesanal', 'Infusión tradicional'],
    ethnobotanicalProperties: ['Ornamental', 'Aromática', 'Cosmética artesanal', 'Infusión tradicional'],
    traditionalUses: ['Oleatos artesanales', 'Pétalos comestibles', 'Infusiones suaves'],
    detailedUsage: buildStandardDetailedUsage(
      'Caléndula',
      'Calendula officinalis',
      'Carotenoides',
      'Sus pétalos brillantes se emplean en ensaladas, repostería y maceraciones aromáticas en aceite.'
    ),
    culinaryUses: ['Decoración de ensaladas', 'Arroces aromáticos', 'Infusiones florales'],
    precautions: [
      'Evitar en personas con alergia conocida a Asteraceae.',
      'No aplicar preparaciones caseras en heridas abiertas ni en los ojos.',
    ],
    toxicity: 'Baja',
    safetyFlags: { pregnancySafe: false, lactationSafe: false, childrenSafe: false },
    scientificEvidence:
      'Referencias en PubMed describen carotenoides, flavonoides y triterpenoides presentes en los pétalos de Calendula officinalis.',
    scientificLinks: buildLinks('Calendula officinalis'),
    infusionGuides: [
      {
        part: 'Flor',
        ratio: '1:100',
        householdMeasurement: '1 cucharadita (~1.5 g) de pétalos secos por taza (200 ml)',
        time: '5–8 min',
        temperature: '85–90 °C',
        method: 'Infusión',
        baseGramsDry: 1.5,
        baseWaterMl: 200,
        usageScope: 'Culinaria',
        tempVisualCue: 'Antes del hervor (~85–90 °C): burbujas medianas en la base de la tetera.',
        flavorProfile: ['Floral terroso', 'Dorado suave'],
        overExtractionTip: 'Colar a los 8 min para conservar su dulzor natural.',
        pairings: [
          { name: 'Infusión dorada floral', partnerPlant: 'Manzanilla', note: 'Color brillante y suavidad' },
        ],
        shelfLife: 'Consumir el mismo día.',
        discardSigns: ['Olor agrio', 'Turbidez'],
        detailedInstructions:
          'Ingredientes: 1 cucharadita (~1.5 g) de pétalos secos y 200 ml de agua caliente.\nPaso a paso: Verter el agua, tapar 5–8 minutos y colar.\n' +
          LEGAL_NOTE,
        pharmacologyNote: 'Aporta un delicado color dorado a la infusión.',
        prosAndCons: 'Visualmente muy atractiva.',
      },
      {
        part: 'Flor',
        ratio: '1:120',
        householdMeasurement: '1 cucharadita (~1.2 g) por 200 ml de caldo o arroz',
        time: '15 min',
        temperature: '90–95 °C',
        method: 'Uso culinario',
        baseGramsDry: 1.2,
        baseWaterMl: 200,
        usageScope: 'Culinaria',
        tempVisualCue: 'Hervor suave durante la cocción culinaria habitual.',
        flavorProfile: ['Suave', 'Azafranado ligero'],
        overExtractionTip: 'Añadir al final para mantener el tono dorado.',
        pairings: [
          { name: 'Arroz o crema aromática', partnerPlant: 'Romero', note: 'Aroma de huerta mediterránea' },
        ],
        shelfLife: 'Consumir junto con el plato recién preparado.',
        discardSigns: ['Humedad en pétalos secos', 'Moho'],
        detailedInstructions:
          'Ingredientes: 1 cucharadita (~1.2 g) de pétalos secos y 200 ml de base de cocción.\nPaso a paso: Incorporar durante los últimos 15 minutos para aportar color dorado natural.\n' +
          LEGAL_NOTE,
        pharmacologyNote: 'Históricamente conocida como "azafrán de los jardines".',
        prosAndCons: 'Color natural sin alterar el plato.',
      },
    ],
    masterPreparations: [
      {
        title: 'Bálsamo Cosmético Tradicional de Caléndula',
        subtitle: 'Cosmética artesanal histórica (uso externo)',
        description: 'Ungüento sólido clásico elaborado con oleato de caléndula y cera de abejas o cera vegetal.',
        criticalNote: 'Solo uso externo sobre piel sana. No aplicar en heridas abiertas ni cerca de los ojos.',
        iconType: 'topical',
        categoryTag: 'Solo uso externo',
        techniqueType: 'Bálsamo cosmético',
        defaultRatio: 5,
        mediumLabel: 'Aceite portador para base de oleato',
        culturalOrigin: 'Herbolaria artesanal europea.',
        macerationMethods: {
          cold: {
            duration: '28 días (oleato base en frío)',
            durationDays: 28,
            notes: 'Primero macerar los pétalos secos en aceite y luego fundir con cera.',
            equipment: ['Pétalos secos', 'Aceite de oliva', 'Cera de abejas/carnauba', 'Tarro limpio'],
          },
          warmBath: {
            duration: '2 horas al Baño María suave',
            durationDays: 1,
            notes: 'Fundir lentamente cera y oleato filtrado sin sobrecalentar.',
            equipment: ['Baño María', 'Termómetro de cocina', 'Espátula limpia', 'Tarro hermético'],
          },
        },
        shelfLife: '6–9 meses en lugar fresco y seco.',
        discardSigns: ['Olor rancio', 'Separación con agua', 'Moho o cambio de color'],
        equipmentNeeded: ['Pétalos secos de caléndula', 'Aceite vegetal', 'Cera de abejas o vegetal', 'Tarro metálico o vidrio'],
        macerationDuration: '28 días',
        expectedYield: '100 ml aprox. (con 20 g en 1:5)',
        fullStepByStep: [
          'Elaborar y colar un oleato de pétalos completamente secos.',
          'Fundir suavemente 10–15 % de cera en el oleato al Baño María.',
          'Verter en tarro limpio y dejar enfriar destapado hasta solidificar.',
        ],
        intendedUse: 'Cosmética artesanal de piel sana (uso externo)',
      },
    ],
    natureStatus: { isEdible: true, isMedicinal: false, isToxic: false, usageNote: 'Flor tradicional en cocina y jardinería.' },
    drugInteractions: [],
    historicalIndications: ['Colorante culinario natural', 'Cosmética artesanal histórica'],
    activePrinciples: [
      { name: 'Carotenoides', percentage: 15 },
      { name: 'Flavonoides', percentage: 12 },
      { name: 'Triterpenoides', percentage: 9 },
    ],
    harvestSeason: { months: ['Mayo', 'Junio', 'Julio', 'Agosto'], bestTimeOfDay: 'Mediodía seco', instructions: 'Pétalos abiertos.' },
    isExpertVerified: true,
  },
  {
    scientificName: 'Conium maculatum',
    commonName: 'Cicuta',
    family: 'Apiaceae',
    description:
      'Especie silvestre extremadamente tóxica cuyos tallos presentan manchas púrpuras. Referencia fundamental de seguridad para evitar confusiones con plantas culinarias.',
    properties: ['Especie tóxica', 'Solo referencia educativa'],
    ethnobotanicalProperties: ['Referencia de toxicidad'],
    traditionalUses: [],
    detailedUsage: buildStandardDetailedUsage(
      'Cicuta',
      'Conium maculatum',
      'Coniína (alcaloide tóxico)',
      'Documentada históricamente por su elevada toxicidad. Nunca manipular ni ingerir.'
    ),
    culinaryUses: [],
    precautions: [
      'ALERTA EXTREMA: Especie mortalmente tóxica. NO recolectar, manipular ni ingerir ninguna parte.',
      'Puede confundirse con perejil silvestre, hinojo o zanahoria silvestre.',
      'En caso de contacto o sospecha de ingestión, acudir inmediatamente a emergencias.',
    ],
    toxicity: 'Extrema',
    safetyFlags: { pregnancySafe: false, lactationSafe: false, childrenSafe: false },
    scientificEvidence:
      'PubMed y Kew Gardens documentan la presencia de coniína y otros alcaloides piperidínicos altamente tóxicos en Conium maculatum.',
    scientificLinks: buildLinks('Conium maculatum'),
    infusionGuides: [],
    natureStatus: {
      isEdible: false,
      isMedicinal: false,
      isToxic: true,
      usageNote: 'ESPECIE ALTAMENTE TÓXICA. Solo para identificación preventiva y educación botánica.',
    },
    drugInteractions: [],
    historicalIndications: ['Referencia histórica de toxicidad'],
    activePrinciples: [
      { name: 'Coniína (tóxico)', percentage: 45 },
      { name: 'Gamma-coniceína (tóxico)', percentage: 20 },
    ],
    harvestSeason: { months: [], bestTimeOfDay: 'No recolectar', instructions: 'No manipular ni recolectar bajo ninguna circunstancia.' },
    isExpertVerified: true,
  },
];

const normalize = (value: string) =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .trim();

export const findPlantInCatalog = (query: string): PlantAnalysis | undefined => {
  const norm = normalize(query);
  if (!norm) return undefined;
  return BOTANICAL_CATALOG.find(
    (p) =>
      normalize(p.commonName).includes(norm) ||
      norm.includes(normalize(p.commonName)) ||
      normalize(p.scientificName).includes(norm)
  );
};

export const searchCatalogByPurpose = (query: string): PlantAnalysis[] => {
  const norm = normalize(query);
  if (!norm) return BOTANICAL_CATALOG.filter((p) => p.toxicity !== 'Extrema').slice(0, 3);
  const scored = BOTANICAL_CATALOG.filter((p) => p.toxicity !== 'Extrema').map((plant) => {
    const haystack = normalize(
      [
        plant.commonName,
        plant.scientificName,
        plant.description,
        ...(plant.properties || []),
        ...(plant.traditionalUses || []),
        ...(plant.culinaryUses || []),
      ].join(' ')
    );
    const words = norm.split(/\s+/).filter((w) => w.length > 2);
    let score = 0;
    if (haystack.includes(norm)) score += 3;
    words.forEach((w) => {
      if (haystack.includes(w)) score += 1;
    });
    return { plant, score };
  });
  const matches = scored.filter((s) => s.score > 0).sort((a, b) => b.score - a.score).map((s) => s.plant);
  return matches.length > 0 ? matches.slice(0, 3) : BOTANICAL_CATALOG.filter((p) => p.toxicity !== 'Extrema').slice(0, 3);
};

export const buildFallbackSynthesis = (
  goal: string,
  plant: string,
  vehicle: string
): AlchemicalSynthesis & { ingredients: Ingredient[] } => ({
  formulaName: `Infusión Aromática de ${plant.split(',')[0].trim() || 'Referencia'}`,
  basePlant: plant,
  activeCompounds: ['Compuestos aromáticos volátiles', 'Flavonoides documentados'],
  extractionRatio: '1 cdta por taza (200 ml)',
  macerationTime: vehicle.toLowerCase().includes('oleato') ? '21 días' : '5–8 minutos',
  dosageInstructions: `1. Ingredientes: 1 cucharadita (~1.5 g) de mezcla seca (${plant}) y 200 ml de ${vehicle.toLowerCase().includes('aceite') ? 'aceite vegetal limpio' : 'agua caliente (85–90 °C)'}.\n2. Paso a paso: reunir el material debidamente identificado, infusionar o macerar según la tradición para "${goal}", reposar tapado y colar.\n3. ${LEGAL_NOTE}`,
  safetyCautions: [
    'Verifica siempre la identidad de cada planta con un experto calificado.',
    'Consulta a tu médico antes de combinar plantas con medicamentos o en embarazo, lactancia o alergias.',
  ],
  scientificNote:
    'Referencia cultural generada desde el catálogo local educativo de ScanHerb. No constituye consejo médico.',
  ingredients: plant
    .split(',')
    .map((p) => p.trim())
    .filter(Boolean)
    .map((item) => ({ item, quantity: '1', unit: 'cdta (ref.)' })),
});

export const buildFallbackHerbiReply = (message: string): string => {
  const norm = normalize(message);
  if (
    norm.includes('bebe') ||
    norm.includes('nino') ||
    norm.includes('embaraz') ||
    norm.includes('lactanc') ||
    norm.includes('ojo')
  ) {
    return `En temas relacionados con bebés, niños pequeños, embarazo, lactancia o uso ocular, no se recomienda la automedicación ni preparaciones caseras sin supervisión médica profesional.\n\n*${LEGAL_NOTE}*`;
  }

  const found = findPlantInCatalog(message);
  if (found) {
    return `**${found.commonName}** (*${found.scientificName}*, familia ${found.family}): ${found.description}\n\nNivel de toxicidad referencial: **${found.toxicity}**. Puedes explorar sus compuestos y referencias en PubMed y Kew Gardens desde el Escáner.\n\n*${LEGAL_NOTE}*`;
  }

  return `Puedo ayudarte a explorar especies como Manzanilla, Lavanda, Menta, Romero, Jengibre o Caléndula, así como información de toxicidad preventiva (ej. Cicuta). Escribe el nombre de una planta o un tema de bienestar o cocina.\n\n*${LEGAL_NOTE}*`;
};
