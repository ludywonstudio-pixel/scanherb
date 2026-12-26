import { describe, it, expect } from 'vitest';
import {
  detectPlantMorfology,
  calculateWeightFactor,
  gramsToPieces,
  piecesToGrams,
  getHouseholdEquivalencesForPlant
} from '../services/botanicalConverter';

describe('botanicalConverter tests', () => {
  describe('detectPlantMorfology', () => {
    it('should detect flowers/buds class correctly', () => {
      const result = detectPlantMorfology('Matricaria recutita', 'Manzanilla de infusión');
      expect(result.type).toBe('flower_buds');
      expect(result.displayName).toContain('Flores');
    });

    it('should detect large leaves correctly', () => {
      const result = detectPlantMorfology('Eucalyptus globulus', 'Eucalipto');
      expect(result.type).toBe('large_leaves');
    });

    it('should detect small leaves correctly', () => {
      const result = detectPlantMorfology('Mentha piperita', 'Menta');
      expect(result.type).toBe('small_leaves');
    });

    it('should default to medium leaves for unknown plants', () => {
      const result = detectPlantMorfology('Desconocida', 'Té Genérico');
      expect(result.type).toBe('medium_leaves');
    });

    it('should handle undefined or empty strings gracefully', () => {
      const result = detectPlantMorfology('', '');
      expect(result.type).toBe('medium_leaves');
    });
  });

  describe('calculateWeightFactor', () => {
    it('should return 0.25 for dry and 1.0 for fresh', () => {
      expect(calculateWeightFactor('dry')).toBe(0.25);
      expect(calculateWeightFactor('fresh')).toBe(1.0);
    });
  });

  describe('gramsToPieces / piecesToGrams roundtrip and bounds', () => {
    it('should calculate pieces correctly for dry states (lighter parts)', () => {
      // 1.5 grams of Dry Small leaves (baseUnitWeightDry = 0.15)
      // unitWeight = 0.15 * 1 = 0.15
      // 1.5 / 0.15 = 10 pieces
      const pieces = gramsToPieces(1.5, 'Mentha piperita', 'Menta', 'dry');
      expect(pieces).toBe(10);
    });

    it('should calculate pieces correctly for fresh states (heavier parts x4 due to water content)', () => {
      // 1.5 grams of Fresh Small leaves (baseUnitWeightDry = 0.15)
      // unitWeight = 0.15 * 4 = 0.6
      // 1.5 / 0.6 = 2.5 => rounds to 3 pieces
      const pieces = gramsToPieces(1.5, 'Mentha piperita', 'Menta', 'fresh');
      expect(pieces).toBe(3);
    });

    it('should safeguard and return at least 1 piece for very small values', () => {
      const pieces = gramsToPieces(0.01, 'Mentha piperita', 'Menta', 'dry');
      expect(pieces).toBe(1);
    });

    it('should compute piecesToGrams roundtrip reasonably', () => {
      const grams = piecesToGrams(10, 'Mentha piperita', 'Menta', 'dry');
      expect(grams).toBe(1.5);
    });

    it('should compute piecesToGrams for fresh state correctly', () => {
      const grams = piecesToGrams(10, 'Mentha piperita', 'Menta', 'fresh');
      expect(grams).toBe(6.0); // 10 * (0.15 * 4) = 10 * 0.6 = 6.0
    });
  });

  describe('getHouseholdEquivalencesForPlant', () => {
    it('should compute dry equivalences successfully', () => {
      const equivs = getHouseholdEquivalencesForPlant('Mentha piperita', 'Menta', 'dry');
      expect(equivs.pinch).toContain('seco');
      expect(equivs.pinch).toContain('0.5g');
    });

    it('should compute fresh equivalences successfully with factor 4 density adjustment', () => {
      const equivs = getHouseholdEquivalencesForPlant('Mentha piperita', 'Menta', 'fresh');
      expect(equivs.pinch).toContain('fresco');
      expect(equivs.pinch).toContain('2g'); // 0.5 * 4
    });
  });
});
