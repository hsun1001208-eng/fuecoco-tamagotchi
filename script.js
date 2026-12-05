let state = JSON.parse(localStorage.getItem('simple_pet')) || {
  hunger: 80,
  happy: 80,
  energy: 80,
  hasPoop: false,
  isSleeping: false
};

const app = document.getElementById('app');
const hBar = document.getElementById('h-bar');
const mBar = document.getElementById('m-bar');
const eBar = document.getElementById('e-bar');
const speech = document.getElementById('speech');
const poop = document.getElementById('poop');
const sleepBtn = document.getElementById('sleep-btn');

function updateUI(msg) {
  hBar.style.width = state.hunger + '%';
  mBar.style.width = state.happy + '%';
  eBar.style.width = state.energy + '%';
  poop.style.display = state.hasPoop ? 'block' : 'none';

  if (state.isSleeping) {
    app.classList.add('night');
    sleepBtn.textContent = '起床';
  } else {
    app.classList.remove('night');
    sleepBtn.textContent = '睡眠';
  }

  if (msg) speech.textContent = msg;
  localStorage.setItem('simple_pet', JSON.stringify(state));
}

function feed() {
  if (state.isSleeping) return updateUI('正在睡覺，不要吵醒牠！');
  if (state.hunger >= 100) return updateUI('已經吃飽囉！');

  state.hunger = Math.min(100, state.hunger + 25);
  state.happy = Math.min(100, state.happy + 5);
  if (Math.random() < 0.4) state.hasPoop = true;

  updateUI('吃得津津有味！');
}

function cleanPoop() {
  if (!state.hasPoop) return updateUI('很乾淨，不需要打掃。');
  state.hasPoop = false;
  state.happy = Math.min(100, state.happy + 10);
  updateUI('清理乾淨了！');
}

function toggleSleep() {
  state.isSleeping = !state.isSleeping;
  updateUI(state.isSleeping ? '晚安...' : '早安！精神真好！');
}

function tapPet() {
  if (state.isSleeping) return;
  state.happy = Math.min(100, state.happy + 5);
  updateUI('摸了摸頭，看起來很開心。');
}

// 時間流逝
setInterval(() => {
  if (state.isSleeping) {
    state.energy = Math.min(100, state.energy + 5);
    state.hunger = Math.max(0, state.hunger - 1);
  } else {
    state.hunger = Math.max(0, state.hunger - 2);
    state.energy = Math.max(0, state.energy - 2);
    state.happy = Math.max(0, state.happy - 2);
  }
  updateUI();
}, 6000);

updateUI();