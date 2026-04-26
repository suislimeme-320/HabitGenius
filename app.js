/* ═══════════════════════════════════════════════
   HABITGENIUS — by Ashish Mangukiya
   Full-Featured Habit Tracker — app.js
   ═══════════════════════════════════════════════ */

'use strict';

// ════════════════════════════════════════════════
// DATA & STATE
// ════════════════════════════════════════════════
const DEFAULT_STATE = {
  habits: [],
  completions: {},      // { 'YYYY-MM-DD': { habitId: count } }
  settings: {
    name: 'Ashish',
    darkMode: false,
    animations: true,
    sound: false,
    quotes: true,
    goal: 3
  },
  achievements: {},
  version: 2
};

let state = loadState();

function loadState() {
  try {
    const raw = localStorage.getItem('habitgenius_v2');
    if (!raw) return JSON.parse(JSON.stringify(DEFAULT_STATE));
    const data = JSON.parse(raw);
    // merge missing keys
    return { ...JSON.parse(JSON.stringify(DEFAULT_STATE)), ...data };
  } catch { return JSON.parse(JSON.stringify(DEFAULT_STATE)); }
}

function saveState() {
  localStorage.setItem('habitgenius_v2', JSON.stringify(state));
}

// ─── Helpers ───
const today = () => new Date().toISOString().slice(0, 10);
const dateStr = (d) => d.toISOString().slice(0, 10);

function uuid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
}

// ════════════════════════════════════════════════
// CONSTANTS
// ════════════════════════════════════════════════
const EMOJIS = ['🧘','🏃','💪','📚','🥗','💧','😴','✍️','🎯','🧠','🎵','🏋️','🚴','🌿','☀️','🦷','🧘‍♂️','🍎','📱','💰','🎨','🤸','🏊','🧹','🌸','🔔','🌙','⭐','❤️','🌱'];

const COLORS = [
  { h: '#6C63FF', l: '#a78bfa', name: 'Violet' },
  { h: '#3ECFCF', l: '#67e8f9', name: 'Cyan' },
  { h: '#f472b6', l: '#f9a8d4', name: 'Pink' },
  { h: '#fbbf24', l: '#fde68a', name: 'Amber' },
  { h: '#22c55e', l: '#86efac', name: 'Green' },
  { h: '#f43f5e', l: '#fca5a5', name: 'Red' },
  { h: '#8b5cf6', l: '#c4b5fd', name: 'Purple' },
  { h: '#0ea5e9', l: '#7dd3fc', name: 'Blue' },
  { h: '#f97316', l: '#fdba74', name: 'Orange' },
  { h: '#10b981', l: '#6ee7b7', name: 'Emerald' },
];

const CATEGORIES = ['Health', 'Fitness', 'Mind', 'Learning', 'Finance', 'Social', 'Creative', 'Other'];

const FREQUENCIES = ['Daily', 'Weekdays', 'Weekends', 'Custom'];

const QUOTES = [
  { text: "We are what we repeatedly do. Excellence, then, is not an act, but a habit.", author: "Aristotle" },
  { text: "Motivation is what gets you started. Habit is what keeps you going.", author: "Jim Ryun" },
  { text: "The secret of your future is hidden in your daily routine.", author: "Mike Murdock" },
  { text: "Small daily improvements over time lead to stunning results.", author: "Robin Sharma" },
  { text: "Success is the sum of small efforts repeated day in and day out.", author: "Robert Collier" },
  { text: "Your habits will determine your future.", author: "Jack Canfield" },
  { text: "A habit cannot be tossed out the window; it must be coaxed down the stairs.", author: "Mark Twain" },
  { text: "First forget inspiration. Habit is more dependable.", author: "Octavia Butler" },
  { text: "Good habits formed at youth make all the difference.", author: "Aristotle" },
  { text: "The chains of habit are too light to be felt until they are too heavy to be broken.", author: "Warren Buffett" },
];

const ACHIEVEMENTS_DEF = [
  { id: 'first_habit', icon: '🌱', name: 'First Steps', desc: 'Create your first habit', check: (s) => s.habits.length >= 1 },
  { id: 'first_check', icon: '✅', name: 'Getting Started', desc: 'Complete a habit for the first time', check: (s) => Object.keys(s.completions).length >= 1 },
  { id: 'streak_3', icon: '🔥', name: 'On Fire', desc: 'Reach a 3-day streak', check: (s) => getMaxStreak(s) >= 3 },
  { id: 'streak_7', icon: '💥', name: 'Week Warrior', desc: 'Reach a 7-day streak', check: (s) => getMaxStreak(s) >= 7 },
  { id: 'streak_30', icon: '🚀', name: 'Monthly Master', desc: 'Reach a 30-day streak', check: (s) => getMaxStreak(s) >= 30 },
  { id: 'habits_5', icon: '📋', name: 'Habit Collector', desc: 'Create 5 habits', check: (s) => s.habits.length >= 5 },
  { id: 'perfect_week', icon: '🏆', name: 'Perfect Week', desc: 'Complete all habits for 7 days straight', check: (s) => hasPerfectWeek(s) },
  { id: 'early_bird', icon: '🌅', name: 'Early Bird', desc: 'Have a habit with reminder before 7am', check: (s) => s.habits.some(h => h.time && h.time < '07:00') },
  { id: 'night_owl', icon: '🦉', name: 'Night Owl', desc: 'Have a habit with reminder after 9pm', check: (s) => s.habits.some(h => h.time && h.time >= '21:00') },
  { id: 'explorer', icon: '🗺️', name: 'Explorer', desc: 'Create habits in 3 different categories', check: (s) => new Set(s.habits.map(h => h.category)).size >= 3 },
  { id: 'dedicated', icon: '💎', name: 'Dedicated', desc: 'Complete 50 total habit entries', check: (s) => getTotalCompletions(s) >= 50 },
  { id: 'legend', icon: '👑', name: 'Legend', desc: 'Complete 200 total habit entries', check: (s) => getTotalCompletions(s) >= 200 },
];

// ════════════════════════════════════════════════
// DOM REFS
// ════════════════════════════════════════════════
const $ = id => document.getElementById(id);
const el = (sel, ctx = document) => ctx.querySelector(sel);

// ════════════════════════════════════════════════
// INIT
// ════════════════════════════════════════════════
window.addEventListener('DOMContentLoaded', () => {
  setTimeout(initApp, 1800);
});

function initApp() {
  const splash = $('splash');
  splash.classList.add('fade-out');

  setTimeout(() => {
    splash.style.display = 'none';
    $('app').classList.remove('hidden');
    $('app').style.opacity = '0';
    requestAnimationFrame(() => {
      $('app').style.transition = 'opacity .5s ease';
      $('app').style.opacity = '1';
    });

    applyTheme();
    applySettings();
    setupNav();
    setupTopbar();
    setupModal();
    setupSettings();
    renderDashboard();
    renderDate();
    setQuote();
    checkAchievements();

    // Show notif dot if habits exist
    if (state.habits.length > 0) $('notifDot').classList.add('show');

  }, 500);
}

// ════════════════════════════════════════════════
// THEME
// ════════════════════════════════════════════════
function applyTheme() {
  if (state.settings.darkMode) {
    document.documentElement.setAttribute('data-theme', 'dark');
    $('darkModeToggle')?.classList.add('active');
  } else {
    document.documentElement.removeAttribute('data-theme');
    $('darkModeToggle')?.classList.remove('active');
  }
}

// ════════════════════════════════════════════════
// NAV
// ════════════════════════════════════════════════
function setupNav() {
  document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', () => {
      const page = item.dataset.page;
      navigateTo(page);
      closeSidebar();
    });
  });

  $('menuBtn').addEventListener('click', openSidebar);
  $('sidebarClose').addEventListener('click', closeSidebar);
  $('sidebarOverlay').addEventListener('click', closeSidebar);
}

function navigateTo(page) {
  document.querySelectorAll('.nav-item').forEach(n => n.classList.toggle('active', n.dataset.page === page));
  document.querySelectorAll('.page').forEach(p => p.classList.toggle('active', p.id === `page-${page}`));
  $('topbarTitle').textContent = page.charAt(0).toUpperCase() + page.slice(1);

  if (page === 'analytics') renderAnalytics();
  if (page === 'calendar') renderCalendar();
  if (page === 'achievements') renderAchievements();
  if (page === 'habits') renderAllHabits();
}

function openSidebar() {
  $('sidebar').classList.add('open');
  $('sidebarOverlay').classList.add('show');
  document.body.style.overflow = 'hidden';
}
function closeSidebar() {
  $('sidebar').classList.remove('open');
  $('sidebarOverlay').classList.remove('show');
  document.body.style.overflow = '';
}

// ════════════════════════════════════════════════
// TOPBAR
// ════════════════════════════════════════════════
function setupTopbar() {
  $('themeToggle').addEventListener('click', () => {
    state.settings.darkMode = !state.settings.darkMode;
    saveState();
    applyTheme();
    showToast(state.settings.darkMode ? '🌙 Dark mode on' : '☀️ Light mode on');
  });

  $('addHabitBtn').addEventListener('click', () => openModal());

  $('notifBtn').addEventListener('click', () => {
    const pending = getPendingToday();
    showToast(pending > 0 ? `🔔 ${pending} habit${pending > 1 ? 's' : ''} remaining today!` : '✅ All habits done for today!', 'success');
  });
}

// ════════════════════════════════════════════════
// SETTINGS APPLY
// ════════════════════════════════════════════════
function applySettings() {
  $('sidebarName').textContent = state.settings.name || 'You';
  $('sidebarAvatar').textContent = (state.settings.name || 'A')[0].toUpperCase();
  if (!state.settings.animations) document.body.classList.add('no-anim');
}

// ════════════════════════════════════════════════
// SETTINGS PAGE
// ════════════════════════════════════════════════
function setupSettings() {
  $('settingName').value = state.settings.name || '';
  $('settingGoal').value = state.settings.goal || 3;

  $('saveProfile').addEventListener('click', () => {
    state.settings.name = $('settingName').value.trim() || 'You';
    state.settings.goal = parseInt($('settingGoal').value) || 3;
    saveState();
    applySettings();
    showToast('✅ Profile saved!', 'success');
  });

  setupToggle('darkModeToggle', 'darkMode', () => applyTheme());
  setupToggle('animToggle', 'animations', () => {
    if (!state.settings.animations) document.body.classList.add('no-anim');
    else document.body.classList.remove('no-anim');
  });
  setupToggle('soundToggle', 'sound');
  setupToggle('quoteToggle', 'quotes', () => {
    $('quoteCard').style.display = state.settings.quotes ? '' : 'none';
  });

  $('exportBtn').addEventListener('click', exportData);
  $('importBtn').addEventListener('click', () => $('importFile').click());
  $('importFile').addEventListener('change', importData);
  $('resetBtn').addEventListener('click', () => {
    if (confirm('⚠️ Reset ALL data? This cannot be undone.')) {
      localStorage.removeItem('habitgenius_v2');
      location.reload();
    }
  });
}

function setupToggle(id, key, cb) {
  const el = $(id);
  if (!el) return;
  if (state.settings[key]) el.classList.add('active');
  el.addEventListener('click', () => {
    el.classList.toggle('active');
    state.settings[key] = el.classList.contains('active');
    saveState();
    if (cb) cb();
  });
}

// ════════════════════════════════════════════════
// MODAL — ADD/EDIT HABIT
// ════════════════════════════════════════════════
let editingId = null;
let modalState = {
  emoji: '🧘', color: 0, category: 'Health', freq: 'Daily', days: [], count: 1
};

function setupModal() {
  buildEmojiPicker();
  buildColorPicker();
  buildCategoryChips();
  buildFreqChips();
  buildDayPicker();
  setupCounter();

  $('closeModal').addEventListener('click', closeModal);
  $('cancelModal').addEventListener('click', closeModal);
  $('habitModal').addEventListener('click', (e) => {
    if (e.target === $('habitModal')) closeModal();
  });
  $('saveHabit').addEventListener('click', saveHabit);
}

function openModal(habit = null) {
  editingId = habit ? habit.id : null;
  $('modalTitle').textContent = habit ? 'Edit Habit' : 'New Habit';

  if (habit) {
    $('hName').value = habit.name || '';
    $('hDesc').value = habit.desc || '';
    $('hTime').value = habit.time || '';
    modalState.emoji = habit.emoji || '🧘';
    modalState.color = habit.colorIdx ?? 0;
    modalState.category = habit.category || 'Health';
    modalState.freq = habit.freq || 'Daily';
    modalState.days = habit.days || [];
    modalState.count = habit.count || 1;
  } else {
    $('hName').value = '';
    $('hDesc').value = '';
    $('hTime').value = '';
    modalState = { emoji: EMOJIS[Math.floor(Math.random() * 8)], color: Math.floor(Math.random() * COLORS.length), category: 'Health', freq: 'Daily', days: [], count: 1 };
  }

  $('countVal').textContent = modalState.count;
  refreshEmojiPicker();
  refreshColorPicker();
  refreshCategoryChips();
  refreshFreqChips();
  refreshDayPicker();
  updateDayPickerVisibility();

  $('habitModal').classList.add('open');
  setTimeout(() => $('hName').focus(), 200);
}

function closeModal() {
  $('habitModal').classList.remove('open');
  editingId = null;
}

function saveHabit() {
  const name = $('hName').value.trim();
  if (!name) { showToast('⚠️ Please enter a habit name', 'error'); return; }

  const colorObj = COLORS[modalState.color];
  const habit = {
    id: editingId || uuid(),
    name,
    desc: $('hDesc').value.trim(),
    emoji: modalState.emoji,
    colorIdx: modalState.color,
    color: colorObj.h,
    color2: colorObj.l,
    category: modalState.category,
    freq: modalState.freq,
    days: modalState.days,
    time: $('hTime').value,
    count: modalState.count,
    createdAt: editingId ? (state.habits.find(h => h.id === editingId)?.createdAt || today()) : today()
  };

  if (editingId) {
    const idx = state.habits.findIndex(h => h.id === editingId);
    if (idx !== -1) state.habits[idx] = habit;
  } else {
    state.habits.push(habit);
  }

  saveState();
  closeModal();
  renderDashboard();
  if ($('page-habits').classList.contains('active')) renderAllHabits();
  checkAchievements();
  showToast(editingId ? '✏️ Habit updated!' : '🎉 Habit created!', 'success');
  if (!editingId) playSound('create');
}

// ─── Emoji Picker ───
function buildEmojiPicker() {
  const wrap = $('emojiPicker');
  EMOJIS.forEach(em => {
    const btn = document.createElement('button');
    btn.className = 'emoji-opt';
    btn.type = 'button'; btn.textContent = em;
    btn.addEventListener('click', () => { modalState.emoji = em; refreshEmojiPicker(); });
    wrap.appendChild(btn);
  });
}
function refreshEmojiPicker() {
  $('emojiPicker').querySelectorAll('.emoji-opt').forEach((btn, i) => {
    btn.classList.toggle('selected', EMOJIS[i] === modalState.emoji);
  });
}

// ─── Color Picker ───
function buildColorPicker() {
  const wrap = $('colorPicker');
  COLORS.forEach((c, i) => {
    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'color-opt';
    btn.style.background = `linear-gradient(135deg, ${c.h}, ${c.l})`;
    btn.title = c.name;
    btn.addEventListener('click', () => { modalState.color = i; refreshColorPicker(); });
    wrap.appendChild(btn);
  });
}
function refreshColorPicker() {
  $('colorPicker').querySelectorAll('.color-opt').forEach((btn, i) => {
    btn.classList.toggle('selected', i === modalState.color);
  });
}

// ─── Category Chips ───
function buildCategoryChips() {
  const wrap = $('categoryChips');
  CATEGORIES.forEach(cat => {
    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'chip'; btn.textContent = cat;
    btn.addEventListener('click', () => { modalState.category = cat; refreshCategoryChips(); });
    wrap.appendChild(btn);
  });
}
function refreshCategoryChips() {
  $('categoryChips').querySelectorAll('.chip').forEach((btn, i) => {
    btn.classList.toggle('selected', CATEGORIES[i] === modalState.category);
  });
}

// ─── Frequency Chips ───
function buildFreqChips() {
  const wrap = $('freqChips');
  FREQUENCIES.forEach(f => {
    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'chip'; btn.textContent = f;
    btn.addEventListener('click', () => { modalState.freq = f; refreshFreqChips(); updateDayPickerVisibility(); });
    wrap.appendChild(btn);
  });
}
function refreshFreqChips() {
  $('freqChips').querySelectorAll('.chip').forEach((btn, i) => {
    btn.classList.toggle('selected', FREQUENCIES[i] === modalState.freq);
  });
}
function updateDayPickerVisibility() {
  $('weekdayGroup').style.display = modalState.freq === 'Custom' ? '' : 'none';
}

// ─── Day Picker ───
const DAYS = ['Su','Mo','Tu','We','Th','Fr','Sa'];
function buildDayPicker() {
  const wrap = $('dayPicker');
  DAYS.forEach((d, i) => {
    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'day-btn'; btn.textContent = d;
    btn.addEventListener('click', () => {
      if (modalState.days.includes(i)) modalState.days = modalState.days.filter(x => x !== i);
      else modalState.days.push(i);
      refreshDayPicker();
    });
    wrap.appendChild(btn);
  });
}
function refreshDayPicker() {
  $('dayPicker').querySelectorAll('.day-btn').forEach((btn, i) => {
    btn.classList.toggle('selected', modalState.days.includes(i));
  });
}

// ─── Counter ───
function setupCounter() {
  $('countMinus').addEventListener('click', () => {
    if (modalState.count > 1) { modalState.count--; $('countVal').textContent = modalState.count; }
  });
  $('countPlus').addEventListener('click', () => {
    if (modalState.count < 20) { modalState.count++; $('countVal').textContent = modalState.count; }
  });
}

// ════════════════════════════════════════════════
// HABIT LOGIC
// ════════════════════════════════════════════════
function isHabitDueToday(habit) {
  const d = new Date();
  const dow = d.getDay(); // 0=Sun..6=Sat
  if (habit.freq === 'Daily') return true;
  if (habit.freq === 'Weekdays') return dow >= 1 && dow <= 5;
  if (habit.freq === 'Weekends') return dow === 0 || dow === 6;
  if (habit.freq === 'Custom') return habit.days.includes(dow);
  return true;
}

function getTodayCompletions(habitId) {
  return (state.completions[today()] || {})[habitId] || 0;
}

function setTodayCompletion(habitId, val) {
  if (!state.completions[today()]) state.completions[today()] = {};
  state.completions[today()][habitId] = val;
  saveState();
}

function completeHabit(habitId) {
  const habit = state.habits.find(h => h.id === habitId);
  if (!habit) return;
  const curr = getTodayCompletions(habitId);
  const next = Math.min(curr + 1, habit.count);
  setTodayCompletion(habitId, next);

  if (next === habit.count) {
    triggerConfetti();
    playSound('complete');
    showToast(`🎉 "${habit.name}" completed!`, 'success');
  } else {
    showToast(`✅ ${next}/${habit.count} for "${habit.name}"`);
    playSound('tick');
  }

  renderDashboard();
  checkAchievements();
}

function deleteHabit(habitId) {
  if (!confirm('Delete this habit? All data will be lost.')) return;
  state.habits = state.habits.filter(h => h.id !== habitId);
  // clean completions
  Object.keys(state.completions).forEach(date => {
    delete state.completions[date][habitId];
  });
  saveState();
  renderDashboard();
  renderAllHabits();
  showToast('🗑️ Habit deleted');
}

function getPendingToday() {
  return state.habits.filter(h => {
    if (!isHabitDueToday(h)) return false;
    return getTodayCompletions(h.id) < h.count;
  }).length;
}

// ════════════════════════════════════════════════
// STREAK & STATS
// ════════════════════════════════════════════════
function getHabitStreak(habitId) {
  let streak = 0;
  const d = new Date();
  while (true) {
    const ds = dateStr(d);
    const comp = (state.completions[ds] || {})[habitId] || 0;
    const habit = state.habits.find(h => h.id === habitId);
    if (!habit) break;
    if (comp >= habit.count) streak++;
    else break;
    d.setDate(d.getDate() - 1);
  }
  return streak;
}

function getOverallStreak() {
  if (state.habits.length === 0) return 0;
  let streak = 0;
  const d = new Date();
  while (true) {
    const ds = dateStr(d);
    const dueHabits = state.habits.filter(h => {
      const hd = new Date(ds);
      const dow = hd.getDay();
      if (h.freq === 'Daily') return true;
      if (h.freq === 'Weekdays') return dow >= 1 && dow <= 5;
      if (h.freq === 'Weekends') return dow === 0 || dow === 6;
      if (h.freq === 'Custom') return h.days.includes(dow);
      return true;
    });
    if (dueHabits.length === 0) { d.setDate(d.getDate() - 1); if (streak > 100) break; continue; }

    const allDone = dueHabits.every(h => ((state.completions[ds] || {})[h.id] || 0) >= h.count);
    if (allDone) streak++;
    else break;
    d.setDate(d.getDate() - 1);
    if (streak > 365) break;
  }
  return streak;
}

function getMaxStreak(s = state) {
  return getOverallStreak();
}

function getBestStreak() {
  return getOverallStreak();
}

function getTotalCompletions(s = state) {
  let total = 0;
  Object.values(s.completions).forEach(day => {
    Object.values(day).forEach(v => { total += v; });
  });
  return total;
}

function hasPerfectWeek(s = state) {
  // Check last 7 days
  for (let i = 0; i < 7; i++) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const ds = dateStr(d);
    const dow = d.getDay();
    const due = s.habits.filter(h => {
      if (h.freq === 'Daily') return true;
      if (h.freq === 'Weekdays') return dow >= 1 && dow <= 5;
      if (h.freq === 'Weekends') return dow === 0 || dow === 6;
      if (h.freq === 'Custom') return h.days.includes(dow);
      return true;
    });
    if (due.length === 0) continue;
    if (!due.every(h => ((s.completions[ds] || {})[h.id] || 0) >= h.count)) return false;
  }
  return true;
}

function getTodayRate() {
  const due = state.habits.filter(h => isHabitDueToday(h));
  if (due.length === 0) return 0;
  const done = due.filter(h => getTodayCompletions(h.id) >= h.count).length;
  return Math.round((done / due.length) * 100);
}

// ════════════════════════════════════════════════
// RENDER DASHBOARD
// ════════════════════════════════════════════════
function renderDashboard() {
  // Stats
  const streak = getOverallStreak();
  const due = state.habits.filter(h => isHabitDueToday(h));
  const done = due.filter(h => getTodayCompletions(h.id) >= h.count);

  $('statStreak').textContent = streak;
  $('statToday').textContent = `${done.length}/${due.length}`;
  $('statRate').textContent = getTodayRate() + '%';
  $('statBest').textContent = getBestStreak();
  $('sidebarStreak').textContent = `🔥 ${streak} day streak`;

  // Today badge
  const remaining = due.length - done.length;
  $('todayBadge').textContent = remaining > 0 ? `${remaining} left` : '✅ All done!';

  // Today habit list
  const list = $('todayHabitList');
  list.innerHTML = '';

  if (due.length === 0) {
    list.innerHTML = `<div class="empty-state"><div class="empty-icon">🌱</div><p>No habits scheduled for today. Add one!</p></div>`;
  } else {
    due.forEach((habit, i) => {
      const count = getTodayCompletions(habit.id);
      const isComplete = count >= habit.count;
      const pct = Math.round((count / habit.count) * 100);
      const item = document.createElement('div');
      item.className = 'habit-item glass';
      item.style.setProperty('--habit-color', habit.color);
      item.style.animationDelay = `${i * 0.06}s`;
      item.innerHTML = `
        <div class="habit-emoji">${habit.emoji}</div>
        <div class="habit-info">
          <div class="habit-name">${habit.name}</div>
          <div class="habit-meta">${habit.category} · ${habit.freq}${habit.time ? ' · ⏰ ' + habit.time : ''}</div>
        </div>
        <div class="habit-progress-wrap">
          <div class="habit-progress-bar">
            <div class="habit-progress-fill" style="width:${pct}%"></div>
          </div>
          <div class="habit-count">${count}/${habit.count}</div>
        </div>
        <button class="check-btn ${isComplete ? 'done' : ''}" data-id="${habit.id}" title="${isComplete ? 'Completed!' : 'Mark done'}">
          <svg viewBox="0 0 24 24"><polyline points="20 6 9 17 4 12"/></svg>
        </button>
      `;
      list.appendChild(item);
    });

    list.querySelectorAll('.check-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        completeHabit(btn.dataset.id);
      });
    });
  }

  // Week chart
  renderWeekChart();
}

function renderWeekChart() {
  const chart = $('weekChart');
  chart.innerHTML = '';
  const dayNames = ['Su','Mo','Tu','We','Th','Fr','Sa'];
  const todayDow = new Date().getDay();

  for (let i = 6; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const ds = dateStr(d);
    const dow = d.getDay();
    const isToday = i === 0;

    const due = state.habits.filter(h => {
      if (h.freq === 'Daily') return true;
      if (h.freq === 'Weekdays') return dow >= 1 && dow <= 5;
      if (h.freq === 'Weekends') return dow === 0 || dow === 6;
      if (h.freq === 'Custom') return h.days.includes(dow);
      return true;
    });

    let pct = 0;
    if (due.length > 0) {
      const done = due.filter(h => ((state.completions[ds] || {})[h.id] || 0) >= h.count).length;
      pct = Math.round((done / due.length) * 100);
    }

    const wrap = document.createElement('div');
    wrap.className = 'week-bar-wrap';
    wrap.innerHTML = `
      <div class="week-bar-pct">${due.length > 0 ? pct + '%' : ''}</div>
      <div class="week-bar-outer${isToday ? ' today' : ''}">
        <div class="week-bar-inner" style="height:${pct}%"></div>
      </div>
      <div class="week-bar-label">${dayNames[dow]}</div>
    `;
    chart.appendChild(wrap);
  }
}

// ════════════════════════════════════════════════
// RENDER ALL HABITS
// ════════════════════════════════════════════════
function renderAllHabits() {
  const grid = $('allHabitGrid');
  const filter = document.querySelector('.filter-tab.active')?.dataset.filter || 'all';
  const search = $('habitSearch').value.toLowerCase();

  let habits = state.habits.filter(h => {
    if (filter === 'daily' && h.freq !== 'Daily') return false;
    if (filter === 'weekly' && !['Weekdays','Weekends','Custom'].includes(h.freq)) return false;
    if (search && !h.name.toLowerCase().includes(search)) return false;
    return true;
  });

  grid.innerHTML = '';

  if (habits.length === 0) {
    grid.innerHTML = `<div class="empty-state"><div class="empty-icon">📋</div><p>No habits found. Create some!</p></div>`;
    return;
  }

  habits.forEach((habit, i) => {
    const streak = getHabitStreak(habit.id);
    const card = document.createElement('div');
    card.className = 'habit-card glass';
    card.style.setProperty('--habit-color', habit.color);
    card.style.animationDelay = `${i * 0.05}s`;

    // completion rate (last 30 days)
    let comp = 0, total = 0;
    for (let d = 0; d < 30; d++) {
      const dd = new Date(); dd.setDate(dd.getDate() - d);
      const ds = dateStr(dd);
      const dow = dd.getDay();
      let due = false;
      if (habit.freq === 'Daily') due = true;
      else if (habit.freq === 'Weekdays') due = dow >= 1 && dow <= 5;
      else if (habit.freq === 'Weekends') due = dow === 0 || dow === 6;
      else if (habit.freq === 'Custom') due = habit.days.includes(dow);
      if (due) { total++; if (((state.completions[ds] || {})[habit.id] || 0) >= habit.count) comp++; }
    }
    const rate = total > 0 ? Math.round((comp / total) * 100) : 0;

    card.innerHTML = `
      <div class="habit-card-actions">
        <button class="card-action-btn edit-btn" title="Edit">✏️</button>
        <button class="card-action-btn del-btn" title="Delete">🗑️</button>
      </div>
      <div class="habit-card-header">
        <div class="habit-card-emoji" style="background:linear-gradient(135deg,${habit.color},${habit.color2})">${habit.emoji}</div>
        <div>
          <div class="habit-card-name">${habit.name}</div>
          <span class="habit-card-cat">${habit.category}</span>
        </div>
      </div>
      <div class="habit-card-streak">
        <span class="streak-fire">🔥</span>
        <span>${streak} day streak</span>
        <span style="margin-left:auto;font-size:11px;font-family:var(--font-mono)">${rate}%</span>
      </div>
      <div class="habit-card-bar">
        <div class="habit-card-bar-fill" style="width:${rate}%"></div>
      </div>
    `;

    card.querySelector('.edit-btn').addEventListener('click', (e) => { e.stopPropagation(); openModal(habit); });
    card.querySelector('.del-btn').addEventListener('click', (e) => { e.stopPropagation(); deleteHabit(habit.id); });
    grid.appendChild(card);
  });

  // Setup search & filter
  $('habitSearch').oninput = renderAllHabits;
  document.querySelectorAll('#habitFilter .filter-tab').forEach(btn => {
    btn.onclick = () => {
      document.querySelectorAll('#habitFilter .filter-tab').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      renderAllHabits();
    };
  });
}

// ════════════════════════════════════════════════
// ANALYTICS
// ════════════════════════════════════════════════
let lineChartInst = null;
let donutChartInst = null;

function renderAnalytics() {
  renderLineChart();
  renderDonutChart();
  renderTopHabits();
  renderHeatmap();
}

function renderLineChart() {
  const canvas = $('lineChart');
  if (!canvas) return;

  const labels = [];
  const data = [];

  for (let i = 29; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const ds = dateStr(d);
    const dow = d.getDay();
    labels.push(i % 5 === 0 ? ds.slice(5) : '');

    const due = state.habits.filter(h => {
      if (h.freq === 'Daily') return true;
      if (h.freq === 'Weekdays') return dow >= 1 && dow <= 5;
      if (h.freq === 'Weekends') return dow === 0 || dow === 6;
      if (h.freq === 'Custom') return h.days.includes(dow);
      return true;
    });

    if (due.length === 0) { data.push(null); return; }
    const done = due.filter(h => ((state.completions[ds] || {})[h.id] || 0) >= h.count).length;
    data.push(Math.round((done / due.length) * 100));
  }

  drawLineChart(canvas, labels, data);
}

function drawLineChart(canvas, labels, data) {
  const ctx = canvas.getContext('2d');
  const w = canvas.offsetWidth || 600; const h = 200;
  canvas.width = w; canvas.height = h;

  const pad = { t: 20, r: 20, b: 30, l: 40 };
  const cw = w - pad.l - pad.r;
  const ch = h - pad.t - pad.b;

  ctx.clearRect(0, 0, w, h);

  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  const textColor = isDark ? 'rgba(255,255,255,.4)' : 'rgba(0,0,0,.3)';
  const gridColor = isDark ? 'rgba(255,255,255,.06)' : 'rgba(0,0,0,.05)';

  // Grid lines
  [0, 25, 50, 75, 100].forEach(v => {
    const y = pad.t + ch - (v / 100) * ch;
    ctx.strokeStyle = gridColor; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(pad.l, y); ctx.lineTo(pad.l + cw, y); ctx.stroke();
    ctx.fillStyle = textColor; ctx.font = '11px Space Mono, monospace';
    ctx.fillText(v + '%', 2, y + 4);
  });

  const validData = data.filter(d => d !== null);
  if (validData.length === 0) return;

  const pts = data.map((d, i) => ({
    x: pad.l + (i / (data.length - 1)) * cw,
    y: d !== null ? pad.t + ch - (d / 100) * ch : null
  }));

  // Gradient fill
  const grad = ctx.createLinearGradient(0, pad.t, 0, pad.t + ch);
  grad.addColorStop(0, 'rgba(108,99,255,.25)');
  grad.addColorStop(1, 'rgba(108,99,255,.01)');

  ctx.beginPath();
  let started = false;
  pts.forEach(p => {
    if (p.y === null) return;
    if (!started) { ctx.moveTo(p.x, p.y); started = true; }
    else ctx.lineTo(p.x, p.y);
  });
  const lastValid = pts.filter(p => p.y !== null).pop();
  const firstValid = pts.filter(p => p.y !== null)[0];
  if (lastValid && firstValid) {
    ctx.lineTo(lastValid.x, pad.t + ch);
    ctx.lineTo(firstValid.x, pad.t + ch);
    ctx.closePath(); ctx.fillStyle = grad; ctx.fill();
  }

  // Line
  const lineGrad = ctx.createLinearGradient(pad.l, 0, pad.l + cw, 0);
  lineGrad.addColorStop(0, '#6C63FF');
  lineGrad.addColorStop(1, '#3ECFCF');
  ctx.beginPath(); started = false;
  pts.forEach(p => {
    if (p.y === null) return;
    if (!started) { ctx.moveTo(p.x, p.y); started = true; }
    else ctx.lineTo(p.x, p.y);
  });
  ctx.strokeStyle = lineGrad; ctx.lineWidth = 2.5; ctx.lineJoin = 'round'; ctx.stroke();

  // Dots
  pts.forEach(p => {
    if (p.y === null) return;
    ctx.beginPath(); ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
    ctx.fillStyle = '#6C63FF'; ctx.fill();
  });

  // X labels
  labels.forEach((lbl, i) => {
    if (!lbl) return;
    const x = pad.l + (i / (data.length - 1)) * cw;
    ctx.fillStyle = textColor; ctx.font = '10px Space Mono, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(lbl, x, h - 4);
  });
}

function renderDonutChart() {
  const canvas = $('donutChart');
  if (!canvas) return;

  const catCounts = {};
  state.habits.forEach(h => { catCounts[h.category] = (catCounts[h.category] || 0) + 1; });

  if (Object.keys(catCounts).length === 0) {
    const ctx = canvas.getContext('2d');
    canvas.width = 200; canvas.height = 200;
    ctx.clearRect(0, 0, 200, 200);
    ctx.fillStyle = 'rgba(0,0,0,.2)'; ctx.font = '14px DM Sans'; ctx.textAlign = 'center';
    ctx.fillText('No habits yet', 100, 105);
    return;
  }

  const cats = Object.keys(catCounts);
  const vals = cats.map(c => catCounts[c]);
  const total = vals.reduce((a, b) => a + b, 0);
  const colors = ['#6C63FF','#3ECFCF','#f472b6','#fbbf24','#22c55e','#f43f5e','#8b5cf6','#0ea5e9'];

  const w = canvas.offsetWidth || 200; const h = 200;
  canvas.width = w; canvas.height = h;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, w, h);

  const cx = w / 2, cy = h / 2, r = Math.min(cx, cy) - 16, innerR = r * 0.55;
  let startAngle = -Math.PI / 2;

  vals.forEach((v, i) => {
    const slice = (v / total) * 2 * Math.PI;
    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, startAngle, startAngle + slice);
    ctx.closePath();
    ctx.fillStyle = colors[i % colors.length];
    ctx.fill();
    ctx.strokeStyle = 'var(--bg)'; ctx.lineWidth = 2; ctx.stroke();
    startAngle += slice;
  });

  // Inner circle
  ctx.beginPath(); ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
  const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
  ctx.fillStyle = isDark ? '#17172a' : '#f7f8fc'; ctx.fill();
  ctx.fillStyle = isDark ? 'rgba(255,255,255,.7)' : 'rgba(0,0,0,.7)';
  ctx.font = 'bold 20px DM Sans'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(total, cx, cy - 8);
  ctx.font = '11px DM Sans';
  ctx.fillStyle = isDark ? 'rgba(255,255,255,.4)' : 'rgba(0,0,0,.4)';
  ctx.fillText('habits', cx, cy + 10);
}

function renderTopHabits() {
  const wrap = $('topHabits');
  wrap.innerHTML = '';

  if (state.habits.length === 0) {
    wrap.innerHTML = '<p style="font-size:14px;color:var(--text3)">No data yet</p>';
    return;
  }

  const ranked = state.habits.map(h => {
    let comp = 0, total = 0;
    for (let d = 0; d < 30; d++) {
      const dd = new Date(); dd.setDate(dd.getDate() - d);
      const ds = dateStr(dd);
      const dow = dd.getDay();
      let due = false;
      if (h.freq === 'Daily') due = true;
      else if (h.freq === 'Weekdays') due = dow >= 1 && dow <= 5;
      else if (h.freq === 'Weekends') due = dow === 0 || dow === 6;
      else if (h.freq === 'Custom') due = h.days.includes(dow);
      if (due) { total++; if (((state.completions[ds] || {})[h.id] || 0) >= h.count) comp++; }
    }
    return { habit: h, rate: total > 0 ? Math.round((comp / total) * 100) : 0 };
  }).sort((a, b) => b.rate - a.rate).slice(0, 5);

  ranked.forEach(({ habit, rate }, i) => {
    const row = document.createElement('div');
    row.className = 'top-habit-row';
    row.innerHTML = `
      <span class="top-habit-rank">#${i + 1}</span>
      <span>${habit.emoji}</span>
      <span style="flex:1;font-size:13px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${habit.name}</span>
      <div class="top-habit-bar-wrap"><div class="top-habit-bar-fill" style="width:${rate}%"></div></div>
      <span class="top-habit-pct">${rate}%</span>
    `;
    wrap.appendChild(row);
  });
}

function renderHeatmap() {
  const wrap = $('heatmap');
  wrap.innerHTML = '';

  for (let i = 89; i >= 0; i--) {
    const d = new Date(); d.setDate(d.getDate() - i);
    const ds = dateStr(d);
    const dow = d.getDay();

    const due = state.habits.filter(h => {
      if (h.freq === 'Daily') return true;
      if (h.freq === 'Weekdays') return dow >= 1 && dow <= 5;
      if (h.freq === 'Weekends') return dow === 0 || dow === 6;
      if (h.freq === 'Custom') return h.days.includes(dow);
      return true;
    });

    let level = 0;
    if (due.length > 0) {
      const done = due.filter(h => ((state.completions[ds] || {})[h.id] || 0) >= h.count).length;
      const pct = done / due.length;
      if (pct > 0) level = pct >= 1 ? 4 : pct >= .66 ? 3 : pct >= .33 ? 2 : 1;
    }

    const cell = document.createElement('div');
    cell.className = `heat-cell heat-${level}`;
    cell.dataset.tip = `${ds}: ${level > 0 ? ['','Low','Mid','High','Full'][level] : 'None'}`;
    wrap.appendChild(cell);
  }
}

// ════════════════════════════════════════════════
// CALENDAR
// ════════════════════════════════════════════════
let calYear = new Date().getFullYear();
let calMonth = new Date().getMonth();

function renderCalendar() {
  $('calMonthLabel').textContent = new Date(calYear, calMonth, 1).toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  const wrap = $('calendarWrap');
  wrap.innerHTML = '';

  const grid = document.createElement('div');
  grid.className = 'cal-grid';

  ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].forEach(d => {
    const hdr = document.createElement('div');
    hdr.className = 'cal-day-header'; hdr.textContent = d;
    grid.appendChild(hdr);
  });

  const firstDay = new Date(calYear, calMonth, 1).getDay();
  const daysInMonth = new Date(calYear, calMonth + 1, 0).getDate();
  const todayStr = today();

  for (let i = 0; i < firstDay; i++) {
    const empty = document.createElement('div');
    empty.className = 'cal-day empty';
    grid.appendChild(empty);
  }

  for (let d = 1; d <= daysInMonth; d++) {
    const ds = `${calYear}-${String(calMonth + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
    const isToday = ds === todayStr;
    const hasData = Object.keys(state.completions[ds] || {}).length > 0;

    const cell = document.createElement('div');
    cell.className = `cal-day${isToday ? ' today' : ''}${hasData ? ' has-data' : ''}`;
    cell.textContent = d;
    cell.addEventListener('click', () => showCalDetail(ds));
    grid.appendChild(cell);
  }

  wrap.appendChild(grid);

  $('calPrev').onclick = () => {
    calMonth--; if (calMonth < 0) { calMonth = 11; calYear--; }
    renderCalendar();
  };
  $('calNext').onclick = () => {
    calMonth++; if (calMonth > 11) { calMonth = 0; calYear++; }
    renderCalendar();
  };
}

function showCalDetail(ds) {
  const detail = $('calDetail');
  detail.style.display = '';
  $('calDetailDate').textContent = new Date(ds + 'T12:00:00').toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });

  const list = $('calDetailHabits');
  list.innerHTML = '';

  if (state.habits.length === 0) {
    list.innerHTML = '<p style="font-size:14px;color:var(--text3)">No habits tracked</p>';
    return;
  }

  state.habits.forEach(h => {
    const comp = (state.completions[ds] || {})[h.id] || 0;
    const done = comp >= h.count;
    const row = document.createElement('div');
    row.className = 'cal-habit-item';
    row.innerHTML = `
      <div class="cal-check ${done ? 'done' : 'miss'}">${done ? '✓' : '○'}</div>
      <span>${h.emoji} ${h.name}</span>
      <span style="margin-left:auto;font-size:12px;color:var(--text3);font-family:var(--font-mono)">${comp}/${h.count}</span>
    `;
    list.appendChild(row);
  });
}

// ════════════════════════════════════════════════
// ACHIEVEMENTS
// ════════════════════════════════════════════════
function checkAchievements() {
  let newOnes = [];
  ACHIEVEMENTS_DEF.forEach(a => {
    const wasUnlocked = state.achievements[a.id];
    const nowUnlocked = a.check(state);
    if (nowUnlocked && !wasUnlocked) {
      state.achievements[a.id] = { unlockedAt: today(), new: true };
      newOnes.push(a);
    }
  });
  if (newOnes.length) {
    saveState();
    newOnes.forEach(a => {
      setTimeout(() => {
        showToast(`🏆 Achievement: ${a.name}!`, 'success');
        triggerConfetti();
      }, 500);
    });
  }
}

function renderAchievements() {
  const grid = $('achievementsGrid');
  grid.innerHTML = '';

  ACHIEVEMENTS_DEF.forEach((a, i) => {
    const unlocked = state.achievements[a.id];
    const card = document.createElement('div');
    card.className = `achievement-card glass${unlocked ? '' : ' locked'}`;
    card.style.animationDelay = `${i * 0.04}s`;
    card.innerHTML = `
      ${unlocked?.new ? '<div class="achievement-badge new">NEW</div>' : ''}
      ${unlocked && !unlocked.new ? '<div class="achievement-badge">✓</div>' : ''}
      <div class="achievement-icon">${a.icon}</div>
      <div class="achievement-name">${a.name}</div>
      <div class="achievement-desc">${a.desc}</div>
      ${unlocked ? `<div style="font-size:11px;color:var(--text3);margin-top:8px">Unlocked ${unlocked.unlockedAt}</div>` : ''}
    `;
    grid.appendChild(card);
    if (unlocked?.new) {
      setTimeout(() => { state.achievements[a.id].new = false; saveState(); }, 3000);
    }
  });
}

// ════════════════════════════════════════════════
// UI UTILITIES
// ════════════════════════════════════════════════
function renderDate() {
  const now = new Date();
  const hour = now.getHours();
  const greet = hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
  $('greetingText').textContent = `${greet}, ${state.settings.name} 👋`;
  $('greetingDate').textContent = now.toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
}

function setQuote() {
  const q = QUOTES[Math.floor(Math.random() * QUOTES.length)];
  $('quoteText').textContent = `"${q.text}"`;
  $('quoteAuthor').textContent = `— ${q.author}`;
  if (!state.settings.quotes) $('quoteCard').style.display = 'none';
}

// ─── Toast ───
function showToast(msg, type = '') {
  const container = $('toastContainer');
  const toast = document.createElement('div');
  toast.className = `toast ${type}`;
  toast.textContent = msg;
  container.appendChild(toast);
  setTimeout(() => {
    toast.classList.add('out');
    setTimeout(() => toast.remove(), 400);
  }, 3000);
}

// ─── Confetti ───
function triggerConfetti() {
  if (!state.settings.animations) return;
  const canvas = $('confettiCanvas');
  const ctx = canvas.getContext('2d');
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;

  const pieces = Array.from({ length: 80 }, () => ({
    x: Math.random() * canvas.width,
    y: -10,
    w: Math.random() * 10 + 4,
    h: Math.random() * 6 + 3,
    color: ['#6C63FF','#3ECFCF','#f472b6','#fbbf24','#22c55e','#f43f5e'][Math.floor(Math.random() * 6)],
    vx: (Math.random() - .5) * 4,
    vy: Math.random() * 3 + 2,
    rot: Math.random() * 360,
    rotv: (Math.random() - .5) * 6,
    life: 1
  }));

  let frame;
  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    let alive = false;
    pieces.forEach(p => {
      p.x += p.vx; p.y += p.vy; p.rot += p.rotv; p.life -= 0.012;
      if (p.y < canvas.height && p.life > 0) alive = true;
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.life);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot * Math.PI / 180);
      ctx.fillStyle = p.color;
      ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
      ctx.restore();
    });
    if (alive) frame = requestAnimationFrame(draw);
    else ctx.clearRect(0, 0, canvas.width, canvas.height);
  }
  if (frame) cancelAnimationFrame(frame);
  draw();
}

// ─── Sound ───
function playSound(type) {
  if (!state.settings.sound) return;
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.connect(g); g.connect(ctx.destination);
    if (type === 'complete') {
      o.frequency.setValueAtTime(523, ctx.currentTime);
      o.frequency.setValueAtTime(659, ctx.currentTime + 0.1);
      o.frequency.setValueAtTime(784, ctx.currentTime + 0.2);
    } else if (type === 'create') {
      o.frequency.setValueAtTime(440, ctx.currentTime);
      o.frequency.setValueAtTime(550, ctx.currentTime + 0.15);
    } else {
      o.frequency.setValueAtTime(440, ctx.currentTime);
    }
    g.gain.setValueAtTime(.15, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + .4);
    o.start(); o.stop(ctx.currentTime + .4);
  } catch(e) {}
}

// ════════════════════════════════════════════════
// EXPORT / IMPORT
// ════════════════════════════════════════════════
function exportData() {
  const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = `habitgenius-backup-${today()}.json`;
  a.click(); URL.revokeObjectURL(url);
  showToast('📤 Data exported!', 'success');
}

function importData(e) {
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (ev) => {
    try {
      const data = JSON.parse(ev.target.result);
      if (!data.habits || !Array.isArray(data.habits)) throw new Error('Invalid format');
      state = { ...DEFAULT_STATE, ...data };
      saveState();
      location.reload();
    } catch {
      showToast('❌ Invalid backup file', 'error');
    }
  };
  reader.readAsText(file);
  e.target.value = '';
}

// ════════════════════════════════════════════════
// RESIZE
// ════════════════════════════════════════════════
let resizeTimer;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    if ($('page-analytics').classList.contains('active')) renderAnalytics();
  }, 200);
});

// ════════════════════════════════════════════════
// KEYBOARD SHORTCUTS
// ════════════════════════════════════════════════
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') closeModal();
  if ((e.ctrlKey || e.metaKey) && e.key === 'k') { e.preventDefault(); openModal(); }
});