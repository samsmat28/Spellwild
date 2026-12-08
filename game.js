const canvas = document.getElementById("world");
const ctx = canvas.getContext("2d");
const levelText = document.getElementById("level");
const xpText = document.getElementById("xp");
const world = { width: 2200, height: 1600 };
const player = { x: 1100, y: 800, radius: 15, speed: 230, xp: 0, level: 1 };
const keys = new Set();
const enemies = [];
const projectiles = [];
const xpOrbs = [];
let lastTime = 0;
let shotTimer = 0;
function resize() {
const ratio = Math.min(window.devicePixelRatio || 1, 2);
canvas.width = Math.floor(innerWidth * ratio);
canvas.height = Math.floor(innerHeight * ratio);
ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
}
function spawnEnemy() {
const angle = Math.random() * Math.PI * 2;
const distance = 320 + Math.random() * 260;
enemies.push({
x: Math.max(20, Math.min(world.width - 20, player.x + Math.cos(angle) * distance)),
y: Math.max(20, Math.min(world.height - 20, player.y + Math.sin(angle) * distance)),
radius: 12
});
}
function update(dt) {
let dx = 0;
let dy = 0;
if (keys.has("w") || keys.has("arrowup")) dy--;
if (keys.has("s") || keys.has("arrowdown")) dy++;
if (keys.has("a") || keys.has("arrowleft")) dx--;
if (keys.has("d") || keys.has("arrowright")) dx++;
const length = Math.hypot(dx, dy) || 1;
player.x = Math.max(16, Math.min(world.width - 16, player.x + dx / length * player.speed * dt));
player.y = Math.max(16, Math.min(world.height - 16, player.y + dy / length * player.speed * dt));
for (const enemy of enemies) {
const ex = player.x - enemy.x;
const ey = player.y - enemy.y;
const distance = Math.hypot(ex, ey) || 1;
enemy.x += ex / distance * 48 * dt;
enemy.y += ey / distance * 48 * dt;

}
shotTimer -= dt;
if (shotTimer <= 0) {
let target = null;
let bestDistance = 300;
for (const enemy of enemies) {
  const distance = Math.hypot(enemy.x - player.x, enemy.y - player.y);

  if (distance < bestDistance) {
    bestDistance = distance;
    target = enemy;
  }
}

if (target) {
  const distance = Math.hypot(target.x - player.x, target.y - player.y) || 1;

  projectiles.push({
    x: player.x,
    y: player.y,
    vx: (target.x - player.x) / distance * 420,
    vy: (target.y - player.y) / distance * 420,
    target,
    life: 1.2
  });

  shotTimer = 0.7;
}

}
for (let i = projectiles.length - 1; i >= 0; i--) {
const projectile = projectiles[i];
projectile.x += projectile.vx * dt;
projectile.y += projectile.vy * dt;
projectile.life -= dt;

const targetStillExists = enemies.includes(projectile.target);
const hit = targetStillExists &&
  Math.hypot(projectile.x - projectile.target.x, projectile.y - projectile.target.y) <
  projectile.target.radius + 6;

if (hit) {
  const enemyIndex = enemies.indexOf(projectile.target);

  if (enemyIndex !== -1) {
    const enemy = enemies.splice(enemyIndex, 1)[0];
    xpOrbs.push({ x: enemy.x, y: enemy.y, radius: 6 });
  }

  projectiles.splice(i, 1);
} else if (projectile.life <= 0 || !targetStillExists) {
  projectiles.splice(i, 1);
}

}
for (let i = xpOrbs.length - 1; i >= 0; i--) {
const orb = xpOrbs[i];
if (Math.hypot(orb.x - player.x, orb.y - player.y) < player.radius + orb.radius) {
  xpOrbs.splice(i, 1);
  player.xp++;

  if (player.xp >= player.level * 5) {
    player.xp = 0;
    player.level++;
    player.speed += 5;
    levelText.textContent = player.level;
  }

  xpText.textContent = player.xp;
}

}
while (enemies.length < 8) spawnEnemy();
}
function draw() {
const width = innerWidth;
const height = innerHeight;
const cameraX = player.x - width / 2;
const cameraY = player.y - height / 2;
ctx.clearRect(0, 0, width, height);
ctx.fillStyle = "#173b31";
ctx.fillRect(0, 0, width, height);
ctx.save();
ctx.translate(-cameraX, -cameraY);
ctx.fillStyle = "#214b39";
for (let x = 0; x < world.width; x += 96) {
for (let y = 0; y < world.height; y += 96) {
ctx.beginPath();
ctx.arc(x + 24, y + 34, 2, 0, Math.PI * 2);
ctx.fill();
}
}
ctx.strokeStyle = "#a8d98b";
ctx.lineWidth = 5;
ctx.strokeRect(0, 0, world.width, world.height);
for (const enemy of enemies) {
ctx.fillStyle = "#d87973";
ctx.beginPath();
ctx.arc(enemy.x, enemy.y, enemy.radius, 0, Math.PI * 2);
ctx.fill();
ctx.fillStyle = "#fff";
ctx.beginPath();
ctx.arc(enemy.x - 4, enemy.y - 2, 2, 0, Math.PI * 2);
ctx.arc(enemy.x + 4, enemy.y - 2, 2, 0, Math.PI * 2);
ctx.fill();

}
for (const orb of xpOrbs) {
ctx.fillStyle = "#ffe27a";
ctx.beginPath();
ctx.arc(orb.x, orb.y, orb.radius, 0, Math.PI * 2);
ctx.fill();
}
for (const projectile of projectiles) {
ctx.fillStyle = "#8cecff";
ctx.beginPath();
ctx.arc(projectile.x, projectile.y, 6, 0, Math.PI * 2);
ctx.fill();
}
ctx.fillStyle = "#d6ff9a";
ctx.beginPath();
ctx.arc(player.x, player.y, player.radius, 0, Math.PI * 2);
ctx.fill();
ctx.restore();
}
function frame(time) {
const dt = Math.min((time - lastTime) / 1000 || 0, 0.05);
lastTime = time;
update(dt);
draw();
requestAnimationFrame(frame);
}
window.addEventListener("resize", resize);
window.addEventListener("keydown", event => {
keys.add(event.key.toLowerCase());
});
window.addEventListener("keyup", event => {
keys.delete(event.key.toLowerCase());
});
resize();
requestAnimationFrame(frame);
