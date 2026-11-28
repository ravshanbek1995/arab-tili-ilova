(function setupCustomBooksAndLessons() {
  function initSidebar() {
    var bookSel = document.getElementById('bookSelect');
    var lessonSel = document.getElementById('lessonSelect');
    var addLessonBtn = document.getElementById('addGlobalLessonBtn');
    if (!bookSel || !lessonSel || !addLessonBtn || bookSel.dataset.customInit) return;
    bookSel.dataset.customInit = '1';

    var stored = null;
    try {
      stored = JSON.parse(localStorage.getItem('arab_books_map') || 'null');
    } catch (e) {}

    if (!stored || typeof stored !== 'object' || !Object.keys(stored).length) {
      stored = { 'Arab tili': ['1-dars'] };
    }

    var activeBook = localStorage.getItem('arab_active_book') || Object.keys(stored)[0] || 'Arab tili';
    if (!stored[activeBook]) activeBook = Object.keys(stored)[0];

    function saveBooks() {
      localStorage.setItem('arab_books_map', JSON.stringify(stored));
      localStorage.setItem('arab_active_book', bookSel.value);
      localStorage.setItem('arab_active_lesson', lessonSel.value);
      var bLbl = document.getElementById('selectedBookLabel');
      var lLbl = document.getElementById('selectedLessonLabel');
      if (bLbl) bLbl.textContent = bookSel.value;
      if (lLbl) lLbl.textContent = lessonSel.value;
    }

    function renderLessons(bookName, preferredLesson) {
      var list = stored[bookName] && stored[bookName].length ? stored[bookName] : ['1-dars'];
      stored[bookName] = list;
      lessonSel.innerHTML = '';
      list.forEach(function (lName) {
        var opt = document.createElement('option');
        opt.value = lName;
        opt.textContent = lName;
        lessonSel.appendChild(opt);
      });
      lessonSel.value = (preferredLesson && list.indexOf(preferredLesson) !== -1) ? preferredLesson : list[0];
      saveBooks();
    }

    function renderBooks(selectedBook) {
      bookSel.innerHTML = '';
      Object.keys(stored).forEach(function (bName) {
        var opt = document.createElement('option');
        opt.value = bName;
        opt.textContent = bName;
        bookSel.appendChild(opt);
      });
      bookSel.value = selectedBook;
      renderLessons(selectedBook, localStorage.getItem('arab_active_lesson'));
    }

    // "+ Yangi kitob" va "+ Yangi dars" tugmalarini yonma-yon joylashtirish
    if (!document.getElementById('addGlobalBookBtn')) {
      var row = document.createElement('div');
      row.style.cssText = 'display:flex;gap:6px;width:100%;';

      var addBookBtn = document.createElement('button');
      addBookBtn.type = 'button';
      addBookBtn.id = 'addGlobalBookBtn';
      addBookBtn.className = addLessonBtn.className;
      addBookBtn.textContent = '+ Yangi kitob';
      addBookBtn.style.cssText = 'flex:1;background:#0284c7;color:#fff;border:none;border-radius:10px;padding:9px 6px;font-weight:700;font-size:13px;cursor:pointer;';

      addLessonBtn.style.cssText = 'flex:1;background:#0f766e;color:#fff;border:none;border-radius:10px;padding:9px 6px;font-weight:700;font-size:13px;cursor:pointer;';

      addLessonBtn.parentNode.insertBefore(row, addLessonBtn);
      row.appendChild(addBookBtn);
      row.appendChild(addLessonBtn);

      addBookBtn.addEventListener('click', function () {
        var name = prompt('Yangi kitob nomini kiriting (masalan: Miftahul A\'rob):');
        if (!name || !name.trim()) return;
        var cleanBook = name.trim();
        if (!stored[cleanBook]) stored[cleanBook] = ['1-dars'];
        renderBooks(cleanBook);
      });
    }

    // Eski "+ Yangi dars" hodisasini tozalab yangisini ulash
    var cleanLessonBtn = addLessonBtn.cloneNode(true);
    addLessonBtn.parentNode.replaceChild(cleanLessonBtn, addLessonBtn);
    cleanLessonBtn.addEventListener('click', function () {
      var curBook = bookSel.value;
      var nextNum = (stored[curBook] ? stored[curBook].length : 0) + 1;
      var name = prompt('"' + curBook + '" kitobi uchun yangi dars nomini kiriting:', nextNum + '-dars');
      if (!name || !name.trim()) return;
      var cleanLesson = name.trim();
      if (!stored[curBook]) stored[curBook] = [];
      if (stored[curBook].indexOf(cleanLesson) === -1) stored[curBook].push(cleanLesson);
      renderLessons(curBook, cleanLesson);
    });

    bookSel.addEventListener('change', function () { renderLessons(bookSel.value, null); });
    lessonSel.addEventListener('change', saveBooks);

    renderBooks(activeBook);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initSidebar);
  } else {
    initSidebar();
  }
  setTimeout(initSidebar, 500);
})();
