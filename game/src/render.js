// Paints the escape: the sky, the ground and the farm as it changes from the farmyard to
// the barn to the kitchen, and every thing in it — Tom, Old Ben, the fences, the mud, the
// hiding spots, the corn and pie, the falling knives and the ovens. All art is drawn here;
// the game ships no image files.

import { FIELD, KNIFE, PALETTE, TURKEY, ZONES } from './config.js';

function skyGradient(ctx, zone) {
  const top = PALETTE.skyTop[zone];
  const mid = PALETTE.skyMid[zone];
  const g = ctx.createLinearGradient(0, 0, 0, FIELD.groundY);
  g.addColorStop(0, top);
  g.addColorStop(0.7, mid);
  g.addColorStop(1, '#8a5a2b');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, FIELD.width, FIELD.groundY);
}

function drawSun(ctx, t) {
  ctx.save();
  ctx.fillStyle = '#fff3c4';
  ctx.globalAlpha = 0.9;
  ctx.beginPath();
  ctx.arc(1080, 110, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 0.25;
  ctx.beginPath();
  ctx.arc(1080, 110, 70, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawClouds(ctx, camX) {
  ctx.fillStyle = 'rgba(255, 244, 214, 0.75)';
  const clouds = [0.12, 0.45, 0.78];
  for (let i = 0; i < 3; i += 1) {
    const x = ((i * 520 + 200 - camX * 0.15) % 1400 + 1400) % 1400 - 60;
    const y = 70 + i * 46;
    ctx.beginPath();
    ctx.ellipse(x, y, 70, 22, 0, 0, Math.PI * 2);
    ctx.ellipse(x + 46, y + 6, 52, 18, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawGround(ctx, zone) {
  const g = ctx.createLinearGradient(0, FIELD.groundY, 0, FIELD.height);
  g.addColorStop(0, PALETTE.ground[zone]);
  g.addColorStop(1, '#2a1a0c');
  ctx.fillStyle = g;
  ctx.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);
  if (zone === 2) {
    // The kitchen's checkered floor.
    ctx.fillStyle = 'rgba(255, 240, 200, 0.10)';
    for (let x = 0; x < FIELD.width; x += 64) {
      for (let y = FIELD.groundY; y < FIELD.height; y += 32) {
        if (((x / 64 + y / 32) | 0) % 2 === 0) ctx.fillRect(x, y, 64, 32);
      }
    }
  } else {
    // Grass tufts along the farmyard and barn.
    ctx.strokeStyle = PALETTE.grass[zone];
    ctx.lineWidth = 3;
    for (let x = 20; x < FIELD.width; x += 54) {
      const h = 8 + ((x * 7) % 9);
      ctx.beginPath();
      ctx.moveTo(x, FIELD.groundY);
      ctx.lineTo(x - 4, FIELD.groundY - h);
      ctx.moveTo(x + 6, FIELD.groundY);
      ctx.lineTo(x + 10, FIELD.groundY - h - 3);
      ctx.stroke();
    }
  }
}

function drawBackdrop(ctx, camX, zone) {
  ctx.save();
  ctx.globalAlpha = 0.5;
  if (zone === 3) {
    // The woods: pine trees, where Tom is safe.
    for (let i = 0; i < 6; i += 1) {
      const x = ((i * 260 + 100 - camX * 0.35) % 1500 + 1500) % 1500 - 80;
      ctx.fillStyle = '#1e4d2a';
      ctx.fillRect(x + 18, 480, 14, 184);
      ctx.fillStyle = '#2f6b3a';
      ctx.beginPath();
      ctx.moveTo(x - 30, 500);
      ctx.lineTo(x + 25, 380);
      ctx.lineTo(x + 80, 500);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(x - 22, 440);
      ctx.lineTo(x + 25, 340);
      ctx.lineTo(x + 72, 440);
      ctx.closePath();
      ctx.fill();
    }
  } else if (zone === 0) {
    // The red barn and a fence line, far away, repeating down the farm.
    for (let i = 0; i < 2; i += 1) {
      const bx = ((i * 1400 + 300 - camX * 0.3) % 2800 + 2800) % 2800 - 400;
      ctx.fillStyle = '#7a2e1d';
      ctx.fillRect(bx, 420, 260, 244);
      ctx.fillStyle = '#5d2115';
      ctx.beginPath();
      ctx.moveTo(bx - 20, 420);
      ctx.lineTo(bx + 130, 330);
      ctx.lineTo(bx + 280, 420);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#3a1c10';
      ctx.fillRect(bx + 110, 520, 60, 144);
    }
    // Round trees between the barns.
    for (let i = 0; i < 3; i += 1) {
      const tx = ((i * 640 + 700 - camX * 0.25) % 1900 + 1900) % 1900 - 100;
      ctx.fillStyle = '#4a5d23';
      ctx.beginPath();
      ctx.arc(tx, 430, 70, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#3a2c14';
      ctx.fillRect(tx - 8, 480, 16, 184);
    }
  } else if (zone === 1) {
    // Barn beams and hanging tools.
    ctx.fillStyle = '#4a2c14';
    for (let x = 0; x < FIELD.width; x += 220) {
      ctx.fillRect(((x - camX * 0.3) % 1400 + 1400) % 1400 - 40, 0, 26, FIELD.groundY);
    }
    ctx.fillStyle = '#5d3a1e';
    ctx.fillRect(0, 120, FIELD.width, 18);
  } else {
    // Kitchen shelves with hanging pans, high on the wall.
    ctx.fillStyle = '#2c2118';
    ctx.fillRect(0, 90, FIELD.width, 16);
    for (let x = 60; x < FIELD.width; x += 150) {
      const px = ((x - camX * 0.2) % 1400 + 1400) % 1400;
      ctx.strokeStyle = '#8a8f98';
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(px, 106);
      ctx.lineTo(px, 128);
      ctx.stroke();
      ctx.fillStyle = '#6b6f78';
      ctx.beginPath();
      ctx.arc(px, 152, 24, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#4a4d55';
      ctx.beginPath();
      ctx.arc(px, 152, 16, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawFence(ctx, o, camX) {
  const x = o.x - camX;
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(x, FIELD.groundY - o.height, 6, o.height);
  ctx.fillRect(x + o.width - 6, FIELD.groundY - o.height, 6, o.height);
  ctx.fillRect(x - 4, FIELD.groundY - o.height + 8, o.width + 8, 8);
  ctx.fillRect(x - 4, FIELD.groundY - o.height + 30, o.width + 8, 8);
  ctx.fillStyle = '#9c6b3f';
  ctx.fillRect(x - 4, FIELD.groundY - o.height + 8, o.width + 8, 3);
}

function drawMud(ctx, o, camX) {
  const x = o.x - camX;
  ctx.fillStyle = '#4a2c14';
  ctx.beginPath();
  ctx.ellipse(x + o.width / 2, FIELD.groundY - 2, o.width / 2, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(120, 80, 40, 0.6)';
  ctx.beginPath();
  ctx.ellipse(x + o.width / 2, FIELD.groundY - 4, o.width / 3, 5, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawOven(ctx, o, camX, time) {
  const x = o.x - camX;
  const flicker = 0.75 + Math.sin(time * 9) * 0.15 + Math.sin(time * 23) * 0.1;
  ctx.fillStyle = PALETTE.oven;
  ctx.fillRect(x, FIELD.groundY - o.height, o.width, o.height);
  ctx.fillStyle = '#2a2e38';
  ctx.fillRect(x + 8, FIELD.groundY - o.height - 26, 22, 26);
  ctx.fillStyle = `rgba(255, 123, 36, ${flicker})`;
  ctx.beginPath();
  ctx.roundRect(x + 12, FIELD.groundY - o.height + 34, o.width - 24, 46, 6);
  ctx.fill();
  ctx.fillStyle = '#1c1f26';
  ctx.fillRect(x + 12, FIELD.groundY - o.height + 14, o.width - 24, 10);
  ctx.fillStyle = '#c9ced6';
  ctx.fillRect(x + 18, FIELD.groundY - 14, o.width - 36, 4);
}

function drawSpot(ctx, spot, camX) {
  const x = spot.x - camX;
  if (spot.kind === 'hay') {
    ctx.fillStyle = PALETTE.hay;
    ctx.beginPath();
    ctx.ellipse(x + spot.width / 2, FIELD.groundY, spot.width / 2, spot.height, 0, Math.PI, 0);
    ctx.fill();
    ctx.strokeStyle = '#c9a13a';
    ctx.lineWidth = 2;
    for (let i = -2; i <= 2; i += 1) {
      ctx.beginPath();
      ctx.moveTo(x + spot.width / 2 + i * 16, FIELD.groundY - spot.height + 8);
      ctx.lineTo(x + spot.width / 2 + i * 20, FIELD.groundY - 6);
      ctx.stroke();
    }
  } else if (spot.kind === 'bush') {
    ctx.fillStyle = PALETTE.bush;
    ctx.beginPath();
    ctx.arc(x + 22, FIELD.groundY - 26, 26, 0, Math.PI * 2);
    ctx.arc(x + 52, FIELD.groundY - 34, 30, 0, Math.PI * 2);
    ctx.arc(x + 74, FIELD.groundY - 22, 22, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#5d8f47';
    ctx.beginPath();
    ctx.arc(x + 40, FIELD.groundY - 40, 12, 0, Math.PI * 2);
    ctx.fill();
  } else {
    ctx.fillStyle = '#8a6a3b';
    ctx.fillRect(x, FIELD.groundY - spot.height, spot.width, spot.height);
    ctx.strokeStyle = '#5d4423';
    ctx.lineWidth = 3;
    ctx.strokeRect(x + 3, FIELD.groundY - spot.height + 3, spot.width - 6, spot.height - 6);
    ctx.beginPath();
    ctx.moveTo(x, FIELD.groundY - spot.height / 2);
    ctx.lineTo(x + spot.width, FIELD.groundY - spot.height / 2);
    ctx.stroke();
  }
}

function drawPickup(ctx, p, camX, time) {
  const x = p.x - camX;
  const bob = Math.sin(time * 4 + p.x * 0.01) * 4;
  if (p.kind === 'corn') {
    ctx.fillStyle = PALETTE.corn;
    ctx.beginPath();
    ctx.ellipse(x, p.y + bob, 11, 16, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#4a7c3a';
    ctx.beginPath();
    ctx.ellipse(x - 8, p.y + bob + 12, 6, 10, -0.5, 0, Math.PI * 2);
    ctx.fill();
  } else if (p.kind === 'pie') {
    ctx.fillStyle = PALETTE.pie;
    ctx.beginPath();
    ctx.moveTo(x - 14, p.y + bob + 10);
    ctx.lineTo(x + 14, p.y + bob + 10);
    ctx.lineTo(x, p.y + bob - 12);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#f2e3c9';
    ctx.fillRect(x - 14, p.y + bob + 8, 28, 4);
  } else {
    ctx.fillStyle = PALETTE.feather;
    ctx.save();
    ctx.translate(x, p.y + bob);
    ctx.rotate(Math.sin(time * 3) * 0.3);
    ctx.beginPath();
    ctx.ellipse(0, 0, 7, 18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b8860b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -16);
    ctx.lineTo(0, 16);
    ctx.stroke();
    ctx.restore();
  }
}

function drawKnife(ctx, k, camX) {
  const x = k.x - camX;
  if (k.state === 'warn') {
    ctx.fillStyle = 'rgba(255, 83, 71, 0.85)';
    ctx.beginPath();
    ctx.ellipse(x + KNIFE.width / 2, FIELD.groundY - 2, 26, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.8)';
    ctx.font = 'bold 20px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', x + KNIFE.width / 2, 120);
    return;
  }
  ctx.save();
  ctx.translate(x + KNIFE.width / 2, k.y + KNIFE.height / 2);
  if (k.state === 'stuck') ctx.rotate(0.35);
  ctx.fillStyle = PALETTE.knife;
  ctx.beginPath();
  ctx.moveTo(-6, -KNIFE.height / 2);
  ctx.lineTo(6, -KNIFE.height / 2);
  ctx.lineTo(0, -KNIFE.height / 2 - 10);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(-6, -KNIFE.height / 2 + 14, 12, KNIFE.height - 14);
  ctx.fillStyle = PALETTE.knifeHandle;
  ctx.fillRect(-6, KNIFE.height / 2 - 12, 12, 12);
  ctx.restore();
}

function drawTurkey(ctx, t, camX, time, chased) {
  const x = t.x - camX;
  const y = t.y;
  if (t.hidden) {
    // Only a tuft of tail feathers pokes out of the hiding spot.
    ctx.fillStyle = PALETTE.tail[1];
    ctx.beginPath();
    ctx.ellipse(x + 29, FIELD.groundY - 58, 10, 16, 0.3, 0, Math.PI * 2);
    ctx.fill();
    return;
  }
  // Sprinting kicks up speed lines behind Tom.
  if (t.speed > 300 && t.onGround) {
    ctx.strokeStyle = 'rgba(255, 246, 227, 0.55)';
    ctx.lineWidth = 3;
    for (let i = 0; i < 3; i += 1) {
      const ly = y + 8 + i * 18 + ((time * 500 + i * 37) % 24);
      const lx = x - 14 - ((time * 700 + i * 53) % 60);
      ctx.beginPath();
      ctx.moveTo(lx, ly);
      ctx.lineTo(lx + 34, ly);
      ctx.stroke();
    }
  }
  const blink = t.invulnerable > 0 && Math.floor(time * 12) % 2 === 0;
  ctx.save();
  if (blink) ctx.globalAlpha = 0.45;
  const legSwing = t.onGround ? Math.sin(t.runPhase) * 10 : 0;
  // Legs: running on the ground, tucked up while airborne.
  ctx.strokeStyle = '#e8a33c';
  ctx.lineWidth = 4;
  if (t.onGround) {
    ctx.beginPath();
    ctx.moveTo(x + 22, y + 44);
    ctx.lineTo(x + 22 + legSwing, FIELD.groundY);
    ctx.moveTo(x + 36, y + 44);
    ctx.lineTo(x + 36 - legSwing, FIELD.groundY);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(x + 22, y + 44);
    ctx.lineTo(x + 18, y + 52);
    ctx.moveTo(x + 36, y + 44);
    ctx.lineTo(x + 40, y + 52);
    ctx.stroke();
  }
  // Fan tail.
  for (let i = 0; i < 5; i += 1) {
    const angle = -0.9 + i * 0.45;
    ctx.fillStyle = PALETTE.tail[i % PALETTE.tail.length];
    ctx.save();
    ctx.translate(x + 10, y + 26);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.ellipse(-14, 0, 18, 8, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Body.
  ctx.fillStyle = PALETTE.turkey;
  ctx.beginPath();
  ctx.ellipse(x + 29, y + 28, 24, 20, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.turkeyDark;
  ctx.beginPath();
  ctx.ellipse(x + 29, y + 34, 18, 12, 0, 0, Math.PI * 2);
  ctx.fill();
  // Wing.
  ctx.fillStyle = '#6b3d22';
  ctx.beginPath();
  ctx.ellipse(x + 26, y + 28, 12, 8, -0.4, 0, Math.PI * 2);
  ctx.fill();
  // Head, beak and wattle.
  ctx.fillStyle = PALETTE.head;
  ctx.beginPath();
  ctx.arc(x + 48, y + 8, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.beak;
  ctx.beginPath();
  ctx.moveTo(x + 56, y + 6);
  ctx.lineTo(x + 68, y + 10);
  ctx.lineTo(x + 56, y + 13);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.wattle;
  ctx.beginPath();
  ctx.ellipse(x + 50, y + 18, 4, 7, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1c1f26';
  ctx.beginPath();
  ctx.arc(x + 51, y + 5, 2, 0, Math.PI * 2);
  ctx.fill();
  // A worried sweat drop when Ben is chasing him.
  if (chased) {
    ctx.fillStyle = '#7dd3fc';
    ctx.beginPath();
    ctx.moveTo(x + 40, y - 8);
    ctx.quadraticCurveTo(x + 46, y - 2, x + 40, y + 2);
    ctx.quadraticCurveTo(x + 34, y - 2, x + 40, y - 8);
    ctx.fill();
  }
  ctx.restore();
}

function drawFarmer(ctx, f, camX, time) {
  const x = f.x - camX;
  if (x < -120 || x > FIELD.width + 120) return;
  const y = FIELD.groundY;
  const swing = Math.sin(f.walkPhase) * 9;
  const chasing = f.mode === 'chase';
  // Legs.
  ctx.strokeStyle = PALETTE.farmerOveralls;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x + 22, y - 46);
  ctx.lineTo(x + 22 + swing, y);
  ctx.moveTo(x + 34, y - 46);
  ctx.lineTo(x + 34 - swing, y);
  ctx.stroke();
  // Body: overalls and shirt.
  ctx.fillStyle = PALETTE.farmerShirt;
  ctx.fillRect(x + 12, y - 84, 32, 40);
  ctx.fillStyle = PALETTE.farmerOveralls;
  ctx.fillRect(x + 12, y - 52, 32, 22);
  // Arms, one holding the pitchfork.
  ctx.strokeStyle = PALETTE.farmerShirt;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(x + 40, y - 76);
  ctx.lineTo(x + 52, y - 52);
  ctx.stroke();
  ctx.strokeStyle = '#8a6a3b';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(x + 52, y - 96);
  ctx.lineTo(x + 56, y - 30);
  ctx.stroke();
  ctx.strokeStyle = '#c9ced6';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x + 52, y - 96);
  ctx.lineTo(x + 46, y - 112);
  ctx.moveTo(x + 52, y - 96);
  ctx.lineTo(x + 58, y - 112);
  ctx.stroke();
  // Head, beard and straw hat.
  ctx.fillStyle = PALETTE.farmerSkin;
  ctx.beginPath();
  ctx.arc(x + 28, y - 96, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e3d3';
  ctx.beginPath();
  ctx.ellipse(x + 28, y - 86, 11, 7, 0, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = PALETTE.farmerHat;
  ctx.beginPath();
  ctx.ellipse(x + 28, y - 104, 22, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(x + 18, y - 118, 20, 15);
  // Angry eyes when chasing.
  ctx.fillStyle = '#1c1f26';
  ctx.beginPath();
  ctx.arc(x + 31, y - 98, 2, 0, Math.PI * 2);
  ctx.fill();
  if (chasing) {
    ctx.fillStyle = PALETTE.danger;
    ctx.font = 'bold 22px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('!', x + 28, y - 132);
  }
}

function drawParticles(ctx, particles, camX) {
  for (const p of particles) {
    const x = p.x - camX;
    if (p.kind === 'dust') {
      ctx.fillStyle = `rgba(216, 185, 138, ${Math.max(0, p.life / p.max) * 0.5})`;
      ctx.beginPath();
      ctx.arc(x, p.y, 5 + (p.max - p.life) * 8, 0, Math.PI * 2);
      ctx.fill();
    } else if (p.kind === 'leaf') {
      ctx.save();
      ctx.translate(x, p.y);
      ctx.rotate(p.spin);
      ctx.fillStyle = ['#d2691e', '#e8a33c', '#c0392b'][Math.floor(p.spin) % 3];
      ctx.fillRect(-5, -3, 10, 6);
      ctx.restore();
    } else {
      ctx.fillStyle = `rgba(255, 140, 40, ${Math.max(0, p.life / p.max)})`;
      ctx.beginPath();
      ctx.arc(x, p.y, 3, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

/** Paint one frame of the world. `camX` is the camera's left edge in track pixels. */
export function drawScene(ctx, s, camX) {
  // Once Tom escapes, the scene is the woods, not the kitchen he left behind.
  const zone = s.escaped ? 3 : s.zone;
  skyGradient(ctx, zone);
  // The kitchen is indoors: no sun or clouds, just the wall and its shelves.
  if (zone !== 2) {
    drawSun(ctx, s.time);
    drawClouds(ctx, camX);
  }
  drawBackdrop(ctx, camX, zone);
  drawGround(ctx, zone);
  for (const spot of s.spots) drawSpot(ctx, spot, camX);
  for (const o of s.obstacles) {
    if (o.kind === 'fence') drawFence(ctx, o, camX);
    else if (o.kind === 'mud') drawMud(ctx, o, camX);
    else drawOven(ctx, o, camX, s.time);
  }
  for (const p of s.pickups) if (!p.taken) drawPickup(ctx, p, camX, s.time);
  for (const k of s.knives) drawKnife(ctx, k, camX);
  drawParticles(ctx, s.particles, camX);
  drawFarmer(ctx, s.farmer, camX, s.time);
  drawTurkey(ctx, s.turkey, camX, s.time, s.farmer.mode === 'chase');
}

export function zoneName(distanceM) {
  for (let i = ZONES.length - 1; i >= 0; i -= 1) if (distanceM >= ZONES[i].from) return ZONES[i].name;
  return ZONES[0].name;
}
