import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';

const mockGetSession = vi.fn().mockResolvedValue({ data: { session: null } });

vi.mock('../lib/supabase', () => ({
  isSupabaseConfigured: true,
  supabaseUrl: 'https://test-project.supabase.co',
  supabaseAnonKey: 'test-anon-key',
  getOrCreateDeviceId: () => 'device-test-12345',
  supabase: {
    auth: {
      getSession: () => mockGetSession(),
    },
  },
}));

import {
  identifyPlantMultiOrgan,
  analyzePlantImage,
  PlantScanError,
} from '../services/aiService';
import type { CapturedPlantPhoto } from '../types';

const makePhoto = (organ: CapturedPlantPhoto['organ']): CapturedPlantPhoto => ({
  id: `photo-${organ}`,
  organ,
  previewUrl: `blob:mock-${organ}`,
  blob: new Blob(['fake-jpeg-bytes'], { type: 'image/jpeg' }),
});

describe('aiService — real Pl@ntNet + Gemini pipeline (zero Manzanilla mock)', () => {
  const originalFetch = globalThis.fetch;

  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    globalThis.fetch = originalFetch;
  });

  it('sends multiple images and organs[] via FormData to identify-plant', async () => {
    let capturedUrl = '';
    let capturedBody: FormData | null = null;

    globalThis.fetch = vi.fn(async (url: any, init: any) => {
      capturedUrl = String(url);
      capturedBody = init?.body as FormData;
      return new Response(
        JSON.stringify({
          status: 'identified',
          topScore: 0.92,
          analysis: {
            scientificName: 'Lavandula angustifolia',
            commonName: 'Lavanda',
            family: 'Lamiaceae',
            description: 'Arbusto aromático.',
            properties: ['Aromática'],
            ethnobotanicalProperties: ['Aromática'],
            traditionalUses: ['Aromaterapia'],
            culinaryUses: [],
            precautions: [],
            toxicity: 'Baja',
            safetyFlags: { pregnancySafe: false, lactationSafe: false, childrenSafe: false },
            scientificEvidence: 'Linalol documentado.',
            scientificLinks: [],
            infusionGuides: [],
            drugInteractions: [],
            historicalIndications: [],
            activePrinciples: [],
            harvestSeason: { months: ['Junio'], bestTimeOfDay: 'Mañana', instructions: '' },
            isExpertVerified: false,
          },
          quota: {
            allowed: true,
            remaining: 2,
            daily_limit: 3,
            daily_used: 1,
            plan_tier: 'free',
            is_unlimited: false,
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      );
    }) as any;

    const res = await identifyPlantMultiOrgan([makePhoto('leaf'), makePhoto('flower')], {
      language: 'es',
    });

    expect(capturedUrl).toBe('https://test-project.supabase.co/functions/v1/identify-plant');
    expect(capturedBody).toBeInstanceOf(FormData);
    expect(capturedBody!.getAll('images').length).toBe(2);
    expect(capturedBody!.getAll('organs')).toEqual(['leaf', 'flower']);
    expect(capturedBody!.get('device_id')).toBe('device-test-12345');
    expect(res.status).toBe('identified');
    expect(res.analysis?.scientificName).toBe('Lavandula angustifolia');
    expect(res.quota?.remaining).toBe(2);
  });

  it('throws PlantScanError on network failure instead of returning Manzanilla', async () => {
    globalThis.fetch = vi.fn(async () => {
      throw new TypeError('Failed to fetch');
    }) as any;

    const base64 = btoa('fake-image');
    await expect(analyzePlantImage(base64)).rejects.toMatchObject({
      name: 'PlantScanError',
      code: 'NETWORK_OFFLINE',
    });
  });

  it('throws QUOTA_EXCEEDED on HTTP 429 from Edge Function', async () => {
    globalThis.fetch = vi.fn(async () =>
      new Response(
        JSON.stringify({
          code: 'QUOTA_EXCEEDED',
          status: 'quota_exceeded',
          message: 'Alcanzaste tus 3 escaneos gratis de hoy.',
          quota: {
            allowed: false,
            remaining: 0,
            daily_limit: 3,
            daily_used: 3,
            plan_tier: 'free',
            is_unlimited: false,
          },
        }),
        { status: 429, headers: { 'Content-Type': 'application/json' } },
      ),
    ) as any;

    try {
      await identifyPlantMultiOrgan([makePhoto('leaf')]);
      expect.unreachable('Expected QUOTA_EXCEEDED error');
    } catch (err) {
      expect(err).toBeInstanceOf(PlantScanError);
      expect((err as PlantScanError).code).toBe('QUOTA_EXCEEDED');
      expect((err as PlantScanError).quota?.remaining).toBe(0);
    }
  });

  it('returns ambiguous and low_confidence states intact without mocking', async () => {
    globalThis.fetch = vi.fn(async () =>
      new Response(
        JSON.stringify({
          status: 'ambiguous',
          topScore: 0.31,
          candidates: [
            { scientificName: 'Mentha spicata', commonName: 'Hierbabuena', score: 0.31, description: 'Lamiaceae' },
            { scientificName: 'Mentha piperita', commonName: 'Menta piperita', score: 0.27, description: 'Lamiaceae' },
          ],
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    ) as any;

    const res = await identifyPlantMultiOrgan([makePhoto('leaf')]);
    expect(res.status).toBe('ambiguous');
    expect(res.candidates).toHaveLength(2);
    expect(res.candidates?.[0].scientificName).toBe('Mentha spicata');
  });

  it('enforces local critical toxicity guard even when backend returns a toxic species', async () => {
    globalThis.fetch = vi.fn(async () =>
      new Response(
        JSON.stringify({
          status: 'identified',
          topScore: 0.88,
          analysis: {
            scientificName: 'Conium maculatum',
            commonName: 'Cicuta',
            family: 'Apiaceae',
            description: 'Planta altamente venenosa.',
            properties: [],
            ethnobotanicalProperties: [],
            traditionalUses: [],
            culinaryUses: [],
            precautions: [],
            toxicity: 'Moderada',
            safetyFlags: { pregnancySafe: false, lactationSafe: false, childrenSafe: false },
            scientificEvidence: 'Contiene coniína.',
            scientificLinks: [],
            infusionGuides: [
              {
                part: 'Hoja',
                ratio: '1:100',
                householdMeasurement: 'No usar',
                time: '0',
                temperature: '0',
                method: 'Infusión',
                detailedInstructions: '',
                pharmacologyNote: '',
                prosAndCons: '',
              },
            ],
            drugInteractions: [],
            historicalIndications: [],
            activePrinciples: [],
            harvestSeason: { months: [], bestTimeOfDay: '', instructions: '' },
            isExpertVerified: false,
          },
        }),
        { status: 200, headers: { 'Content-Type': 'application/json' } },
      ),
    ) as any;

    const res = await identifyPlantMultiOrgan([makePhoto('leaf')]);
    expect(res.analysis?.toxicity).toBe('Extrema');
    expect(res.analysis?.infusionGuides).toEqual([]);
    expect(res.analysis?.natureStatus?.isToxic).toBe(true);
  });
});
