// Responsive keyboard & mouse controls for Emberbrook Allotments (20 beds, 12 crops):
// WASD/Arrows move cursor across the 5x4 raised beds, 1-6 select visible seeds, Tab/Q cycles
// 12-crop filter pages, W water can, H shears, C compost, E/Click act, F fountain, S sell,
// B market/almanac, Space end day, M mute, R restart.

import { getFilteredCropIds } from './crops.js';
import { BED_COUNT, GRID_COLS, GRID_ROWS } from './soil.js';
import { screenToWorld } from './gardenState.js';
import { getBedRect } from './sceneRenderer.js';
import { hitTestGarden } from './hudRenderer.js';

export function attachGardenInput(canvas, getState, actions) {
  function toCanvasCoords(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    return {
      x: (event.clientX - rect.left) * scaleX,
      y: (event.clientY - rect.top) * scaleY,
    };
  }

  canvas.addEventListener('mousemove', (event) => {
    const state = getState();
    if (state.mode !== 'playing') {
      state.hoveredBed = -1;
      return;
    }
    const { x, y } = toCanvasCoords(event);
    const w = screenToWorld(x, y, state);
    let found = -1;
    for (let i = 0; i < BED_COUNT; i++) {
      const r = getBedRect(i);
      if (w.x >= r.x && w.x <= r.x + r.w && w.y >= r.y && w.y <= r.y + r.h) {
        found = i;
        break;
      }
    }
    state.hoveredBed = found;
  });

  canvas.addEventListener('mouseleave', () => {
    getState().hoveredBed = -1;
  });

  canvas.addEventListener('mousedown', (event) => {
    if (event.button !== 0) return;
    const state = getState();
    const { x, y } = toCanvasCoords(event);
    const hit = hitTestGarden(x, y, state);
    if (!hit) return;

    switch (hit.type) {
      case 'start_game': actions.startGame(); break;
      case 'close_dayend': actions.closeDayEnd(); break;
      case 'restart': actions.restartGame(); break;
      case 'open_shop': actions.toggleShop(true); break;
      case 'close_shop': actions.toggleShop(false); break;
      case 'buy_seed': actions.buySeed(hit.cropId, hit.qty); break;
      case 'buy_compost': actions.buyCompost(); break;
      case 'end_day': actions.endDay(); break;
      case 'toggle_mute': actions.toggleMute(); break;
      case 'toggle_vista': actions.toggleVista(); break;
      case 'sell_basket': actions.sellBasket(); break;
      case 'refill_cistern': actions.refillCistern(); break;
      case 'select_tool': actions.selectTool(hit.tool); break;
      case 'select_seed': actions.selectSeed(hit.cropId); break;
      case 'select_filter': actions.selectFilter(hit.filterId); break;
      case 'fill_order': actions.fillOrder(hit.orderIndex); break;
      case 'bed': actions.tendBed(hit.bedIndex); break;
    }
  });

  window.addEventListener('keydown', (event) => {
    const state = getState();
    const key = event.key.toLowerCase();

    if (state.mode === 'title') {
      if (key === 'enter' || key === ' ') {
        event.preventDefault();
        actions.startGame();
      }
      return;
    }
    if (state.mode === 'dayend') {
      if (key === ' ' || key === 'enter' || key === 'escape') {
        event.preventDefault();
        actions.closeDayEnd();
      }
      return;
    }
    if (state.mode === 'gameover') {
      if (key === 'r' || key === 'enter' || key === ' ') {
        event.preventDefault();
        actions.restartGame();
      }
      return;
    }
    if (state.mode === 'shop') {
      if (key === 'b' || key === 'escape') {
        event.preventDefault();
        actions.toggleShop(false);
      }
      return;
    }

    const col = state.selectedBed % GRID_COLS;
    const row = Math.floor(state.selectedBed / GRID_COLS);
    if (key === 'arrowright' || key === 'd') {
      event.preventDefault();
      state.selectedBed = row * GRID_COLS + ((col + 1) % GRID_COLS);
      actions.moveToSelected();
    } else if (key === 'arrowleft' || key === 'a') {
      event.preventDefault();
      state.selectedBed = row * GRID_COLS + ((col + GRID_COLS - 1) % GRID_COLS);
      actions.moveToSelected();
    } else if (key === 'arrowdown') {
      event.preventDefault();
      state.selectedBed = ((row + 1) % GRID_ROWS) * GRID_COLS + col;
      actions.moveToSelected();
    } else if (key === 'arrowup') {
      event.preventDefault();
      state.selectedBed = ((row + GRID_ROWS - 1) % GRID_ROWS) * GRID_COLS + col;
      actions.moveToSelected();
    } else if (key === 'tab' || key === 'q') {
      event.preventDefault();
      actions.cycleFilter(1);
    } else if (key === 'w') {
      actions.selectTool('water');
    } else if (key === 'h') {
      actions.selectTool('harvest');
    } else if (key === 'c') {
      actions.selectTool('compost');
    } else if (key >= '1' && key <= '6') {
      const visible = getFilteredCropIds(state.seedFilter);
      const cid = visible[Number(key) - 1];
      if (cid) actions.selectSeed(cid);
    } else if (key === 'e' || key === 'enter') {
      event.preventDefault();
      actions.tendBed(state.selectedBed);
    } else if (key === ' ') {
      event.preventDefault();
      actions.endDay();
    } else if (key === 's') {
      actions.sellBasket();
    } else if (key === 'f') {
      actions.refillCistern();
    } else if (key === 'b') {
      actions.toggleShop(true);
    } else if (key === 'v') {
      actions.toggleVista();
    } else if (key === 'm') {
      actions.toggleMute();
    } else if (key === 'r') {
      actions.restartGame();
    }
  });
}
