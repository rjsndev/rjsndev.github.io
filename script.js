(() => {
  'use strict';

  /* ==========================================================================
     1. Safe Single-Pass C# Syntax Highlighter
     ========================================================================== */
  const CSHARP_KEYWORDS = new Set([
    'using', 'namespace', 'public', 'private', 'protected', 'internal',
    'class', 'struct', 'interface', 'enum', 'sealed', 'readonly', 'static',
    'async', 'await', 'void', 'return', 'if', 'else', 'switch', 'case',
    'for', 'foreach', 'while', 'new', 'null', 'true', 'false', 'var', 'override'
  ]);

  const CSHARP_TYPES = new Set([
    'MenuManager', 'MenuState', 'Stack', 'Dictionary', 'Task', 'UniTask',
    'CancellationToken', 'FTUEPipeline', 'FTUEStep', 'IOnboardingRule',
    'AIBehavior', 'TacticalGrid', 'ActionScore', 'UnitContext', 'GameObject',
    'ScriptableObject', 'NetworkSync', 'ExpressionId', 'Vector3', 'int', 'float', 'bool', 'string'
  ]);

  function escapeHtml(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function highlightCSharp(source) {
    const tokenRegex = /(\/\/[^\n]*|"(?:\\.|[^"\\])*"|\b\d+(?:\.\d+)?f?\b|\b[A-Za-z_][A-Za-z0-9_]*\b)/g;
    let result = '';
    let lastIndex = 0;
    let match;

    while ((match = tokenRegex.exec(source)) !== null) {
      if (match.index > lastIndex) {
        result += escapeHtml(source.slice(lastIndex, match.index));
      }

      const token = match[0];
      const escaped = escapeHtml(token);

      if (token.startsWith('//')) {
        result += `<span class="tok-com">${escaped}</span>`;
      } else if (token.startsWith('"')) {
        result += `<span class="tok-str">${escaped}</span>`;
      } else if (/^\d/.test(token)) {
        result += `<span class="tok-num">${escaped}</span>`;
      } else if (CSHARP_KEYWORDS.has(token)) {
        result += `<span class="tok-kw">${escaped}</span>`;
      } else if (CSHARP_TYPES.has(token)) {
        result += `<span class="tok-type">${escaped}</span>`;
      } else {
        const nextChar = source[tokenRegex.lastIndex];
        if (nextChar === '(') {
          result += `<span class="tok-fn">${escaped}</span>`;
        } else {
          result += escaped;
        }
      }

      lastIndex = tokenRegex.lastIndex;
    }

    if (lastIndex < source.length) {
      result += escapeHtml(source.slice(lastIndex));
    }
    return result;
  }

  /* ==========================================================================
     2. Mobile Navigation & Scroll Spy
     ========================================================================== */
  const menuToggleBtn = document.getElementById('mobile-menu-toggle');
  const mobileDrawer = document.getElementById('mobile-drawer');

  function setDrawerOpen(isOpen) {
    if (!menuToggleBtn || !mobileDrawer) return;
    mobileDrawer.classList.toggle('is-open', isOpen);
    menuToggleBtn.setAttribute('aria-expanded', String(isOpen));
    mobileDrawer.setAttribute('aria-hidden', String(!isOpen));
  }

  if (menuToggleBtn && mobileDrawer) {
    menuToggleBtn.addEventListener('click', () => {
      const currentlyOpen = mobileDrawer.classList.contains('is-open');
      setDrawerOpen(!currentlyOpen);
    });

    mobileDrawer.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => setDrawerOpen(false));
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && mobileDrawer.classList.contains('is-open')) {
        setDrawerOpen(false);
        menuToggleBtn.focus();
      }
    });
  }

  // Highlight active nav link on scroll
  const navLinks = Array.from(document.querySelectorAll('.nav-links a'));
  const sectionTargets = navLinks
    .map((a) => document.querySelector(a.getAttribute('href')))
    .filter(Boolean);

  if ('IntersectionObserver' in window && sectionTargets.length > 0) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const id = `#${entry.target.id}`;
            navLinks.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === id));
          }
        });
      },
      { rootMargin: '-35% 0px -55% 0px' }
    );
    sectionTargets.forEach((sec) => observer.observe(sec));
  }

  /* ==========================================================================
     4. Section 3: Shipped Projects Technical Deep-Dive Modal
     ========================================================================== */
  const PROJECT_DETAILS = {
    indus: {
      eyebrow: '01 / INDUS — AAA BATTLE ROYALE',
      title: 'Indus — Core Systems & FTUE Architecture',
      metrics: [
        { val: 'Unity / C#', lbl: 'Engine & Language' },
        { val: 'Mobile AAA', lbl: 'Target Platform' },
        { val: 'Full Ownership', lbl: 'FTUE & Expressions' }
      ],
      summary:
        'Engineered foundational lobby, onboarding, and social gameplay pipelines for a large-scale mobile battle royale supporting high concurrency and strict frame-time budgets.',
      contributions: [
        'Architected a deterministic, data-driven First-Time User Experience (FTUE) pipeline with checkpoint recovery across network interrupts.',
        'Engineered the Menu Manager state machine and asynchronous view routing to keep lobby transitions responsive and leak-free.',
        'Owned end-to-end implementation of in-game Expression & social systems, including loadout equip flows and networked emote triggers.'
      ],
      snippet: `// Checkpoint-resilient FTUE stage transition\nif (!session.HasCompletedFlag(step.CheckpointKey))\n{\n  await step.ActivateAsync(session, ct);\n  session.CommitCheckpoint(step.CheckpointKey);\n}`
    },
    crimson: {
      eyebrow: '02 / CRIMSON TACTICS — AA TACTICAL RPG',
      title: 'Crimson Tactics — Tactical AI, Turn Loops & Steam Pipeline',
      modalBg: 'assets/images/crimson-tactics-deepdive-bg.jpg',
      metrics: [
        { val: 'Unity / C#', lbl: 'Engine & Language' },
        { val: 'PC / Steam', lbl: 'Shipped Platform' },
        { val: 'Steamworks', lbl: 'Release & Build Ops' }
      ],
      summary:
        'Built core tactical RPG combat mechanics, deterministic turn-order evaluation, and technical-artist editor tooling for a shipped PC title on Steam.',
      contributions: [
        'Implemented grid-based gameplay mechanics, utility-scoring tactical AI, and turn queue state synchronization.',
        'Built custom Unity Inspector drawers and validation windows so designers and technical artists could author abilities safely.',
        'Managed Steamworks SDK integration, depot builds, and Git branching/release hygiene across milestones.'
      ]
    },
    shuttle: {
      eyebrow: '03 / SHUTTLE UP! & CUSTOM TOOLS',
      title: 'Shuttle Up! — Co-op Physics, Serialization & WebGL Pipelines',
      metrics: [
        { val: 'Unity / C#', lbl: 'Engine & Language' },
        { val: 'PC & WebGL', lbl: 'Distribution' },
        { val: 'SCORM + Jam', lbl: 'Packaging & Prototyping' }
      ],
      summary:
        'Rapidly prototyped local co-op physics gameplay alongside reusable Unity Editor automation, serialization utilities, and SCORM-compliant WebGL build tooling.',
      contributions: [
        'Developed responsive local multiplayer input handling and custom physics trajectory tuning for snappy arcade feel.',
        'Authored custom serialization utilities and Unity Editor windows to eliminate repetitive scene and asset setup.',
        'Optimized WebGL bundle footprint, asset compression, and automated SCORM/browser packaging pipelines.'
      ],
      snippet: `// Automated SCORM + WebGL build manifest hook\nBuildPipeline.BuildPlayer(levels, outputDir, BuildTarget.WebGL, opts);\nScormManifestWriter.Generate(outputDir, buildMetadata);`
    }
  };

  const modal = document.getElementById('project-modal');
  const modalDialog = modal ? modal.querySelector('.modal-dialog') : null;
  const modalEyebrow = document.getElementById('modal-eyebrow');
  const modalTitle = document.getElementById('modal-title');
  const modalBody = document.getElementById('modal-body');
  const modalCloseBtn = document.getElementById('modal-close');
  let lastFocusedCard = null;

  function openProjectModal(key, triggerEl) {
    const data = PROJECT_DETAILS[key];
    if (!data || !modal) return;

    if (modalDialog) {
      if (data.modalBg) {
        modalDialog.classList.add('has-bg-image');
        modalDialog.style.setProperty('--modal-bg-image', `url("${data.modalBg}")`);
      } else {
        modalDialog.classList.remove('has-bg-image');
        modalDialog.style.removeProperty('--modal-bg-image');
      }
    }

    lastFocusedCard = triggerEl || null;
    modalEyebrow.textContent = data.eyebrow;
    modalTitle.textContent = data.title;

    const metricsHtml = data.metrics
      .map(
        (m) => `
          <div class="metric-box">
            <span class="metric-val">${escapeHtml(m.val)}</span>
            <span class="metric-lbl">${escapeHtml(m.lbl)}</span>
          </div>`
      )
      .join('');

    const bulletsHtml = data.contributions.map((item) => `<li>${escapeHtml(item)}</li>`).join('');
    const snippetHtml = data.snippet
      ? `
      <div class="modal-section">
        <h4>Architecture Excerpt</h4>
        <pre class="modal-code"><code>${highlightCSharp(data.snippet)}</code></pre>
      </div>`
      : '';

    modalBody.innerHTML = `
      <div class="modal-metrics">${metricsHtml}</div>
      <div class="modal-section">
        <h4>Overview</h4>
        <p>${escapeHtml(data.summary)}</p>
      </div>
      <div class="modal-section">
        <h4>Key Engineering Contributions</h4>
        <ul>${bulletsHtml}</ul>
      </div>
      ${snippetHtml}
    `;

    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    modalCloseBtn.focus();
  }

  function closeProjectModal() {
    if (!modal || !modal.classList.contains('is-open')) return;
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocusedCard) lastFocusedCard.focus();
  }

  document.querySelectorAll('.project-card').forEach((card) => {
    card.addEventListener('click', () => openProjectModal(card.dataset.project, card));
  });

  if (modalCloseBtn && modal) {
    modalCloseBtn.addEventListener('click', closeProjectModal);
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeProjectModal();
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeProjectModal();
    });
  }

  /* ==========================================================================
     4. Contact Form Handling (Static-Site Safe)
     ========================================================================== */
  const contactForm = document.getElementById('contact-form');
  const formFeedback = document.getElementById('form-feedback');

  if (contactForm && formFeedback) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('contact-name').value.trim();
      const email = document.getElementById('contact-email').value.trim();
      const message = document.getElementById('contact-message').value.trim();

      if (!name || !email || !message) {
        formFeedback.textContent = 'Please fill in Name, Email, and Message before submitting.';
        formFeedback.className = 'form-feedback is-error';
        return;
      }

      const emailValid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
      if (!emailValid) {
        formFeedback.textContent = 'Please enter a valid email address.';
        formFeedback.className = 'form-feedback is-error';
        return;
      }

      const subject = encodeURIComponent(`Portfolio Inquiry from ${name}`);
      const body = encodeURIComponent(`From: ${name} (${email})\n\n${message}`);
      window.location.href = `mailto:rajsoni.gamedev@example.com?subject=${subject}&body=${body}`;

      formFeedback.textContent = `Opening your mail client for ${name}... (Update mailto address in index.html & script.js if needed.)`;
      formFeedback.className = 'form-feedback is-success';
      contactForm.reset();
    });
  }
})();
