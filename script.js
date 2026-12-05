// 讀取本地存檔或建立初始狀態
let state = JSON.parse(localStorage.getItem('fuecoco_save')) || {
  hunger: 80,
  happy: 80,
  energy: 80,
  hasPoop: false,
  isSleeping: false
};

const hungerEl = document.getElementById('hunger-val');
const happyEl = document.getElementById('happy-val');
const energyEl = document.getElementById('energy-val');
const messageEl = document.getElementById('message');
const poopEl = document.getElementById('poop');
const zzzEl = document.getElementById('zzz');
const screenEl = document.getElementById('screen');
const petEl = document.getElementById('pet');
const sleepBtn = document.getElementById('sleep-btn');

// 更新畫面與儲存進度
function updateUI(msg) {
  hungerEl.textContent = state.hunger;
  happyEl.textContent = state.happy;
  energyEl.textContent = state.energy;
  poopEl.style.display = state.hasPoop ? 'block' : 'none';
  zzzEl.style.display = state.isSleeping ? 'block' : 'none';

  if (state.isSleeping) {
    screenEl.classList.add('night');
    petEl.style.animationPlayState = 'paused';
    sleepBtn.textContent = '☀️ 叫醒';
  } else {
    screenEl.classList.remove('night');
    petEl.style.animationPlayState = 'running';
    sleepBtn.textContent = '💤 睡覺';
  }

  if (msg) messageEl.textContent = msg;
  localStorage.setItem('fuecoco_save', JSON.stringify(state));
}

// 餵食蘋果
function feedPet() {
  if (state.isSleeping) return updateUI('呆火鱷正在睡覺，先叫醒牠吧！');
  if (state.hunger >= 100) return updateUI('呆火鱷已經吃太飽啦！');

  state.hunger = Math.min(100, state.hunger + 20);
  state.happy = Math.min(100, state.happy + 5);
  
  // 吃完有 40% 機率大便
  if (Math.random() < 0.4) state.hasPoop = true;
  
  updateUI('啊嗚！呆火鱷開心地吃掉了蘋果！');
}

// 陪牠玩耍
function playWithPet() {
  if (state.isSleeping) return updateUI('呆火鱷正在睡覺，先叫醒牠吧！');
  if (state.energy < 15) return updateUI('呆火鱷太累了，讓牠睡一覺吧！');

  state.happy = Math.min(100, state.happy + 20);
  state.energy = Math.max(0, state.energy - 15);
  state.hunger = Math.max(0, state.hunger - 10);
  
  updateUI('呆火鱷噴出了小火花，超開心！');
}

// 清理排泄物
function cleanPoop() {
  if (!state.hasPoop) return updateUI('畫面很乾淨，沒有便便喔！');
  state.hasPoop = false;
  state.happy = Math.min(100, state.happy + 10);
  updateUI('清理乾淨了！呆火鱷覺得很清爽！');
}

// 切換睡覺與清醒
function toggleSleep() {
  state.isSleeping = !state.isSleeping;
  updateUI(state.isSleeping ? '晚安，呆火鱷進入夢鄉了...' : '早安！呆火鱷精神滿滿地醒來了！');
}

// 每 5 秒隨時間流逝自動變化數值
setInterval(() => {
  if (state.isSleeping) {
    state.energy = Math.min(100, state.energy + 8);
    state.hunger = Math.max(0, state.hunger - 2);
  } else {
    state.hunger = Math.max(0, state.hunger - 3);
    state.energy = Math.max(0, state.energy - 2);
    // 有便便時心情掉更快
    const happyDrop = state.hasPoop ? 6 : 2;
    state.happy = Math.max(0, state.happy - happyDrop);
  }

  let statusMsg = '';
  if (state.hasPoop) statusMsg = '哎呀！有便便，快幫忙清理！';
  else if (state.hunger <= 20) statusMsg = '呆火鱷肚子餓得咕咕叫了...';
  else if (state.happy <= 20) statusMsg = '呆火鱷覺得好無聊，陪牠玩吧！';
  else if (state.energy <= 20 && !state.isSleeping) statusMsg = '呆火鱷快累垮了，想睡覺...';

  updateUI(statusMsg || messageEl.textContent);
}, 5000);

// 初始化畫面
updateUI();