
/**
 * Deterministic Safety Service for ScanHerb
 * Provides a hard-coded layer of protection against AI hallucinations
 * for known extremely toxic plants and drug interactions.
 */

export interface ToxicPlant {
  scientificName: string;
  commonName: string;
  toxicityLevel: 'Extrema' | 'Alta';
  reason: string;
}

// Hard-coded list of extremely toxic plants to prevent identification "falsos positivos"
export const BLACKLIST_TOXIC_PLANTS: ToxicPlant[] = [
  { scientificName: 'Conium maculatum', commonName: 'Cicuta', toxicityLevel: 'Extrema', reason: 'Contiene conicina, paraliza el sistema respiratorio.' },
  { scientificName: 'Ricinus communis', commonName: 'Ricino', toxicityLevel: 'Extrema', reason: 'La ricina es una de las toxinas más potentes conocidas.' },
  { scientificName: 'Nerium oleander', commonName: 'Adelfa', toxicityLevel: 'Extrema', reason: 'Glucósidos cardíacos potentes, riesgo de parada cardíaca.' },
  { scientificName: 'Digitalis purpurea', commonName: 'Dedalera', toxicityLevel: 'Alta', reason: 'Afecta el ritmo cardíaco, solo para uso farmacológico controlado.' },
  { scientificName: 'Atropa belladonna', commonName: 'Belladona', toxicityLevel: 'Extrema', reason: 'Alcaloides tropánicos, causa delirio y muerte.' },
  { scientificName: 'Aconitum napellus', commonName: 'Acónito', toxicityLevel: 'Extrema', reason: 'La "reina de los venenos", causa fallo cardíaco fulminante.' },
  { scientificName: 'Datura stramonium', commonName: 'Estramonio', toxicityLevel: 'Alta', reason: 'Alucinógeno potente y extremadamente tóxico.' }
];

export const checkCriticalToxicity = (scientificName?: string): ToxicPlant | null => {
  if (!scientificName) return null;
  const normalized = scientificName.toLowerCase().trim();
  return BLACKLIST_TOXIC_PLANTS.find(p => p.scientificName.toLowerCase() === normalized) || null;
};

// Known critical drug-herb interactions
export const CRITICAL_INTERACTIONS: Record<string, string[]> = {
  'Warfarina': ['Ajo', 'Ginkgo biloba', 'Jengibre', 'Ginseng', 'Hierba de San Juan'],
  'Sertralina': ['Hierba de San Juan', '5-HTP'],
  'Digoxina': ['Hierba de San Juan', 'Dedalera', 'Regaliz'],
  'Ciclosporina': ['Hierba de San Juan', 'Pomelo'],
  'Aspirina': ['Ginkgo biloba', 'Sauce blanco'],
  'Insulina': ['Aloe vera', 'Ginseng', 'Fenogreco']
};

export const checkInteractions = (medications: string[], plantName?: string): string[] => {
  if (!plantName) return [];
  const alerts: string[] = [];
  const normalizedPlant = plantName.toLowerCase();

  medications.forEach(med => {
    const medLower = med.toLowerCase();
    // Simple check: see if the medication name or any category it's in has known interactions
    for (const [key, herbs] of Object.entries(CRITICAL_INTERACTIONS)) {
      if (medLower.includes(key.toLowerCase())) {
        if (herbs.some(h => normalizedPlant.includes(h.toLowerCase()))) {
          alerts.push(`Interacción crítica detectada: ${med} con ${plantName}.`);
        }
      }
    }
  });

  return alerts;
};

export const getSafetyScore = (confidence: number, isVerified: boolean): 'Baja' | 'Media' | 'Alta' => {
  if (confidence < 0.7) return 'Baja';
  if (!isVerified) return 'Media';
  return 'Alta';
};
