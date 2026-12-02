// Soil moisture, fertility (tilth) carry-over, and orthogonal Companion Synergy
// simulation across 20 raised terraced beds (5 cols x 4 rows).

import { getCropById, getGrowthStage } from './crops.js';

export const GRID_COLS = 5;
export const GRID_ROWS = 4;
export const BED_COUNT = GRID_COLS * GRID_ROWS;

export function createSoilBed(index) {
  const col = index % GRID_COLS;
  const row = Math.floor(index / GRID_COLS);
  return {
    id: index,
    col,
    row,
    moisture: 52,
    tilth: 74,
    mulched: false,
    cropId: null,
    daysGrown: 0,
    stage: 0,
    harvestsTaken: 0,
    dryStreak: 0,
    wilted: false,
    wateredToday: false,
    plantedSeason: null,
    animSplash: 0,
    animPop: 0,
  };
}

export function createGardenBeds() {
  const beds = [];
  for (let i = 0; i < BED_COUNT; i++) {
    beds.push(createSoilBed(i));
  }
  return beds;
}

export function getAdjacentBedIndices(bedIndex) {
  const col = bedIndex % GRID_COLS;
  const row = Math.floor(bedIndex / GRID_COLS);
  const neighbors = [];
  if (col > 0) neighbors.push(row * GRID_COLS + (col - 1));
  if (col < GRID_COLS - 1) neighbors.push(row * GRID_COLS + (col + 1));
  if (row > 0) neighbors.push((row - 1) * GRID_COLS + col);
  if (row < GRID_ROWS - 1) neighbors.push((row + 1) * GRID_COLS + col);
  return neighbors;
}

/**
 * Deterministic Companion Synergy Aura:
 * Adjacent living Sweet Basil (+25% BASIL) or Sun Marigold (+25% BLOOM + dry-wilt shield)
 * boosts any neighboring planted bed (stage >= 1) without double-stacking above +25%.
 */
export function getBedCompanionSynergy(beds, bedIndex) {
  const self = beds[bedIndex];
  if (!self || !self.cropId || self.wilted) {
    return { bonusPct: 0, label: '', sourceCropId: null, dryShield: false };
  }
  const neighbors = getAdjacentBedIndices(bedIndex);
  let best = { bonusPct: 0, label: '', sourceCropId: null, dryShield: false };
  for (const ni of neighbors) {
    const nb = beds[ni];
    if (!nb || !nb.cropId || nb.wilted || nb.stage < 1) continue;
    const crop = getCropById(nb.cropId);
    if (!crop || !crop.companionAura) continue;
    if (crop.id === self.cropId) continue; // Companion boosts DIFFERENT neighbors
    if (crop.companionAura.bonusPct > best.bonusPct) {
      best = {
        bonusPct: crop.companionAura.bonusPct,
        label: crop.companionAura.label,
        sourceCropId: crop.id,
        dryShield: Boolean(crop.companionAura.dryShield),
      };
    } else if (crop.companionAura.dryShield) {
      best.dryShield = true;
    }
  }
  return best;
}

export function waterBed(bed, amount = 54) {
  const before = bed.moisture;
  bed.moisture = Math.min(100, Math.round(bed.moisture + amount));
  bed.wateredToday = true;
  bed.animSplash = 1;
  if (!bed.wilted && bed.moisture >= 30) {
    bed.dryStreak = 0;
  }
  return {
    before,
    after: bed.moisture,
    gained: bed.moisture - before,
  };
}

export function applyCompostToBed(bed) {
  const beforeTilth = bed.tilth;
  bed.tilth = Math.min(100, Math.round(bed.tilth + 34));
  bed.mulched = true;
  bed.animPop = 1;
  return {
    beforeTilth,
    afterTilth: bed.tilth,
    mulched: true,
  };
}

export function predictTomorrowMoisture(bed, nextWeather) {
  if (nextWeather.rainGain > 0) {
    return Math.min(100, Math.round(bed.moisture + nextWeather.rainGain));
  }
  const crop = bed.cropId ? getCropById(bed.cropId) : null;
  const cropDraw = crop && !bed.wilted ? (crop.waterNeed === 2 ? 12 : 4) : 0;
  const evapRaw = nextWeather.evapBase + cropDraw;
  const evap = bed.mulched ? Math.round(evapRaw * 0.48) : evapRaw;
  return Math.max(0, Math.round(bed.moisture - evap));
}

export function advanceSoilOvernight(beds, tomorrowWeather) {
  let grewCount = 0;
  let becameRipe = 0;
  let wiltedCount = 0;
  let frostSaved = 0;
  let deepCarryCount = 0;
  let nitrogenFixed = 0;
  let synergyProtected = 0;
  let restedBeds = 0;
  let moistureSum = 0;
  let tilthSum = 0;

  // Snapshot companion shields before mutating beds overnight
  const shields = beds.map((_, i) => getBedCompanionSynergy(beds, i).dryShield);

  for (let i = 0; i < beds.length; i++) {
    const bed = beds[i];
    const crop = bed.cropId ? getCropById(bed.cropId) : null;
    const hadCarryWater = !bed.wateredToday && bed.moisture >= 32;

    if (crop && !bed.wilted) {
      const needsFrostShield = tomorrowWeather.frostRisk && !crop.frostHardy;
      if (needsFrostShield && !bed.mulched) {
        bed.wilted = true;
        wiltedCount++;
      } else {
        if (needsFrostShield && bed.mulched) frostSaved++;
        const minMoisture = crop.waterNeed === 2 ? 36 : 28;
        if (bed.moisture >= minMoisture) {
          const prevStage = bed.stage;
          if (bed.daysGrown < crop.daysToMature) {
            const slowPenalty = bed.tilth < 25 && crop.daysToMature >= 4 && (bed.daysGrown % 2 === 1);
            if (!slowPenalty) {
              bed.daysGrown = Math.min(crop.daysToMature, bed.daysGrown + 1);
              bed.stage = getGrowthStage(bed.daysGrown, crop.daysToMature);
              grewCount++;
              if (hadCarryWater) deepCarryCount++;
              if (bed.stage === 4 && prevStage < 4) becameRipe++;
            }
          }
          bed.dryStreak = 0;
          if (crop.soilDelta > 0) {
            bed.tilth = Math.min(100, bed.tilth + crop.soilDelta);
            nitrogenFixed++;
          }
        } else if (shields[i]) {
          // Adjacent Sun Marigold prevents dry-streak wilting!
          synergyProtected++;
          bed.dryStreak = Math.min(1, bed.dryStreak + 1);
        } else {
          bed.dryStreak += 1;
          if (bed.dryStreak >= 2) {
            bed.wilted = true;
            wiltedCount++;
          }
        }
      }
    } else if (!crop) {
      if (bed.tilth < 90) {
        bed.tilth = Math.min(90, bed.tilth + 8);
        restedBeds++;
      }
    }

    bed.moisture = predictTomorrowMoisture(bed, tomorrowWeather);
    bed.wateredToday = false;
    moistureSum += bed.moisture;
    tilthSum += bed.tilth;
  }

  return {
    grewCount,
    becameRipe,
    wiltedCount,
    frostSaved,
    deepCarryCount,
    nitrogenFixed,
    synergyProtected,
    restedBeds,
    avgMoisture: Math.round(moistureSum / beds.length),
    avgTilth: Math.round(tilthSum / beds.length),
  };
}
