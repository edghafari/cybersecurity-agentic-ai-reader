/* ==========================================================================
   Principles of Cybersecurity in the Age of Agentic AI — Interactive Reader
   ========================================================================== */
(function () {
  const rootPrefix = document.documentElement.dataset.root || './';
  const currentSlug = document.body.dataset.chapter || '';
  const currentTitle = document.body.dataset.chapterTitle || '';
  const totalChapters = Number(document.body.dataset.totalChapters || 36);

  const STORAGE = {
    theme: 'cyber_ai_theme',
    fontSize: 'cyber_ai_font_size',
    fontFamily: 'cyber_ai_font_family',
    navMode: 'cyber_ai_nav_mode',
    completed: 'cyber_ai_completed',
    bookmarks: 'cyber_ai_bookmarks',
    quizScores: 'cyber_ai_quiz_scores',
  };

  function readJson(key, fallback) {
    try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; }
    catch { return fallback; }
  }
  function writeJson(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
  }

  /* ---------- Theme & Typography ---------- */
  function setTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    try { localStorage.setItem(STORAGE.theme, theme); } catch {}
    document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
      btn.setAttribute('aria-pressed', theme === 'dark' ? 'true' : 'false');
      const lbl = btn.querySelector('.theme-icon');
      if (lbl) lbl.textContent = theme === 'dark' ? '☀' : '☾';
    });
  }
  function setFontSize(sz) {
    document.documentElement.setAttribute('data-font-size', sz);
    try { localStorage.setItem(STORAGE.fontSize, sz); } catch {}
    document.querySelectorAll('[data-font-size-btn]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.fontSizeBtn === sz);
    });
  }
  function setFontFamily(fam) {
    document.documentElement.setAttribute('data-font-family', fam);
    try { localStorage.setItem(STORAGE.fontFamily, fam); } catch {}
    document.querySelectorAll('[data-font-family-btn]').forEach((btn) => {
      btn.classList.toggle('is-active', btn.dataset.fontFamilyBtn === fam);
    });
  }

  setTheme(document.documentElement.getAttribute('data-theme') || 'light');
  setFontSize(document.documentElement.getAttribute('data-font-size') || 'md');
  setFontFamily(document.documentElement.getAttribute('data-font-family') || 'serif');

  document.querySelectorAll('[data-theme-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => setTheme(document.documentElement.getAttribute('data-theme') === 'dark' ? 'light' : 'dark'));
  });
  document.querySelectorAll('[data-font-size-btn]').forEach((btn) => {
    btn.addEventListener('click', () => setFontSize(btn.dataset.fontSizeBtn));
  });
  document.querySelectorAll('[data-font-family-btn]').forEach((btn) => {
    btn.addEventListener('click', () => setFontFamily(btn.dataset.fontFamilyBtn));
  });

  /* ---------- Sidebar Navigation & Mobile Drawer ---------- */
  const navPanels = {
    chapters: document.getElementById('nav-panel-chapters'),
    parts: document.getElementById('nav-panel-parts'),
  };
  function setNavMode(mode) {
    const safe = mode === 'parts' ? 'parts' : 'chapters';
    try { localStorage.setItem(STORAGE.navMode, safe); } catch {}
    document.querySelectorAll('[data-nav-tab]').forEach((tab) => {
      const active = tab.dataset.navTab === safe;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    if (navPanels.chapters) navPanels.chapters.classList.toggle('hidden-panel', safe !== 'chapters');
    if (navPanels.parts) navPanels.parts.classList.toggle('hidden-panel', safe !== 'parts');
  }
  setNavMode((() => { try { return localStorage.getItem(STORAGE.navMode) || 'parts'; } catch { return 'parts'; } })());
  document.querySelectorAll('[data-nav-tab]').forEach((tab) => {
    tab.addEventListener('click', () => setNavMode(tab.dataset.navTab));
  });

  const sidebar = document.getElementById('site-sidebar');
  const scrim = document.getElementById('sidebar-scrim');
  const menuBtn = document.getElementById('mobile-menu-btn');
  function toggleSidebar(force) {
    if (!sidebar) return;
    const open = typeof force === 'boolean' ? force : !sidebar.classList.contains('is-open');
    sidebar.classList.toggle('is-open', open);
    if (scrim) scrim.classList.toggle('is-open', open);
    if (menuBtn) menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
  }
  if (menuBtn) menuBtn.addEventListener('click', () => toggleSidebar());
  if (scrim) scrim.addEventListener('click', () => toggleSidebar(false));

  /* ---------- Reading Completion Progress ---------- */
  function syncCompletionUI() {
    const completed = new Set(readJson(STORAGE.completed, []));
    document.querySelectorAll('[data-nav-slug]').forEach((el) => {
      el.classList.toggle('is-done', completed.has(el.dataset.navSlug));
    });
    const pct = Math.round((completed.size / totalChapters) * 100);
    const fill = document.getElementById('sidebar-progress-fill');
    const label = document.getElementById('sidebar-progress-text');
    if (fill) fill.style.width = `${pct}%`;
    if (label) label.textContent = `${completed.size} / ${totalChapters} read`;
    document.querySelectorAll('[data-complete-toggle]').forEach((btn) => {
      const isDone = completed.has(currentSlug);
      btn.classList.toggle('is-active', isDone);
      btn.textContent = isDone ? '✓ Completed' : 'Mark chapter complete';
    });
  }
  document.querySelectorAll('[data-complete-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!currentSlug) return;
      const completed = new Set(readJson(STORAGE.completed, []));
      if (completed.has(currentSlug)) completed.delete(currentSlug);
      else completed.add(currentSlug);
      writeJson(STORAGE.completed, [...completed]);
      syncCompletionUI();
    });
  });
  syncCompletionUI();

  /* ---------- Print / Save Current Chapter as PDF ---------- */
  document.querySelectorAll('[data-print-pdf]').forEach((btn) => {
    btn.addEventListener('click', () => window.print());
  });

  /* ---------- Reading Progress Bar & Scroll-Spy ---------- */
  const progressBar = document.getElementById('read-progress-bar');
  if (progressBar) {
    const updateProgress = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const pct = docHeight > 0 ? Math.min(100, Math.max(0, (window.scrollY / docHeight) * 100)) : 0;
      progressBar.style.width = `${pct}%`;
    };
    window.addEventListener('scroll', updateProgress, { passive: true });
    updateProgress();
  }

  const tocLinks = [...document.querySelectorAll('.toc-link')];
  if (tocLinks.length > 0 && 'IntersectionObserver' in window) {
    const headingMap = new Map();
    tocLinks.forEach((link) => {
      const id = link.getAttribute('href')?.slice(1);
      const heading = id && document.getElementById(id);
      if (heading) headingMap.set(heading, link);
    });
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            tocLinks.forEach((l) => l.classList.remove('is-active'));
            const activeLink = headingMap.get(entry.target);
            if (activeLink) activeLink.classList.add('is-active');
          }
        }
      },
      { rootMargin: '-70px 0px -72% 0px', threshold: 0 }
    );
    headingMap.forEach((_, heading) => observer.observe(heading));
  }

  /* ---------- Modals (Search, Bookmarks, Settings) ---------- */
  const modals = {
    search: document.getElementById('search-modal'),
    bookmarks: document.getElementById('bookmarks-modal'),
    settings: document.getElementById('settings-modal'),
  };
  function closeAllModals() {
    Object.values(modals).forEach((m) => m && m.classList.remove('is-open'));
  }
  function openModal(name) {
    closeAllModals();
    const m = modals[name];
    if (!m) return;
    m.classList.add('is-open');
    if (name === 'search') {
      const inp = document.getElementById('search-input');
      if (inp) { inp.focus(); inp.select(); }
    }
    if (name === 'bookmarks') renderBookmarks();
  }
  document.querySelectorAll('[data-open-search]').forEach((b) => b.addEventListener('click', () => openModal('search')));
  document.querySelectorAll('[data-open-bookmarks]').forEach((b) => b.addEventListener('click', () => openModal('bookmarks')));
  document.querySelectorAll('[data-open-settings]').forEach((b) => b.addEventListener('click', () => openModal('settings')));
  document.querySelectorAll('[data-close-modal]').forEach((b) => b.addEventListener('click', closeAllModals));
  Object.values(modals).forEach((m) => {
    if (m) m.addEventListener('click', (e) => { if (e.target === m) closeAllModals(); });
  });

  /* ---------- Bookmarks ---------- */
  function renderBookmarks() {
    const list = document.getElementById('bookmarks-list');
    if (!list) return;
    const bms = readJson(STORAGE.bookmarks, []);
    if (!bms.length) {
      list.innerHTML = '<p style="color:var(--ink-muted);font-size:0.9rem">No bookmarks yet. Click ★ Bookmark Chapter on any chapter page to save it here.</p>';
      return;
    }
    list.innerHTML = bms.map((b, i) => `
      <div style="display:flex;justify-content:space-between;align-items:center;padding:10px 0;border-bottom:1px solid var(--border)">
        <a href="${rootPrefix}chapters/${b.slug}.html" style="font-weight:600;text-decoration:none">${b.title}</a>
        <button type="button" class="icon-btn" data-remove-bm="${i}">✕</button>
      </div>`).join('');
    list.querySelectorAll('[data-remove-bm]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.removeBm);
        const cur = readJson(STORAGE.bookmarks, []);
        cur.splice(idx, 1);
        writeJson(STORAGE.bookmarks, cur);
        renderBookmarks();
        syncBookmarkBtn();
      });
    });
  }
  function syncBookmarkBtn() {
    const bms = readJson(STORAGE.bookmarks, []);
    const saved = bms.some((b) => b.slug === currentSlug);
    document.querySelectorAll('[data-bookmark-toggle]').forEach((btn) => {
      btn.classList.toggle('is-active', saved);
      btn.textContent = saved ? '★ Bookmarked' : '☆ Bookmark chapter';
    });
  }
  document.querySelectorAll('[data-bookmark-toggle]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!currentSlug) return;
      let bms = readJson(STORAGE.bookmarks, []);
      if (bms.some((b) => b.slug === currentSlug)) bms = bms.filter((b) => b.slug !== currentSlug);
      else bms.push({ slug: currentSlug, title: currentTitle });
      writeJson(STORAGE.bookmarks, bms);
      syncBookmarkBtn();
    });
  });
  syncBookmarkBtn();

  /* ---------- Chapter Video Overview Embed & Collapse ---------- */
  document.querySelectorAll('.chapter-video-card').forEach((card) => {
    const stage = card.querySelector('[data-video-embed]');
    const posterBtn = stage?.querySelector('[data-video-play]');
    const toggleBtn = card.querySelector('[data-video-toggle]');

    if (posterBtn && stage) {
      posterBtn.addEventListener('click', () => {
        const videoId = stage.dataset.videoId;
        const videoTitle = stage.dataset.videoTitle || 'Cybersecurity & Agentic AI Chapter Video';
        if (!videoId || stage.querySelector('iframe')) return;
        const params = new URLSearchParams({ autoplay: '1', rel: '0', modestbranding: '1' });
        const iframe = document.createElement('iframe');
        iframe.className = 'chapter-video-iframe';
        iframe.src = `https://www.youtube.com/embed/${encodeURIComponent(videoId)}?${params.toString()}`;
        iframe.title = videoTitle;
        iframe.setAttribute('allow', 'accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share');
        iframe.setAttribute('referrerpolicy', 'strict-origin-when-cross-origin');
        iframe.allowFullscreen = true;
        posterBtn.hidden = true;
        stage.appendChild(iframe);
        iframe.focus();
      });
    }

    if (toggleBtn) {
      toggleBtn.addEventListener('click', () => {
        const collapsed = card.classList.toggle('is-collapsed');
        toggleBtn.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
        toggleBtn.textContent = collapsed ? 'Show' : 'Hide';
        if (collapsed && stage) {
          const activeIframe = stage.querySelector('iframe');
          if (activeIframe) activeIframe.remove();
          if (posterBtn) posterBtn.hidden = false;
        }
      });
    }
  });

  /* ---------- Full-Text Search ---------- */
  const searchInput = document.getElementById('search-input');
  const searchResults = document.getElementById('search-results');
  if (searchInput && searchResults) {
    searchInput.addEventListener('input', () => {
      const q = searchInput.value.trim().toLowerCase();
      const idx = window.BOOK_SEARCH_INDEX || [];
      if (!q) {
        searchResults.innerHTML = '<div style="padding:18px;color:var(--ink-muted);font-size:0.9rem">Type to search across all 30 chapters, 83 figures, appendices, and references…</div>';
        return;
      }
      const hits = idx.filter((item) => item.haystack.includes(q)).slice(0, 24);
      if (!hits.length) {
        searchResults.innerHTML = '<div style="padding:18px;color:var(--ink-muted);font-size:0.9rem">No matching sections found.</div>';
        return;
      }
      searchResults.innerHTML = hits.map((h) => `
        <a class="search-result-item" href="${rootPrefix}chapters/${h.slug}.html${h.anchor ? '#' + h.anchor : ''}">
          <div class="search-result-title">${h.chapterLabel} · ${h.title}</div>
          <div class="search-result-snippet">${h.snippet}</div>
        </a>`).join('');
    });
  }

  /* ---------- Figure Zoom Lightbox ---------- */
  const lb = document.getElementById('figure-lightbox');
  const lbImg = document.getElementById('lightbox-img');
  const lbTitle = document.getElementById('lightbox-title');
  const lbCap = document.getElementById('lightbox-caption');
  const figs = [...document.querySelectorAll('.reader-figure img')];
  let lbIdx = -1;
  function showLb(i) {
    if (!lb || !figs.length) return;
    lbIdx = (i + figs.length) % figs.length;
    const img = figs[lbIdx];
    const fig = img.closest('figure');
    const cap = fig?.querySelector('figcaption')?.textContent || '';
    lbImg.src = img.src;
    lbImg.alt = img.alt || cap;
    lbTitle.textContent = `Figure ${lbIdx + 1} of ${figs.length}`;
    lbCap.textContent = cap;
    lb.classList.add('is-open');
  }
  figs.forEach((img, i) => {
    img.style.cursor = 'zoom-in';
    img.addEventListener('click', () => showLb(i));
  });
  document.getElementById('lightbox-prev')?.addEventListener('click', () => showLb(lbIdx - 1));
  document.getElementById('lightbox-next')?.addEventListener('click', () => showLb(lbIdx + 1));
  document.getElementById('lightbox-close')?.addEventListener('click', () => lb?.classList.remove('is-open'));
  lb?.addEventListener('click', (e) => { if (e.target === lb) lb.classList.remove('is-open'); });

  /* ---------- Interactive Chapter Quiz (120 MCQs) ---------- */
  const quizSection = document.getElementById('chapter-quiz');
  if (quizSection) {
    const slug = quizSection.dataset.quizSlug || currentSlug;
    const qCards = [...quizSection.querySelectorAll('.quiz-q-card')];
    const scorePill = document.getElementById('quiz-score-pill');
    const resetBtn = quizSection.querySelector('[data-quiz-reset]');

    function renderQuizState() {
      const allScores = readJson(STORAGE.quizScores, {});
      const chState = allScores[slug] || {};
      let answered = 0;
      let correct = 0;

      qCards.forEach((card) => {
        const qi = card.dataset.qIdx;
        const answer = card.dataset.answer;
        const rec = chState[qi];
        const fb = card.querySelector('.quiz-feedback');
        const fbBadge = card.querySelector('.quiz-fb-badge');
        const opts = [...card.querySelectorAll('.quiz-opt')];

        opts.forEach((opt) => {
          opt.classList.remove('is-correct', 'is-wrong', 'is-reveal-correct');
          const inp = opt.querySelector('input[type="radio"]');
          if (inp) inp.checked = !!(rec && rec.selected === opt.dataset.opt);
        });

        if (rec && rec.selected) {
          answered += 1;
          const isRight = rec.selected === answer;
          if (isRight) correct += 1;
          opts.forEach((opt) => {
            if (opt.dataset.opt === rec.selected) {
              opt.classList.add(isRight ? 'is-correct' : 'is-wrong');
            } else if (!isRight && opt.dataset.opt === answer) {
              opt.classList.add('is-reveal-correct');
            }
          });
          if (fb) {
            fb.hidden = false;
            fb.classList.toggle('is-correct', isRight);
            fb.classList.toggle('is-wrong', !isRight);
            if (fbBadge) {
              fbBadge.textContent = isRight
                ? '✓ Correct.'
                : `✕ Incorrect (Answer: ${answer}).`;
            }
          }
        } else if (fb) {
          fb.hidden = true;
          fb.classList.remove('is-correct', 'is-wrong');
        }
      });

      if (scorePill) {
        scorePill.textContent =
          answered === 0
            ? `0 / ${qCards.length} answered`
            : `${correct} / ${qCards.length} correct (${answered} answered)`;
        scorePill.classList.toggle('is-perfect', answered === qCards.length && correct === qCards.length);
      }
    }

    qCards.forEach((card) => {
      const qi = card.dataset.qIdx;
      const answer = card.dataset.answer;
      card.querySelectorAll('input[type="radio"]').forEach((inp) => {
        inp.addEventListener('change', () => {
          const allScores = readJson(STORAGE.quizScores, {});
          if (!allScores[slug]) allScores[slug] = {};
          allScores[slug][qi] = { selected: inp.value, correct: inp.value === answer };
          writeJson(STORAGE.quizScores, allScores);
          renderQuizState();
        });
      });
    });

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        const allScores = readJson(STORAGE.quizScores, {});
        delete allScores[slug];
        writeJson(STORAGE.quizScores, allScores);
        renderQuizState();
      });
    }

    renderQuizState();
  }

  /* ---------- Homepage Mastery & Readiness Dashboard ---------- */
  const masterySection = document.getElementById('mastery-dashboard');
  if (masterySection) {
    function renderMasteryDashboard() {
      const allScores = readJson(STORAGE.quizScores, {});
      const completed = new Set(readJson(STORAGE.completed, []));
      let totalCorrect = 0;
      let totalAnswered = 0;

      for (let i = 1; i <= 30; i += 1) {
        const sl = 'ch' + String(i).padStart(2, '0');
        const chRec = allScores[sl] || {};
        Object.values(chRec).forEach((entry) => {
          if (entry && entry.selected) {
            totalAnswered += 1;
            if (entry.correct) totalCorrect += 1;
          }
        });
      }

      let chaptersCompleted = 0;
      for (let i = 1; i <= 30; i += 1) {
        if (completed.has('ch' + String(i).padStart(2, '0'))) chaptersCompleted += 1;
      }

      const pct = Math.round((totalCorrect / 120) * 100);
      const corrEl = document.getElementById('mastery-correct-val');
      const pctEl = document.getElementById('mastery-pct-sub');
      const ansEl = document.getElementById('mastery-answered-val');
      const chEl = document.getElementById('mastery-chapters-val');
      if (corrEl) corrEl.textContent = `${totalCorrect} / 120`;
      if (pctEl) pctEl.textContent = `${pct}% verified correct`;
      if (ansEl) ansEl.textContent = `${totalAnswered} / 120`;
      if (chEl) chEl.textContent = `${chaptersCompleted} / 30`;

      masterySection.querySelectorAll('[data-mastery-part]').forEach((row) => {
        const slugs = (row.dataset.partSlugs || '').split(',').filter(Boolean);
        const partTotal = Number(row.dataset.partTotal || slugs.length * 4);
        let partCorrect = 0;
        slugs.forEach((sl) => {
          const chRec = allScores[sl] || {};
          Object.values(chRec).forEach((entry) => {
            if (entry && entry.correct) partCorrect += 1;
          });
        });
        const partPct = partTotal > 0 ? Math.round((partCorrect / partTotal) * 100) : 0;
        const scoreEl = row.querySelector('[data-part-score]');
        const barEl = row.querySelector('[data-part-bar]');
        if (scoreEl) scoreEl.textContent = `${partCorrect} / ${partTotal} (${partPct}%)`;
        if (barEl) barEl.style.width = `${partPct}%`;
      });
    }

    const resetMasteryBtn = document.getElementById('btn-reset-mastery');
    if (resetMasteryBtn) {
      let armed = false;
      let timer = null;
      resetMasteryBtn.addEventListener('click', () => {
        if (!armed) {
          armed = true;
          resetMasteryBtn.textContent = 'Click again to confirm reset';
          resetMasteryBtn.classList.add('is-active');
          timer = setTimeout(() => {
            armed = false;
            resetMasteryBtn.textContent = 'Reset Quiz Progress';
            resetMasteryBtn.classList.remove('is-active');
          }, 4000);
          return;
        }
        clearTimeout(timer);
        armed = false;
        resetMasteryBtn.textContent = 'Reset Quiz Progress';
        resetMasteryBtn.classList.remove('is-active');
        writeJson(STORAGE.quizScores, {});
        renderMasteryDashboard();
      });
    }

    const certNameInput = document.getElementById('cert-student-name');
    const certBtn = document.getElementById('btn-print-certificate');
    if (certNameInput) {
      try { certNameInput.value = localStorage.getItem('cyber_ai_student_name') || ''; } catch {}
      certNameInput.addEventListener('input', () => {
        try { localStorage.setItem('cyber_ai_student_name', certNameInput.value.trim()); } catch {}
      });
    }
    if (certBtn) {
      certBtn.addEventListener('click', () => {
        const studentName = (certNameInput?.value || '').trim() || 'GWU EMSE 6540 Graduate Scholar';
        const allScores = readJson(STORAGE.quizScores, {});
        const completed = new Set(readJson(STORAGE.completed, []));
        const fcProg = readJson('cyber_ai_flashcards', {});
        const ctfProg = readJson('cyber_ai_ctf', {});

        let quizCorrect = 0;
        let quizAnswered = 0;
        for (let i = 1; i <= 30; i += 1) {
          const chRec = allScores['ch' + String(i).padStart(2, '0')] || {};
          Object.values(chRec).forEach((entry) => {
            if (entry && entry.selected) {
              quizAnswered += 1;
              if (entry.correct) quizCorrect += 1;
            }
          });
        }
        let chaptersDone = 0;
        for (let i = 1; i <= 30; i += 1) {
          if (completed.has('ch' + String(i).padStart(2, '0'))) chaptersDone += 1;
        }
        const fcMastered = Object.values(fcProg).filter((v) => v === 'mastered').length;
        const ctfSolved = Object.values(ctfProg).filter((v) => v === true).length;
        const dateStr = new Date().toISOString().slice(0, 10);
        const rawCode = `${studentName}|${quizCorrect}|${chaptersDone}|${fcMastered}|${ctfSolved}|${dateStr}`;
        let h = 2166136261;
        for (let i = 0; i < rawCode.length; i += 1) {
          h ^= rawCode.charCodeAt(i);
          h = Math.imul(h, 16777619);
        }
        const verifyId = 'EMSE6540-' + (h >>> 0).toString(16).toUpperCase().padStart(8, '0');
        const safeName = studentName.replace(/[&<>"]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[ch]));

        const certHtml = `<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><title>EMSE 6540 Mastery Transcript — ${safeName}</title>
<style>
  @page { size: landscape; margin: 0.45in; }
  body { font-family: Georgia, serif; background: #FAF8F3; color: #0F172A; margin: 0; padding: 28px; display: flex; justify-content: center; }
  .cert { width: 960px; background: #FFF; border: 6px double #033C5A; outline: 2px solid #AA9868; outline-offset: -14px; padding: 42px 54px; box-sizing: border-box; text-align: center; }
  .kicker { font-family: system-ui, sans-serif; font-size: 12px; letter-spacing: 0.16em; text-transform: uppercase; color: #0B5D6B; font-weight: 700; }
  h1 { font-size: 34px; color: #033C5A; margin: 10px 0 6px; }
  .sub { font-family: system-ui, sans-serif; color: #475569; font-size: 14px; margin: 0 0 22px; }
  .name { font-size: 30px; color: #033C5A; border-bottom: 2px solid #AA9868; display: inline-block; padding: 4px 28px 6px; margin: 6px 0 18px; }
  .grid { display: grid; grid-template-columns: repeat(4, 1fr); gap: 14px; margin: 20px 0 26px; font-family: system-ui, sans-serif; }
  .kpi { background: #F8FAFC; border: 1px solid #CBD5E1; border-top: 3px solid #0B5D6B; border-radius: 6px; padding: 14px 10px; }
  .kpi-num { font-size: 22px; font-weight: 800; color: #033C5A; }
  .kpi-lbl { font-size: 11px; color: #475569; text-transform: uppercase; letter-spacing: 0.05em; margin-top: 4px; }
  .foot { display: flex; justify-content: space-between; align-items: flex-end; margin-top: 26px; font-family: system-ui, sans-serif; font-size: 12px; color: #475569; border-top: 1px solid #E2E8F0; padding-top: 14px; text-align: left; }
  .no-print { margin-top: 18px; }
  .btn { background: #033C5A; color: #FFF; border: none; border-radius: 6px; padding: 10px 20px; font-weight: 700; cursor: pointer; font-size: 14px; }
  @media print { body { background: #FFF; padding: 0; } .no-print { display: none !important; } }
</style></head><body><div class="cert">
  <div class="kicker">GWU SEAS · EMSE 6540 · Interactive Graduate Reader Transcript</div>
  <h1>Certificate of Course Mastery Progress</h1>
  <p class="sub">Principles of Cybersecurity in the Age of Agentic AI (Revised Edition, January 2027)</p>
  <div class="name">${safeName}</div>
  <p style="max-width:680px;margin:0 auto;font-size:15px;line-height:1.55">Verified self-paced engineering &amp; assessment progress recorded in the interactive graduate textbook reader covering NIST CSF 2.0, FIPS 203/204 PQC, Zero Trust, OWASP ASI01–10, MITRE ATLAS, and FAIR Quantitative Risk.</p>
  <div class="grid">
    <div class="kpi"><div class="kpi-num">${quizCorrect} / 120</div><div class="kpi-lbl">MCQs Verified (${quizAnswered} attempted)</div></div>
    <div class="kpi"><div class="kpi-num">${chaptersDone} / 30</div><div class="kpi-lbl">Chapters Completed</div></div>
    <div class="kpi"><div class="kpi-num">${fcMastered} / 134</div><div class="kpi-lbl">Flashcards Mastered</div></div>
    <div class="kpi"><div class="kpi-num">${ctfSolved} / 6</div><div class="kpi-lbl">Defense Missions Verified</div></div>
  </div>
  <div class="foot">
    <div><strong>Dr. Edward H. Ghafari</strong><br>Principles of Cybersecurity in the Age of Agentic AI</div>
    <div style="text-align:right">Issued: ${dateStr}<br>Verification ID: <code>${verifyId}</code></div>
  </div>
  <div class="no-print"><button class="btn" onclick="window.print()">⎙ Print / Save as PDF</button></div>
</div></body></html>`;

        const w = window.open('', '_blank');
        if (w) {
          w.document.open();
          w.document.write(certHtml);
          w.document.close();
        }
      });
    }

    renderMasteryDashboard();
  }

  /* ---------- Live Glossary Filter (Appendix D) ---------- */
  const glossaryInput = document.getElementById('glossary-filter');
  const glossaryTable = document.getElementById('glossary-table');
  const glossaryCount = document.getElementById('glossary-count');
  if (glossaryInput && glossaryTable) {
    const rows = [...glossaryTable.querySelectorAll('tbody tr')];
    const alphaBtns = [...document.querySelectorAll('[data-glossary-letter]')];
    let activeLetter = 'ALL';

    function applyGlossaryFilter() {
      const q = glossaryInput.value.trim().toLowerCase();
      let shown = 0;
      rows.forEach((tr) => {
        const termText = (tr.cells[0]?.textContent || '').trim();
        const fullText = tr.textContent.toLowerCase();
        const firstChar = termText.replace(/^[^A-Za-z0-9]+/, '').charAt(0).toUpperCase();
        const matchLetter = activeLetter === 'ALL' || firstChar === activeLetter;
        const matchQuery = !q || fullText.includes(q);
        const visible = matchLetter && matchQuery;
        tr.hidden = !visible;
        if (visible) shown += 1;
      });
      if (glossaryCount) {
        glossaryCount.textContent = `Showing ${shown} of ${rows.length} terms`;
      }
    }

    glossaryInput.addEventListener('input', applyGlossaryFilter);
    alphaBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        activeLetter = btn.dataset.glossaryLetter || 'ALL';
        alphaBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
        applyGlossaryFilter();
      });
    });
    applyGlossaryFilter();
  }

  /* ---------- Offline PWA Service Worker Registration ---------- */
  if ('serviceWorker' in navigator && /^https?:/.test(window.location.protocol)) {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register(`${rootPrefix}sw.js`).catch(() => {});
    });
  }

  /* ---------- Keyboard Shortcuts ---------- */
  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      openModal('search');
    } else if (e.key === 'Escape') {
      closeAllModals();
      lb?.classList.remove('is-open');
    } else if (e.key === '/' && !/INPUT|TEXTAREA/.test(document.activeElement?.tagName || '')) {
      e.preventDefault();
      openModal('search');
    }
  });
})();
