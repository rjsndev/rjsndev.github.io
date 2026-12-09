(() => {
  'use strict';

  /* ==========================================================================
     1. HTML Escaping Helper
     ========================================================================== */
  function escapeHtml(str) {
    return str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  /* ==========================================================================
     1B. Light / Dark Theme Toggle
     ========================================================================== */
  const THEME_STORAGE_KEY = 'portfolio-theme';
  const themeToggleBtn = document.getElementById('theme-toggle');

  function applyTheme(theme) {
    const isDark = theme === 'dark';
    document.documentElement.setAttribute('data-theme', isDark ? 'dark' : 'light');
    if (themeToggleBtn) {
      themeToggleBtn.setAttribute('aria-pressed', String(isDark));
      themeToggleBtn.setAttribute('aria-label', isDark ? 'Switch to light theme' : 'Switch to dark theme');
      themeToggleBtn.setAttribute('title', isDark ? 'Switch to light theme' : 'Switch to dark theme');
    }
  }

  const initialTheme = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  applyTheme(initialTheme);

  if (themeToggleBtn) {
    themeToggleBtn.addEventListener('click', () => {
      const current = document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
      const next = current === 'dark' ? 'light' : 'dark';
      applyTheme(next);
      try {
        localStorage.setItem(THEME_STORAGE_KEY, next);
      } catch {
        // Ignore storage errors in restricted browsing modes
      }
    });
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
      eyebrow: '01 / INDUS - AAA BATTLE ROYALE • SUPERGAMING PVT. LTD, PUNE',
      title: 'Indus - Core Architecture, FTUE, Live-Ops & Expression Systems',
      metrics: [
        { val: 'Unity / C#', lbl: 'Engine & Language' },
        { val: 'Mobile AAA', lbl: 'Target Platform' },
        { val: 'Oct 2023 – Present', lbl: 'Game Programmer' }
      ],
      summary:
        'Engineering high-performance systems for a massive-scale mobile AAA Battle Royale title at Supergaming Pvt. LTD, Pune - spanning Menu Manager architecture, modular gameplay frameworks, FTUE onboarding, live-ops monetization, and full technical ownership of the Expression System.',
      contributions: [
        'Core Systems & Architecture: Designed and maintained a robust Menu Manager to handle complex UI states, deep linking, and navigation across the game\'s ecosystem.',
        'Modular Gameplay Frameworks: Developed modular systems for Content, Abilities, Game Modes, and User Session Management, providing a flexible and scalable framework.',
        'User Experience & Live-Ops: Architected the First Time User Experience (FTUE) pipeline, streamlining the onboarding and tutorial flow, and developed a flexible Offer Popup System to support dynamic monetization and live-ops events.',
        'System Ownership: Hold full technical ownership of the Expression System, overseeing the design, integration, and optimization of social interactions across both in-game and menu environments.'
      ]
    },
    crimson: {
      title: 'Crimson Tactics: The Rise of The White Banner',
      modalBg: 'assets/images/crimson-tactics-deepdive-bg.jpg',
      metrics: [
        { val: 'Unity / C#', lbl: 'Engine & Language' },
        { val: 'PC / Steam', lbl: 'Shipped Platform' },
        { val: 'Aug 2021 – Oct 2023', lbl: 'Senior Game Programmer' }
      ],
      summary:
        'Engineered core features and refined tactical RPG gameplay mechanics within an Agile framework at Aternis Interactive Pvt. LTD, Dehradun - alongside custom technical-artist tooling, architectural code reviews, and full-cycle Steamworks deployment.',
      contributions: [
        'Project - Crimson Tactics (AA): Engineered core features and refined gameplay mechanics within an Agile framework.',
        'Tool Development: Created custom editor tools for technical artists, significantly reducing asset integration time.',
        'Technical Leadership: Conducted code reviews and provided architectural solutions for complex feature requirements and plugin extensions.',
        'Deployment & Version Control: Managed the Git repository and handled full-cycle publishing to Steamworks.'
      ],
      link: {
        label: 'View on Steam',
        url: 'https://store.steampowered.com/app/1480810/Crimson_Tactics_The_Rise_of_The_White_Banner/'
      }
    },
    shuttle: {
      eyebrow: '03 / SHUTTLE UP!, CUSTOM TOOLS & MULTI-PLATFORM DELIVERY',
      title: 'Shuttle Up!, Editor Utilities & Mobile / Kiosk / WebGL Pipelines',
      metrics: [
        { val: 'Unity / C#', lbl: 'Engine & Language' },
        { val: 'iOS, Android, Kiosk, WebGL', lbl: 'Target Platforms' },
        { val: 'Oct 2020 – Aug 2021+', lbl: 'Immersive Gamitronics & Jams' }
      ],
      summary:
        'Combined rapid co-op physics prototyping and custom Unity Editor serialization utilities with production delivery experience from Immersive Gamitronics Pvt. LTD, Hyderabad - optimizing and shipping across Mobile, Kiosk, and enterprise WebGL SCORM Cloud pipelines.',
      contributions: [
        'Cross-Platform Optimization: Developed and optimized builds for Mobile (iOS/Android), Kiosk applications, and WebGL.',
        'Storefront Publishing: Managed successful publishing cycles on the Google Play Store and Apple App Store.',
        'Enterprise Distribution: Deployed WebGL content to SCORM Cloud for enterprise-level distribution.',
        'Gameplay & Editor Tooling: Built local co-op physics mechanics alongside custom Unity Editor tools and serialization scripts.'
      ]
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
    const linkHtml = data.link
      ? `
      <div class="modal-actions">
        <a
          class="btn btn-primary modal-external-link"
          href="${escapeHtml(data.link.url)}"
          target="_blank"
          rel="noopener noreferrer"
        >
          <span>${escapeHtml(data.link.label)}</span>
          <span aria-hidden="true">&nearr;</span>
        </a>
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
      ${linkHtml}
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
      window.location.href = `mailto:rajsoni1232@gmail.com?subject=${subject}&body=${body}`;

      formFeedback.textContent = `Opening your mail client for ${name} (rajsoni1232@gmail.com)...`;
      formFeedback.className = 'form-feedback is-success';
      contactForm.reset();
    });
  }
})();
