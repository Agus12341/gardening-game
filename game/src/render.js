// Canvas renderer: the garden, the beds, crops at every growth stage, Wren
// with her watering can, weather, and the floating popups. Beds stay the hero.
import { VIEW_W, VIEW_H, WORLD_W, WORLD_H, STEP, PALETTE, SEASON_SKY } from './config.js';
import { CROPS, stageOf } from './crops.js';
import { seasonOf } from './seasons.js';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const particles = []; // rain, petals, leaves, snow, sparkles, splashes
  let camera = { x: 0, y: 0 };

  function grassColor(season) {
    return season === 'Spring' ? PALETTE.grassSpring
      : season === 'Summer' ? PALETTE.grassSummer
      : season === 'Autumn' ? PALETTE.grassAutumn : PALETTE.grassWinter;
  }

  function drawCrop(c, x, y, stage, t) {
    const cx = x + 32, cy = y + 30;
    if (stage === 0) {
      ctx.fillStyle = c.seedColor;
      ctx.beginPath(); ctx.arc(cx - 6, cy + 6, 3, 0, 7); ctx.arc(cx + 5, cy + 8, 3, 0, 7); ctx.arc(cx, cy + 2, 3, 0, 7); ctx.fill();
      return;
    }
    if (stage === 1) {
      ctx.strokeStyle = c.leaf; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(cx, cy + 10); ctx.quadraticCurveTo(cx - 8, cy, cx - 10, cy - 8); ctx.moveTo(cx, cy + 10); ctx.quadraticCurveTo(cx + 8, cy, cx + 10, cy - 8); ctx.stroke();
      return;
    }
    if (stage === 4) { // wilted
      ctx.strokeStyle = '#7a5a34'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(cx, cy + 12); ctx.lineTo(cx - 4, cy - 2); ctx.moveTo(cx, cy + 12); ctx.lineTo(cx + 6, cy - 4); ctx.stroke();
      ctx.fillStyle = '#8a6a3a';
      ctx.beginPath(); ctx.arc(cx - 5, cy - 4, 4, 0, 7); ctx.arc(cx + 6, cy - 6, 4, 0, 7); ctx.fill();
      return;
    }
    // stage 2 growing: leaves, small fruit hint. stage 3 mature: full plant.
    const s = stage === 3 ? 1 : 0.65;
    ctx.fillStyle = c.leaf;
    const leafR = 9 * s;
    ctx.beginPath(); ctx.ellipse(cx - 10, cy + 4, leafR, leafR * 0.6, -0.5, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.ellipse(cx + 10, cy + 4, leafR, leafR * 0.6, 0.5, 0, 7); ctx.fill();
    ctx.fillStyle = c.color;
    if (c === CROPS.sunflower) {
      ctx.strokeStyle = '#3f7a33'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(cx, cy + 12); ctx.lineTo(cx, cy - 22 * s); ctx.stroke();
      ctx.fillStyle = '#f2c230';
      ctx.beginPath(); ctx.arc(cx, cy - 24 * s, 11 * s + 2, 0, 7); ctx.fill();
      ctx.fillStyle = '#6a4a1a';
      ctx.beginPath(); ctx.arc(cx, cy - 24 * s, 5 * s + 1, 0, 7); ctx.fill();
    } else if (c === CROPS.pumpkin) {
      ctx.beginPath(); ctx.arc(cx, cy + 6, 13 * s + 2, 0, 7); ctx.fill();
      ctx.strokeStyle = '#b85a10'; ctx.lineWidth = 1.5;
      ctx.beginPath(); ctx.arc(cx, cy + 6, 8 * s, 0, 7); ctx.stroke();
    } else if (c === CROPS.carrot) {
      ctx.beginPath(); ctx.ellipse(cx, cy + 8, 7 * s, 5 * s, 0, 0, 7); ctx.fill();
      ctx.fillStyle = c.leaf;
      ctx.beginPath(); ctx.moveTo(cx, cy + 4); ctx.lineTo(cx - 5, cy - 12 * s); ctx.lineTo(cx + 5, cy - 12 * s); ctx.closePath(); ctx.fill();
    } else if (c === CROPS.tomato) {
      ctx.beginPath(); ctx.arc(cx - 7, cy - 2, 5 * s + 1, 0, 7); ctx.arc(cx + 7, cy - 4, 5 * s + 1, 0, 7); ctx.arc(cx, cy + 4, 5 * s + 1, 0, 7); ctx.fill();
    } else if (c === CROPS.lettuce) {
      ctx.beginPath(); ctx.arc(cx, cy + 2, 11 * s, 0, 7); ctx.fill();
      ctx.fillStyle = '#9ed46a';
      ctx.beginPath(); ctx.arc(cx - 3, cy, 6 * s, 0, 7); ctx.fill();
    } else { // radish
      ctx.beginPath(); ctx.arc(cx, cy + 6, 7 * s + 1, 0, 7); ctx.fill();
      ctx.strokeStyle = c.leaf; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(cx, cy + 2); ctx.lineTo(cx - 4, cy - 10 * s); ctx.moveTo(cx, cy + 2); ctx.lineTo(cx + 4, cy - 10 * s); ctx.stroke();
    }
    if (stage === 3) { // mature sparkle
      const tw = 0.5 + 0.5 * Math.sin(t * 4 + cx);
      ctx.fillStyle = `rgba(255, 255, 180, ${0.25 + 0.35 * tw})`;
      ctx.beginPath(); ctx.arc(cx + 14, cy - 12, 2.5, 0, 7); ctx.fill();
    }
  }

  function drawWren(p, t) {
    const bob = p.moving ? Math.sin(t * 12) * 2 : 0;
    const x = p.x, y = p.y + bob;
    // shadow
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath(); ctx.ellipse(x, y + 22, 16, 6, 0, 0, 7); ctx.fill();
    // body: green apron dress
    ctx.fillStyle = '#4a7a3a';
    ctx.beginPath(); ctx.roundRect(x - 11, y - 2, 22, 24, 6); ctx.fill();
    ctx.fillStyle = '#f5eeda';
    ctx.beginPath(); ctx.roundRect(x - 8, y + 2, 16, 14, 4); ctx.fill();
    // head + straw hat
    ctx.fillStyle = '#f2c9a0';
    ctx.beginPath(); ctx.arc(x, y - 10, 10, 0, 7); ctx.fill();
    ctx.fillStyle = '#d8b25e';
    ctx.beginPath(); ctx.ellipse(x, y - 16, 15, 5, 0, 0, 7); ctx.fill();
    ctx.beginPath(); ctx.arc(x, y - 17, 8, Math.PI, 0); ctx.fill();
    ctx.fillStyle = '#8a5a2e';
    ctx.fillRect(x - 8, y - 20, 16, 3);
    // watering can in hand, on the facing side
    const canX = x + p.facing * 20;
    ctx.fillStyle = '#7a9ab0';
    ctx.beginPath(); ctx.roundRect(canX - 7, y + 2, 14, 10, 3); ctx.fill();
    ctx.strokeStyle = '#7a9ab0'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(canX + p.facing * 6, y + 4); ctx.lineTo(canX + p.facing * 13, y - 2); ctx.stroke();
    ctx.fillStyle = '#a8c8d8';
    ctx.beginPath(); ctx.arc(canX + p.facing * 14, y - 3, 3, 0, 7); ctx.fill();
  }

  function spawnWeather(season, weather, rng) {
    if (particles.length > 220) return;
    const kind = weather === 'rain' ? 'rain' : season === 'Autumn' ? 'leaf' : season === 'Winter' ? 'snow' : season === 'Spring' ? 'petal' : 'pollen';
    particles.push({
      kind,
      x: camera.x + rng() * (VIEW_W + 100) - 50,
      y: camera.y - 20,
      vx: kind === 'rain' ? -40 : (rng() - 0.5) * 30,
      vy: kind === 'rain' ? 420 : 30 + rng() * 40,
      s: 2 + rng() * 3,
      c: kind === 'leaf' ? ['#d88a2e', '#c86a2e', '#e8b84a'][Math.floor(rng() * 3)] : kind === 'petal' ? '#f2b8c8' : kind === 'snow' ? '#ffffff' : '#fdf0b8',
      life: 6,
    });
  }

  return {
    camera() { return { x: camera.x, y: camera.y }; },
    // Snap the camera onto a point (used by ?shot= states so a screenshot
    // composes deterministically instead of mid-lerp).
    snapTo(px, py) {
      camera.x = Math.max(0, Math.min(WORLD_W - VIEW_W, px - VIEW_W / 2));
      camera.y = Math.max(0, Math.min(WORLD_H - VIEW_H, py - VIEW_H / 2));
    },
    addPopup(text, x, y, color = '#fff') {
      particles.push({ kind: 'popup', text, x, y, vy: -40, life: 1.4, c: color, s: 14 });
    },
    addSplash(x, y) {
      for (let i = 0; i < 10; i++) {
        particles.push({ kind: 'drop', x: x + (Math.random() - 0.5) * 40, y, vx: (Math.random() - 0.5) * 60, vy: -40 - Math.random() * 60, s: 2.5, c: '#7ab8e8', life: 0.6 });
      }
    },
    draw(state, screen, t, rng) {
      const { world, player, cal } = state;
      const season = seasonOf(cal.day);
      const weather = state.weather;
      // Camera follows Wren with a lookahead toward movement.
      const tx = Math.max(0, Math.min(world.w - VIEW_W, player.x - VIEW_W / 2 + player.vx * 0.35));
      const ty = Math.max(0, Math.min(world.h - VIEW_H, player.y - VIEW_H / 2 + player.vy * 0.35));
      camera.x += (tx - camera.x) * 0.08;
      camera.y += (ty - camera.y) * 0.08;
      if (Math.random() < 0.5) spawnWeather(season, weather, rng);

      // Sky-tinted grass.
      const sky = SEASON_SKY[season];
      const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
      grad.addColorStop(0, sky.top); grad.addColorStop(0.25, sky.horizon); grad.addColorStop(0.26, grassColor(season)); grad.addColorStop(1, grassColor(season));
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);
      ctx.save();
      ctx.translate(-Math.round(camera.x), -Math.round(camera.y));

      // Grass texture dots.
      ctx.fillStyle = 'rgba(0,0,0,0.06)';
      for (let i = 0; i < 120; i++) {
        const gx = (i * 173) % world.w, gy = (i * 97) % world.h;
        ctx.beginPath(); ctx.arc(gx, gy, 3, 0, 7); ctx.fill();
      }
      // Paths.
      ctx.fillStyle = PALETTE.path;
      ctx.fillRect(0, 620, world.w, 40);
      ctx.fillRect(560, 0, 40, world.h);
      // Pond.
      ctx.fillStyle = PALETTE.pond;
      ctx.beginPath(); ctx.ellipse(world.pond.x + 130, world.pond.y + 75, 130, 72, 0, 0, 7); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath(); ctx.ellipse(world.pond.x + 100, world.pond.y + 55, 50, 14, -0.3, 0, 7); ctx.fill();
      // Farmhouse.
      const fh = world.farmhouse;
      ctx.fillStyle = PALETTE.farmhouse;
      ctx.fillRect(fh.x, fh.y + 30, fh.w, fh.h - 30);
      ctx.fillStyle = '#7a3a22';
      ctx.beginPath(); ctx.moveTo(fh.x - 12, fh.y + 34); ctx.lineTo(fh.x + fh.w / 2, fh.y - 6); ctx.lineTo(fh.x + fh.w + 12, fh.y + 34); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#ffd98a';
      ctx.fillRect(fh.x + 22, fh.y + 52, 22, 22); ctx.fillRect(fh.x + 106, fh.y + 52, 22, 22);
      ctx.fillStyle = '#5a2e18';
      ctx.fillRect(fh.x + 64, fh.y + 58, 24, 38);
      // Market stall.
      const st = world.stall;
      ctx.fillStyle = PALETTE.stall;
      ctx.fillRect(st.x, st.y + 50, st.w, st.h - 50);
      ctx.fillStyle = '#c86a3a';
      ctx.beginPath(); ctx.moveTo(st.x - 8, st.y + 52); ctx.lineTo(st.x + st.w + 8, st.y + 52); ctx.lineTo(st.x + st.w - 20, st.y + 18); ctx.lineTo(st.x + 20, st.y + 18); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#f5eeda'; ctx.font = 'bold 16px sans-serif';
      ctx.fillText('MARKET - harvests sell at dusk', st.x + st.w / 2, st.y + 42);
      // Trees and flowers.
      for (const tr of world.trees) {
        ctx.fillStyle = '#6a4a2a'; ctx.fillRect(tr.x - 4, tr.y, 8, 22);
        ctx.fillStyle = season === 'Autumn' ? '#d88a2e' : season === 'Winter' ? '#9ab0a0' : '#3f7a33';
        ctx.beginPath(); ctx.arc(tr.x, tr.y - 8, 26, 0, 7); ctx.fill();
      }
      for (const fl of world.flowers) {
        ctx.fillStyle = fl.c;
        ctx.beginPath(); ctx.arc(fl.x, fl.y, 5, 0, 7); ctx.fill();
        ctx.fillStyle = '#f2e230';
        ctx.beginPath(); ctx.arc(fl.x, fl.y, 2, 0, 7); ctx.fill();
      }
      // Beds and plots.
      for (const bed of world.beds) {
        ctx.fillStyle = 'rgba(0,0,0,0.18)';
        ctx.beginPath(); ctx.roundRect(bed.x - 8, bed.y - 8, bed.w + 16, bed.h + 16, 8); ctx.fill();
        for (const plot of bed.plots) {
          const wet = plot.moisture >= 30;
          ctx.fillStyle = plot.moisture >= 70 ? PALETTE.soilWet : plot.moisture >= 30 ? PALETTE.soil : PALETTE.soilDry;
          ctx.beginPath(); ctx.roundRect(plot.x, plot.y, plot.w, plot.h, 6); ctx.fill();
          ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.roundRect(plot.x, plot.y, plot.w, plot.h, 6); ctx.stroke();
          if (!wet && !plot.crop) { // dry cracks
            ctx.strokeStyle = 'rgba(0,0,0,0.3)'; ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(plot.x + 12, plot.y + 12); ctx.lineTo(plot.x + 24, plot.y + 26); ctx.moveTo(plot.x + 40, plot.y + 30); ctx.lineTo(plot.x + 52, plot.y + 44); ctx.stroke();
          }
          if (plot.crop) drawCrop(CROPS[plot.crop.id], plot.x, plot.y, stageOf(plot.crop), t);
          if (plot.weed) {
            ctx.strokeStyle = '#2e6b2e'; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.moveTo(plot.x + 32, plot.y + 40); ctx.lineTo(plot.x + 22, plot.y + 14); ctx.moveTo(plot.x + 32, plot.y + 40); ctx.lineTo(plot.x + 32, plot.y + 10); ctx.moveTo(plot.x + 32, plot.y + 40); ctx.lineTo(plot.x + 42, plot.y + 14); ctx.stroke();
          }
          if (plot.aphid) {
            ctx.fillStyle = '#222';
            for (let i = 0; i < 5; i++) { ctx.beginPath(); ctx.arc(plot.x + 18 + i * 7, plot.y + 12 + (i % 2) * 6, 2.5, 0, 7); ctx.fill(); }
          }
        }
      }
      // Wren.
      drawWren(player, t);
      // Weather + popup particles.
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i];
        p.life -= STEP;
        p.x += p.vx * STEP; p.y += p.vy * STEP;
        if (p.life <= 0) { particles.splice(i, 1); continue; }
        if (p.kind === 'rain') {
          ctx.strokeStyle = 'rgba(180,210,240,0.7)'; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - 4, p.y + 12); ctx.stroke();
        } else if (p.kind === 'popup') {
          ctx.font = `bold ${p.s}px sans-serif`; ctx.textAlign = 'center';
          ctx.fillStyle = 'rgba(0,0,0,0.5)'; ctx.fillText(p.text, p.x + 1, p.y + 1);
          ctx.fillStyle = p.c; ctx.fillText(p.text, p.x, p.y);
        } else if (p.kind === 'drop') {
          ctx.fillStyle = p.c; ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, 7); ctx.fill();
        } else {
          ctx.fillStyle = p.c; ctx.globalAlpha = Math.min(1, p.life);
          ctx.beginPath(); ctx.arc(p.x, p.y, p.s, 0, 7); ctx.fill();
          ctx.globalAlpha = 1;
        }
      }
      ctx.restore();
      // Winter snow tint over everything.
      if (season === 'Winter') {
        ctx.fillStyle = 'rgba(220,232,240,0.18)';
        ctx.fillRect(0, 0, VIEW_W, VIEW_H);
      }
    },
  };
}
