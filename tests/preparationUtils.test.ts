import { describe, it, expect } from 'vitest';
import {
  PORTION_PRESETS,
  scaleIngredientText,
  calculateArtisanalRatio,
  calculateArtisanalRatioByPieces,
  formatHouseholdLiquidVolume,
  detectProfileAllergenMatches,
  encodeProfilePayload,
  decodeProfilePayload,
  formatPreparationShareText,
  parseMinutesFromDuration,
} from '../services/preparationUtils';
import {
  isCommercialFreeLicense,
  isPurePlantPhotoCandidate,
  getSyncVerifiedPlantPhoto,
  VERIFIED_PLANT_PHOTOS,
} from '../services/plantImageService';
import { getPlantImage } from '../lib/botanyUtils';

describe('preparationUtils', () => {
  it('scales culinary portions accurately from 1 cup to 1 L teapot', () => {
    const teapot = PORTION_PRESETS.find((p) => p.id === 'teapot')!;
    const scaled = scaleIngredientText(
      '1 cucharadita (~1.5 g) por 200 ml de agua',
      teapot.multiplier,
      'dry',
      'Matricaria chamomilla',
      'Manzanilla'
    );
    expect(scaled).toContain('5 cucharaditas');
    expect(scaled).toContain('7.5 g secos');
    expect(scaled).toContain('1 L (1000 ml)');
  });

  it('converts dry to fresh herb quantities when scaling', () => {
    const fresh = scaleIngredientText(
      '1.5 g de flores',
      1,
      'fresh',
      'Matricaria chamomilla',
      'Manzanilla'
    );
    expect(fresh).toContain('6 g frescos');
  });

  it('computes artisanal ratio math (20 g @ 1:5 = 100 ml, 1:10 = 200 ml)', () => {
    expect(calculateArtisanalRatio(20, 5)).toEqual({
      dryGrams: 20,
      liquidMl: 100,
      ratioLabel: '1:5',
      householdLiquid: '~1/2 taza (100 ml)',
    });
    expect(calculateArtisanalRatio(20, 10)).toEqual({
      dryGrams: 20,
      liquidMl: 200,
      ratioLabel: '1:10',
      householdLiquid: '~1 taza (200 ml)',
    });
  });

  it('computes dual-mode artisanal ratio by leaf/flower count (dry & fresh)', () => {
    const dryRes = calculateArtisanalRatioByPieces({
      pieces: 50,
      state: 'dry',
      scientificName: 'Matricaria chamomilla',
      commonName: 'Manzanilla',
      ratioDenominator: 10,
    });
    expect(dryRes.unitLabel).toBe('flores');
    expect(dryRes.estimatedGrams).toBe(5);
    expect(dryRes.dryEquivalentGrams).toBe(5);
    expect(dryRes.liquidMl).toBe(50);

    const freshRes = calculateArtisanalRatioByPieces({
      pieces: 50,
      state: 'fresh',
      scientificName: 'Matricaria chamomilla',
      commonName: 'Manzanilla',
      ratioDenominator: 10,
    });
    expect(freshRes.estimatedGrams).toBe(20);
    expect(freshRes.dryEquivalentGrams).toBe(5);
    expect(freshRes.liquidMl).toBe(50);
    expect(formatHouseholdLiquidVolume(30)).toContain('cucharadas');
  });

  it('detects profile allergen matches against plant family and common name', () => {
    const mockProfile: any = {
      allergies: ['Asteraceae', 'Maní'],
      botanicalSensitivities: ['Menta'],
    };
    const matches = detectProfileAllergenMatches(
      '1 cucharadita de flores secas',
      { commonName: 'Manzanilla', scientificName: 'Matricaria chamomilla', family: 'Asteraceae' },
      mockProfile
    );
    expect(matches).toEqual(['Asteraceae']);
  });

  it('round-trips UTF-8 profile payloads containing Unicode symbols without throwing', () => {
    const salt = 'ScanHerb_AppSec_v1';
    const payload = JSON.stringify({
      name: 'Alex • Botánica',
      note: 'Infusión 5–7 min — temperatura 85–90 °C 🌿',
      scheduledPreparations: [{ id: '1', title: 'Oleato de Lavanda — 1:5' }],
    });
    const encoded = encodeProfilePayload(payload, salt);
    expect(encoded.startsWith('v3:')).toBe(true);
    expect(decodeProfilePayload(encoded, salt)).toBe(payload);
  });

  it('formats shareable preparation text in 3 parts including legal disclaimer', () => {
    const text = formatPreparationShareText({
      plantCommonName: 'Manzanilla',
      plantScientificName: 'Matricaria chamomilla',
      title: 'Infusión de Flor',
      method: 'Infusión',
      usageScope: 'Culinaria',
      ingredients: ['1 cdta de flores', '200 ml de agua'],
      steps: ['Verter agua caliente', 'Tapar 5 min y colar'],
    });
    expect(text).toContain('1. Ingredientes de referencia:');
    expect(text).toContain('2. Paso a paso:');
    expect(text).toContain('3. Nota: Esta información y preparación tienen fines puramente educativos');
  });

  it('parses duration strings cleanly', () => {
    expect(parseMinutesFromDuration('5–7 min')).toBe(5);
    expect(parseMinutesFromDuration('10 min')).toBe(10);
    expect(parseMinutesFromDuration('2 horas')).toBe(120);
  });
});

describe('plantImageService verification filters', () => {
  it('accepts only commercial-free licenses and rejects NC/ND/Fair use', () => {
    expect(isCommercialFreeLicense('CC0')).toBe(true);
    expect(isCommercialFreeLicense('Public domain')).toBe(true);
    expect(isCommercialFreeLicense('CC BY 4.0')).toBe(true);
    expect(isCommercialFreeLicense('CC BY-SA 3.0')).toBe(true);

    expect(isCommercialFreeLicense('CC BY-NC 4.0')).toBe(false);
    expect(isCommercialFreeLicense('CC BY-NC-SA 4.0')).toBe(false);
    expect(isCommercialFreeLicense('CC BY-ND 3.0')).toBe(false);
    expect(isCommercialFreeLicense('Fair use')).toBe(false);
    expect(isCommercialFreeLicense('Copyrighted')).toBe(false);
  });

  it('accepts pure plant photos and rejects drawings, insects, people, and products', () => {
    expect(isPurePlantPhotoCandidate('File:Matricaria_February_2008-1.jpg', 'image/jpeg')).toBe(true);
    expect(isPurePlantPhotoCandidate('File:Rosemary_in_bloom.JPG', 'image/jpeg')).toBe(true);

    expect(isPurePlantPhotoCandidate("File:Lavandula_-_Köhler's_Medizinal-Pflanzen.jpg", 'image/jpeg')).toBe(false);
    expect(isPurePlantPhotoCandidate('File:Bombus_on_Lavandula.jpg', 'image/jpeg')).toBe(false);
    expect(isPurePlantPhotoCandidate('File:Girl_in_Lavender_field.jpg', 'image/jpeg')).toBe(false);
    expect(isPurePlantPhotoCandidate('File:Essential_oil_bottle.jpg', 'image/jpeg')).toBe(false);
    expect(isPurePlantPhotoCandidate('File:Plant_map.svg', 'image/svg+xml')).toBe(false);
  });

  it('provides curated verified Wikimedia photos with zero Unsplash URLs', () => {
    const entries = Object.values(VERIFIED_PLANT_PHOTOS);
    expect(entries.length).toBeGreaterThanOrEqual(7);
    for (const photo of entries) {
      expect(photo.verified).toBe(true);
      expect(photo.url).toContain('wikimedia.org');
      expect(photo.url).not.toContain('unsplash.com');
      expect(isCommercialFreeLicense(photo.license)).toBe(true);
    }

    expect(getSyncVerifiedPlantPhoto('Manzanilla', 'Matricaria chamomilla')?.scientificName).toBe(
      'Matricaria chamomilla'
    );
    expect(getPlantImage('Planta inventada', 'Ficticia unknown')).toBe('');
  });
});
