import { getSyncVerifiedPlantPhoto } from '../services/plantImageService';

/**
 * Returns ONLY a user-captured scan photo or a taxonomically verified,
 * commercial-free Wikimedia Commons photograph of the exact species.
 * Never returns generic stock images or Unsplash placeholders.
 */
export const getPlantImage = (
  commonName: string,
  scientificName: string,
  customUrl?: string
): string => {
  if (customUrl && customUrl.trim() !== '' && !customUrl.startsWith('data:image/svg')) {
    return customUrl;
  }
  const verified = getSyncVerifiedPlantPhoto(commonName, scientificName);
  return verified?.url || '';
};
