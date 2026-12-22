(function () {
  const names = Array.isArray(window.NAMES_OF_ALLAH) ? window.NAMES_OF_ALLAH : [];

  const root = document.documentElement;
  const themeButtons = document.querySelectorAll(".theme-option");
  const VALID_THEMES = ["light", "dark", "quran-dark"];
  const searchInput = document.getElementById("searchInput");
  const clearSearch = document.getElementById("clearSearch");
  const visibleCount = document.getElementById("visibleCount");
  const namesGrid = document.getElementById("namesGrid");
  const emptyState = document.getElementById("emptyState");

  const cardModal = document.getElementById("cardModal");
  const flipCard = document.getElementById("flipCard");
  const modalIndexBadge = document.getElementById("modalIndexBadge");
  const frontName = document.getElementById("frontName");
  const modalNameTitle = document.getElementById("modalNameTitle");
  const modalMeaning = document.getElementById("modalMeaning");
  const modalVerse = document.getElementById("modalVerse");
  const modalVerseText = document.getElementById("modalVerseText");
  const modalVerseRef = document.getElementById("modalVerseRef");
  const closeModal = document.getElementById("closeModal");
  const prevBtn = document.getElementById("prevBtn");
  const nextBtn = document.getElementById("nextBtn");
  const flipBtn = document.getElementById("flipBtn");

  let filteredNames = [...names];
  let activeIndex = -1;
  let lastFocusedEl = null;

  // Strip Arabic diacritics (tashkeel) and normalize alef/taa marbuta for smooth search
  function normalizeArabic(text) {
    return String(text || "")
      .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
      .replace(/[أإآ]/g, "ا")
      .replace(/ة/g, "ه")
      .trim()
      .toLowerCase();
  }

  function applyTheme(theme) {
    const safeTheme = VALID_THEMES.includes(theme) ? theme : "light";
    root.setAttribute("data-theme", safeTheme);
    localStorage.setItem("names-theme", safeTheme);
    themeButtons.forEach((btn) => {
      btn.setAttribute(
        "aria-pressed",
        String(btn.getAttribute("data-theme-value") === safeTheme)
      );
    });
  }

  function initTheme() {
    const saved = localStorage.getItem("names-theme");
    applyTheme(VALID_THEMES.includes(saved) ? saved : "light");
  }

  function renderGrid(list) {
    namesGrid.innerHTML = "";
    visibleCount.textContent = String(list.length);
    emptyState.hidden = list.length > 0;

    const fragment = document.createDocumentFragment();
    list.forEach((item, index) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "index-card";
      btn.setAttribute("aria-label", `${item.id} - ${item.name}`);

      const num = document.createElement("span");
      num.className = "index-number";
      num.textContent = String(item.id);

      const title = document.createElement("span");
      title.className = "index-name";
      title.textContent = item.name;

      btn.append(num, title);
      btn.addEventListener("click", () => openCard(index));
      fragment.appendChild(btn);
    });

    namesGrid.appendChild(fragment);
  }

  function updateModalContent(item) {
    modalIndexBadge.textContent = `#${item.id}`;
    frontName.textContent = item.name;
    modalNameTitle.textContent = item.name;
    modalMeaning.textContent = item.meaning;
    document.querySelectorAll(".card-frame").forEach((f) => { f.scrollTop = 0; });

    const verse = Array.isArray(item.verses) && item.verses.length ? item.verses[0] : null;
    modalVerse.hidden = !verse;
    if (verse) {
      modalVerseText.textContent = `﴿ ${verse.text} ﴾`;
      modalVerseRef.textContent = `سورة ${verse.surah} — الآية ${verse.ayah}`;
    }

    prevBtn.disabled = activeIndex <= 0;
    nextBtn.disabled = activeIndex >= filteredNames.length - 1;
  }

  function openCard(index) {
    if (index < 0 || index >= filteredNames.length) return;
    lastFocusedEl = document.activeElement;
    activeIndex = index;

    updateModalContent(filteredNames[activeIndex]);

    // Start unflipped, then trigger 3D flip to reveal the Name and Meaning
    flipCard.classList.remove("is-flipped");
    cardModal.hidden = false;
    document.body.style.overflow = "hidden";

    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        flipCard.classList.add("is-flipped");
      });
    });

    flipCard.focus();
  }

  function closeCardModal() {
    cardModal.hidden = true;
    document.body.style.overflow = "";
    flipCard.classList.remove("is-flipped");
    if (lastFocusedEl && typeof lastFocusedEl.focus === "function") {
      lastFocusedEl.focus();
    }
  }

  function toggleFlip() {
    flipCard.classList.toggle("is-flipped");
  }

  function navigateCard(delta) {
    const nextIndex = activeIndex + delta;
    if (nextIndex < 0 || nextIndex >= filteredNames.length) return;
    activeIndex = nextIndex;
    flipCard.classList.remove("is-flipped");
    updateModalContent(filteredNames[activeIndex]);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        flipCard.classList.add("is-flipped");
      });
    });
  }

  function handleSearch() {
    const query = normalizeArabic(searchInput.value);
    clearSearch.hidden = searchInput.value.length === 0;

    if (!query) {
      filteredNames = [...names];
    } else {
      filteredNames = names.filter((item) => {
        const nameNorm = normalizeArabic(item.name);
        const meaningNorm = normalizeArabic(item.meaning);
        const idStr = String(item.id);
        return nameNorm.includes(query) || meaningNorm.includes(query) || idStr === query;
      });
    }

    renderGrid(filteredNames);
  }

  themeButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      applyTheme(btn.getAttribute("data-theme-value"));
    });
  });

  searchInput.addEventListener("input", handleSearch);
  clearSearch.addEventListener("click", () => {
    searchInput.value = "";
    handleSearch();
    searchInput.focus();
  });

  flipCard.addEventListener("click", toggleFlip);
  flipCard.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      toggleFlip();
    }
  });

  flipBtn.addEventListener("click", toggleFlip);
  prevBtn.addEventListener("click", () => navigateCard(-1));
  nextBtn.addEventListener("click", () => navigateCard(1));
  closeModal.addEventListener("click", closeCardModal);

  cardModal.addEventListener("click", (e) => {
    if (e.target === cardModal) {
      closeCardModal();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (cardModal.hidden) return;
    if (e.key === "Escape") {
      closeCardModal();
    } else if (e.key === "ArrowLeft") {
      navigateCard(1);
    } else if (e.key === "ArrowRight") {
      navigateCard(-1);
    }
  });

  initTheme();
  renderGrid(filteredNames);
})();
