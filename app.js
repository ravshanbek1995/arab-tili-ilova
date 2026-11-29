
(() => {
  "use strict";

  document.addEventListener("DOMContentLoaded", initApp);

  function initApp() {
    const $ = (id) => document.getElementById(id);

    const STORAGE = {
      books: "arab_books_map",
      activeBook: "arab_active_book",
      activeLesson: "arab_active_lesson",
      vocabulary: "arab_vocab_v1",
      ai: "arab_ai_settings_v1",
      activeAI: "arab_active_ai"
    };

    const MODULES = {
      lugat: "📖 Lug‘at",
      tarjima: "🔄 Tarjima",
      mashqlar: "✏️ Mashqlar",
      tinglash: "🎧 Tinglash",
      gapirish: "🎙️ Gapirish",
      kitaba: "✍️ Kitaba",
      grammatika: "📐 Grammatika",
      sozlamalar: "⚙️ Sozlamalar"
    };

    let books = loadJSON(STORAGE.books, {
      "Arab tili": ["1-dars"]
    });

    let vocabulary = loadJSON(STORAGE.vocabulary, {});
    let aiSettings = loadJSON(STORAGE.ai, {});

    let activeBook = localStorage.getItem(STORAGE.activeBook);
    let activeLesson = localStorage.getItem(STORAGE.activeLesson);

    let activeTab = "lugat";
    let audioObjectUrl = null;

    // --------------------------------
    // YORDAMCHI FUNKSIYALAR
    // --------------------------------

    function loadJSON(key, fallback) {
      try {
        const value = JSON.parse(localStorage.getItem(key));
        return value && typeof value === "object" ? value : fallback;
      } catch (error) {
        console.warn("Ma'lumotni o'qishda xato:", key, error);
        return fallback;
      }
    }

    function saveJSON(key, value) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
      } catch (error) {
        console.error("Saqlashda xato:", error);
        alert("Ma'lumotni saqlab bo'lmadi. Xotira to'lgan bo'lishi mumkin.");
        return false;
      }
    }

    function setText(id, value) {
      const element = $(id);
      if (element) element.textContent = value;
    }

    function showResult(id, message) {
      const element = $(id);
      if (!element) return;

      element.textContent = message;
      element.hidden = false;
    }

    function hideResult(id) {
      const element = $(id);
      if (element) element.hidden = true;
    }

    function saveWorkField(id) {
      const element = $(id);
      if (!element) return;

      try {
        localStorage.setItem("arab_work_" + id, element.value);
      } catch (error) {
        console.warn("Matnni saqlab bo'lmadi:", error);
      }
    }

    function restoreWorkFields() {
      const ids = [
        "translationInput",
        "translationOutput",
        "exerciseInput",
        "exerciseAnswer",
        "listeningText",
        "speakingTopic",
        "speakingInput",
        "writingTopic",
        "writingInput",
        "grammarTopic",
        "grammarInput"
      ];

      ids.forEach((id) => {
        const element = $(id);
        if (!element) return;

        try {
          const saved = localStorage.getItem("arab_work_" + id);
          if (saved !== null) element.value = saved;

          element.addEventListener("input", () => saveWorkField(id));
        } catch (error) {
          console.warn("Matnni tiklashda xato:", error);
        }
      });
    }

    // --------------------------------
    // BO'LIMLAR ORASIDA ALMASHISH
    // --------------------------------

    function openTab(tabName) {
      if (!MODULES[tabName]) return;

      activeTab = tabName;

      document.querySelectorAll(".tab-section").forEach((section) => {
        section.hidden = section.id !== "sec-" + tabName;
      });

      document.querySelectorAll("[data-tab]").forEach((button) => {
        button.classList.toggle(
          "active",
          button.dataset.tab === tabName
        );
      });

      setText("pageTitle", MODULES[tabName]);

      closeSidebar();
    }

    document.querySelectorAll("[data-tab]").forEach((button) => {
      button.addEventListener("click", () => {
        openTab(button.dataset.tab);
      });
    });

    // --------------------------------
    // MOBIL MENYU
    // --------------------------------

    const sidebar = $("sidebar");
    const menuToggle = $("menuToggle");

    function openSidebar() {
      if (sidebar) sidebar.classList.add("open");
    }

    function closeSidebar() {
      if (sidebar) sidebar.classList.remove("open");
    }

    if (menuToggle) {
      menuToggle.addEventListener("click", () => {
        if (sidebar) sidebar.classList.toggle("open");
      });
    }

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") closeSidebar();
    });

    // --------------------------------
    // KITOB VA DARSLAR
    // --------------------------------

    const bookSelect = $("bookSelect");
    const lessonSelect = $("lessonSelect");

    function normalizeBooks() {
      if (!books || Array.isArray(books) || typeof books !== "object") {
        books = { "Arab tili": ["1-dars"] };
      }

      Object.keys(books).forEach((bookName) => {
        if (!Array.isArray(books[bookName]) || !books[bookName].length) {
          books[bookName] = ["1-dars"];
        }
      });

      if (!Object.keys(books).length) {
        books = { "Arab tili": ["1-dars"] };
      }
    }

    function saveBooks() {
      saveJSON(STORAGE.books, books);

      if (bookSelect) {
        localStorage.setItem(STORAGE.activeBook, bookSelect.value);
      }

      if (lessonSelect) {
        localStorage.setItem(STORAGE.activeLesson, lessonSelect.value);
      }

      setText("selectedBookLabel", bookSelect?.value || "");
      setText("selectedLessonLabel", lessonSelect?.value || "");
    }

    function renderLessons(preferredLesson) {
      if (!bookSelect || !lessonSelect) return;

      const selectedBook = bookSelect.value;

      if (!books[selectedBook]) {
        books[selectedBook] = ["1-dars"];
      }

      const lessons = books[selectedBook];

      lessonSelect.replaceChildren();

      lessons.forEach((lessonName) => {
        const option = document.createElement("option");
        option.value = lessonName;
        option.textContent = lessonName;
        lessonSelect.appendChild(option);
      });

      const target = preferredLesson || activeLesson;

      lessonSelect.value = lessons.includes(target)
        ? target
        : lessons[0];

      activeBook = selectedBook;
      activeLesson = lessonSelect.value;

      saveBooks();
      renderVocabulary();
    }

    function renderBooks(preferredBook) {
      if (!bookSelect) return;

      normalizeBooks();

      bookSelect.replaceChildren();

      Object.keys(books).forEach((bookName) => {
        const option = document.createElement("option");
        option.value = bookName;
        option.textContent = bookName;
        bookSelect.appendChild(option);
      });

      const target = preferredBook || activeBook;

      bookSelect.value = Object.prototype.hasOwnProperty.call(books, target)
        ? target
        : Object.keys(books)[0];

      renderLessons(activeLesson);
    }

    if (bookSelect && lessonSelect) {
      bookSelect.addEventListener("change", () => {
        activeLesson = null;
        renderLessons();
      });

      lessonSelect.addEventListener("change", () => {
        activeLesson = lessonSelect.value;
        saveBooks();
        renderVocabulary();
      });

      renderBooks();
    }

    // YANGI KITOB
    const addBookBtn = $("addGlobalBookBtn");

    if (addBookBtn) {
      addBookBtn.addEventListener("click", () => {
        const name = prompt("Yangi kitob nomini kiriting:");

        if (!name || !name.trim()) return;

        const cleanName = name.trim();

        if (Object.keys(books).some(
          (item) => item.toLowerCase() === cleanName.toLowerCase()
        )) {
          alert("Bu kitob mavjud!");
          return;
        }

        books[cleanName] = ["1-dars"];
        activeBook = cleanName;
        activeLesson = "1-dars";

        renderBooks(cleanName);
      });
    }

    // YANGI DARS
    const addLessonBtn = $("addGlobalLessonBtn");

    if (addLessonBtn) {
      addLessonBtn.addEventListener("click", () => {
        const currentBook = bookSelect?.value;

        if (!currentBook) return;

        const nextNumber = books[currentBook].length + 1;

        const name = prompt(
          currentBook + " kitobiga yangi dars nomini kiriting:",
          nextNumber + "-dars"
        );

        if (!name || !name.trim()) return;

        const cleanName = name.trim();

        if (books[currentBook].includes(cleanName)) {
          alert("Bu dars allaqachon mavjud!");
          return;
        }

        books[currentBook].push(cleanName);
        activeLesson = cleanName;

        renderLessons(cleanName);
      });
    }

    // --------------------------------
    // LUG'AT
    // --------------------------------

    function getVocabularyKey() {
      const book = bookSelect?.value || "Arab tili";
      const lesson = lessonSelect?.value || "1-dars";

      return book + "::" + lesson;
    }

    function renderVocabulary() {
      const list = $("vocabList");
      if (!list) return;

      list.replaceChildren();

      const key = getVocabularyKey();
      const words = Array.isArray(vocabulary[key])
        ? vocabulary[key]
        : [];

      if (!words.length) {
        const empty = document.createElement("p");
        empty.textContent = "Hozircha lug'at mavjud emas.";
        empty.style.color = "var(--muted)";
        list.appendChild(empty);
        return;
      }

      words.forEach((word, index) => {
        const card = document.createElement("div");
        card.className = "card";

        const arabic = document.createElement("div");
        arabic.className = "arabic";
        arabic.textContent = word.arabic;

        const uzbek = document.createElement("p");
        uzbek.textContent = word.uzbek;

        card.append(arabic, uzbek);

        if (word.example) {
          const example = document.createElement("p");
          example.className = "arabic";
          example.textContent = word.example;
          card.appendChild(example);
        }

        const deleteBtn = document.createElement("button");
        deleteBtn.type = "button";
        deleteBtn.className = "btn btn-danger";
        deleteBtn.textContent = "O'chirish";

        deleteBtn.addEventListener("click", () => {
          if (!confirm("Bu so'zni o'chirmoqchimisiz?")) return;

          words.splice(index, 1);
          vocabulary[key] = words;

          saveJSON(STORAGE.vocabulary, vocabulary);
          renderVocabulary();
        });

        card.appendChild(deleteBtn);
        list.appendChild(card);
      });
    }

    const addVocabBtn = $("addVocabBtn");

    if (addVocabBtn) {
      addVocabBtn.addEventListener("click", () => {
        const arabic = $("vocabArabic")?.value.trim();
        const uzbek = $("vocabUzbek")?.value.trim();
        const example = $("vocabExample")?.value.trim();

        if (!arabic || !uzbek) {
          alert("Arabcha so'z va tarjimasini kiriting!");
          return;
        }

        const key = getVocabularyKey();

        if (!Array.isArray(vocabulary[key])) {
          vocabulary[key] = [];
        }

        vocabulary[key].push({
          arabic,
          uzbek,
          example
        });

        if (!saveJSON(STORAGE.vocabulary, vocabulary)) return;

        $("vocabArabic").value = "";
        $("vocabUzbek").value = "";
        $("vocabExample").value = "";

        renderVocabulary();
      });
    }

    // --------------------------------
    // AI SO'ROVLARI
    // --------------------------------

    async function askAI(promptText) {
      if (typeof window.askAI !== "function") {
        throw new Error(
          "AI moduli topilmadi. modules/ai.js faylini tekshiring."
        );
      }

      const response = await window.askAI(promptText);

      if (response === undefined || response === null || response === "") {
        throw new Error("AI dan javob kelmadi.");
      }

      return typeof response === "string"
        ? response
        : JSON.stringify(response, null, 2);
    }

    async function runAI(buttonId, resultId, promptText) {
      const button = $(buttonId);
      if (!button) return;

      const oldText = button.textContent;

      try {
        button.disabled = true;
        button.textContent = "AI javob bermoqda...";

        hideResult(resultId);

        const answer = await askAI(promptText);

        showResult(resultId, answer);
      } catch (error) {
        console.error(error);
        showResult(resultId, "Xatolik: " + error.message);
      } finally {
        button.disabled = false;
        button.textContent = oldText;
      }
    }

    // TARJIMA
    $("translateBtn")?.addEventListener("click", async () => {
      const input = $("translationInput")?.value.trim();

      if (!input) {
        alert("Arabcha matn kiriting!");
        return;
      }

      const button = $("translateBtn");
      button.disabled = true;
      button.textContent = "Tarjima qilinmoqda...";

      try {
        const answer = await askAI(
          "Quyidagi arabcha matnni o'zbek tiliga aniq va ravon tarjima qil. " +
          "Taxmin qilma. Noaniq joylarni alohida ko'rsat. " +
          "Grammatik ma'noni saqla.\n\n" + input
        );

        $("translationOutput").value = answer;
        saveWorkField("translationOutput");
      } catch (error) {
        alert(error.message);
      } finally {
        button.disabled = false;
        button.textContent = "Tarjima qilish";
      }
    });

    // TARJIMANI TEKSHIRISH
    $("checkTranslationBtn")?.addEventListener("click", () => {
      const original = $("translationInput")?.value.trim();
      const translated = $("translationOutput")?.value.trim();

      if (!original || !translated) {
        alert("Arabcha matn va tarjimani kiriting!");
        return;
      }

      runAI(
        "checkTranslationBtn",
        "translationOutput",
        "Arabcha matn va uning o'zbekcha tarjimasini tekshir. " +
        "Xatolarni, to'g'ri variantni va qisqa izohni ko'rsat.\n\n" +
        "Arabcha: " + original +
        "\nTarjima: " + translated
      );
    });

    // MASHQLAR
    $("checkExerciseBtn")?.addEventListener("click", () => {
      const question = $("exerciseInput")?.value.trim();
      const answer = $("exerciseAnswer")?.value.trim();

      if (!question || !answer) {
        alert("Mashq va javobingizni kiriting!");
        return;
      }

      runAI(
        "checkExerciseBtn",
        "exerciseResult",
        "Arab tili mashqini tekshir. Javobning to'g'ri yoki noto'g'riligini " +
        "ayt, xatolarni tushuntir va to'g'ri javobni ko'rsat.\n\n" +
        "Mashq: " + question +
        "\nO'quvchi javobi: " + answer
      );
    });

    // TINGLASH MATNINI TEKSHIRISH
    $("checkListeningBtn")?.addEventListener("click", () => {
      const text = $("listeningText")?.value.trim();

      if (!text) {
        alert("Eshitgan matningizni yozing!");
        return;
      }

      runAI(
        "checkListeningBtn",
        null,
        "Quyidagi arabcha matnni imlo va grammatika jihatidan tekshir. " +
        "Xatolarni izohla.\n\n" + text
      );
    });

    // GAPIRISH
    $("checkSpeakingBtn")?.addEventListener("click", () => {
      const topic = $("speakingTopic")?.value.trim();
      const answer = $("speakingInput")?.value.trim();

      if (!answer) {
        alert("Arabcha javobingizni yozing!");
        return;
      }

      runAI(
        "checkSpeakingBtn",
        "speakingResult",
        "Arab tili o'quvchisining gapirish javobini yozma shaklda bahola. " +
        "Grammatika, lug'at, gap tuzilishi va tabiiy ifodani tekshir. " +
        "Xatolarni tushuntir va yaxshilangan variantni ko'rsat.\n\n" +
        "Mavzu: " + topic +
        "\nJavob: " + answer
      );
    });

    // KITABA
    $("checkWritingBtn")?.addEventListener("click", () => {
      const topic = $("writingTopic")?.value.trim();
      const answer = $("writingInput")?.value.trim();

      if (!answer) {
        alert("Arabcha matn yozing!");
        return;
      }

      runAI(
        "checkWritingBtn",
        "writingResult",
        "Arab tili yozma ishini tekshir. Imlo, nahv, sarf, so'z tanlash " +
        "va matn izchilligini bahola. Xatolarni sababini tushuntir. " +
        "Oxirida to'g'ri variantni ber.\n\n" +
        "Mavzu: " + topic +
        "\nMatn: " + answer
      );
    });

    // GRAMMATIKA
    $("checkGrammarBtn")?.addEventListener("click", () => {
      const topic = $("grammarTopic")?.value.trim();
      const question = $("grammarInput")?.value.trim();

      if (!topic && !question) {
        alert("Grammatika mavzusi yoki misol kiriting!");
        return;
      }

      runAI(
        "checkGrammarBtn",
        "grammarResult",
        "Arab tili grammatikasini o'zbek tilida tushuntir. " +
        "Qoidani, misollarni va i'rob tahlilini ko'rsat. " +
        "Mavzu: " + topic +
        "\nSavol yoki misol: " + question
      );
    });

    // --------------------------------
    // AUDIO FAYL
    // --------------------------------

    const audioFile = $("audioFile");
    const audioPlayer = $("audioPlayer");

    if (audioFile && audioPlayer) {
      audioFile.addEventListener("change", () => {
        const file = audioFile.files?.[0];

        if (!file) return;

        if (audioObjectUrl) {
          URL.revokeObjectURL(audioObjectUrl);
        }

        audioObjectUrl = URL.createObjectURL(file);
        audioPlayer.src = audioObjectUrl;
        audioPlayer.load();
      });
    }

    // --------------------------------
    // AI SOZLAMALARI
    // --------------------------------

    const aiSelect = $("activeAiSelect");

    function loadAISettings() {
      const activeAI =
        localStorage.getItem(STORAGE.activeAI) || "gemini";

      if (aiSelect) aiSelect.value = activeAI;

      ["gemini", "cohere", "openrouter"].forEach((provider) => {
        const input = $(provider + "Key");
        if (input) input.value = aiSettings[provider] || "";
      });

      if ($("cfAccountId")) {
        $("cfAccountId").value = aiSettings.cfAccountId || "";
      }

      if ($("cfApiToken")) {
        $("cfApiToken").value = aiSettings.cfApiToken || "";
      }

      updateAIStatus();
    }

    function updateAIStatus() {
      const provider = aiSelect?.value || "gemini";

      const keyMap = {
        gemini: "gemini",
        cohere: "cohere",
        openrouter: "openrouter"
      };

      let connected = false;

      if (provider === "cloudflare") {
        connected = Boolean(
          aiSettings.cfAccountId && aiSettings.cfApiToken
        );
      } else {
        connected = Boolean(aiSettings[keyMap[provider]]);
      }

      setText(
        "aiStatusBadge",
        connected ? "AI kaliti kiritilgan" : "AI ulanmagan"
      );
    }

    $("saveAISettings")?.addEventListener("click", () => {
      aiSettings = {
        gemini: $("geminiKey")?.value.trim() || "",
        cohere: $("cohereKey")?.value.trim() || "",
        openrouter: $("openrouterKey")?.value.trim() || "",
        cfAccountId: $("cfAccountId")?.value.trim() || "",
        cfApiToken: $("cfApiToken")?.value.trim() || ""
      };

      const provider = aiSelect?.value || "gemini";

      if (!saveJSON(STORAGE.ai, aiSettings)) return;

      localStorage.setItem(STORAGE.activeAI, provider);

      // Eski AI moduli ishlatadigan kalit bilan moslik.
      localStorage.setItem("arab_active_ai", provider);
      localStorage.setItem("arab_key_gemini", aiSettings.gemini);
      localStorage.setItem("arab_key_cohere", aiSettings.cohere);
      localStorage.setItem("arab_key_openrouter", aiSettings.openrouter);

      updateAIStatus();
      setText("aiSettingsMessage", "Sozlamalar saqlandi.");
    });

    aiSelect?.addEventListener("change", updateAIStatus);

    $("testAI")?.addEventListener("click", async (
