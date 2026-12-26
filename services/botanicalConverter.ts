export type BotanicalMorfologyClass = 'small_leaves' | 'medium_leaves' | 'large_leaves' | 'flower_buds';

export interface MorfologyFactors {
  type: BotanicalMorfologyClass;
  displayName: string;
  icon: string;
  baseUnitWeightDry: number; // weight of a single piece in grams when DRY
  pinchWeightDry: number; // approximate weight of a "pizca" (pinch) in grams
  spoonWeightDry: number; // approximate weight of a level teaspoon/tablespoon in grams
}

const MORFOLOGY_DATA: Record<BotanicalMorfologyClass, MorfologyFactors> = {
  small_leaves: {
    type: 'small_leaves',
    displayName: 'Hojas pequeñas / ramitas (ej. Menta, Tomillo, Romero)',
    icon: '🍃',
    baseUnitWeightDry: 0.15,
    pinchWeightDry: 0.5,
    spoonWeightDry: 1.5
  },
  medium_leaves: {
    type: 'medium_leaves',
    displayName: 'Hojas medianas (ej. Salvia, Boldo, Melissa, Ortiga)',
    icon: '🌿',
    baseUnitWeightDry: 0.40,
    pinchWeightDry: 0.8,
    spoonWeightDry: 2.2
  },
  large_leaves: {
    type: 'large_leaves',
    displayName: 'Hojas grandes / enteras (ej. Eucalipto, Laurel, Llantén)',
    icon: '🍁',
    baseUnitWeightDry: 1.25,
    pinchWeightDry: 1.5, // Not really applicable for large, but as reference
    spoonWeightDry: 3.5
  },
  flower_buds: {
    type: 'flower_buds',
    displayName: 'Flores / capítulos florales (ej. Manzanilla, Caléndula, Lavanda)',
    icon: '🌼',
    baseUnitWeightDry: 0.10,
    pinchWeightDry: 0.4,
    spoonWeightDry: 1.2
  }
};

/**
 * Automatically detects the morphology class based on scientific or common plant names.
 */
export function detectPlantMorfology(scientificName: string = '', commonName: string = ''): MorfologyFactors {
  const sc = scientificName.toLowerCase();
  const cn = commonName.toLowerCase();

  if (
    sc.includes('matricaria') || 
    sc.includes('calendula') || 
    sc.includes('lavandula') || 
    cn.includes('manzanilla') || 
    cn.includes('hinojo') || 
    cn.includes('flor') || 
    cn.includes('lavanda') ||
    cn.includes('manzanila')
  ) {
    return MORFOLOGY_DATA.flower_buds;
  }

  if (
    sc.includes('eucalyptus') || 
    sc.includes('laurus') || 
    sc.includes('plantago') || 
    cn.includes('eucalipto') || 
    cn.includes('laurel') || 
    cn.includes('llantén') ||
    cn.includes('llanten')
  ) {
    return MORFOLOGY_DATA.large_leaves;
  }

  if (
    sc.includes('mentha') || 
    sc.includes('thymus') || 
    sc.includes('rosmarinus') || 
    sc.includes('origanum') || 
    cn.includes('menta') || 
    cn.includes('tomillo') || 
    cn.includes('orégano') || 
    cn.includes('oregano') || 
    cn.includes('romero') ||
    cn.includes('poleo')
  ) {
    return MORFOLOGY_DATA.small_leaves;
  }

  // Default default is medium leaves like boldo, lime tea, sage etc.
  return MORFOLOGY_DATA.medium_leaves;
}

/**
 * Calculates conversion factor based on plant state (dry is base 0.25 relative weight capacity, but wait -
 * fresh has 4x the water content of dry, which means 1g of dry herb occupies the same physiological active dose 
 * as roughly 4g of fresh, so fresh is heavier. 
 * The instruction says: "asigne un factor de densidad promedio. Debe ajustar automáticamente la equivalencia gramo-a-hoja considerando si el usuario seleccionó 'hoja seca' (factor 0.25) o 'hoja fresca' (factor 1.0)").
 * So if we convert weight to pieces:
 * fresh leaf is heavier (1.0 factor). dry leaf is lighter (0.25 factor).
 */
export function calculateWeightFactor(state: 'dry' | 'fresh'): number {
  return state === 'dry' ? 0.25 : 1.0;
}

/**
 * Converts grams to physical pieces (leaves/flowers)
 */
export function gramsToPieces(grams: number, scientificName: string, commonName: string, state: 'dry' | 'fresh'): number {
  const morphology = detectPlantMorfology(scientificName, commonName);
  const stateFactor = calculateWeightFactor(state); // 0.25 for dry, 1.0 for fresh
  // Each physical piece fresh weighs morphology.baseUnitWeightDry * 4, and dry weighs morphology.baseUnitWeightDry * 1.
  // Actually, let's use the requested explicit formula or proportional system.
  // "peso (gramos) y cantidad de hojas/flores considerando si el usuario seleccionó 'hoja seca' (factor 0.25) o 'hoja fresca' (factor 1.0)"
  // If state is dry, a piece is dry and weighs lighter (baseUnitWeightDry).
  // If state is fresh, a piece is fresh and weighs heavier (baseUnitWeightDry / 0.25 = baseUnitWeightDry * 4).
  const unitWeight = morphology.baseUnitWeightDry * (state === 'fresh' ? 4 : 1);
  return Math.max(1, Math.round(grams / unitWeight));
}

/**
 * Converts physical pieces (leaves/flowers) to grams
 */
export function piecesToGrams(pieces: number, scientificName: string, commonName: string, state: 'dry' | 'fresh'): number {
  const morphology = detectPlantMorfology(scientificName, commonName);
  const unitWeight = morphology.baseUnitWeightDry * (state === 'fresh' ? 4 : 1);
  return parseFloat((pieces * unitWeight).toFixed(1));
}

export interface HouseholdEquivalences {
  pinch: string; // "Pizca"
  teaspoon: string; // "Cucharadita"
  tablespoon: string; // "Cucharada rasa"
  handful: string; // "Puñado de un adulto"
}

export function getHouseholdEquivalencesForPlant(
  scientificName: string,
  commonName: string,
  state: 'dry' | 'fresh'
): HouseholdEquivalences {
  const morph = detectPlantMorfology(scientificName, commonName);
  const factor = state === 'fresh' ? 4 : 1;
  const isFreshStr = state === 'fresh' ? 'fresco/a' : 'seco/a';

  // Base estimations in grams
  const pinchGrams = parseFloat((morph.pinchWeightDry * factor).toFixed(1));
  const spoonGrams = parseFloat((morph.spoonWeightDry * factor).toFixed(1));
  const tablespoonGrams = parseFloat((morph.spoonWeightDry * 2.5 * factor).toFixed(1));
  const handGrams = parseFloat((morph.spoonWeightDry * 6 * factor).toFixed(1));

  // Count matches
  const pinchPieces = Math.max(1, Math.round(pinchGrams / (morph.baseUnitWeightDry * factor)));
  const spoonPieces = Math.max(2, Math.round(spoonGrams / (morph.baseUnitWeightDry * factor)));
  const tablepieces = Math.max(5, Math.round(tablespoonGrams / (morph.baseUnitWeightDry * factor)));
  const handpieces = Math.max(12, Math.round(handGrams / (morph.baseUnitWeightDry * factor)));

  return {
    pinch: `1 Pizca de material ${isFreshStr} ≈ ${pinchGrams}g (aprox. ${pinchPieces} ${morph.type === 'flower_buds' ? 'flores' : 'hojas'})`,
    teaspoon: `1 Cucharadita de té ≈ ${spoonGrams}g (aprox. ${spoonPieces} ${morph.type === 'flower_buds' ? 'flores' : 'hojas'})`,
    tablespoon: `1 Cucharada sopera rasa ≈ ${tablespoonGrams}g (aprox. ${tablepieces} ${morph.type === 'flower_buds' ? 'flores' : 'hojas'})`,
    handful: `1 Puñado (mano de adulto) ≈ ${handGrams}g (aprox. ${handpieces} ${morph.type === 'flower_buds' ? 'flores' : 'hojas'})`,
  };
}
