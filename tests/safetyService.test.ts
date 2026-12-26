import { describe, it, expect } from 'vitest';
import {
  checkCriticalToxicity,
  checkInteractions,
  getSafetyScore,
  BLACKLIST_TOXIC_PLANTS
} from '../services/safetyService';

describe('safetyService tests', () => {
  describe('checkCriticalToxicity', () => {
    it('should find toxic plants when name matches exactly', () => {
      const match = checkCriticalToxicity('Conium maculatum');
      expect(match).not.toBeNull();
      expect(match?.commonName).toBe('Cicuta');
      expect(match?.toxicityLevel).toBe('Extrema');
    });

    it('should find toxic plants regardless of casing and trim spacing', () => {
      const match = checkCriticalToxicity('   Atropa belladonna   ');
      expect(match).not.toBeNull();
      expect(match?.commonName).toBe('Belladona');
    });

    it('should return null for safe or non-blacklisted plants', () => {
      const match = checkCriticalToxicity('Matricaria recutita');
      expect(match).toBeNull();
    });

    it('should handle undefined or null input gracefully', () => {
      expect(checkCriticalToxicity(undefined)).toBeNull();
    });
  });

  describe('checkInteractions', () => {
    it('should detect critical interaction match with medication', () => {
      const meds = ['Sertralina 50mg'];
      const alerts = checkInteractions(meds, 'Hierba de San Juan (Hipérico)');
      expect(alerts.length).toBe(1);
      expect(alerts[0]).toContain('Sertralina 50mg con Hierba de San Juan (Hipérico)');
    });

    it('should detect when multiple interactions are present', () => {
      const meds = ['Sertralina', 'Warfarina sódica'];
      const alerts = checkInteractions(meds, 'Hierba de San Juan');
      expect(alerts.length).toBe(2);
    });

    it('should return empty list if no interactions found', () => {
      const meds = ['Ibuprofeno', 'Paracetamol'];
      const alerts = checkInteractions(meds, 'Menta piperita');
      expect(alerts.length).toBe(0);
    });

    it('should design gracefully when plantName is undefined or missing', () => {
      const alerts = checkInteractions(['Warfarina'], undefined);
      expect(alerts.length).toBe(0);
    });
  });

  describe('getSafetyScore', () => {
    it('should return Baja for low confidence', () => {
      expect(getSafetyScore(0.5, true)).toBe('Baja');
      expect(getSafetyScore(0.65, false)).toBe('Baja');
    });

    it('should return Media for high confidence but unverified', () => {
      expect(getSafetyScore(0.8, false)).toBe('Media');
    });

    it('should return Alta for high confidence and verified status', () => {
      expect(getSafetyScore(0.9, true)).toBe('Alta');
    });
  });
});
