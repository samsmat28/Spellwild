const canvas = document.getElementById("world");
const ctx = canvas.getContext("2d");
const levelText = document.getElementById("level");
const xpText = document.getElementById("xp");
const world = { width: 2200, height: 1600 };
const player = { x: 1100, y: 800, radius: 15, speed: 230, xp: 0, level: 1 };
const enemies = [];
const projectiles = [];
const xpOrbs = [];
let lastTime = 0;
let shotTimer = 0;
let pointerTarget = null;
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
if (pointerTarget) {
const dx = pointerTarget.x - player.x;
const dy = pointerTarget.y - player.y;
const distance = Math.hypot(dx, dy);
if (distance > 5) {
  const step = Math.min(player.speed * dt, distance);
  player.x += dx / distance * step;
  player.y += dy / distance * step;
} else {
  pointerTarget = null;
}

}
player.x = Math.max(16, Math.min(world.width - 16, player.x));
player.y = Math.max(16, Math.min(world.height - 16, player.y));
for (const enemy of enemies) {
const dx = player.x - enemy.x;
const dy = player.y - enemy.y;
const distance = Math.hypot(dx, dy) || 1;
enemy.x += dx / distance * 48 * dt;
enemy.y += dy / distance * 48 * dt;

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
  const dx = target.x - player.x;
  const dy = target.y - player.y;
  const distance = Math.hypot(dx, dy) || 1;

  projectiles.push({
    x: player.x,
    y: player.y,
    vx: dx / distance * 420,
    vy: dy / distance * 420,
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

let hitIndex = -1;

for (let j = 0; j < enemies.length; j++) {
  const enemy = enemies[j];

  if (Math.hypot(projectile.x - enemy.x, projectile.y - enemy.y) < enemy.radius + 6) {
    hitIndex = j;
    break;
  }
}

if (hitIndex !== -1) {
  const enemy = enemies.splice(hitIndex, 1)[0];
  xpOrbs.push({ x: enemy.x, y: enemy.y, radius: 6 });
  projectiles.splice(i, 1);
} else if (projectile.life <= 0) {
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
if (pointerTarget) {
ctx.strokeStyle = "#ffffff99";
ctx.lineWidth = 2;
ctx.beginPath();
ctx.arc(pointerTarget.x, pointerTarget.y, 10, 0, Math.PI * 2);
ctx.stroke();
}
ctx.restore();
}
function frame(time) {
const dt = Math.min((time - lastTime) / 1000 || 0, 0.05);
lastTime = time;
update(dt);
draw();
requestAnimationFrame(frame);
}
canvas.addEventListener("click", event => {
const rect = canvas.getBoundingClientRect();
const cameraX = player.x - rect.width / 2;
const cameraY = player.y - rect.height / 2;
pointerTarget = {
x: event.clientX - rect.left + cameraX,
y: event.clientY - rect.top + cameraY
};
});
window.addEventListener("resize", resize);
resize();
requestAnimationFrame(frame);
