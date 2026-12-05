let state = JSON.parse(localStorage.getItem('fuecoco_pro_save')) || {
  hunger: 80,
  happy: 80,
  energy: 80,
  exp: 0,
  level: 1,
  hasPoop: false,
  isSick: false,
  isSleeping: false
};

const pokemonData = {
  1: { name: '呆火鱷', title: '初心者', svgScale: 1 },
  5: { name: '炙燙鱷', title: '熱情歌唱家', svgScale: 1.1 },
  10: { name: '骨紋巨聲鱷', title: '幽靈歌王', svgScale: 1.2 }
};

let isMiniGame = false;
let gameTimer = null;
let score = 0;

const worldEl = document.getElementById('game-world');
const speechEl = document.getElementById('speech-bubble');
const petContainer = document.getElementById('pet-container');
const foodDrawer = document.getElementById('food-drawer');

function updateUI(msg) {
  document.getElementById('hunger-fill').style.width = state.hunger + '%';
  document.getElementById('happy-fill').style.width = state.happy + '%';
  document.getElementById('energy-fill').style.width = state.energy + '%';
  document.getElementById('level-val').textContent = state.level;
  document.getElementById('exp-bar').style.width = (state.exp % 100) + '%';

  // 決定當前進化階段名稱
  let currentForm = pokemonData[1];
  if (state.level >= 10) currentForm = pokemonData[10];
  else if (state.level >= 5) currentForm = pokemonData[5];

  document.getElementById('poke-name').innerHTML = `${currentForm.name} <span class="tag">${currentForm.title}</span>`;

  // 狀態圖示
  document.getElementById('poop-icon').style.display = state.hasPoop ? 'block' : 'none';
  document.getElementById('sick-icon').style.display = state.isSick ? 'block' : 'none';
  document.getElementById('sleep-icon').style.display = state.isSleeping ? 'block' : 'none';

  if (state.isSleeping) {
    worldEl.classList.add('night');
    petContainer.classList.add('sleeping');
    document.getElementById('sleep-btn').textContent = '☀️ 叫醒';
  } else {
    worldEl.classList.remove('night');
    petContainer.classList.remove('sleeping');
    document.getElementById('sleep-btn').textContent = '💤 睡眠';
  }

  if (msg) speechEl.textContent = msg;
  localStorage.setItem('fuecoco_pro_save', JSON.stringify(state));
}

function addExp(amount) {
  state.exp += amount;
  let nextLevelReq = state.level * 100;
  if (state.exp >= nextLevelReq) {
    state.level++;
    updateUI(`🎉 太棒了！你的寶可夢進化並升到 Lv.${state.level} 了！`);
  }
}

function tapPet() {
  if (isMiniGame || state.isSleeping) return;
  state.happy = Math.min(100, state.happy + 5);
  addExp(5);
  updateUI('呆火鱷開心得搖晃身體，對你撒嬌！');
}

function toggleFoodDrawer() {
  if (state.isSleeping) return updateUI('呆火鱷在睡覺，不要吵醒牠喔！');
  foodDrawer.style.display = foodDrawer.style.display === 'none' ? 'flex' : 'none';
}

function feed(type) {
  foodDrawer.style.display = 'none';
  if (state.isSleeping) return;

  if (type === 'apple') {
    state.hunger = Math.min(100, state.hunger + 25);
    state.happy = Math.min(100, state.happy + 5);
    addExp(10);
    updateUI('卡滋卡滋！呆火鱷開心地吃光了香甜樹果！');
  } else if (type === 'sandwich') {
    state.hunger = Math.min(100, state.hunger + 40);
    state.happy = Math.min(100, state.happy + 20);
    addExp(20);
    updateUI('美味的三明治讓呆火鱷頭頂火焰燒得更旺了！');
  } else if (type === 'medicine') {
    if (!state.isSick) return updateUI('呆火鱷現在非常健康，不需要吃藥喔！');
    state.isSick = false;
    state.health = 100;
    addExp(15);
    updateUI('吃了特效藥，呆火鱷恢復了活力與元氣！');
  }

  if (Math.random() < 0.4) state.hasPoop = true;
  updateUI();
}

function cleanPoop() {
  if (!state.hasPoop) return updateUI('環境非常乾淨整潔！');
  state.hasPoop = false;
  state.happy = Math.min(100, state.happy + 10);
  addExp(8);
  updateUI('打掃乾淨了！呆火鱷覺得神清氣爽。');
}

function toggleSleep() {
  foodDrawer.style.display = 'none';
  state.isSleeping = !state.isSleeping;
  updateUI(state.isSleeping ? '晚安，呆火鱷捲曲身體進入夢鄉...' : '早安！呆火鱷精神飽滿地醒來了！');
}

/* 踢球小遊戲系統 */
function startMiniGame() {
  foodDrawer.style.display = 'none';
  if (state.isSleeping) return updateUI('先叫醒呆火鱷才能踢球喔！');
  if (state.energy < 15) return updateUI('呆火鱷體力不足，休息一下再玩吧！');

  isMiniGame = true;
  score = 0;
  let timeLeft = 15;

  document.getElementById('score-val').textContent = score;
  document.getElementById('time-val').textContent = timeLeft;
  document.getElementById('minigame-hud').style.display = 'flex';
  document.getElementById('soccer-ball').style.display = 'block';
  document.querySelector('.hud-bottom').style.visibility = 'hidden';
  speechEl.textContent = '快點擊畫面上的滾動足球跟呆火鱷一起玩！';

  gameTimer = setInterval(() => {
    timeLeft--;
    document.getElementById('time-val').textContent = timeLeft;
    if (timeLeft <= 0) {
      endMiniGame();
    }
  }, 1000);
}

function kickBall() {
  if (!isMiniGame) return;
  score += 1;
  document.getElementById('score-val').textContent = score;
  state.happy = Math.min(100, state.happy + 5);
  updateUI(`踢進一顆球！得分：${score}`);
}

function endMiniGame() {
  isMiniGame = false;
  clearInterval(gameTimer);
  document.getElementById('minigame-hud').style.display = 'none';
  document.getElementById('soccer-ball').style.display = 'none';
  document.querySelector('.hud-bottom').style.visibility = 'visible';

  state.energy = Math.max(0, state.energy - 15);
  addExp(score * 5);
  updateUI(`踢球遊戲結束！總共踢進 ${score} 球，獲得了豐富的經驗值！`);
}

// 自動計時流逝系統
setInterval(() => {
  if (isMiniGame) return;

  if (state.isSleeping) {
    state.energy = Math.min(100, state.energy + 6);
    state.hunger = Math.max(0, state.hunger - 1);
  } else {
    state.hunger = Math.max(0, state.hunger - 2);
    state.energy = Math.max(0, state.energy - 2);
    state.happy = Math.max(0, state.happy - (state.hasPoop ? 4 : 2));
    
    // 隨機生病機制
    if (state.hunger < 15 && Math.random() < 0.25) {
      state.isSick = true;
    }
  }

  let promptMsg = '';
  if (state.isSick) promptMsg = '⚠️ 呆火鱷生病了，看起來無精打采，快餵牠吃藥！';
  else if (state.hasPoop) promptMsg = '💩 附近有便便，呆火鱷嫌棄地皺起眉頭。';
  else if (state.hunger <= 20) promptMsg = '呆火鱷肚子餓得咕嚕叫，快餵牠吃東西吧！';
  else if (state.happy <= 20) promptMsg = '呆火鱷覺得好無聊，點擊牠或一起踢球吧！';

  updateUI(promptMsg || speechEl.textContent);
}, 6000);

updateUI();