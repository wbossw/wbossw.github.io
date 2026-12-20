(() => {
  "use strict";

  const root = document.documentElement;
  const base = (root.dataset.base || "").replace(/\/$/, "");
  const withBase = (path) => (/^(https?:|mailto:|tel:|#)/.test(path) ? path : `${base}${path}`);
  const $ = (selector, ctx = document) => ctx.querySelector(selector);
  const $$ = (selector, ctx = document) => Array.from(ctx.querySelectorAll(selector));

  const messagesEl = $("#uiMessages");
  let messages = {};
  if (messagesEl) {
    try {
      messages = JSON.parse(messagesEl.textContent || "{}") || {};
    } catch {
      messages = {};
    }
  }
  const msg = (key, fallback = "") => (typeof messages[key] === "string" ? messages[key] : fallback);


  const themeMeta = $$('meta[name="theme-color"]');
  const THEME_COLORS = { light: "#f5f5f7", dark: "#000000" };
  function syncThemeUi() {
    const isLight = root.dataset.theme === "light";
    $$("[data-theme-toggle]").forEach((btn) => {
      btn.setAttribute("aria-label", isLight ? msg("themeToDark", "Dark theme") : msg("themeToLight", "Light theme"));
      btn.setAttribute("title", isLight ? msg("themeTitleDark", "Dark theme") : msg("themeTitleLight", "Light theme"));
    });
    themeMeta.forEach((meta) => meta.setAttribute("content", THEME_COLORS[root.dataset.theme === "dark" ? "dark" : "light"]));
  }

  $$("[data-theme-toggle]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const next = root.dataset.theme === "light" ? "dark" : "light";
      root.dataset.theme = next;
      try {
        localStorage.setItem("theme", next);
      } catch {

      }
      syncThemeUi();
    });
  });
  syncThemeUi();


  $$("[data-lang-switch]").forEach((link) => {
    link.addEventListener("click", () => {
      const code = link.dataset.langSwitch || "";
      if (!code) return;
      try {
        localStorage.setItem("lang", code);
      } catch {

      }
    });
  });


  const menuToggle = $("[data-menu-toggle]");
  const menuScrim = $("[data-menu-close]");

  function setMenu(open) {
    document.body.classList.toggle("nav-open", open);
    if (menuToggle) {
      menuToggle.setAttribute("aria-expanded", String(open));
      menuToggle.setAttribute("aria-label", open ? msg("menuClose", "Close menu") : msg("menuOpen", "Open menu"));
    }
    if (menuScrim) menuScrim.hidden = !open;
  }

  if (menuToggle) {
    menuToggle.addEventListener("click", () => setMenu(!document.body.classList.contains("nav-open")));
  }
  if (menuScrim) menuScrim.addEventListener("click", () => setMenu(false));
  $$(".nav-link").forEach((link) => link.addEventListener("click", () => setMenu(false)));
  window.addEventListener("resize", () => {
    if (window.innerWidth > 960) setMenu(false);
  });

  const revealItems = $$(".reveal");
  if ("IntersectionObserver" in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -32px 0px" },
    );
    revealItems.forEach((item) => revealObserver.observe(item));
  } else {
    revealItems.forEach((item) => item.classList.add("is-visible"));
  }

  const counters = $$("[data-count]");
  function runCounter(el) {
    const target = Number(el.dataset.count);
    if (!Number.isFinite(target)) {
      el.textContent = String(target);
      return;
    }
    const duration = 1200;
    const start = performance.now();
    function tick(now) {
      const progress = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      el.textContent = String(Math.round(target * eased));
      if (progress < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  if (counters.length && "IntersectionObserver" in window) {
    const counterObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            runCounter(entry.target);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.5 },
    );
    counters.forEach((counter) => {
      counter.textContent = "0";
      counterObserver.observe(counter);
    });
  }

  $$("[data-rotate]").forEach((el) => {
    const phrases = (el.dataset.rotate || "")
      .split("|")
      .map((item) => item.trim())
      .filter(Boolean);
    if (phrases.length < 2) return;
    let index = 0;
    let timer = null;

    const cycle = () => {
      el.classList.add("is-out");
      timer = window.setTimeout(() => {
        index = (index + 1) % phrases.length;
        el.style.transition = "none";
        el.style.transform = "translateY(0.42em)";
        el.style.opacity = "0";
        el.textContent = phrases[index];
        requestAnimationFrame(() => {
          el.style.transition = "";
          el.style.transform = "";
          el.style.opacity = "";
          el.classList.remove("is-out");
          timer = window.setTimeout(cycle, 2600);
        });
      }, 340);
    };

    document.addEventListener("visibilitychange", () => {
      if (document.hidden) window.clearTimeout(timer);
      else {
        window.clearTimeout(timer);
        timer = window.setTimeout(cycle, 1800);
      }
    });

    timer = window.setTimeout(cycle, 2600);
  });

  $$("[data-typewriter]").forEach((el) => {
    const phrases = (el.dataset.phrases || "")
      .split("|")
      .map((item) => item.trim())
      .filter(Boolean);
    if (!phrases.length) return;
    const parent = el.parentElement;
    let phraseIndex = 0;
    let charIndex = 0;
    let deleting = false;
    el.textContent = "";

    const step = () => {
      const phrase = phrases[phraseIndex];
      if (parent) parent.classList.add("is-typing");
      if (!deleting) {
        charIndex += 1;
        el.textContent = phrase.slice(0, charIndex);
        if (charIndex >= phrase.length) {
          deleting = true;
          window.setTimeout(step, 2200);
          return;
        }
        window.setTimeout(step, 36 + Math.random() * 42);
      } else {
        charIndex -= 1;
        el.textContent = phrase.slice(0, Math.max(charIndex, 0));
        if (charIndex <= 0) {
          deleting = false;
          phraseIndex = (phraseIndex + 1) % phrases.length;
          window.setTimeout(step, 420);
          return;
        }
        window.setTimeout(step, 18);
      }
    };
    window.setTimeout(step, 650);
  });

  const parallaxItems = $$("[data-parallax]");
  const hero = $(".hero");

  if (parallaxItems.length) {
    const SCOPES = ".hero, .page-hero, .post-header, .cv-hero, .error-page, .contact-band";
    const items = parallaxItems.map((el) => ({
      el,
      depth: Number(el.dataset.depth || 0),
      speed: Number(el.dataset.scroll || 0),
      scope: el.closest(SCOPES) || document.body,
      inHero: Boolean(hero && el.closest(".hero") === hero),
    }));

    let targetX = 0;
    let targetY = 0;
    let currentX = 0;
    let currentY = 0;
    let pointerRaf = null;

    const applyParallax = () => {
      const vh = window.innerHeight || 1;
      const compact = window.innerWidth <= 960;
      for (const item of items) {

        if (
          compact &&
          item.el.closest(".hero") &&
          (item.el.classList.contains("float-parallax") || item.el.classList.contains("report-wrap"))
        ) {
          item.el.style.transform = "";
          continue;
        }
        const rect = item.scope.getBoundingClientRect();
        if (rect.bottom < -240 || rect.top > vh + 240) continue;
        const centerDelta = rect.top + rect.height / 2 - vh / 2;
        const y = -centerDelta * item.speed + (item.inHero ? currentY * item.depth * 0.72 : 0);
        const x = item.inHero ? currentX * item.depth : 0;
        item.el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0)`;
      }
    };

    const pointerLoop = () => {
      currentX += (targetX - currentX) * 0.085;
      currentY += (targetY - currentY) * 0.085;
      applyParallax();
      const settled = Math.abs(targetX - currentX) < 0.001 && Math.abs(targetY - currentY) < 0.001;
      if (!settled) {
        pointerRaf = requestAnimationFrame(pointerLoop);
      } else {
        currentX = targetX;
        currentY = targetY;
        applyParallax();
        pointerRaf = null;
      }
    };

    const kickPointer = () => {
      if (!pointerRaf) pointerRaf = requestAnimationFrame(pointerLoop);
    };

    if (hero) {
      hero.addEventListener("pointermove", (event) => {
        if (event.pointerType === "touch") return;
        const rect = hero.getBoundingClientRect();
        targetX = (event.clientX - rect.left) / rect.width - 0.5;
        targetY = (event.clientY - rect.top) / Math.max(rect.height, 1) - 0.5;
        kickPointer();
      });
      hero.addEventListener("pointerleave", () => {
        targetX = 0;
        targetY = 0;
        kickPointer();
      });
    }

    window.__applyParallax = applyParallax;
    applyParallax();
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch {

    }
    try {
      const area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      const ok = document.execCommand("copy");
      area.remove();
      return ok;
    } catch {
      return false;
    }
  }

  document.addEventListener("click", async (event) => {
    const codeBtn = event.target.closest("[data-copy-code]");
    if (codeBtn) {
      const block = codeBtn.closest(".code-block");
      const code = block ? $("code", block) : null;
      if (!code) return;
      const ok = await copyText(code.textContent);
      const label = $("span", codeBtn);
      codeBtn.classList.toggle("is-copied", ok);
      if (label) label.textContent = ok ? msg("codeCopied", "Copied") : msg("copyFailed", "Error");
      window.setTimeout(() => {
        codeBtn.classList.remove("is-copied");
        if (label) label.textContent = msg("codeCopy", "Copy");
      }, 1800);
      return;
    }

    const linkBtn = event.target.closest("[data-copy-link]");
    if (linkBtn) {
      const ok = await copyText(linkBtn.dataset.url || window.location.href);
      if (ok) {
        linkBtn.classList.add("is-copied");
        window.setTimeout(() => linkBtn.classList.remove("is-copied"), 1600);
      }
      return;
    }

    const printBtn = event.target.closest("[data-print-cv]");
    if (printBtn) window.print();
  });

  const header = $("#siteHeader");
  const backToTop = $("[data-back-to-top]");
  const progressBar = $("#readingProgress");
  const postContent = $("#postContent");
  const tocLinks = $$(".toc-list a");
  const tocTargets = tocLinks
    .map((link) => {
      const href = link.getAttribute("href") || "";
      const id = decodeURIComponent(href.slice(1));
      const heading = document.getElementById(id);
      return heading ? { link, heading } : null;
    })
    .filter(Boolean);

  function updateActiveToc() {
    if (!tocTargets.length) return;
    const offset = 130;
    let active = null;
    for (const item of tocTargets) {
      if (item.heading.getBoundingClientRect().top - offset <= 0) active = item;
    }
    tocLinks.forEach((link) => link.classList.toggle("is-active", active ? link === active.link : false));
  }

  if (backToTop) {
    backToTop.addEventListener("click", () => {
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  }

  function onScroll() {
    const y = window.scrollY;
    if (header) header.classList.toggle("is-scrolled", y > 8);
    if (backToTop) backToTop.classList.toggle("is-visible", y > 640);

    if (progressBar && postContent) {
      const rect = postContent.getBoundingClientRect();
      const total = rect.height - window.innerHeight * 0.55;
      const scrolled = Math.min(Math.max(-rect.top + window.innerHeight * 0.25, 0), total);
      const ratio = total > 0 ? scrolled / total : 0;
      progressBar.style.width = `${Math.min(100, Math.max(0, ratio * 100))}%`;
    }
    updateActiveToc();
  }

  let scrollTicking = false;
  window.addEventListener(
    "scroll",
    () => {
      if (scrollTicking) return;
      scrollTicking = true;
      requestAnimationFrame(() => {
        onScroll();
        if (window.__applyParallax) window.__applyParallax();
        scrollTicking = false;
      });
    },
    { passive: true },
  );
  window.addEventListener(
    "resize",
    () => {
      onScroll();
      if (window.__applyParallax) window.__applyParallax();
    },
    { passive: true },
  );
  window.addEventListener("load", () => {
    onScroll();
    if (window.__applyParallax) window.__applyParallax();
  });
  onScroll();

  const postGrid = $("#postGrid");
  if (postGrid) {
    const cards = $$(".post-card", postGrid);
    const searchInput = $("#postSearch");
    const tagButtons = $$("[data-filter-tag]");
    const sevButtons = $$("[data-filter-sev]");
    const countEl = $("#filterCount");
    const emptyEl = $("#emptyState");
    const resetBtns = [$("#filterReset"), $("#emptyReset")].filter(Boolean);
    const state = { query: "", tag: "", sev: "" };

    // `data-tags` guarda un array JSON de etiquetas en minúsculas. Si por algún
    // motivo llegara en el formato antiguo (separado por espacios), lo toleramos.
    const parseCardTags = (value) => {
      try {
        const parsed = JSON.parse(value || "[]");
        if (Array.isArray(parsed)) return parsed.map((tag) => String(tag).toLowerCase());
      } catch {
        /* formato antiguo */
      }
      return String(value || "").toLowerCase().split(/\s+/).filter(Boolean);
    };

    const applyFilters = (updateUrl = true) => {
      const tokens = state.query.toLowerCase().split(/\s+/).filter(Boolean);
      let visible = 0;

      cards.forEach((card) => {
        const haystack = card.dataset.search || "";
        const tags = parseCardTags(card.dataset.tags);
        const severity = card.dataset.severity || "";
        const matchesQuery = tokens.every((token) => haystack.includes(token));
        const matchesTag = !state.tag || tags.includes(state.tag);
        const matchesSev = !state.sev || severity === state.sev;
        const show = matchesQuery && matchesTag && matchesSev;
        card.hidden = !show;
        if (show) {
          visible += 1;
          card.classList.add("is-visible");
        }
      });

      if (countEl) {
        const label = visible === 1 ? msg("resultsOne", "result") : msg("resultsMany", "results");
        countEl.textContent = `${visible} ${label}`;
      }
      if (emptyEl) emptyEl.hidden = visible !== 0;
      postGrid.hidden = visible === 0;
      const dirty = Boolean(state.query || state.tag || state.sev);
      resetBtns.forEach((btn) => {
        btn.hidden = !dirty;
      });

      if (updateUrl && window.history.replaceState) {
        const url = new URL(window.location.href);
        if (state.query) url.searchParams.set("q", state.query);
        else url.searchParams.delete("q");
        if (state.tag) url.searchParams.set("tag", state.tag);
        else url.searchParams.delete("tag");
        if (state.sev) url.searchParams.set("sev", state.sev);
        else url.searchParams.delete("sev");
        url.searchParams.delete("severity");
        window.history.replaceState({}, "", url);
      }
    };

    const setTag = (tag) => {
      state.tag = tag;
      tagButtons.forEach((btn) => {
        const active = (btn.dataset.filterTag || "") === tag;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", String(active));
      });
    };

    const setSev = (sev) => {
      state.sev = sev;
      sevButtons.forEach((btn) => {
        const active = (btn.dataset.filterSev || "") === sev;
        btn.classList.toggle("is-active", active);
        btn.setAttribute("aria-pressed", String(active));
      });
    };

    const reset = () => {
      state.query = "";
      state.sev = "";
      if (searchInput) searchInput.value = "";
      setTag("");
      setSev("");
      applyFilters();
    };

    tagButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const value = btn.dataset.filterTag || "";
        setTag(state.tag === value ? "" : value);
        applyFilters();
      });
    });

    sevButtons.forEach((btn) => {
      btn.addEventListener("click", () => {
        const value = btn.dataset.filterSev || "";
        setSev(state.sev === value ? "" : value);
        applyFilters();
      });
    });

    if (searchInput) {
      searchInput.addEventListener("input", () => {
        state.query = searchInput.value.trim();
        applyFilters();
      });
    }

    resetBtns.forEach((btn) => btn.addEventListener("click", reset));

    const params = new URLSearchParams(window.location.search);
    const initialQuery = (params.get("q") || "").trim();
    if (initialQuery) {
      state.query = initialQuery;
      if (searchInput) searchInput.value = initialQuery;
    }
    const initialTag = params.get("tag");
    if (initialTag) {
      const normalized = initialTag.toLowerCase();
      if (tagButtons.some((btn) => btn.dataset.filterTag === normalized)) setTag(normalized);
    }
    const initialSev = (params.get("sev") || params.get("severity") || "").toLowerCase();
    if (initialSev) {
      const legacy = { crit: "critical", alt: "high", med: "medium", baj: "low" }[initialSev] || initialSev;
      if (sevButtons.some((btn) => btn.dataset.filterSev === legacy)) setSev(legacy);
    }
    applyFilters(false);
  }

  const dialog = $("#searchDialog");
  const paletteInput = $("#searchInput");
  const searchResults = $("#searchResults");
  let searchIndex = null;
  let indexPromise = null;
  let selectedIndex = 0;
  let currentItems = [];
  let lastSearchTrigger = null;

  function loadIndex() {
    if (searchIndex) return Promise.resolve(searchIndex);
    if (!indexPromise) {
      indexPromise = fetch(withBase(msg("searchIndex", "/search-index.json")))
        .then((response) => (response.ok ? response.json() : []))
        .then((data) => {
          searchIndex = Array.isArray(data) ? data : [];
          return searchIndex;
        })
        .catch(() => {
          searchIndex = [];
          return searchIndex;
        });
    }
    return indexPromise;
  }

  function escapeHtml(value) {
    return String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[char]));
  }

  function renderSearch(query) {
    if (!searchResults) return;
    const q = query.trim().toLowerCase();
    const index = Array.isArray(searchIndex) ? searchIndex : [];
    let items;

    if (!q) {
      items = index.slice(0, 7);
    } else {
      const tokens = q.split(/\s+/).filter(Boolean);
      items = index
        .map((item) => {
          const title = (item.title || "").toLowerCase();
          const description = (item.description || "").toLowerCase();
          const tags = (item.tags || []).join(" ").toLowerCase();
          const category = (item.category || "").toLowerCase();
          const severity = (item.severity || "").toLowerCase();
          let score = 0;
          tokens.forEach((token) => {
            if (title.includes(token)) score += 6;
            if (tags.includes(token)) score += 4;
            if (category.includes(token)) score += 2;
            if (severity.includes(token)) score += 3;
            if (description.includes(token)) score += 1;
          });
          return { item, score };
        })
        .filter(({ score }) => score > 0)
        .sort((a, b) => b.score - a.score)
        .map(({ item }) => item);
    }

    currentItems = items;
    selectedIndex = 0;

    if (!items.length) {
      const template = msg("noResults", 'No results for "{q}".');
      searchResults.innerHTML = `<p class="search-empty">${escapeHtml(template.replace("{q}", query))}</p>`;
      return;
    }

    searchResults.innerHTML = items
      .map((item, i) => {
        const sevKey = item.severityKey || "";
        const dot = sevKey ? `<i class="search-item-dot sev-bg--${escapeHtml(sevKey)}" aria-hidden="true"></i>` : "";
        const meta = [item.category, item.date, item.severity].filter(Boolean).map(escapeHtml).join(" · ");
        return `<a class="search-item${i === 0 ? " is-selected" : ""}" href="${withBase(item.url)}" data-index="${i}" role="option">
          ${dot}
          <span class="search-item-body">
            <strong>${escapeHtml(item.title)}</strong>
            <small>${meta}</small>
          </span>
          <svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12h15M13 6l6 6-6 6"/></svg>
        </a>`;
      })
      .join("");
  }

  function updateSelection() {
    $$(".search-item", searchResults).forEach((el, i) => {
      el.classList.toggle("is-selected", i === selectedIndex);
    });
    const active = $(".search-item.is-selected", searchResults);
    if (active && active.scrollIntoView) active.scrollIntoView({ block: "nearest" });
  }

  async function openSearch() {
    if (!dialog) return;
    lastSearchTrigger = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    if (typeof dialog.showModal === "function") {
      if (!dialog.open) dialog.showModal();
    } else {
      dialog.setAttribute("open", "");
    }
    document.body.classList.add("search-open");
    if (paletteInput) {
      paletteInput.value = "";
      paletteInput.focus();
    }
    await loadIndex();
    renderSearch("");
  }

  function closeSearch() {
    if (!dialog) return;
    if (typeof dialog.close === "function") {
      if (dialog.open) dialog.close();
    } else {
      dialog.removeAttribute("open");
    }
  }

  if (dialog) {
    dialog.addEventListener("close", () => {
      document.body.classList.remove("search-open");
      const target = lastSearchTrigger && document.contains(lastSearchTrigger) ? lastSearchTrigger : menuToggle;
      if (target && typeof target.focus === "function") target.focus({ preventScroll: true });
    });

    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) closeSearch();
      const item = event.target.closest(".search-item");
      if (item && dialog.open) closeSearch();
    });

    $$("[data-open-search]").forEach((btn) => btn.addEventListener("click", openSearch));

    if (paletteInput) {
      paletteInput.addEventListener("input", () => renderSearch(paletteInput.value));
      paletteInput.addEventListener("keydown", (event) => {
        if (event.key === "ArrowDown") {
          event.preventDefault();
          if (currentItems.length) {
            selectedIndex = (selectedIndex + 1) % currentItems.length;
            updateSelection();
          }
        } else if (event.key === "ArrowUp") {
          event.preventDefault();
          if (currentItems.length) {
            selectedIndex = (selectedIndex - 1 + currentItems.length) % currentItems.length;
            updateSelection();
          }
        } else if (event.key === "Enter") {
          event.preventDefault();
          const item = currentItems[selectedIndex];
          if (item) window.location.href = withBase(item.url);
        }
      });
    }

    document.addEventListener("keydown", (event) => {
      const target = event.target;
      const typing = target instanceof HTMLElement && (target.matches("input, textarea, select") || target.isContentEditable);
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (dialog.open) closeSearch();
        else openSearch();
      } else if (event.key === "/" && !typing && !dialog.open) {
        const archiveSearch = $("#postSearch");
        if (archiveSearch) {
          event.preventDefault();
          archiveSearch.focus();
        }
      } else if (event.key === "Escape") {
        if (dialog.open) closeSearch();
        else if (document.body.classList.contains("nav-open")) setMenu(false);
      }
    });
  }

  const certDialog = $("#certDialog");
  if (certDialog) {
    const certImage = $("[data-cert-image]", certDialog);
    const certFallback = $("[data-cert-fallback]", certDialog);
    const certTitle = $("[data-cert-dialog-title]", certDialog);
    const certMeta = $("[data-cert-dialog-meta]", certDialog);
    const certFull = $("[data-cert-full]", certDialog);
    let lastCertTrigger = null;

    const closeCert = () => {
      if (typeof certDialog.close === "function") {
        if (certDialog.open) certDialog.close();
      } else {
        certDialog.removeAttribute("open");
      }
    };

    const openCert = (trigger) => {
      const src = trigger.dataset.certSrc || "";
      const title = trigger.dataset.certTitle || "";
      const meta = trigger.dataset.certMeta || "";
      if (!src) return;
      lastCertTrigger = trigger;
      if (certTitle) certTitle.textContent = title;
      if (certMeta) {
        certMeta.textContent = meta;
        certMeta.hidden = !meta;
      }
      if (certImage) {
        certImage.hidden = false;
        certImage.alt = title;
        certImage.src = src;
      }
      if (certFallback) certFallback.hidden = true;
      if (certFull) certFull.href = src;
      if (typeof certDialog.showModal === "function") {
        if (!certDialog.open) certDialog.showModal();
      } else {
        certDialog.setAttribute("open", "");
      }
      document.body.classList.add("cert-open");
    };

    if (certImage) {
      certImage.addEventListener("error", () => {
        certImage.hidden = true;
        if (certFallback) certFallback.hidden = false;
      });
    }

    document.addEventListener("click", (event) => {
      const trigger = event.target.closest("[data-cert-open]");
      if (trigger) {
        event.preventDefault();
        openCert(trigger);
        return;
      }
      if (event.target.closest("[data-cert-close]")) {
        closeCert();
        return;
      }
      if (event.target === certDialog) closeCert();
    });

    certDialog.addEventListener("click", (event) => {
      if (event.target === certDialog) closeCert();
    });

    certDialog.addEventListener("close", () => {
      document.body.classList.remove("cert-open");
      if (lastCertTrigger && document.contains(lastCertTrigger) && typeof lastCertTrigger.focus === "function") {
        lastCertTrigger.focus({ preventScroll: true });
      }
    });

    certDialog.addEventListener("cancel", () => {
      document.body.classList.remove("cert-open");
    });
  }

  const errorRoute = $("#errorRoute");
  if (errorRoute) {
    try {
      const requested = new URLSearchParams(window.location.search).get("r");
      if (requested && requested.startsWith("/")) {
        const value = $("#errorRouteValue");
        if (value) value.textContent = requested.slice(0, 120);
        errorRoute.hidden = false;
      }
    } catch {

    }
  }

  try {
    const alias = $(".brand-text strong")?.textContent?.trim() || "portfolio";
    const email = ($('a[href^="mailto:"]')?.getAttribute("href") || "").replace("mailto:", "");
    const emailLine = email ? msg("consoleEmail", "").replace("__EMAIL__", email) : "";
    console.log(
      `%c${alias} %c${msg("consoleLooking", "")}${emailLine}`,
      "background:#0071e3;color:#ffffff;font-weight:700;padding:4px 8px;border-radius:6px;font-family:system-ui,sans-serif",
      "color:#6e6e73;font-family:system-ui,sans-serif",
    );
  } catch {

  }
})();
