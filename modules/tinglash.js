(function () {
  var STORAGE_KEY = 'arab_tinglash_lessons_v2';
  var SCORES_KEY = 'arab_tinglash_scores_v2';
  var ACTIVE_LESSON_KEY = 'arab_tinglash_active_id';
  var DB_NAME = 'ArabTiliAudioDB';
  var STORE_NAME = 'audios';

  // IndexedDB: MP3 fayllarni sahifa yangilanganda ham saqlab qolish uchun
  function openAudioDB() {
    return new Promise(function (resolve, reject) {
      var req = indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = function (e) {
        var db = e.target.result;
        if (!db.objectStoreNames.contains(STORE_NAME)) {
            window.renderTinglashModule = renderTinglashModule;

  // Sahifa yangilanganda ham, menyudan bosilganda ham avtomatik aniqlash
  setInterval(function () {
    var bodyText = document.body ? document.body.innerText : '';
    var isPlaceholderVisible = bodyText.indexOf('Keyingi qadamda bu bo\'limni ishga tushiramiz') !== -1 ||
                               bodyText.indexOf('Keyingi qadamda bu bo‘limni ishga tushiramiz') !== -1;
    var view = document.getElementById('tinglashCustomView');
    if (isPlaceholderVisible && (!view || view.style.display === 'none')) {
      renderTinglashModule();
    }
  }, 400);

  document.addEventListener('click', function (e) {
    var item = e.target.closest('button, a, li, div');
    if (!item) return;
    var txt = (item.textContent || '').trim();
    if (/4\.\s*Tinglash/i.test(txt)) {
      setTimeout(renderTinglashModule, 60);
    } else if (/(1\.\s*Lug|2\.\s*Tarjima|3\.\s*Mashq|5\.\s*Gapirish|6\.\s*Kitaba|7\.\s*Grammatika|Sozlamalar)/i.test(txt)) {
      hideTinglash();
    }
  }, true);
})();

        }
      };
      req.onsuccess = function () { resolve(req.result); };
      req.onerror = function () { reject(req.error); };
    });
  }

  function saveAudioBlob(key, file) {
    return openAudioDB().then(function (db) {
      return new Promise(function (resolve, reject) {
        var tx = db.transaction(STORE_NAME, 'readwrite');
        tx.objectStore(STORE_NAME).put(file, key);
        tx.oncomplete = function () { resolve(true); };
        tx.onerror = function () { reject(tx.error); };
      });
    });
  }

  function loadAudioBlob(key) {
    return openAudioDB().then(function (db) {
      return new Promise(function (resolve) {
        var tx = db.transaction(STORE_NAME, 'readonly');
        var req = tx.objectStore(STORE_NAME).get(key);
        req.onsuccess = function () { resolve(req.result || null); };
        req.onerror = function () { resolve(null); };
      });
    }).catch(function () { return null; });
  }

  var DEFAULT_LESSON_1 = {
    id: 'lesson_a1_01',
    book: 'Bosqichli Arab Tili · Tinglash',
    level: 'A1',
    title: '1-dars: التَّعَارُفُ (Tanishuv)',
    transcript: '',
    vocab: [
      { ar: 'طَالِبٌ — طُلَّابٌ', uz: 'o‘quvchi — o‘quvchilar' },
      { ar: 'مُعَلِّمٌ — مُعَلِّمُونَ', uz: 'o‘qituvchi — o‘qituvchilar' },
      { ar: 'صَدِيقٌ — أَصْدِقَاءُ', uz: 'do‘st — do‘stlar' },
      { ar: 'مَدْرَسَةٌ — مَدَارِسُ', uz: 'maktab — maktablar' },
      { ar: 'فَصْلٌ — فُصُولٌ', uz: 'sinfxona — sinfxonalar' },
      { ar: 'كِتَابٌ — كُتُبٌ', uz: 'kitob — kitoblar' },
      { ar: 'حَقِيبَةٌ — حَقَائِبُ', uz: 'sumka — sumkalar' },
      { ar: 'قَلَمٌ — أَقْلَامٌ', uz: 'ruchka — ruchkalar' },
      { ar: 'بِطَاقَةٌ — بِطَاقَاتٌ', uz: 'karta — kartalar' },
      { ar: 'مَدِينَةٌ — مُدُنٌ', uz: 'shahar — shaharlar' },
      { ar: 'بَلَدٌ — بُلْدَانٌ', uz: 'mamlakat — mamlakatlar' },
      { ar: 'اِسْمٌ — أَسْمَاءٌ', uz: 'ism — ismlar' },
      { ar: 'رَقْمٌ — أَرْقَامٌ', uz: 'raqam — raqamlar' },
      { ar: 'هَاتِفٌ — هَوَاتِفُ', uz: 'telefon — telefonlar' },
      { ar: 'عُنْوَانٌ — عَنَاوِينُ', uz: 'manzil — manzillar' },
      { ar: 'لُغَةٌ — لُغَاتٌ', uz: 'til — tillar' },
      { ar: 'سَكَنَ — يَسْكُنُ', uz: 'yashamoq' },
      { ar: 'دَرَسَ — يَدْرُسُ', uz: 'o‘qimoq, o‘rganmoq' },
      { ar: 'تَكَلَّمَ — يَتَكَلَّمُ', uz: 'gaplashmoq' },
      { ar: 'تَعَرَّفَ — يَتَعَرَّفُ', uz: 'tanishmoq' }
    ],
    ex1: [
      { id: 1, before: 'يُوسُفُ', after: 'جَدِيدٌ فِي الْمَدْرَسَةِ.' },
      { id: 2, before: 'بَلَدُ يُوسُفَ:', after: '' },
      { id: 3, before: 'مَدِينَةُ يُوسُفَ:', after: '' },
      { id: 4, before: 'لُغَةُ يُوسُفَ:', after: '' },
      { id: 5, before: 'فِي حَقِيبَةِ يُوسُفَ بِطَاقَةُ', after: '' }
    ],
    ex2: [
      { id: 1, q: 'مَا بَلَدُ سَامِرٍ؟', opts: { A: 'تُرْكِيَا.', B: 'كَازَاخِسْتَانُ.', C: 'أُوزْبَكِسْتَانُ.' } },
      { id: 2, q: 'فِي أَيِّ مَدِينَةٍ يَسْكُنُ سَامِرٌ؟', opts: { A: 'طَاشْقَنْدُ.', B: 'بُخَارَى.', C: 'نَمَنْغَانُ.' } },
      { id: 3, q: 'مَا اسْمُ مُعَلِّمِ سَامِرٍ؟', opts: { A: 'مَالِكٌ.', B: 'سَعِيدٌ.', C: 'حَسَنٌ.' } },
      { id: 4, q: 'مَاذَا فِي حَقِيبَةِ سَامِرٍ؟', opts: { A: 'كِتَابٌ وَ قَلَمٌ وَ بِطَاقَةٌ.', B: 'كِتَابٌ وَ هَاتِفٌ وَ مِفْتَاحٌ.', C: 'قَلَمٌ وَ هَاتِفٌ وَ دَفْتَرٌ.' } },
      { id: 5, q: 'مَاذَا يَدْرُسُ سَامِرٌ وَ مَالِكٌ مَعًا؟', opts: { A: 'اللُّغَةَ الأُوزْبَكِيَّةَ.', B: 'اللُّغَةَ الْعَرَبِيَّةَ.', C: 'اللُّغَةَ الإِنْجِلِيزِيَّةَ.' } }
    ],
    ex3: [
      { id: 1, text: 'فِي حَقِيبَةِ نَادِرٍ كِتَابٌ وَ قَلَمٌ وَ هَاتِفٌ.' },
      { id: 2, text: 'فِي فَصْلِ نَادِرٍ سَبْعَةُ طُلَّابٍ.' },
      { id: 3, text: 'اِسْمُ مُعَلِّمِ نَادِرٍ مَازِنٌ.' },
      { id: 4, text: 'يَدْرُسُ نَادِرٌ وَ مَازِنٌ اللُّغَةَ الْعَرَبِيَّةَ مَعًا.' },
      { id: 5, text: 'يَسْكُنُ نَادِرٌ فِي مَدِينَةِ نَمَنْغَانَ.' }
    ],
    ex4Bank: ['يَتَكَلَّمُ', 'بِطَاقَةِ', 'قَلَمٌ', 'فَصْلٌ', 'يَسْكُنُ'],
    ex4: [
      { id: 1, before: 'سَامِرٌ', after: 'فِي مَدِينَةِ طَاشْقَنْدَ.', ans: 'يَسْكُنُ' },
      { id: 2, before: 'هٰذَا', after: 'صَغِيرٌ، وَ فِيهِ خَمْسَةُ طُلَّابٍ.', ans: 'فَصْلٌ' },
      { id: 3, before: 'فِي يَدِي', after: 'أَزْرَقُ.', ans: 'قَلَمٌ' },
      { id: 4, before: 'اِسْمِي وَ رَقْمُ هَاتِفِي فِي', after: '.', ans: 'بِطَاقَةِ' },
      { id: 5, before: 'صَدِيقِي', after: 'بِاللُّغَةِ الْعَرَبِيَّةِ قَلِيلًا.', ans: 'يَتَكَلَّمُ' }
    ],
    customTasksText: ''
  };

  function getLessons() {
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var arr = JSON.parse(raw);
        if (Array.isArray(arr) && arr.length > 0) return arr;
      }
    } catch (e) {}
    localStorage.setItem(STORAGE_KEY, JSON.stringify([DEFAULT_LESSON_1]));
    return [DEFAULT_LESSON_1];
  }

  function saveLessons(list) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  }

  function getScoresMap() {
    try {
      return JSON.parse(localStorage.getItem(SCORES_KEY) || '{}');
    } catch (e) {
      return {};
    }
  }

  function saveLessonScore(lessonId, partKey, pts) {
    var map = getScoresMap();
    if (!map[lessonId]) map[lessonId] = { ex1: 0, ex2: 0, ex3: 0, ex4: 0, ex5: 0, updatedAt: '' };
    map[lessonId][partKey] = Math.max(0, Math.min(20, Number(pts) || 0));
    map[lessonId].updatedAt = new Date().toLocaleDateString('uz-UZ');
    localStorage.setItem(SCORES_KEY, JSON.stringify(map));
    renderScoreHeader();
  }

  function getLessonTotal(lessonId) {
    var s = getScoresMap()[lessonId] || {};
    return (s.ex1 || 0) + (s.ex2 || 0) + (s.ex3 || 0) + (s.ex4 || 0) + (s.ex5 || 0);
  }

  function speakArabic(text) {
    try {
      if (!window.speechSynthesis) return;
      window.speechSynthesis.cancel();
      var clean = text.split('—')[0].trim();
      var u = new SpeechSynthesisUtterance(clean);
      u.lang = 'ar-SA';
      u.rate = 0.85;
      window.speechSynthesis.speak(u);
    } catch (e) {}
  }

  window._tlSeek = function (domId, sec) {
    var el = document.getElementById(domId);
    if (el) el.currentTime = Math.max(0, (el.currentTime || 0) + sec);
  };

  window._tlRate = function (domId, rate) {
    var el = document.getElementById(domId);
    if (el) el.playbackRate = rate;
  };

  function renderScoreHeader() {
    var lessons = getLessons();
    var activeId = localStorage.getItem(ACTIVE_LESSON
