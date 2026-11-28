(() => {
  const progressBar = document.getElementById('progressBar');
  const readPercent = document.getElementById('readPercent');
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const tocLinks = Array.from(document.querySelectorAll('.toc-link'));
  const chapters = Array.from(document.querySelectorAll('.chapter'));
  const revealEls = Array.from(document.querySelectorAll('.reveal'));
  const lensBtns = Array.from(document.querySelectorAll('.lens-btn'));
  const clashTabs = Array.from(document.querySelectorAll('.clash-tab'));
  const clashPanes = Array.from(document.querySelectorAll('.clash-pane'));
  const qaItems = Array.from(document.querySelectorAll('.qa-item'));
  const expandAllQa = document.getElementById('expandAllQa');
  const collapseAllQa = document.getElementById('collapseAllQa');
  const searchInput = document.getElementById('pageSearch');
  const searchCount = document.getElementById('searchCount');
  const searchDropdown = document.getElementById('searchDropdown');
  const toast = document.getElementById('toast');
  const qrTrigger = document.getElementById('qrTrigger');
  const lightbox = document.getElementById('lightbox');
  const closeLightbox = document.getElementById('closeLightbox');

  // Toast helper
  let toastTimer = null;
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2200);
  }

  // Reading progress
  function updateProgress() {
    const doc = document.documentElement;
    const scrollTop = window.scrollY || doc.scrollTop;
    const maxScroll = Math.max(1, doc.scrollHeight - doc.clientHeight);
    const pct = Math.min(100, Math.max(0, (scrollTop / maxScroll) * 100));
    if (progressBar) progressBar.style.width = `${pct.toFixed(1)}%`;
    if (readPercent) readPercent.textContent = `${Math.round(pct)}%`;
  }
  window.addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();

  // Scroll reveal (never trap scrolled-past or jumped sections at opacity 0)
  function revealVisible() {
    const vh = window.innerHeight || 900;
    revealEls.forEach((el) => {
      if (el.classList.contains('is-revealed')) return;
      const rect = el.getBoundingClientRect();
      if (rect.top < vh + 80) {
        el.classList.add('is-revealed');
      }
    });
  }
  window.addEventListener('scroll', revealVisible, { passive: true });
  revealVisible();

  // Auto-hide floating contact button when author card is visible
  const floatingContact = document.querySelector('.floating-contact');
  const authorCard = document.getElementById('authorCard');
  if ('IntersectionObserver' in window && floatingContact && authorCard) {
    const fcObs = new IntersectionObserver(
      (entries) => {
        const visible = entries[0]?.isIntersecting;
        floatingContact.style.opacity = visible ? '0' : '1';
        floatingContact.style.pointerEvents = visible ? 'none' : 'auto';
      },
      { threshold: 0.15 }
    );
    fcObs.observe(authorCard);
  }

  // Active TOC section tracking
  if ('IntersectionObserver' in window && chapters.length && tocLinks.length) {
    const tocObs = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (!visible.length) return;
        const activeId = visible[0].target.id;
        tocLinks.forEach((link) => {
          link.classList.toggle('is-active', link.getAttribute('href') === `#${activeId}`);
        });
      },
      { rootMargin: '-128px 0px -60% 0px', threshold: 0.04 }
    );
    chapters.forEach((sec) => tocObs.observe(sec));
  }

  // Mobile drawer
  if (mobileMenuBtn && mobileDrawer) {
    mobileMenuBtn.addEventListener('click', () => {
      const open = mobileMenuBtn.getAttribute('aria-expanded') === 'true';
      mobileMenuBtn.setAttribute('aria-expanded', String(!open));
      mobileDrawer.hidden = open;
    });
    mobileDrawer.querySelectorAll('a').forEach((a) => {
      a.addEventListener('click', () => {
        mobileMenuBtn.setAttribute('aria-expanded', 'false');
        mobileDrawer.hidden = true;
      });
    });
  }

  // Scroll to author contact card
  document.querySelectorAll('[data-scroll-contact]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const target = document.getElementById('authorCard');
      if (target) {
        target.classList.add('is-revealed');
        target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    });
  });

  // Persona Lens Filter
  lensBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const lens = btn.dataset.lens || 'all';
      lensBtns.forEach((b) => {
        const active = b === btn;
        b.classList.toggle('is-active', active);
        b.setAttribute('aria-selected', String(active));
      });
      let firstMatch = null;
      chapters.forEach((sec) => {
        const tags = (sec.dataset.tags || '').split(/\s+/);
        const match = lens === 'all' || tags.includes(lens);
        sec.classList.toggle('is-dimmed', !match);
        if (match && !firstMatch && sec.id !== 'overview') firstMatch = sec;
      });
      if (lens !== 'all' && firstMatch) {
        firstMatch.classList.add('is-revealed');
        firstMatch.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // Roundtable 5-topic clash switcher
  clashTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const key = tab.dataset.clash;
      clashTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      clashPanes.forEach((pane) => {
        pane.classList.toggle('is-active', pane.dataset.clashPane === key);
      });
    });
  });

  // Q&A controls
  if (expandAllQa) {
    expandAllQa.addEventListener('click', () => {
      qaItems.forEach((d) => { d.open = true; });
      showToast('已展开全部 Q&A');
    });
  }
  if (collapseAllQa) {
    collapseAllQa.addEventListener('click', () => {
      qaItems.forEach((d) => { d.open = false; });
      showToast('已收起全部 Q&A');
    });
  }

  // Copy helpers (target element or literal text)
  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
  }

  document.querySelectorAll('[data-copy-target]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const el = document.getElementById(btn.dataset.copyTarget);
      if (!el) return;
      await copyText(el.textContent.trim());
      showToast('已复制提示词模板');
    });
  });

  document.querySelectorAll('[data-copy-text]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const txt = btn.dataset.copyText;
      if (!txt) return;
      await copyText(txt);
      showToast(`已复制微信号：${txt}`);
    });
  });

  // Interactive Action Playbook with localStorage
  const PB_KEY = 'kosx_1128_playbook_v2';
  const pbChecks = Array.from(document.querySelectorAll('[data-pb]'));
  const pbProgressText = document.getElementById('pbProgressText');
  const pbFill = document.getElementById('pbFill');
  const resetPlaybook = document.getElementById('resetPlaybook');

  function loadPlaybook() {
    let saved = {};
    try {
      saved = JSON.parse(localStorage.getItem(PB_KEY) || '{}');
    } catch {
      saved = {};
    }
    pbChecks.forEach((cb) => {
      cb.checked = Boolean(saved[cb.dataset.pb]);
    });
    updatePlaybookUI();
  }

  function updatePlaybookUI() {
    const total = pbChecks.length;
    const done = pbChecks.filter((c) => c.checked).length;
    if (pbProgressText) pbProgressText.textContent = `${done} / ${total}`;
    if (pbFill) pbFill.style.width = `${total ? (done / total) * 100 : 0}%`;
    const state = {};
    pbChecks.forEach((c) => {
      if (c.checked) state[c.dataset.pb] = true;
    });
    try {
      localStorage.setItem(PB_KEY, JSON.stringify(state));
    } catch {
      // ignore storage errors
    }
  }

  pbChecks.forEach((cb) => cb.addEventListener('change', updatePlaybookUI));
  if (resetPlaybook) {
    resetPlaybook.addEventListener('click', () => {
      pbChecks.forEach((cb) => { cb.checked = false; });
      updatePlaybookUI();
      showToast('已重置复盘行动清单');
    });
  }
  loadPlaybook();

  // Instant Search with dropdown jump + "/" shortcut
  function buildSnippet(text, q) {
    const lower = text.toLowerCase();
    const idx = lower.indexOf(q);
    if (idx < 0) return text.slice(0, 72);
    const start = Math.max(0, idx - 22);
    const end = Math.min(text.length, idx + q.length + 52);
    return `${start > 0 ? '…' : ''}${text.slice(start, end).replace(/\s+/g, ' ')}${end < text.length ? '…' : ''}`;
  }

  if (searchInput && searchDropdown) {
    searchInput.addEventListener('input', () => {
      const q = searchInput.value.trim().toLowerCase();
      if (!q) {
        chapters.forEach((sec) => sec.classList.remove('is-dimmed'));
        searchDropdown.hidden = true;
        searchDropdown.innerHTML = '';
        if (searchCount) searchCount.hidden = true;
        return;
      }

      const hits = [];
      chapters.forEach((sec) => {
        const text = sec.innerText;
        const match = text.toLowerCase().includes(q);
        sec.classList.toggle('is-dimmed', !match);
        if (match) {
          hits.push({
            id: sec.id,
            title: sec.dataset.title || sec.id,
            snippet: buildSnippet(text, q),
          });
        }
      });

      if (searchCount) {
        searchCount.hidden = false;
        searchCount.textContent = hits.length ? `${hits.length} 节` : '0 节';
      }

      if (hits.length) {
        searchDropdown.innerHTML = hits
          .map(
            (h) =>
              `<button type="button" class="search-hit" data-jump="${h.id}"><strong>${h.title}</strong><span>${h.snippet}</span></button>`
          )
          .join('');
        searchDropdown.hidden = false;
        qaItems.forEach((d) => {
          if (d.innerText.toLowerCase().includes(q)) d.open = true;
        });
      } else {
        searchDropdown.innerHTML = '<div class="search-hit"><strong>未找到匹配内容</strong><span>试试搜索：得否 / Orbital / 泰勒 / 简历 / 长投 / 124 / 矿</span></div>';
        searchDropdown.hidden = false;
      }
    });

    searchDropdown.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-jump]');
      if (!btn) return;
      const target = document.getElementById(btn.dataset.jump);
      if (target) {
        target.classList.add('is-revealed');
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      searchDropdown.hidden = true;
    });

    document.addEventListener('click', (e) => {
      if (!e.target.closest('#searchWrap')) searchDropdown.hidden = true;
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === '/' && document.activeElement !== searchInput && !['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) {
        e.preventDefault();
        searchInput.focus();
      } else if (e.key === 'Escape') {
        searchDropdown.hidden = true;
        if (lightbox && !lightbox.hidden) lightbox.hidden = true;
      }
    });
  }

  // QR Lightbox
  if (qrTrigger && lightbox) {
    qrTrigger.addEventListener('click', () => {
      lightbox.hidden = false;
    });
    lightbox.addEventListener('click', (e) => {
      if (e.target === lightbox) lightbox.hidden = true;
    });
  }
  if (closeLightbox && lightbox) {
    closeLightbox.addEventListener('click', () => {
      lightbox.hidden = true;
    });
  }
})();
