// Deterministic showcase states driven by URL query (?shot=cover|growth|dayend|yearend)
// so screenshots capture real live renders across days, growth stages, watering can in hand,
// seasonal palette changes, clean day-end carry-over, and year-end summary.

import { getCropById, getGrowthStage } from './crops.js';
import { getWeatherForDay } from './seasons.js';
import {
  createGardenState,
  moveGardenerToBed,
  spawnFloatingText,
  spawnParticles,
  getBedScreenCenter,
  unlockFeat,
  finishGame,
} from './gardenState.js';

function populateBed(bed, cropId, daysGrown, moisture, tilth, opts = {}) {
  const crop = getCropById(cropId);
  bed.cropId = cropId;
  bed.daysGrown = daysGrown;
  bed.stage = crop ? getGrowthStage(daysGrown, crop.daysToMature) : 0;
  bed.moisture = moisture;
  bed.tilth = tilth;
  bed.mulched = Boolean(opts.mulched);
  bed.wilted = Boolean(opts.wilted);
  bed.dryStreak = opts.dryStreak ?? 0;
  bed.wateredToday = Boolean(opts.wateredToday);
  bed.plantedSeason = opts.plantedSeason ?? 'thaw';
  bed.animSplash = opts.animSplash ?? 0;
}

export function buildShotPresetState(shotName) {
  if (shotName === 'cover') {
    // SHOT 1 (COVER): THAW Day 4 — ALL 4 #1 criteria unmistakably on screen!
    // Beds with crops at ALL 5 stages (seeded, sprout, leafy, budding, ripe),
    // Maren mid-pour holding the copper watering can in hand over Bed #7,
    // full Seed Inventory + Harvest Basket, and Season Calendar crisp top-right.
    const state = createGardenState({ startPlaying: true });
    state.day = 4;
    state.gold = 74;
    state.totalGoldEarned = 148;
    state.score = 465;
    state.waterLeft = 6;
    state.waterMax = 8;
    state.compostCount = 3;
    state.activeTool = 'water';
    state.selectedSeedId = 'radish';
    state.selectedBed = 6; // Row 1, Col 2 — Maren pouring right onto Ember Tomato budding bed!
    state.toast = { text: '', timer: 0 };

    state.seeds = { radish: 4, leek: 3, snappea: 3, tomato: 2, squash: 2, orchid: 1 };
    state.harvest = {
      radish: { normal: 2, prize: 2 },
      leek: { normal: 1, prize: 1 },
      snappea: { normal: 1, prize: 1 },
      tomato: { normal: 0, prize: 0 },
      squash: { normal: 0, prize: 0 },
      orchid: { normal: 0, prize: 0 },
    };
    state.fairDelivered = { radish: 3, snappea: 1 };
    unlockFeat(state, 'first_harvest');
    unlockFeat(state, 'deep_soak');
    unlockFeat(state, 'prize_crop');
    state.toast = { text: '', timer: 0 };

    // Populate all 16 beds showcasing every growth stage + moisture/tilth variety
    populateBed(state.beds[0], 'radish', 1, 78, 86, { wateredToday: true });   // Ripe Crimson Radish
    populateBed(state.beds[1], 'radish', 1, 74, 82, { wateredToday: true });   // Ripe Crimson Radish
    populateBed(state.beds[2], 'snappea', 3, 66, 88, { mulched: true });       // Ripe Saffron Snap-Pea
    populateBed(state.beds[3], 'snappea', 2, 58, 79);                          // Budding Snap-Pea

    populateBed(state.beds[4], 'leek', 2, 68, 76);                             // Ripe Silver Leek
    populateBed(state.beds[5], 'leek', 1, 44, 70);                             // Leafy Silver Leek
    populateBed(state.beds[6], 'tomato', 2, 84, 84, { wateredToday: true, animSplash: 0.62 }); // Being watered NOW!
    populateBed(state.beds[7], 'tomato', 1, 22, 68, { dryStreak: 1 });         // Thirsty sprout (water alert!)

    populateBed(state.beds[8], 'squash', 3, 62, 82, { mulched: true });        // Budding Lantern Squash
    populateBed(state.beds[9], 'squash', 2, 54, 72);                           // Leafy Squash
    populateBed(state.beds[10], 'radish', 0, 52, 74);                          // Fresh seeded furrows
    populateBed(state.beds[11], 'snappea', 1, 48, 78);                         // Sprout

    populateBed(state.beds[12], 'orchid', 3, 72, 88, { mulched: true });       // Budding Frostbell Orchid
    populateBed(state.beds[13], 'tomato', 0, 42, 66);                          // Seeded Tomato
    populateBed(state.beds[14], 'leek', 1, 36, 62);                            // Young Leek
    state.beds[15].moisture = 34;
    state.beds[15].tilth = 84; // Resting loam bed recovering tilth

    // Position Maren beside Bed #6 actively pouring copper watering can directly onto the tomato bed!
    moveGardenerToBed(state, 6, true);
    state.gardener.x = getBedScreenCenter(6).x - 94;
    state.gardener.y = getBedScreenCenter(6).y - 10;
    state.gardener.targetX = state.gardener.x;
    state.gardener.targetY = state.gardener.y;
    state.gardener.facing = 1;
    state.gardener.pourTimer = 0.65;
    state.time = 1.4;

    const c6 = getBedScreenCenter(6);
    spawnParticles(state, c6.x - 10, c6.y - 4, 'water', 8, '#54c5de');
    spawnFloatingText(state, c6.x + 28, c6.y - 44, '+54% Water', '#145569', '#e5f8fc');
    return state;
  }

  if (shotName === 'growth') {
    // SHOT 2: HIGH SUN Day 11 — Dramatic visible growth on the beds vs Shot 1!
    // Golden summer light, huge ripe Ember Tomatoes & lush blooming Lantern Squashes,
    // Maren harvesting Prize Ember Tomato (+48g!) with brimming Harvest Basket.
    const state = createGardenState({ startPlaying: true });
    state.day = 11;
    state.gold = 186;
    state.totalGoldEarned = 390;
    state.score = 1140;
    state.waterLeft = 4;
    state.waterMax = 8;
    state.compostCount = 2;
    state.activeTool = 'harvest';
    state.selectedSeedId = 'squash';
    state.selectedBed = 6;
    state.fairCompletedSeasons = ['thaw'];
    state.fairDelivered = { tomato: 3, snappea: 2 };
    state.seeds = { radish: 2, leek: 2, snappea: 2, tomato: 3, squash: 3, orchid: 1 };
    state.harvest = {
      radish: { normal: 1, prize: 1 },
      leek: { normal: 0, prize: 1 },
      snappea: { normal: 1, prize: 2 },
      tomato: { normal: 1, prize: 3 },
      squash: { normal: 0, prize: 1 },
      orchid: { normal: 0, prize: 0 },
    };
    unlockFeat(state, 'first_harvest');
    unlockFeat(state, 'deep_soak');
    unlockFeat(state, 'nitrogen_fixer');
    unlockFeat(state, 'prize_crop');
    unlockFeat(state, 'fair_ribbon');
    state.toast = { text: '', timer: 0 };

    // Same beds visibly matured into lush High Sun bounty!
    populateBed(state.beds[0], 'tomato', 3, 76, 84, { wateredToday: true, plantedSeason: 'thaw' });
    populateBed(state.beds[1], 'tomato', 3, 70, 86, { wateredToday: true, plantedSeason: 'thaw' });
    populateBed(state.beds[2], 'snappea', 3, 66, 94, { mulched: true });
    populateBed(state.beds[3], 'snappea', 3, 62, 90, { mulched: true });

    populateBed(state.beds[4], 'tomato', 3, 72, 82, { wateredToday: true });
    populateBed(state.beds[5], 'squash', 4, 60, 78, { mulched: true });
    populateBed(state.beds[6], 'tomato', 3, 82, 88, { wateredToday: true, animPop: 0.65 }); // Harvest target!
    populateBed(state.beds[7], 'tomato', 2, 46, 74);

    populateBed(state.beds[8], 'squash', 5, 68, 86, { mulched: true, plantedSeason: 'thaw' }); // Giant Ripe Squash!
    populateBed(state.beds[9], 'squash', 4, 58, 76, { mulched: true });
    populateBed(state.beds[10], 'squash', 2, 48, 74); // Planted ahead for Amberfall x1.8!
    populateBed(state.beds[11], 'snappea', 2, 52, 82);

    populateBed(state.beds[12], 'orchid', 4, 70, 90, { mulched: true }); // Full bloom Frostbell Orchid!
    populateBed(state.beds[13], 'radish', 1, 64, 72);
    populateBed(state.beds[14], 'leek', 2, 50, 68);
    populateBed(state.beds[15], 'squash', 1, 44, 78);

    moveGardenerToBed(state, 6, true);
    state.gardener.x = getBedScreenCenter(6).x - 86;
    state.gardener.y = getBedScreenCenter(6).y + 8;
    state.gardener.targetX = state.gardener.x;
    state.gardener.targetY = state.gardener.y;
    state.time = 2.6;

    const c6 = getBedScreenCenter(6);
    spawnParticles(state, c6.x, c6.y - 8, 'harvest', 12, '#e85226');
    spawnFloatingText(state, c6.x + 12, c6.y - 36, 'PRIZE Tomato! +62g', '#8c4b00', '#fff2bf');
    return state;
  }

  if (shotName === 'dayend') {
    // SHOT 3: AMBERFALL Day 19 — Autumn amber glow, massive ripe Lantern Squashes (x1.8!),
    // clean Dawn / Day-End Almanac Ledger proving overnight water & soil carry-over.
    const state = createGardenState({ startPlaying: true });
    state.day = 19;
    state.gold = 342;
    state.totalGoldEarned = 710;
    state.score = 1860;
    state.waterLeft = 8;
    state.waterMax = 8;
    state.compostCount = 4;
    state.activeTool = 'water';
    state.selectedBed = 8;
    state.fairCompletedSeasons = ['thaw', 'highsun'];
    state.fairDelivered = { squash: 2, tomato: 2 };
    state.seeds = { radish: 3, leek: 3, snappea: 1, tomato: 2, squash: 2, orchid: 3 };
    state.harvest = {
      radish: { normal: 1, prize: 0 },
      leek: { normal: 0, prize: 1 },
      snappea: { normal: 0, prize: 1 },
      tomato: { normal: 1, prize: 1 },
      squash: { normal: 1, prize: 2 },
      orchid: { normal: 0, prize: 0 },
    };
    unlockFeat(state, 'first_harvest');
    unlockFeat(state, 'deep_soak');
    unlockFeat(state, 'nitrogen_fixer');
    unlockFeat(state, 'prize_crop');
    unlockFeat(state, 'cross_season');
    unlockFeat(state, 'fair_ribbon');
    unlockFeat(state, 'wealth_600');
    state.toast = { text: '', timer: 0 };

    populateBed(state.beds[0], 'squash', 5, 74, 86, { mulched: true, plantedSeason: 'highsun' });
    populateBed(state.beds[1], 'squash', 5, 70, 82, { mulched: true, plantedSeason: 'highsun' });
    populateBed(state.beds[2], 'radish', 1, 68, 76);
    populateBed(state.beds[3], 'snappea', 3, 60, 92);
    populateBed(state.beds[4], 'tomato', 3, 62, 74);
    populateBed(state.beds[5], 'squash', 5, 76, 88, { mulched: true });
    populateBed(state.beds[6], 'orchid', 2, 66, 86, { mulched: true }); // Sown early for Frostwatch!
    populateBed(state.beds[7], 'orchid', 1, 58, 84, { mulched: true });
    populateBed(state.beds[8], 'squash', 5, 72, 85, { mulched: true });
    populateBed(state.beds[9], 'leek', 2, 64, 78);
    populateBed(state.beds[10], 'orchid', 3, 74, 90, { mulched: true });
    populateBed(state.beds[11], 'radish', 1, 60, 74);
    populateBed(state.beds[12], 'orchid', 4, 78, 92, { mulched: true });
    populateBed(state.beds[13], 'leek', 2, 66, 80);
    populateBed(state.beds[14], 'squash', 4, 58, 76);
    populateBed(state.beds[15], 'snappea', 2, 64, 88);

    moveGardenerToBed(state, 0, true);
    state.lastDaySummary = {
      completedDay: 18,
      newDay: 19,
      seasonName: 'AMBERFALL',
      dayInSeason: 5,
      weather: getWeatherForDay(19),
      seasonChanged: false,
      prevSeasonName: 'AMBERFALL',
      grewCount: 9,
      becameRipe: 4,
      wiltedCount: 0,
      frostSaved: 0,
      deepCarryCount: 5,
      nitrogenFixed: 2,
      restedBeds: 0,
      avgMoisture: 67,
      avgTilth: 83,
    };
    state.mode = 'dayend';
    state.time = 3.2;
    return state;
  }

  if (shotName === 'yearend') {
    // SHOT 4: FROSTWATCH Day 28 — Crisp winter garden with luminous Frostbell Orchids
    // behind the complete Year-End Almanac Summary (Grade S, 9/10 Feats, instant Restart!).
    const state = createGardenState({ startPlaying: true });
    state.day = 28;
    state.gold = 684;
    state.totalGoldEarned = 1320;
    state.score = 2180;
    state.totalHarvests = 46;
    state.prizeHarvests = 28;
    state.totalWilts = 1;
    state.fairCompletedSeasons = ['thaw', 'highsun', 'amberfall', 'frostwatch'];
    state.seasonHistory = [
      { seasonId: 'thaw', name: 'THAW', fairWon: true, wilts: 0, goldAtEnd: 124 },
      { seasonId: 'highsun', name: 'HIGH SUN', fairWon: true, wilts: 1, goldAtEnd: 278 },
      { seasonId: 'amberfall', name: 'AMBERFALL', fairWon: true, wilts: 0, goldAtEnd: 462 },
      { seasonId: 'frostwatch', name: 'FROSTWATCH', fairWon: true, wilts: 0, goldAtEnd: 684 },
    ];
    for (const fid of [
      'first_harvest',
      'deep_soak',
      'nitrogen_fixer',
      'prize_crop',
      'cross_season',
      'fair_ribbon',
      'zero_wilt',
      'six_species',
      'wealth_600',
      'year_steward',
    ]) {
      unlockFeat(state, fid);
    }
    state.score = 2180;
    state.toast = { text: '', timer: 0 };

    for (let i = 0; i < 16; i++) {
      const cid = i % 3 === 0 ? 'orchid' : i % 3 === 1 ? 'leek' : 'radish';
      populateBed(state.beds[i], cid, 4, 68, 86, { mulched: true });
    }
    moveGardenerToBed(state, 5, true);
    finishGame(state, true, 'All 4 canal seasons completed! Plot No. 7 awarded the Grand Canal Steward Ribbon.');
    state.time = 4.0;
    return state;
  }

  return null;
}
