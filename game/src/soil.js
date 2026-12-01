// Soil moisture and fertility (tilth) carry-over simulation across days.
// Every raised bed remembers its moisture, tilth, mulch shield, and crop health overnight.

import { getCropById, getGrowthStage } from './crops.js';

export const GRID_COLS = 4;
export const GRID_ROWS = 4;
export const BED_COUNT = GRID_COLS * GRID_ROWS;

export function createSoilBed(index) {
  const col = index % GRID_COLS;
  const row = Math.floor(index / GRID_COLS);
  return {
    id: index,
    col,
    row,
    moisture: 48,      // 0..100, carries over overnight
    tilth: 72,         // 0..100, fertility & humus structure
    mulched: false,    // Halves overnight evaporation & blocks frost damage
    cropId: null,
    daysGrown: 0,
    stage: 0,
    harvestsTaken: 0,
    dryStreak: 0,      // 1 = thirsty, 2 = wilted
    wilted: false,
    wateredToday: false,
    plantedSeason: null,
    animSplash: 0,     // 0..1 visual water ripple timer
    animPop: 0,        // 0..1 visual plant/harvest spring bounce
  };
}

export function createGardenBeds() {
  const beds = [];
  for (let i = 0; i < BED_COUNT; i++) {
    beds.push(createSoilBed(i));
  }
  return beds;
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
  let restedBeds = 0;
  let moistureSum = 0;
  let tilthSum = 0;

  for (const bed of beds) {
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
            // Depleted soil slows heavy slow crops every other day if tilth < 25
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
        } else {
          bed.dryStreak += 1;
          if (bed.dryStreak >= 2) {
            bed.wilted = true;
            wiltedCount++;
          }
        }
      }
    } else if (!crop) {
      // Resting bare bed naturally recovers soil tilth
      if (bed.tilth < 88) {
        bed.tilth = Math.min(88, bed.tilth + 8);
        restedBeds++;
      }
    }

    // Carry moisture into tomorrow based on weather + mulch + crop transpiration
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
    restedBeds,
    avgMoisture: Math.round(moistureSum / beds.length),
    avgTilth: Math.round(tilthSum / beds.length),
  };
}
