const canvas = document.getElementById('lightningCanvas');
const ctx = canvas.getContext('2d');
const card5 = canvas.parentElement;

function resizeCanvas() {
  canvas.width = card5.offsetWidth;
  canvas.height = card5.offsetHeight;
}

resizeCanvas();
new ResizeObserver(resizeCanvas).observe(card5);

function lerp(a, b, t) {
  return a + (b - a) * t;
}

function drawBolt(x1, y1, x2, y2, roughness, depth) {
  if (depth === 0 || Math.hypot(x2 - x1, y2 - y1) < 3) {
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    return;
  }

  const mx = lerp(x1, x2, 0.5) + (Math.random() - 0.5) * roughness;
  const my = lerp(y1, y2, 0.5) + (Math.random() - 0.5) * roughness;

  drawBolt(x1, y1, mx, my, roughness * 0.6, depth - 1);
  drawBolt(mx, my, x2, y2, roughness * 0.6, depth - 1);

  if (Math.random() < 0.3) {
    const bx = mx + (Math.random() - 0.5) * roughness * 1.5;
    const by = my + (Math.random() - 0.5) * roughness * 1.5;
    drawBolt(mx, my, bx, by, roughness * 0.4, depth - 2);
  }
}

function perimeterPoint(t, w, h) {
  const perim = 2 * (w + h);
  const d = (((t % 1) + 1) % 1) * perim;

  if (d < w) {
    return { x: d, y: 0 };
  }

  if (d < w + h) {
    return { x: w, y: d - w };
  }

  if (d < 2 * w + h) {
    return { x: w - (d - w - h), y: h };
  }

  return { x: 0, y: h - (d - 2 * w - h) };
}

function drawLightning() {
  const w = canvas.width;
  const h = canvas.height;

  ctx.clearRect(0, 0, w, h);

  const numArcs = 2 + Math.floor(Math.random() * 4);
  for (let i = 0; i < numArcs; i += 1) {
    const t1 = Math.random();
    const t2 = t1 + 0.03 + Math.random() * 0.09;
    const p1 = perimeterPoint(t1, w - 4, h - 4);
    const p2 = perimeterPoint(t2, w - 4, h - 4);
    p1.x += 2;
    p1.y += 2;
    p2.x += 2;
    p2.y += 2;

    const rough = 10 + Math.random() * 16;
    const alpha = 0.5 + Math.random() * 0.5;

    ctx.beginPath();
    ctx.strokeStyle = `rgba(255,0,128,${alpha * 0.2})`;
    ctx.lineWidth = 7;
    ctx.filter = 'blur(5px)';
    drawBolt(p1.x, p1.y, p2.x, p2.y, rough, 5);
    ctx.stroke();

    ctx.beginPath();
    ctx.strokeStyle = `rgba(255,140,210,${alpha})`;
    ctx.lineWidth = 1.2;
    ctx.filter = 'none';
    drawBolt(p1.x, p1.y, p2.x, p2.y, rough, 5);
    ctx.stroke();
  }

  requestAnimationFrame(drawLightning);
}

drawLightning();

document.querySelectorAll('.card').forEach((card) => {
  card.addEventListener('mousemove', (event) => {
    const rect = card.getBoundingClientRect();
    const x = ((event.clientX - rect.left) / rect.width - 0.5) * 14;
    const y = ((event.clientY - rect.top) / rect.height - 0.5) * -14;

    card.style.transform = `translateY(-6px) rotateX(${y}deg) rotateY(${x}deg)`;
    card.style.transition = 'transform 0.08s ease';
  });

  card.addEventListener('mouseleave', () => {
    card.style.transform = '';
    card.style.transition = 'transform 0.5s ease';
  });
});
