// 讀取存檔或建立初始資料
let state = JSON.parse(localStorage.getItem('fuecoco_v2_save')) || {
  hunger: 80,
  happy: 80,
  energy: 80,
  exp: 20,
  level: 1,
  hasPoop: false,
  isSleeping: false
};

const titles = ['貪吃小鱷', '火花學徒', '帕底亞夥伴', '熱情小火鱷', '熾熱之星'];

// DOM 元素參考
const worldEl = document.getElementById('game-world');
const petWrapper = document.getElementById('pet-wrapper');
const speechEl = document.getElementById('speech-bubble');
const eyesOpen = document.getElementById('eyes-open');
const eyesClosed = document.getElementById('eyes-closed');
const mouthNormal = document.getElementById('mouth-normal');
const mouthHappy = document.getElementById('mouth-happy');
const fireBurst = document.getElementById('fire-burst');
const sleepFx = document.getElementById('sleep-fx');
const poopItem = document.getElementById('poop-item');
const foodDrawer = document.getElementById('food-drawer');

let isMiniGame = false;
let gameInterval = null;
let spawnInterval = null;
let petX = 0; // 小遊戲時的水平偏移量

// 更新所有 UI 與數值
function updateUI(msg) {
  document.getElementById('hunger-bar').style.width = state.hunger + '%';
  document.getElementById('happy-bar').style.width = state.happy + '%';
  document.getElementById('energy-bar').style.width = state.energy + '%';
  document.getElementById('level-val').textContent = state.level;
  document.getElementById('exp-bar').style.width = state.exp + '%';
  document.getElementById('title-val').textContent = titles[Math.min(titles.length - 1, Math.floor((state.level - 1) / 2))];

  poopItem.style.display = state.hasPoop ? 'block' : 'none';
  sleepFx.style.display = state.isSleeping ? 'block' : 'none';

  if (state.isSleeping) {
    worldEl.classList.add('night');
    petWrapper.classList.add('sleeping');
    setExpression('sleep');
    document.getElementById('sleep-text').textContent = '叫醒';
  } else {
    worldEl.classList.remove('night');
    petWrapper.classList.remove('sleeping');
    setExpression('normal');
    document.getElementById('sleep-text').textContent = '睡覺';
  }

  if (msg) speechEl.textContent = msg;
  localStorage.setItem('fuecoco_v2_save', JSON.stringify(state));
}

// 切換呆火鱷臉部表情
function setExpression(type) {
  if (type === 'sleep') {
    eyesOpen.style.display = 'none';
    eyesClosed.style.display = 'block';
    mouthNormal.style.display = 'block';
    mouthHappy.style.display = 'none';
  } else if (type === 'happy') {
    eyesOpen.style.display = 'none';
    eyesClosed.style.display = 'block';
    mouthNormal.style.display = 'none';
    mouthHappy.style.display = 'block';
  } else {
    eyesOpen.style.display = 'block';
    eyesClosed.style.display = 'none';
    mouthNormal.style.display = 'block';
    mouthHappy.style.display = 'none';
  }
}

// 觸發短暫開心動作與愛心粒子
function triggerHappyReaction(duration = 1200) {
  if (state.isSleeping) return;
  setExpression('happy');
  petWrapper.classList.remove('jump');
  void petWrapper.offsetWidth; // 重新觸發動畫
  petWrapper.classList.add('jump');
  spawnHeart();

  setTimeout(() => {
    if (!state.isSleeping) setExpression('normal');
  }, duration);
}

// 產生 SVG 愛心特效
function spawnHeart() {
  const heart = document.createElement('div');
  heart.className = 'heart-particle';
  heart.style.left = (45 + Math.random() * 10) + '%';
  heart.style.top = '42%';
  heart.innerHTML = `<svg viewBox="0 0 24 24" width="28" height="28"><path fill="#ff4d6d" d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>`;
  document.getElementById('stage').appendChild(heart);
  setTimeout(() => heart.remove(), 1000);
}

// 增加經驗值與升級判定
function gainExp(amount) {
  state.exp += amount;
  if (state.exp >= 100) {
    state.exp -= 100;
    state.level += 1;
    updateUI(`太棒了！呆火鱷升到 Lv.${state.level} 了！`);
  }
}

// 點擊呆火鱷摸頭
function petHead() {
  if (isMiniGame) return;
  if (state.isSleeping) {
    updateUI('（呆火鱷在睡夢中滿足地翻了個身）');
    return;
  }
  state.happy = Math.min(100, state.happy + 5);
  gainExp(5);
  triggerHappyReaction();
  updateUI('呆火鱷眯起眼睛，很享受你的撫摸！');
}

// 開關食物選單
function toggleFoodDrawer() {
  if (state.isSleeping) return updateUI('呆火鱷還在睡覺，先叫醒牠吧！');
  foodDrawer.style.display = foodDrawer.style.display === 'none' ? 'flex' : 'none';
}

// 餵食不同食物
function feedPet(foodType) {
  foodDrawer.style.display = 'none';
  if (state.isSleeping) return;

  if (foodType === 'apple') {
    if (state.hunger >= 100) return updateUI('呆火鱷的肚子已經圓滾滾吃不下了！');
    state.hunger = Math.min(100, state.hunger + 20);
    state.happy = Math.min(100, state.happy + 5);
    gainExp(12);
    updateUI('卡滋卡滋！呆火鱷一口吞掉了香甜樹果！');
  } else if (foodType === 'sandwich') {
    state.hunger = Math.min(100, state.hunger + 35);
    state.happy = Math.min(100, state.happy + 15);
    gainExp(20);
    updateUI('美味！辣味三明治讓呆火鱷頭頂冒出開心的火花！');
  } else if (foodType === 'potion') {
    state.energy = Math.min(100, state.energy + 30);
    state.happy = Math.min(100, state.happy + 10);
    gainExp(10);
    updateUI('咕嚕咕嚕！呆火鱷恢復滿滿活力了！');
  }

  if (Math.random() < 0.35) state.hasPoop = true;
  triggerHappyReaction();
}

// 練習噴火
function breatheFire() {
  foodDrawer.style.display = 'none';
  if (state.isSleeping) return updateUI('睡覺時沒辦法練習噴火喔！');
  if (state.energy < 15) return updateUI('呆火鱷太累了，先讓牠休息或喝元氣藥吧！');

  state.energy = Math.max(0, state.energy - 15);
  state.hunger = Math.max(0, state.hunger - 10);
  state.happy = Math.min(100, state.happy + 15);
  gainExp(18);

  fireBurst.classList.add('active');
  triggerHappyReaction(1000);
  updateUI('呼哇——！呆火鱷噴出了炙熱的火苗！');

  setTimeout(() => fireBurst.classList.remove('active'), 800);
}

// 打掃排泄物
function cleanPoop() {
  foodDrawer.style.display = 'none';
  if (!state.hasPoop) return updateUI('草地很乾淨，不需要打掃喔！');
  state.hasPoop = false;
  state.happy = Math.min(100, state.happy + 12);
  gainExp(10);
  triggerHappyReaction();
  updateUI('草地變乾淨了！呆火鱷開心地原地跳了起來！');
}

// 睡覺切換
function toggleSleep() {
  foodDrawer.style.display = 'none';
  state.isSleeping = !state.isSleeping;
  updateUI(state.isSleeping ? '晚安，呆火鱷蜷縮起來睡著了...' : '早安！呆火鱷張大嘴巴打了個哈欠醒來了！');
}

/* ================= 「接樹果」小遊戲系統 ================= */
function startMiniGame() {
  foodDrawer.style.display = 'none';
  if (state.isSleeping) return updateUI('先叫醒呆火鱷才能一起玩小遊戲喔！');
  if (state.energy < 15) return updateUI('呆火鱷體力不足，先休息一下吧！');

  isMiniGame = true;
  let score = 0;
  let timeLeft = 15;
  petX = 0;

  document.getElementById('game-score').textContent = score;
  document.getElementById('game-time').textContent = timeLeft;
  document.getElementById('minigame-hud').style.display = 'flex';
  document.getElementById('hud-bottom').style.visibility = 'hidden';
  speechEl.textContent = '左右滑動或按方向鍵移動呆火鱷接樹果！';

  // 滑鼠/觸控移動控制
  const moveHandler = (e) => {
    if (!isMiniGame) return;
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const center = window.innerWidth / 2;
    petX = Math.max(-center + 80, Math.min(center - 80, clientX - center));
    petWrapper.style.transform = `translateX(${petX}px)`;
  };

  window.addEventListener('mousemove', moveHandler);
  window.addEventListener('touchmove', moveHandler);

  // 生成掉落樹果
  spawnInterval = setInterval(() => {
    const berry = document.createElement('div');
    berry.className = 'falling-berry';
    const startX = Math.random() * (window.innerWidth - 60) + 30;
    berry.style.left = startX + 'px';
    berry.style.top = '0px';
    berry.innerHTML = `<svg viewBox="0 0 48 48" width="38" height="38"><circle cx="24" cy="26" r="16" fill="#8e44ad" stroke="#4a235a" stroke-width="3"/><path d="M24 10 L18 4 L30 4 Z" fill="#2ecc71"/></svg>`;
    document.getElementById('falling-layer').appendChild(berry);

    let posY = 0;
    const fallTimer = setInterval(() => {
      if (!isMiniGame) {
        clearInterval(fallTimer);
        berry.remove();
        return;
      }
      posY += 7;
      berry.style.top = posY + 'px';

      // 碰撞偵測
      const petRect = petWrapper.getBoundingClientRect();
      const berryRect = berry.getBoundingClientRect();

      if (
        berryRect.bottom >= petRect.top + 40 &&
        berryRect.top <= petRect.bottom &&
        berryRect.right >= petRect.left + 30 &&
        berryRect.left <= petRect.right - 30
      ) {
        score += 10;
        document.getElementById('game-score').textContent = score;
        setExpression('happy');
        setTimeout(() => { if (isMiniGame) setExpression('normal'); }, 250);
        clearInterval(fallTimer);
        berry.remove();
      } else if (posY > window.innerHeight) {
        clearInterval(fallTimer);
        berry.remove();
      }
    }, 20);
  }, 750);

  // 倒數計時
  gameInterval = setInterval(() => {
    timeLeft--;
    document.getElementById('game-time').textContent = timeLeft;
    if (timeLeft <= 0) {
      endMiniGame(score, moveHandler);
    }
  }, 1000);
}

function endMiniGame(finalScore = 0, moveHandler) {
  isMiniGame = false;
  clearInterval(gameInterval);
  clearInterval(spawnInterval);
  if (moveHandler) {
    window.removeEventListener('mousemove', moveHandler);
    window.removeEventListener('touchmove', moveHandler);
  }

  petWrapper.style.transform = 'translateX(0px)';
  document.getElementById('falling-layer').innerHTML = '';
  document.getElementById('minigame-hud').style.display = 'none';
  document.getElementById('hud-bottom').style.visibility = 'visible';

  state.energy = Math.max(0, state.energy - 15);
  state.happy = Math.min(100, state.happy + 20);
  gainExp(Math.max(10, Math.floor(finalScore / 2)));
  triggerHappyReaction();
  updateUI(`遊戲結束！獲得 ${finalScore} 分，呆火鱷玩得超盡興！`);
}

// 背景時間流逝系統（每 6 秒更新一次）
setInterval(() => {
  if (isMiniGame) return;

  if (state.isSleeping) {
    state.energy = Math.min(100, state.energy + 8);
    state.hunger = Math.max(0, state.hunger - 2);
  } else {
    state.hunger = Math.max(0, state.hunger - 3);
    state.energy = Math.max(0, state.energy - 2);
    state.happy = Math.max(0, state.happy - (state.hasPoop ? 6 : 2));
  }

  let alertMsg = '';
  if (state.hasPoop) alertMsg = '草地上有便便，呆火鱷一臉困擾地看著你！';
  else if (state.hunger <= 25) alertMsg = '呆火鱷的肚子發出好大一聲「咕嚕——」！';
  else if (state.happy <= 25) alertMsg = '呆火鱷無聊地趴在地上，快陪牠玩吧！';
  else if (state.energy <= 20 && !state.isSleeping) alertMsg = '呆火鱷眼皮快睜不開了...';

  updateUI(alertMsg || speechEl.textContent);
}, 6000);

// 初始載入
updateUI();