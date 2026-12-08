function draw() {
const width = innerWidth;
const height = innerHeight;
const cameraX = player.x - width / 2;
const cameraY = player.y - height / 2;
ctx.clearRect(0, 0, width, height);
const background = ctx.createLinearGradient(0, 0, width, height);
background.addColorStop(0, "#173d35");
background.addColorStop(1, "#102b2b");
ctx.fillStyle = background;
ctx.fillRect(0, 0, width, height);
ctx.save();
ctx.translate(-cameraX, -cameraY);
// Тихий узор травы
for (let x = 0; x < world.width; x += 72) {
for (let y = 0; y < world.height; y += 72) {
const seed = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453;
const offset = (seed - Math.floor(seed)) * 30;
  ctx.fillStyle = "#b5ed9b18";
  ctx.beginPath();
  ctx.ellipse(x + offset, y + 12, 2, 5, -0.3, 0, Math.PI * 2);
  ctx.fill();
}

}
// Декор карты: камни и маленькие цветы
for (let x = 100; x < world.width; x += 250) {
for (let y = 100; y < world.height; y += 230) {
const seed = Math.sin(x * 4.12 + y * 9.73) * 10000;
const variation = seed - Math.floor(seed);
const px = x + variation * 90;
const py = y + variation * 70;
  if (variation > 0.55) {
    ctx.fillStyle = "#789b7b";
    ctx.beginPath();
    ctx.ellipse(px, py, 11, 7, variation, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#a9c49a";
    ctx.beginPath();
    ctx.arc(px - 3, py - 2, 2, 0, Math.PI * 2);
    ctx.fill();
  } else {
    const colors = ["#f4a6cb", "#f6d978", "#b8a4ff"];
    const petalColor = colors[Math.floor(variation * 100) % colors.length];

    for (let i = 0; i < 5; i++) {
      const angle = i * Math.PI * 2 / 5;
      ctx.fillStyle = petalColor;
      ctx.beginPath();
      ctx.arc(px + Math.cos(angle) * 5, py + Math.sin(angle) * 5, 3, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = "#ffe99a";
    ctx.beginPath();
    ctx.arc(px, py, 2.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

}
// Светящиеся руны на поляне
const runeX = world.width / 2;
const runeY = world.height / 2;
ctx.strokeStyle = "#8ee9d066";
ctx.lineWidth = 2;
for (let i = 0; i < 3; i++) {
ctx.beginPath();
ctx.arc(runeX, runeY, 70 + i * 18, 0, Math.PI * 2);
ctx.stroke();
}
for (let i = 0; i < 8; i++) {
const angle = i * Math.PI / 4;
const px = runeX + Math.cos(angle) * 105;
const py = runeY + Math.sin(angle) * 105;
ctx.fillStyle = "#b5fff0";
ctx.shadowColor = "#8affdf";
ctx.shadowBlur = 12;
ctx.beginPath();
ctx.arc(px, py, 3, 0, Math.PI * 2);
ctx.fill();

}
ctx.shadowBlur = 0;
// Край игрового мира
ctx.strokeStyle = "#a8d98b99";
ctx.lineWidth = 5;
ctx.strokeRect(0, 0, world.width, world.height);
// Сферы опыта
for (const orb of xpOrbs) {
ctx.fillStyle = "#ffe27a";
ctx.shadowColor = "#ffe27a";
ctx.shadowBlur = 12;
ctx.beginPath();
ctx.arc(orb.x, orb.y, orb.radius, 0, Math.PI * 2);
ctx.fill();
}
ctx.shadowBlur = 0;
// Снаряды
for (const projectile of projectiles) {
ctx.fillStyle = "#8cecff";
ctx.shadowColor = "#72eaff";
ctx.shadowBlur = 14;
ctx.beginPath();
ctx.arc(projectile.x, projectile.y, 6, 0, Math.PI * 2);
ctx.fill();
}
ctx.shadowBlur = 0;
// Враги
for (const enemy of enemies) {
ctx.fillStyle = "#00000040";
ctx.beginPath();
ctx.ellipse(enemy.x, enemy.y + 8, enemy.radius + 3, 5, 0, 0, Math.PI * 2);
ctx.fill();
ctx.fillStyle = "#df817f";
ctx.beginPath();
ctx.arc(enemy.x, enemy.y, enemy.radius, 0, Math.PI * 2);
ctx.fill();

ctx.fillStyle = "#fff5e8";
ctx.beginPath();
ctx.arc(enemy.x - 4, enemy.y - 2, 2, 0, Math.PI * 2);
ctx.arc(enemy.x + 4, enemy.y - 2, 2, 0, Math.PI * 2);
ctx.fill();

}
// Игрок с мягким свечением
ctx.fillStyle = "#00000040";
ctx.beginPath();
ctx.ellipse(player.x, player.y + 10, player.radius + 4, 6, 0, 0, Math.PI * 2);
ctx.fill();
ctx.fillStyle = "#d6ff9a";
ctx.shadowColor = "#baff85";
ctx.shadowBlur = 18;
ctx.beginPath();
ctx.arc(player.x, player.y, player.radius, 0, Math.PI * 2);
ctx.fill();
ctx.shadowBlur = 0;
// Маркер выбранной мышью точки
if (pointerTarget) {
ctx.strokeStyle = "#ffffffbb";
ctx.lineWidth = 2;
ctx.beginPath();
ctx.arc(pointerTarget.x, pointerTarget.y, 10, 0, Math.PI * 2);
ctx.stroke();
ctx.fillStyle = "#ffffffbb";
ctx.beginPath();
ctx.arc(pointerTarget.x, pointerTarget.y, 2, 0, Math.PI * 2);
ctx.fill();

}
ctx.restore();
}
const menu = document.getElementById("menu");
const hud = document.getElementById("hud");
const playButton = document.getElementById("play-button");
const settingsButton = document.getElementById("settings-button");
const settingsPanel = document.getElementById("settings-panel");
const menuButton = document.getElementById("menu-button");
const titleInput = document.getElementById("title-input");
const worldSelect = document.getElementById("world-select");
const currentWorldText = document.getElementById("current-world");
const hudTitle = document.getElementById("hud-title");
const effectsToggle = document.getElementById("effects-toggle");
playButton.addEventListener("click", () => {
menu.classList.add("hidden");
hud.classList.remove("hidden");
currentWorldText.textContent = worldSelect.options[worldSelect.selectedIndex].text;
pointerTarget = null;
});
settingsButton.addEventListener("click", () => {
settingsPanel.classList.toggle("hidden");
});
menuButton.addEventListener("click", () => {
hud.classList.add("hidden");
menu.classList.remove("hidden");
pointerTarget = null;
});
titleInput.addEventListener("input", () => {
const title = titleInput.value.trim() || "Spellwild";
document.getElementById("game-title").textContent = title;
hudTitle.textContent = title;
document.title = title;
});
worldSelect.addEventListener("change", () => {
currentWorldText.textContent = worldSelect.options[worldSelect.selectedIndex].text;
});
resize();
requestAnimationFrame(frame);
