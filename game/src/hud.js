// The HUD and the screens: the score, the distance to the woods, the hearts, the farmer's
// alert, and the title, paused and end screens with their restart prompts.

import { ESCAPE_M, FIELD, PALETTE } from './config.js';
import { zoneName } from './render.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = 'rgba(20, 12, 6, 0.72)';
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, 12);
  ctx.fill();
  ctx.strokeStyle = 'rgba(232, 163, 60, 0.5)';
  ctx.lineWidth = 2;
  ctx.stroke();
}

function hearts(ctx, lives, x, y) {
  ctx.font = '26px system-ui, sans-serif';
  ctx.textAlign = 'left';
  for (let i = 0; i < 3; i += 1) {
    ctx.fillStyle = i < lives ? '#ff5347' : 'rgba(255, 255, 255, 0.25)';
    ctx.fillText('♥', x + i * 30, y);
  }
}

/** The in-play HUD: score, distance bar, hearts, zone, and the farmer's warning. */
export function drawHud(ctx, s) {
  const t = s.turkey;
  const f = s.farmer;
  panel(ctx, 16, 14, 300, 64);
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 24px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`Score ${s.score}`, 32, 40);
  ctx.font = '15px system-ui, sans-serif';
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText(`${s.distanceM} m of ${ESCAPE_M} m to the woods`, 32, 64);

  panel(ctx, 332, 14, 420, 64);
  ctx.fillStyle = '#3a2a18';
  ctx.beginPath();
  ctx.roundRect(348, 30, 388, 16, 8);
  ctx.fill();
  ctx.fillStyle = '#e8a33c';
  ctx.beginPath();
  ctx.roundRect(348, 30, Math.max(8, 388 * (s.distanceM / ESCAPE_M)), 16, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.text;
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`${zoneName(s.distanceM)} — ${Math.max(0, ESCAPE_M - s.distanceM)} m to freedom`, 542, 64);

  panel(ctx, 768, 14, 150, 64);
  hearts(ctx, s.lives, 786, 52);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '13px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('lives', 843, 70);

  // The farmer's warning: how close he is, and whether he has spotted Tom.
  const gap = Math.max(0, Math.round((t.x - f.x) / 40));
  const danger = f.mode === 'chase' || gap < 4;
  panel(ctx, 934, 14, 330, 64);
  ctx.fillStyle = danger ? PALETTE.danger : PALETTE.muted;
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.textAlign = 'left';
  if (f.mode === 'chase') ctx.fillText('HE IS CHASING YOU!', 950, 40);
  else if (f.mode === 'search') ctx.fillText('He is searching… stay hidden!', 950, 40);
  else if (gap < 8) ctx.fillText(`Farmer ${gap} m behind — run!`, 950, 40);
  else ctx.fillText(`Farmer ${gap} m behind`, 950, 40);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText(f.mode === 'chase' ? 'Sprint (→) or hide (↓) in hay, a bush or a crate' : 'Jump fences and ovens, dodge the falling knives', 950, 64);

  // The hide prompt, when Tom stands by a hiding spot and the farmer is near.
  if (!t.hidden && f.mode !== 'patrol') {
    const near = s.spots.some((sp) => Math.abs(t.x + 29 - (sp.x + sp.width / 2)) < 70);
    if (near) {
      ctx.fillStyle = '#e8a33c';
      ctx.font = 'bold 22px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText('Press ↓ to HIDE!', FIELD.width / 2, 150);
    }
  }
}

function titleScreen(ctx, best) {
  ctx.fillStyle = 'rgba(20, 10, 4, 0.55)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = PALETTE.text;
  ctx.textAlign = 'center';
  ctx.font = 'bold 72px system-ui, sans-serif';
  ctx.fillText("Tom's Great Escape", FIELD.width / 2, 190);
  ctx.font = '26px system-ui, sans-serif';
  ctx.fillStyle = '#f2c94c';
  ctx.fillText('Thanksgiving morning. Old Ben wants you for dinner.', FIELD.width / 2, 240);
  ctx.fillStyle = PALETTE.text;
  ctx.font = '20px system-ui, sans-serif';
  ctx.fillText('Run 1000 m through the farmyard, the barn and the kitchen to reach the woods.', FIELD.width / 2, 290);
  ctx.fillText('Jump the fences and the ovens. Dodge the falling carving knives.', FIELD.width / 2, 322);
  ctx.fillText('Hide in haystacks, bushes and crates when Ben chases you — but he searches them.', FIELD.width / 2, 354);
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '18px system-ui, sans-serif';
  ctx.fillText('← → steer · ↑ / Space / click jump · ↓ hide · P pause · M mute · R restart', FIELD.width / 2, 420);
  ctx.fillStyle = '#f2c94c';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText('Press Space or click to start', FIELD.width / 2, 480);
  if (best > 0) {
    ctx.fillStyle = PALETTE.muted;
    ctx.font = '18px system-ui, sans-serif';
    ctx.fillText(`Best score: ${best}`, FIELD.width / 2, 520);
  }
}

function pausedScreen(ctx) {
  ctx.fillStyle = 'rgba(20, 10, 4, 0.6)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = PALETTE.text;
  ctx.textAlign = 'center';
  ctx.font = 'bold 56px system-ui, sans-serif';
  ctx.fillText('Paused', FIELD.width / 2, 330);
  ctx.font = '22px system-ui, sans-serif';
  ctx.fillStyle = PALETTE.muted;
  ctx.fillText('Press P or Space to keep running', FIELD.width / 2, 380);
}

function endScreen(ctx, s, best, escaped) {
  ctx.fillStyle = 'rgba(20, 10, 4, 0.62)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.fillStyle = escaped ? '#34d399' : PALETTE.danger;
  ctx.textAlign = 'center';
  ctx.font = 'bold 72px system-ui, sans-serif';
  ctx.fillText(escaped ? 'ESCAPED!' : 'CAUGHT!', FIELD.width / 2, 240);
  ctx.fillStyle = PALETTE.text;
  ctx.font = '26px system-ui, sans-serif';
  ctx.fillText(
    escaped
      ? 'Tom reached the woods. Thanksgiving dinner is cancelled — for him, anyway.'
      : 'Old Ben got his turkey. The oven was already warm.',
    FIELD.width / 2,
    300,
  );
  ctx.font = '22px system-ui, sans-serif';
  ctx.fillText(`Score ${s.score} · Distance ${s.distanceM} m · Best ${best}`, FIELD.width / 2, 360);
  ctx.fillStyle = '#f2c94c';
  ctx.font = 'bold 26px system-ui, sans-serif';
  ctx.fillText('Press R or Space to run again', FIELD.width / 2, 430);
}

/** Draw a screen's overlay on top of the scene. */
export function drawScreen(ctx, screen, s, best) {
  if (screen === SCREEN_TITLE) titleScreen(ctx, best);
  else if (screen === SCREEN_PAUSED) pausedScreen(ctx);
  else if (screen === SCREEN_OVER) endScreen(ctx, s, best, s.escaped);
}
