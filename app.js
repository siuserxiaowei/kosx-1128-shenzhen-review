(() => {
  const progressBar = document.getElementById('progressBar');
  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileDrawer = document.getElementById('mobileDrawer');
  const tocLinks = Array.from(document.querySelectorAll('.toc-link'));
  const chapters = Array.from(document.querySelectorAll('.chapter'));
  const lensBtns = Array.from(document.querySelectorAll('.lens-btn'));
  const panelTabs = Array.from(document.querySelectorAll('.panel-tab'));
  const guestCards = Array.from(document.querySelectorAll('.guest-card'));
  const panelMatrix = document.getElementById('panelMatrix');
  const searchInput = document.getElementById('pageSearch');
  const searchCount = document.getElementById('searchCount');
  const expandAllQa = document.getElementById('expandAllQa');
  const collapseAllQa = document.getElementById('collapseAllQa');
  const qaItems = Array.from(document.querySelectorAll('.qa-item'));
  const copyButtons = Array.from(document.querySelectorAll('.copy-btn'));
  const toast = document.getElementById('toast');

  let toastTimer = null;
  function showToast(msg) {
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add('is-visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('is-visible'), 2200);
  }

  // Reading progress bar
  function updateProgress() {
    const doc = document.documentElement;
    const scrollTop = window.scrollY || doc.scrollTop;
    const maxScroll = Math.max(1, doc.scrollHeight - doc.clientHeight);
    const pct = Math.min(100, Math.max(0, (scrollTop / maxScroll) * 100));
    if (progressBar) progressBar.style.width = `${pct.toFixed(1)}%`;
  }
  window.addEventListener('scroll', updateProgress, { passive: true });
  updateProgress();

  // Mobile drawer
  if (mobileMenuBtn && mobileDrawer) {
    mobileMenuBtn.addEventListener('click', () => {
      const expanded = mobileMenuBtn.getAttribute('aria-expanded') === 'true';
      mobileMenuBtn.setAttribute('aria-expanded', String(!expanded));
      mobileDrawer.hidden = expanded;
    });
    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        mobileMenuBtn.setAttribute('aria-expanded', 'false');
        mobileDrawer.hidden = true;
      });
    });
  }

  // Active TOC highlight on scroll
  if ('IntersectionObserver' in window && chapters.length && tocLinks.length) {
    const observer = new IntersectionObserver(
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
      { rootMargin: '-125px 0px -62% 0px', threshold: 0.05 }
    );
    chapters.forEach((sec) => observer.observe(sec));
  }

  // Persona Lens filter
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
        const matched = lens === 'all' || tags.includes(lens);
        sec.classList.toggle('is-dimmed', !matched);
        if (matched && !firstMatch && sec.id !== 'overview') {
          firstMatch = sec;
        }
      });
      if (lens !== 'all' && firstMatch) {
        firstMatch.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

  // Roundtable guest focus tabs
  panelTabs.forEach((tab) => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.guest || 'all';
      panelTabs.forEach((t) => {
        const active = t === tab;
        t.classList.toggle('is-active', active);
        t.setAttribute('aria-selected', String(active));
      });
      if (panelMatrix) {
        panelMatrix.style.display = target === 'all' ? '' : 'none';
      }
      guestCards.forEach((card) => {
        const isTarget = card.dataset.guestId === target;
        card.classList.toggle('is-hidden', target !== 'all' && !isTarget);
        card.classList.toggle('is-expanded', target !== 'all' && isTarget);
      });
    });
  });

  // Expand / collapse all Q&A
  if (expandAllQa) {
    expandAllQa.addEventListener('click', () => {
      qaItems.forEach((d) => {
        d.open = true;
      });
      showToast('已展开全部 Q&A');
    });
  }
  if (collapseAllQa) {
    collapseAllQa.addEventListener('click', () => {
      qaItems.forEach((d) => {
        d.open = false;
      });
      showToast('已收起全部 Q&A');
    });
  }

  // Copy prompt template
  copyButtons.forEach((btn) => {
    btn.addEventListener('click', async () => {
      const targetId = btn.dataset.copyTarget;
      const el = targetId ? document.getElementById(targetId) : null;
      if (!el) return;
      const text = el.textContent.trim();
      try {
        await navigator.clipboard.writeText(text);
        showToast('已复制到剪贴板');
      } catch {
        const ta = document.createElement('textarea');
        ta.value = text;
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
        showToast('已复制到剪贴板');
      }
    });
  });

  // Simple chapter-level live search + jump
  if (searchInput) {
    searchInput.addEventListener('input', () => {
      const q = searchInput.value.trim().toLowerCase();
      if (!q) {
        chapters.forEach((sec) => sec.classList.remove('is-dimmed'));
        if (searchCount) searchCount.textContent = '';
        return;
      }
      let hits = 0;
      let firstHit = null;
      chapters.forEach((sec) => {
        const text = sec.innerText.toLowerCase();
        const match = text.includes(q);
        sec.classList.toggle('is-dimmed', !match);
        if (match) {
          hits += 1;
          if (!firstHit) firstHit = sec;
        }
      });
      if (searchCount) {
        searchCount.textContent = hits > 0 ? `命中 ${hits} 节` : '无匹配';
      }
      if (hits > 0 && q.length >= 2 && firstHit) {
        qaItems.forEach((d) => {
          if (d.innerText.toLowerCase().includes(q)) d.open = true;
        });
      }
    });
  }
})();
