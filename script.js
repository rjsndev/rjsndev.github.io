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

  // Reveal sections smoothly on scroll
  const revealSections = Array.from(document.querySelectorAll('.reveal-section'));
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (revealSections.length > 0 && 'IntersectionObserver' in window && !prefersReducedMotion) {
    document.documentElement.classList.add('js-reveal-ready');

    const revealObserver = new IntersectionObserver(
      (entries, obs) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-revealed');
            obs.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.06, rootMargin: '0px 0px -32px 0px' }
    );

    revealSections.forEach((sec) => {
      const rect = sec.getBoundingClientRect();
      if (rect.top < window.innerHeight * 0.96) {
        sec.classList.add('is-revealed');
      } else {
        revealObserver.observe(sec);
      }
    });
  } else {
    revealSections.forEach((sec) => sec.classList.add('is-revealed'));
  }

  /* ==========================================================================
     4. Section 3: Shipped Projects Technical Deep-Dive Modal
     ========================================================================== */
  const PLATFORM_INFO = {
    steam: { name: 'Steam', icon: 'assets/icons/steam.ico' },
    googlePlay: { name: 'Google Play', icon: 'assets/icons/google-play.svg' },
    appStore: { name: 'App Store', icon: 'assets/icons/app-store.png' }
  };
  const MOBILE_PLATFORMS = ['googlePlay', 'appStore'];

  const PROJECT_DETAILS = {
    indus: {
      platforms: MOBILE_PLATFORMS,
      title: 'Indus - Core Architecture, FTUE, Live-Ops & Expression Systems',
      subtitle:
        'Indus Battle Royale is an Indo-futuristic battle royale set on the mysterious floating island of Virlok. Drop in as a Mythwalker, outlast rival squads, or seize the galaxy\'s rarest resource, Cosmium, to claim victory on your own terms.',
      modalBg: 'assets/images/indus-deepdive-bg.webp',
      modalBgPos: '20% center',
      modalAlign: 'right',
      summary:
        'Engineering high-performance systems for a massive-scale mobile AAA Battle Royale title at Supergaming Pvt. LTD, Pune - spanning Menu Manager architecture, modular gameplay frameworks, FTUE onboarding, live-ops monetization, and full technical ownership of the Expression System.',
      contributions: [
        'Core Systems & Architecture: Designed and maintained a robust Menu Manager to handle complex UI states, deep linking, and navigation across the game\'s ecosystem.',
        'Modular Gameplay Frameworks: Developed modular systems for content, game modes, and user sessions.',
        'User Experience & Live-Ops: Architected the First Time User Experience (FTUE) pipeline, streamlining the onboarding and tutorial flow, and developed a flexible Offer Popup System to support dynamic monetization and live-ops events.',
        'System Ownership: Hold full technical ownership of the Expression System, overseeing the design, integration, and optimization of social interactions across both in-game and menu environments.'
      ]
    },
    crimson: {
      platforms: ['steam'],
      title: 'Crimson Tactics: The Rise of The White Banner',
      subtitle:
        'Crimson Tactics: The Rise of The White Banner brings you an epic adventure in the form of a turn-based tactical RPG. Set in a medieval high fantasy world, witness a massive political disruption through the lives of different characters and fight for the fate of Wendalle.',
      modalBg: 'assets/images/crimson-tactics-deepdive-bg.jpg',
      summary:
        'Engineered core features and refined tactical RPG gameplay mechanics within an Agile framework at Aternis Interactive Pvt. LTD, Dehradun - alongside custom technical-artist tooling, architectural code reviews, and full-cycle Steamworks deployment.',
      contributions: [
        'Project: Engineered core features and refined gameplay mechanics within an Agile framework.',
        'Tool Development: Created custom editor tools for technical artists, significantly reducing asset integration time.',
        'Technical Leadership: Conducted code reviews and provided architectural solutions for complex feature requirements and plugin extensions.',
        'Deployment & Version Control: Handled full-cycle publishing to Steamworks and managed the Git repository.'
      ],
      screenshots: [
        {
          src: 'assets/images/crimson-tactics/steam-02.jpg',
          alt: 'Crimson Tactics tactical battle: isometric grid battlefield with stone platforms and water, party portraits across the top and the turn command menu on the left'
        },
        {
          src: 'assets/images/crimson-tactics/steam-03.jpg',
          alt: 'Crimson Tactics town encounter: units deployed across a stone plaza with a fountain, party portrait bar and command menu on screen'
        },
        {
          src: 'assets/images/crimson-tactics/steam-01.jpg',
          alt: 'Crimson Tactics overworld map: aerial view of a green fantasy island with cliffs, forests, paths and coastal water'
        },
        {
          src: 'assets/images/crimson-tactics/steam-04.jpg',
          alt: 'Crimson Tactics skill menu: spell list on the left with the Beginner Mage detail panel and its SP cost on the right'
        }
      ],
      link: {
        label: 'View on Steam',
        url: 'https://store.steampowered.com/app/1480810/Crimson_Tactics_The_Rise_of_The_White_Banner/'
      }
    },
    shuttle: {
      title: 'Shuttle Up!, Editor Utilities & Mobile / Kiosk / WebGL Pipelines',
      summary:
        'Combined rapid co-op physics prototyping and custom Unity Editor serialization utilities with production delivery experience from Immersive Gamitronics Pvt. LTD, Hyderabad - optimizing and shipping across Mobile, Kiosk, and enterprise WebGL SCORM Cloud pipelines.',
      contributions: [
        'Cross-Platform Optimization: Developed and optimized builds for Mobile (iOS/Android), Kiosk applications, and WebGL.',
        'Storefront Publishing: Managed successful publishing cycles on the Google Play Store and Apple App Store.',
        'Enterprise Distribution: Deployed WebGL content to SCORM Cloud for enterprise-level distribution.',
        'Gameplay & Editor Tooling: Built local co-op physics mechanics alongside custom Unity Editor tools and serialization scripts.'
      ]
    },
    'prime-rush-global': {
      platforms: MOBILE_PLATFORMS,
      title: 'Prime Rush: Global',
      subtitle:
        'The worldwide release of Indus for mobile. On Lighthouse, squads can win by outlasting the competition or extracting Cosmium.',
      modalBg: 'assets/images/prime-rush-global-deepdive-bg.webp',
      modalBgPos: '65% center',
      summary:
        "Prime Rush: Global pairs 10–15 minute battle royale matches with ranked play, seasonal battle passes, and 4v4 mini team deathmatch on Favela. It builds on SuperGaming's Indus client and SuperPlatform live-ops backend. My work focused on the shared client systems behind onboarding, menus, live events, and player expression.",
      contributions: [
        'Menu Architecture: Built and refactored Menu Manager v2, integrated ranked navigation, and reworked the game mode selection screen.',
        'Player Onboarding: Built first-time player tutorials with in-world objective markers and path guidance, added A/B testing for tutorial variants, and extended onboarding to Extraction mode.',
        'Live-Ops UI: Built the announcement system and notification badges, added deep links from offers to the relevant store screens, and made content visibility configurable remotely.',
        'Player Expression: Built emotes for the lobby, in-match play, and match-end screens, added stickers, and integrated emotes with battle pass rewards.'
      ],
      screenshots: [
        {
          src: 'assets/images/prime-rush-global/play-01.jpg',
          alt: 'Three Frostlands heroes in winter gear on a snowy mountain ridge with Enter the Frostlands banner'
        },
        {
          src: 'assets/images/prime-rush-global/play-02.jpg',
          alt: 'Coastal view of the Bigger Lighthouse map featuring the sci-fi tower, city skyline, and suspension bridge'
        },
        {
          src: 'assets/images/prime-rush-global/play-03.jpg',
          alt: 'Four-player squad skydiving with yellow and purple drop trails over the island battleground'
        },
        {
          src: 'assets/images/prime-rush-global/play-04.jpg',
          alt: 'Avatar customization screen highlighting the Legendary Inferno Avatar skin'
        }
      ],
      link: {
        label: 'View on Google Play',
        url: 'https://play.google.com/store/apps/details?id=com.indusgame.play'
      }
    },
    'prime-rush-latam': {
      platforms: MOBILE_PLATFORMS,
      title: 'Prime Rush: LATAM',
      subtitle:
        'A Brazil-first release from SuperGaming and Spacecaps (LOUD), featuring the Maré battleground and Brazilian Portuguese localization.',
      modalBg: 'assets/images/prime-rush-latam-deepdive-bg.webp',
      modalBgPos: 'center 35%',
      summary:
        'Shaped by feedback from Brazilian players and creators, Prime Rush: LATAM brings 10–15 minute survive-or-extract matches to Maré, alongside ranked play, localized seasonal rewards, and 4v4 team deathmatch on Favela. My release work focused on adapting how Brazilian players learn the game and progress through quests.',
      contributions: [
        'Brazilian Onboarding: Adapted the revamped first-time player tutorial (FTUE v2) for the Brazil build.',
        'Brazil Edition Quests: Implemented the Brazil-specific variant of the shared Quests feature.',
        'Shared Localization Tooling: Updated the tool that exports localization terms from the shared Indus client.'
      ],
      screenshots: [
        {
          src: 'assets/images/prime-rush-latam/play-01.jpg',
          alt: 'Three Frostlands heroes on a snowy mountain ridge in the Portuguese LATAM release'
        },
        {
          src: 'assets/images/prime-rush-latam/play-02.jpg',
          alt: 'Coastal overview of the expanded Maré map showing landmarks, bridge, and skyline'
        },
        {
          src: 'assets/images/prime-rush-latam/play-03.jpg',
          alt: 'Squad skydiving with yellow and purple trails above the Maré battleground'
        },
        {
          src: 'assets/images/prime-rush-latam/play-04.jpg',
          alt: 'Portuguese customization screen showcasing the Legendary Inferno Avatar skin'
        }
      ],
      link: {
        label: 'View on Google Play',
        url: 'https://play.google.com/store/apps/details?id=gg.primerush.play'
      }
    },
    'prime-rush-mena': {
      platforms: MOBILE_PLATFORMS,
      title: 'Prime Rush: MENA',
      subtitle:
        'Prime Rush: MENA is a regional mobile battle royale and extraction shooter built by SuperGaming in partnership with PlayHera for the Middle East and North Africa. Drop into Gulf-inspired arenas like Eshra for fast 10-15 minute matches, customize tactical hero abilities, and win by outlasting every squad or extracting Cosmium.',
      modalBg: 'assets/images/prime-rush-mena-deepdive-bg.webp',
      summary:
        "The MENA release runs on SuperGaming's mobile shooter architecture and SuperPlatform live-ops backend. It includes Battle Royale, 12v12 Domination, seasonal battle passes, and localized content.",
      contributions: [
        'Core Systems & Architecture: Maintained and scaled the Menu Manager across regional live-ops hubs, complex UI states, deep linking, and multi-mode navigation.',
        'Modular Gameplay Frameworks: Extended the content, Battle Royale, and user session frameworks for the regional client.',
        'User Experience & Live-Ops: Adapted the First Time User Experience (FTUE) onboarding pipeline and flexible Offer Popup System for localized monetization and regional events.',
        'System Ownership: Owned integration and optimization of the Expression System and social interactions across lobby and in-match environments.'
      ],
      screenshots: [
        {
          src: 'assets/images/prime-rush-mena/play-01.jpg',
          alt: 'Hero skydiving with purple jet trails toward desert landmarks in Diriyah'
        },
        {
          src: 'assets/images/prime-rush-mena/play-02.jpg',
          alt: 'Third-person squad battle royale gameplay inside a desert compound with mobile HUD'
        },
        {
          src: 'assets/images/prime-rush-mena/play-03.jpg',
          alt: 'Arabic-localized New Era Prime Pass screen featuring the Sultan character skin'
        },
        {
          src: 'assets/images/prime-rush-mena/play-04.jpg',
          alt: 'Squad fighting around a glowing Cosmium cube in a desert palm oasis'
        }
      ],
      link: {
        label: 'View on Google Play',
        url: 'https://play.google.com/store/apps/details?id=com.playhera.primerush'
      }
    },
    'battle-stars': {
      platforms: MOBILE_PLATFORMS,
      title: 'Battle Stars',
      subtitle:
        "SuperGaming's fast-paced mobile hero shooter: 4v4 team deathmatch, three-player squad battles and battle royale across India-inspired maps and heroes.",
      modalBg: 'assets/images/battle-stars-deepdive-bg.webp',
      modalBgPos: '38% center',
      modalAlign: 'right',
      summary:
        "Battle Stars is SuperGaming's Unity-based mobile hero shooter and was named Best Made in India Game in Google Play's Best of 2023. I worked on the Delhi Diwali update in October and November 2023, building a distance-based culling system, helping ship the seasonal maps and lobby, and fixing crashes during spawn and match loading.",
      contributions: [
        'Runtime Culling: Built a custom system using Unity’s CullingGroup API to hide distant characters, map objects, and projectiles. Tracked moving objects and tuned culling radii by object type.',
        'Visibility & Rejoin Fixes: Rolled out culling across the Delhi and Mumbai battle royale maps. Fixed invisible players and buildings, lost character position data on rejoin, and shadows being culled separately from their geometry.',
        'Delhi Diwali & Dark Techno: Built the seasonal map variants and Squad Up lobby scenes, set up night lighting and post-processing, and integrated event cosmetics such as the Diwali grenade.',
        'Seasonal Content Delivery: Put the event maps in a dedicated remote Unity Addressables group so they could be delivered separately from the base build. Fixed missing asset references.',
        'Spawn & Match-Load Stability: Fixed crashes by moving weapon initialization into player setup and preparing bullet pools at level start instead of on weapon switches.'
      ]
    },
    'prime-heroes': {
      platforms: MOBILE_PLATFORMS,
      title: 'Prime Heroes: PvP Hero Shooter',
      subtitle:
        'Six heroes with distinct abilities and Ultimates fight to steal, defend, and cash out Blackboxes in 10-minute squad matches.',
      modalBg: 'assets/images/prime-heroes-deepdive-bg.webp',
      modalBgPos: '30% center',
      modalAlign: 'right',
      summary:
        'Prime Heroes is built around Cashout on Fallen: squads carry Blackboxes to Decryption Terminals and defend them from rivals. The first squad to 3,000 points wins, or the leader wins when time expires. Players can switch between three weapon loadouts. This deep dive also covers my related hero-system and 12v12 Domination work across the Indus and Prime Rush projects.',
      contributions: [
        'Hero Ability Systems: Built client-side ability management, including the ability catalogue, modifiers, and equip flows. Added automatic abilities and their in-match HUD feedback.',
        'Character & Loadout UI: Added ability previews and descriptions to the character and loadout screens, with ability-type filters and feedback for purchasing and equipping abilities.',
        'Ability Onboarding & Analytics: Added tutorials for selecting and equipping abilities and instrumented loadout interactions and in-match ability use.',
        'Hero Combat & Presentation: Worked on melee combos and deflection, integrated voice lines for Ronin, and implemented the Ability Overcharger interactable.',
        'Domination HUD & Capture Feedback: Built the control-point HUD, floating objective markers, and zone visuals. Updated capture feedback and fixed bugs in control-point ownership.',
        'Domination Match Flow & Results: Worked on the lobby camera, match-start transitions, and spawn setup. Built the scoreboard and match overview, and fixed issues in Easy Domination.'
      ],
      screenshots: [
        {
          src: 'assets/images/prime-heroes/play-01.jpg',
          alt: 'Sir Taj firing a pistol against katana-wielding Ronin in the Fallen arena'
        },
        {
          src: 'assets/images/prime-heroes/play-02.jpg',
          alt: 'Third-person squad battle gameplay as Ronin with pickup objective and match scoreboard HUD'
        },
        {
          src: 'assets/images/prime-heroes/play-03.jpg',
          alt: 'Hero roster showcase featuring Sir Taj, Ronin, Sheriff, Gameboi, Raphael, and Knox'
        },
        {
          src: 'assets/images/prime-heroes/play-04.jpg',
          alt: 'Weapon customization screen highlighting the Legendary Dragons Blood fire rifle'
        }
      ],
      link: {
        label: 'Pre-register on Google Play',
        url: 'https://play.google.com/store/apps/details?id=com.primeheroes.game'
      }
    }
  };

  const modal = document.getElementById('project-modal');
  const modalDialog = modal ? modal.querySelector('.modal-dialog') : null;
  const modalTitle = document.getElementById('modal-title');
  const modalSubtitle = document.getElementById('modal-subtitle');
  const modalBody = document.getElementById('modal-body');
  const modalCloseBtn = document.getElementById('modal-close');
  const modalHeaderText = modal ? modal.querySelector('.modal-header > div') : null;
  const narrowModalQuery = window.matchMedia('(max-width: 820px)');

  // On phones/tablets the Steam subtitle makes the sticky header eat most of the
  // screen,
  // so it moves to the top of the scrolling body instead of being truncated.
  function placeModalSubtitle() {
    if (!modalSubtitle || !modalHeaderText || !modalBody) return;
    const target = narrowModalQuery.matches ? modalBody : modalHeaderText;
    if (modalSubtitle.parentElement === target) return;
    if (narrowModalQuery.matches) {
      modalBody.prepend(modalSubtitle);
    } else {
      modalHeaderText.appendChild(modalSubtitle);
    }
  }

  if (typeof narrowModalQuery.addEventListener === 'function') {
    narrowModalQuery.addEventListener('change', placeModalSubtitle);
  }
  let lastFocusedCard = null;
  let restoreFocusOnClose = false;

  function openProjectModal(key, triggerEl, openedViaKeyboard) {
    const data = PROJECT_DETAILS[key];
    if (!data || !modal) return;

    if (modalDialog) {
      if (data.modalBg) {
        modalDialog.classList.add('has-bg-image');
        modalDialog.classList.toggle('modal-align-right', data.modalAlign === 'right');
        modalDialog.style.setProperty('--modal-bg-image', `url("${data.modalBg}")`);
        if (data.modalBgPos) {
          modalDialog.style.setProperty('--modal-bg-pos', data.modalBgPos);
        } else {
          modalDialog.style.removeProperty('--modal-bg-pos');
        }
      } else {
        modalDialog.classList.remove('has-bg-image', 'modal-align-right');
        modalDialog.style.removeProperty('--modal-bg-image');
        modalDialog.style.removeProperty('--modal-bg-pos');
      }
    }

    lastFocusedCard = triggerEl || null;
    restoreFocusOnClose = Boolean(openedViaKeyboard);
    modalTitle.textContent = data.title;
    if (modalSubtitle) {
      modalSubtitle.textContent = data.subtitle || '';
      modalSubtitle.hidden = !data.subtitle;
    }

    const platformsHtml = data.platforms && data.platforms.length
      ? `
      <section class="modal-section" aria-labelledby="modal-platform-heading">
        <h4 id="modal-platform-heading">Platform</h4>
        <ul class="modal-platform-list" role="list">
          ${data.platforms.map((platform) => {
            const { name, icon } = PLATFORM_INFO[platform];
            return `<li class="modal-platform">
              <img src="${escapeHtml(icon)}" alt="" width="22" height="22" />
              <span>${escapeHtml(name)}</span>
            </li>`;
          }).join('')}
        </ul>
      </section>`
      : '';

    const contributionsHtml = data.contributions && data.contributions.length
      ? `
      <div class="modal-section">
        <h4>Key Engineering Contributions</h4>
        <ul>${data.contributions.map((item) => `<li>${escapeHtml(item)}</li>`).join('')}</ul>
      </div>`
      : '';

    const galleryHeading =
      data.link && data.link.url && data.link.url.includes('steampowered.com')
        ? 'Screenshots from Steam'
        : 'Screenshots from Google Play';

    const galleryHtml = data.screenshots && data.screenshots.length
      ? `
      <div class="modal-section modal-screenshots">
        <h4>${galleryHeading}</h4>
        <div class="modal-gallery">
          ${data.screenshots
            .map(
              (shot, index) => `
            <button
              type="button"
              class="modal-shot"
              data-index="${index}"
              aria-label="Preview screenshot ${index + 1} of ${escapeHtml(data.title)}"
            >
              <img src="${escapeHtml(shot.src)}" alt="${escapeHtml(shot.alt)}" loading="lazy" />
            </button>`
            )
            .join('')}
        </div>
      </div>`
      : '';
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
      <div class="modal-section">
        <h4>Overview</h4>
        <p>${escapeHtml(data.summary)}</p>
      </div>
      ${platformsHtml}
      ${contributionsHtml}
      ${galleryHtml}
      ${linkHtml}
    `;

    placeModalSubtitle();
    bindGalleryThumbnails();

    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    if (restoreFocusOnClose) {
      modalCloseBtn.focus();
    }
  }

  function closeProjectModal(fromKeyboard) {
    if (!modal || !modal.classList.contains('is-open')) return;
    closeLightbox();
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    if (lastFocusedCard && (restoreFocusOnClose || fromKeyboard)) {
      lastFocusedCard.focus();
    }
    restoreFocusOnClose = false;
  }

  document.querySelectorAll('.project-card-link[data-project]').forEach((trigger) => {
    trigger.addEventListener('click', (e) => {
      openProjectModal(trigger.dataset.project, trigger, e.detail === 0);
    });
  });

  if (modalCloseBtn && modal) {
    modalCloseBtn.addEventListener('click', (e) => closeProjectModal(e.detail === 0));
    modal.addEventListener('click', (e) => {
      if (e.target === modal) closeProjectModal(false);
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeProjectModal(true);
    });
  }


  /* ==========================================================================
     5. Screenshot Lightbox
     Deep-dive thumbnails preview in place instead of opening a new tab.
     ========================================================================== */
  const lightbox = document.getElementById('shot-lightbox');
  const lightboxImg = document.getElementById('lightbox-img');
  const lightboxCounter = document.getElementById('lightbox-counter');
  const lightboxCloseBtn = document.getElementById('lightbox-close');
  const lightboxPrevBtn = document.getElementById('lightbox-prev');
  const lightboxNextBtn = document.getElementById('lightbox-next');
  let lightboxShots = [];
  let lightboxIndex = 0;
  let lightboxTrigger = null;

  function renderLightbox() {
    const shot = lightboxShots[lightboxIndex];
    if (!shot) return;
    lightboxImg.src = shot.src;
    lightboxImg.alt = shot.alt || '';
    const multiple = lightboxShots.length > 1;
    lightboxCounter.textContent = multiple ? `${lightboxIndex + 1} / ${lightboxShots.length}` : '';
    lightboxCounter.hidden = !multiple;
    lightboxPrevBtn.hidden = !multiple;
    lightboxNextBtn.hidden = !multiple;
  }

  function openLightbox(shots, index, trigger) {
    if (!lightbox || !shots.length) return;
    lightboxShots = shots;
    lightboxIndex = Math.min(Math.max(index, 0), shots.length - 1);
    lightboxTrigger = trigger || null;
    renderLightbox();
    lightbox.classList.add('is-open');
    lightbox.setAttribute('aria-hidden', 'false');
    lightboxCloseBtn.focus();
  }

  function closeLightbox() {
    if (!lightbox || !lightbox.classList.contains('is-open')) return;
    lightbox.classList.remove('is-open');
    lightbox.setAttribute('aria-hidden', 'true');
    lightboxImg.removeAttribute('src');
    if (lightboxTrigger) lightboxTrigger.focus();
    lightboxTrigger = null;
  }

  function stepLightbox(delta) {
    if (!lightbox || !lightbox.classList.contains('is-open') || lightboxShots.length < 2) return;
    lightboxIndex = (lightboxIndex + delta + lightboxShots.length) % lightboxShots.length;
    renderLightbox();
  }

  function bindGalleryThumbnails() {
    const shots = [...modalBody.querySelectorAll('.modal-shot img')].map((img) => ({
      src: img.getAttribute('src'),
      alt: img.getAttribute('alt')
    }));
    modalBody.querySelectorAll('.modal-shot').forEach((thumb) => {
      thumb.addEventListener('click', () => {
        openLightbox(shots, Number(thumb.dataset.index) || 0, thumb);
      });
    });
  }

  if (lightbox) {
    lightboxCloseBtn.addEventListener('click', closeLightbox);
    lightboxPrevBtn.addEventListener('click', () => stepLightbox(-1));
    lightboxNextBtn.addEventListener('click', () => stepLightbox(1));
    lightbox.addEventListener('click', (event) => {
      if (event.target === lightbox) closeLightbox();
    });

    // Capture phase so Escape closes the preview without also closing the deep-dive.
    document.addEventListener('keydown', (event) => {
      if (!lightbox.classList.contains('is-open')) return;

      if (event.key === 'Escape') {
        event.stopPropagation();
        closeLightbox();
      } else if (event.key === 'ArrowRight') {
        event.stopPropagation();
        stepLightbox(1);
      } else if (event.key === 'ArrowLeft') {
        event.stopPropagation();
        stepLightbox(-1);
      } else if (event.key === 'Tab') {
        // Keep focus inside the preview while it is open.
        const focusables = [lightboxCloseBtn, lightboxPrevBtn, lightboxNextBtn].filter((el) => !el.hidden);
        if (!focusables.length) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        } else if (!focusables.includes(document.activeElement)) {
          event.preventDefault();
          first.focus();
        }
      }
    }, true);
  }

  /* ==========================================================================
     6. Interactive Background Grid
     The CSS body grid is replaced by a canvas on desktop pointers so the lines
     can bulge outward from the cursor. Coarse pointers (touch) and
     reduced-motion users keep the plain CSS grid.
     ========================================================================== */
  (function initInteractiveGrid() {
    const canvas = document.getElementById('bg-grid');
    if (!canvas || typeof canvas.getContext !== 'function') return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const finePointerQuery = window.matchMedia('(hover: hover) and (pointer: fine)');
    const reducedMotionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');

    const SPACING = 32;      // must match the CSS background-size
    const RADIUS = 260;      // cursor influence radius, px
    const MAX_PUSH = 26;     // strongest push away from the cursor, px
    const MAX_PUSH_RATIO = 0.7; // a node never moves more than 70% of its distance
    const SAMPLE_STEP = 4;   // curve resolution inside the influence band
    const POINTER_EASE = 0.2;
    const INFLUENCE_EASE = 0.1;

    const point = [0, 0];
    let viewWidth = 0;
    let viewHeight = 0;
    let dpr = 1;
    let strokeColor = 'rgba(148, 163, 184, 0.08)';
    let highlightColor = 'rgba(148, 163, 184, 0.16)';
    let highlightFade = 'rgba(148, 163, 184, 0)';
    let glowInner = 'rgba(96, 165, 250, 0.22)';
    let glowMid = 'rgba(96, 165, 250, 0.1)';
    let glowOuter = 'rgba(96, 165, 250, 0)';
    let pointerX = 0;
    let pointerY = 0;
    let targetX = 0;
    let targetY = 0;
    let hasPointer = false;
    let influence = 0;
    let targetInfluence = 0;
    let scrollOffset = window.pageYOffset || 0;
    let frameId = 0;
    let active = false;

    // Line colour comes from the theme; the warped section gets a slightly
    // stronger radial tint so the interaction is legible on the faint grid.
    function readStrokeColor() {
      const value = getComputedStyle(document.documentElement).getPropertyValue('--grid-line').trim();
      if (value) strokeColor = value;

      const parts = strokeColor.match(/rgba?\(([^)]+)\)/);
      if (!parts) {
        highlightColor = strokeColor;
        highlightFade = strokeColor;
        return;
      }
      const channels = parts[1].split(',').map((part) => parseFloat(part));
      const alpha = channels.length > 3 ? channels[3] : 1;
      const lifted = Math.min(0.16, alpha * 2.6);
      const rgb = `${channels[0]}, ${channels[1]}, ${channels[2]}`;
      highlightColor = `rgba(${rgb}, ${lifted.toFixed(3)})`;
      highlightFade = `rgba(${rgb}, 0)`;
    }

    // Soft halo under the warped grid, tinted by --grid-glow.
    function readGlowColor() {
      const value = getComputedStyle(document.documentElement).getPropertyValue('--grid-glow').trim();
      const parts = value.match(/rgba?\(([^)]+)\)/);
      if (!parts) return;
      const channels = parts[1].split(',').map((part) => parseFloat(part));
      const alpha = channels.length > 3 ? channels[3] : 1;
      const rgb = `${channels[0]}, ${channels[1]}, ${channels[2]}`;
      glowInner = `rgba(${rgb}, ${alpha.toFixed(3)})`;
      glowMid = `rgba(${rgb}, ${(alpha * 0.55).toFixed(3)})`;
      glowOuter = `rgba(${rgb}, 0)`;
    }

    function applySize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      viewWidth = document.documentElement.clientWidth;
      viewHeight = document.documentElement.clientHeight;
      canvas.width = Math.round(viewWidth * dpr);
      canvas.height = Math.round(viewHeight * dpr);
      canvas.style.width = `${viewWidth}px`;
      canvas.style.height = `${viewHeight}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    // Push a grid node away from the pointer, so cells expand around the cursor:
    // nothing outside RADIUS, easing in as the node gets closer, and never
    // moving a node more than MAX_PUSH_RATIO of its own distance.
    function displacedPoint(x, y, out) {
      if (!hasPointer || influence < 0.01) {
        out[0] = x;
        out[1] = y;
        return;
      }
      const dx = x - pointerX;
      const dy = y - pointerY;
      const distance = Math.sqrt(dx * dx + dy * dy);
      if (distance >= RADIUS || distance < 0.001) {
        out[0] = x;
        out[1] = y;
        return;
      }
      const falloff = 1 - distance / RADIUS;
      let push = MAX_PUSH * falloff * falloff;
      const limit = distance * MAX_PUSH_RATIO;
      if (push > limit) push = limit;
      push *= influence;
      out[0] = x + (dx / distance) * push;
      out[1] = y + (dy / distance) * push;
    }

    // style is a colour string or a CanvasGradient. bandOnly strokes just the
    // warped span of each line, used for the radial highlight pass.
    function strokeGrid(style, bandOnly) {
      const warping = hasPointer && influence > 0.01;
      const bandTop = Math.max(0, pointerY - RADIUS);
      const bandBottom = Math.min(viewHeight, pointerY + RADIUS);
      const bandLeft = Math.max(0, pointerX - RADIUS);
      const bandRight = Math.min(viewWidth, pointerX + RADIUS);

      ctx.strokeStyle = style;
      ctx.lineWidth = 1;
      ctx.beginPath();

      // Vertical lines: fixed x, sampled y inside the influence band.
      for (let x = 0.5; x <= viewWidth; x += SPACING) {
        const inBand = warping && x > pointerX - RADIUS && x < pointerX + RADIUS;
        if (bandOnly && !inBand) continue;
        if (!inBand) {
          ctx.moveTo(x, 0);
          ctx.lineTo(x, viewHeight);
          continue;
        }
        if (bandTop > 0) {
          ctx.moveTo(x, 0);
          ctx.lineTo(x, bandTop);
        } else {
          ctx.moveTo(x, bandTop);
        }
        for (let y = bandTop; y < bandBottom; y += SAMPLE_STEP) {
          displacedPoint(x, y, point);
          ctx.lineTo(point[0], point[1]);
        }
        displacedPoint(x, bandBottom, point);
        ctx.lineTo(point[0], point[1]);
        if (bandBottom < viewHeight) ctx.lineTo(x, viewHeight);
      }

      // Horizontal lines: document-anchored so they scroll with the page.
      const phase = -(((scrollOffset % SPACING) + SPACING) % SPACING);
      for (let y = phase; y <= viewHeight; y += SPACING) {
        const lineY = y + 0.5;
        const inBand = warping && lineY > pointerY - RADIUS && lineY < pointerY + RADIUS;
        if (bandOnly && !inBand) continue;
        if (!inBand) {
          ctx.moveTo(0, lineY);
          ctx.lineTo(viewWidth, lineY);
          continue;
        }
        if (bandLeft > 0) {
          ctx.moveTo(0, lineY);
          ctx.lineTo(bandLeft, lineY);
        } else {
          ctx.moveTo(bandLeft, lineY);
        }
        for (let x = bandLeft; x < bandRight; x += SAMPLE_STEP) {
          displacedPoint(x, lineY, point);
          ctx.lineTo(point[0], point[1]);
        }
        displacedPoint(bandRight, lineY, point);
        ctx.lineTo(point[0], point[1]);
        if (bandRight < viewWidth) ctx.lineTo(viewWidth, lineY);
      }

      ctx.stroke();
    }

    function draw() {
      if (!active) return;
      ctx.clearRect(0, 0, viewWidth, viewHeight);

      if (hasPointer && influence > 0.01) {
        const glowRadius = RADIUS * 0.4;
        const glow = ctx.createRadialGradient(pointerX, pointerY, 0, pointerX, pointerY, glowRadius);
        glow.addColorStop(0, glowInner);
        glow.addColorStop(0.45, glowMid);
        glow.addColorStop(1, glowOuter);
        ctx.save();
        ctx.globalAlpha = influence;
        ctx.fillStyle = glow;
        ctx.fillRect(pointerX - glowRadius, pointerY - glowRadius, glowRadius * 2, glowRadius * 2);
        ctx.restore();
      }

      strokeGrid(strokeColor, false);

      if (hasPointer && influence > 0.01) {
        const glow = ctx.createRadialGradient(pointerX, pointerY, 0, pointerX, pointerY, RADIUS);
        glow.addColorStop(0, highlightColor);
        glow.addColorStop(1, highlightFade);
        strokeGrid(glow, true);
      }
    }

    function step() {
      frameId = 0;
      if (!active) return;

      const dx = targetX - pointerX;
      const dy = targetY - pointerY;
      pointerX += dx * POINTER_EASE;
      pointerY += dy * POINTER_EASE;
      influence += (targetInfluence - influence) * INFLUENCE_EASE;

      const pointerSettled = Math.abs(dx) < 0.25 && Math.abs(dy) < 0.25;
      const influenceSettled = Math.abs(targetInfluence - influence) < 0.005;
      if (pointerSettled) {
        pointerX = targetX;
        pointerY = targetY;
      }
      if (influenceSettled) influence = targetInfluence;

      draw();

      if (!pointerSettled || !influenceSettled) frameId = requestAnimationFrame(step);
    }

    function requestDraw() {
      if (!active || frameId) return;
      frameId = requestAnimationFrame(step);
    }

    function setActive(next) {
      if (next === active) return;
      active = next;
      canvas.classList.toggle('is-active', active);
      document.documentElement.classList.toggle('has-live-grid', active);

      if (active) {
        readStrokeColor();
        readGlowColor();
        applySize();
        draw();
      } else {
        if (frameId) {
          cancelAnimationFrame(frameId);
          frameId = 0;
        }
        ctx.setTransform(1, 0, 0, 1, 0, 0);
        ctx.clearRect(0, 0, canvas.width, canvas.height);
      }
    }

    function updateActive() {
      setActive(
        finePointerQuery.matches &&
        !reducedMotionQuery.matches &&
        document.documentElement.clientWidth >= 820
      );
    }

    function handlePointerMove(event) {
      if (!active) return;
      if (event.pointerType && event.pointerType !== 'mouse') return;
      targetX = event.clientX;
      targetY = event.clientY;
      if (!hasPointer) {
        pointerX = targetX;
        pointerY = targetY;
        hasPointer = true;
      }
      targetInfluence = 1;
      requestDraw();
    }

    function handlePointerLeave() {
      if (!active || !hasPointer) return;
      targetInfluence = 0;
      requestDraw();
    }

    function handleScroll() {
      if (!active) return;
      scrollOffset = window.pageYOffset || 0;
      if (!frameId) draw();
    }

    function handleResize() {
      updateActive();
      if (!active) return;
      applySize();
      if (!frameId) draw();
    }

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('pointerdown', handlePointerMove, { passive: true });
    window.addEventListener('mouseout', (event) => {
      if (!event.relatedTarget) handlePointerLeave();
    });
    window.addEventListener('blur', handlePointerLeave);
    window.addEventListener('scroll', handleScroll, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });

    if (typeof finePointerQuery.addEventListener === 'function') {
      finePointerQuery.addEventListener('change', updateActive);
      reducedMotionQuery.addEventListener('change', updateActive);
    }

    new MutationObserver(() => {
      if (!active) return;
      readStrokeColor();
      readGlowColor();
      if (!frameId) draw();
    }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    updateActive();
  })();
})();
