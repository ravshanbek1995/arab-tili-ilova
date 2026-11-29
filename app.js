const MODULES = [
  { id: 'lugat', icon: '📖', title: '1. Lug‘at' },
  { id: 'tarjima', icon: '🔄', title: '2. Tarjima' },
  { id: 'mashq', icon: '✏️', title: '3. Mashqlar' },
  { id: 'tinglash', icon: '🎧', title: '4. Tinglash' },
  { id: 'gapirish', icon: '🎙️', title: '5. Gapirish' },
  { id: 'kitaba', icon: '✍️', title: '6. Kitaba' },
  { id: 'grammatika', icon: '📐', title: '7. Grammatika' },
  { id: 'sozlamalar', icon: '⚙️', title: 'Sozlamalar (AI)' }
];

const state = JSON.parse(localStorage.getItem('arab_app_v1')) || {
  activeTab: 'lugat',
  activeAI: 'gemini',
  keys: { gemini: '', github: '', openrouter: '' },
  books: [
    { id: 'b1', name: 'Miftahul A’rob', lessons: ['1-dars'] },
    { id: 'b2', name: 'Mabdaul Qiroat', lessons: ['1-dars'] }
  ],
  selectedBook: 'b1',
  selectedLesson: '1-dars'
};

function saveState() {
  localStorage.setItem('arab_app_v1', JSON.stringify(state));
}

function renderSidebar() {
  const bookSel = document.getElementById('bookSelect');
  const lessonSel = document.getElementById('lessonSelect');
  bookSel.innerHTML = state.books.map(b =>
    `<option value="${b.id}" ${b.id === state.selectedBook ? 'selected' : ''}>${b.name}</option>`
  ).join('');

  const curBook = state.books.find(b => b.id === state.selectedBook) || state.books[0];
  lessonSel.innerHTML = curBook.lessons.map(l =>
    `<option value="${l}" ${l === state.selectedLesson ? 'selected' : ''}>${l}</option>`
  ).join('');

  document.getElementById('menu').innerHTML = MODULES.map(m => `
    <button class="nav-btn ${m.id === state.activeTab ? 'active' : ''}" onclick="openTab('${m.id}')">
      ${m.icon} ${m.title}
    </button>
  `).join('');

  const aiNames = { gemini: 'Gemini', github: 'GitHub (GPT)', openrouter: 'OpenRouter' };
  document.getElementById('aiBadge').textContent = 'AI: ' + aiNames[state.activeAI];
}

function openTab(id) {
  state.activeTab = id;
  saveState();
  document.querySelector('.sidebar').classList.remove('open');
  renderSidebar();
  renderWorkspace();
}

function renderWorkspace() {
  const mod = MODULES.find(m => m.id === state.activeTab);
  document.getElementById('pageTitle').textContent = mod.title;
  const ws = document.getElementById('workspace');

  if (state.activeTab === 'sozlamalar') {
    ws.innerHTML = `
      <div class="card">
        <h3>Bepul AI ulanishlari</h3><br>
        <div class="field">
          <label>Faol AI tanlash:</label>
          <select id="aiSelect">
            <option value="gemini" ${state.activeAI === 'gemini' ? 'selected' : ''}>1. Google Gemini (bepul)</option>
            <option value="github" ${state.activeAI === 'github' ? 'selected' : ''}>2. GitHub Models — GPT-4o (bepul)</option>
            <option value="openrouter" ${state.activeAI === 'openrouter' ? 'selected' : ''}>3. OpenRouter — DeepSeek/Qwen (bepul)</option>
          </select>
        </div>
        <div class="field">
          <label>Gemini API kalit:</label>
          <input id="keyGemini" type="password" value="${state.keys.gemini}" placeholder="AIza...">
        </div>
        <div class="field">
          <label>GitHub Token:</label>
          <input id="keyGithub" type="password" value="${state.keys.github}" placeholder="ghp_...">
        </div>
        <div class="field">
          <label>OpenRouter API kalit:</label>
          <input id="keyOpenrouter" type="password" value="${state.keys.openrouter}" placeholder="sk-or-...">
        </div>
        <button class="btn" onclick="saveAISettings(true)">Saqlash</button>
        <button class="btn" style="background:#0369a1;margin-left:8px" onclick="testAI()">AI ni tekshirish</button>
        <div id="aiTestResult" style="margin-top:12px"></div>
      </div>`;
    return;
  }

  ws.innerHTML = `
    <div class="card">
      <h3>${mod.icon} ${mod.title}</h3>
      <p style="margin-top:8px;color:#64748b">
        Tanlangan dars: <b>${state.selectedLesson}</b>. Keyingi qadamda bu bo‘limni ishga tushiramiz.
      </p>
    </div>`;
}

function saveAISettings(showAlert = true) {
  state.activeAI = document.getElementById('aiSelect').value;
  state.keys.gemini = document.getElementById('keyGemini').value.trim();
  state.keys.github = document.getElementById('keyGithub').value.trim();
  state.keys.openrouter = document.getElementById('keyOpenrouter').value.trim();
  saveState();
  renderSidebar();
  if (showAlert) alert('AI sozlamalari saqlandi!');
}

async function testAI() {
  saveAISettings(false);
  const box = document.getElementById('aiTestResult');
  box.textContent = 'Tekshirilmoqda...';
  try {
    const javob = await askAI('Menga qisqa qilib arabcha salom ber va o‘zbekcha ma’nosini yoz.');
    box.innerHTML = `<div style="padding:10px;background:#ecfdf5;border-radius:8px">${javob}</div>`;
  } catch (err) {
    box.innerHTML = `<div style="padding:10px;background:#fef2f2;color:#b91c1c;border-radius:8px">Xato: ${err.message}</div>`;
  }
}

document.getElementById('bookSelect').onchange = e => {
  state.selectedBook = e.target.value;
  state.selectedLesson = state.books.find(b => b.id === state.selectedBook).lessons[0];
  saveState(); renderSidebar(); renderWorkspace();
};

document.getElementById('lessonSelect').onchange = e => {
  state.selectedLesson = e.target.value;
  saveState(); renderWorkspace();
};

document.getElementById('addLessonBtn').onclick = () => {
  const name = prompt('Yangi dars nomi (masalan: 2-dars):');
  if (!name) return;
  const curBook = state.books.find(b => b.id === state.selectedBook);
  curBook.lessons.push(name.trim());
  state.selectedLesson = name.trim();
  saveState(); renderSidebar(); renderWorkspace();
};

document.getElementById('menuToggle').onclick = () => {
  document.querySelector('.sidebar').classList.toggle('open');
};

renderSidebar();
renderWorkspace();
