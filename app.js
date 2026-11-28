const MODULES = [
  { id: 'lugat', icon: '📖', title: '1. Lug‘at' },
  { id: 'tarjima', icon: '🔄', title: '2. Tarjima' },
  { id: 'mashqlar', icon: '✏️', title: '3. Mashqlar' },
  { id: 'tinglash', icon: '🎧', title: '4. Tinglash' },
  { id: 'gapirish', icon: '🎙️', title: '5. Gapirish' },
  { id: 'kitaba', icon: '✍️', title: '6. Kitaba' },
  { id: 'grammatika', icon: '📐', title: '7. Grammatika' },
  { id: 'sozlamalar', icon: '⚙️', title: 'Sozlamalar (AI)' }
];

const AI_LABELS = {
  cloudflare: 'AI: Cloudflare AI',
  gemini: 'AI: Gemini AI',
  cohere: 'AI: Cohere AI',
  openrouter: 'AI: OpenRouter AI'
};

const appState = JSON.parse(localStorage.getItem('arab_app_v2')) || {
  activeTab: 'sozlamalar',
  activeAI: localStorage.getItem('arab_active_ai') || 'cloudflare',
  books: [
    { id: 'b1', name: "Miftahul A'rob", lessons: ['1-dars'] },
    { id: 'b2', name: 'Bosqichli Arab Tili', lessons: ['1-dars'] },
    { id: 'b3', name: 'Mabdaul Qiroat', lessons: ['1-dars'] }
  ],
  selectedBook: 'b1',
  selectedLesson: '1-dars'
};

function saveAppState() {
  localStorage.setItem('arab_app_v2', JSON.stringify(appState));
}

function updateBadge() {
  const badge = document.getElementById('aiStatusBadge');
  if (badge) {
    badge.textContent = AI_LABELS[appState.activeAI] || AI_LABELS.cloudflare;
  }
}

function initBooksAndLessons() {
  const bookSel = document.getElementById('bookSelect');
  const lessonSel = document.getElementById('lessonSelect');
  const lessonLabel = document.getElementById('selectedLessonLabel');
  const addBtn = document.getElementById('addGlobalLessonBtn');

  if (!bookSel || !lessonSel) return;

  bookSel.innerHTML = appState.books
    .map((b) => `<option value="${b.id}" ${b.id === appState.selectedBook ? 'selected' : ''}>${b.name}</option>`)
    .join('');

  const curBook = appState.books.find((b) => b.id === appState.selectedBook) || appState.books[0];
  lessonSel.innerHTML = curBook.lessons
    .map((l) => `<option value="${l}" ${l === appState.selectedLesson ? 'selected' : ''}>${l}</option>`)
    .join('');

  if (lessonLabel) {
    lessonLabel.textContent = appState.selectedLesson;
  }

  bookSel.onchange = (e) => {
    appState.selectedBook = e.target.value;
    const nextBook = appState.books.find((b) => b.id === appState.selectedBook) || appState.books[0];
    appState.selectedLesson = nextBook.lessons[0] || '1-dars';
    saveAppState();
    initBooksAndLessons();
  };

  lessonSel.onchange = (e) => {
    appState.selectedLesson = e.target.value;
    if (lessonLabel) lessonLabel.textContent = appState.selectedLesson;
    saveAppState();
  };

  if (addBtn) {
    addBtn.onclick = () => {
      const name = prompt('Yangi dars nomini kiriting (masalan: 4-dars):');
      if (!name || !name.trim()) return;
      const cleanName = name.trim();
      const targetBook = appState.books.find((b) => b.id === appState.selectedBook) || appState.books[0];
      if (!targetBook.lessons.includes(cleanName)) {
        targetBook.lessons.push(cleanName);
      }
      appState.selectedLesson = cleanName;
      saveAppState();
      initBooksAndLessons();
    };
  }
}

updateBadge();
initBooksAndLessons();
