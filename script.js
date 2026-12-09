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
     2. Code Snippets Data
     ========================================================================== */
  const HERO_CODE = `// Runtime Menu State Machine
using System.Collections.Generic;
using UnityEngine;

public sealed class MenuManager : MonoBehaviour
{
  private readonly Stack<MenuState> m_history = new();
  private bool m_isTransitioning;

  public async void PushState(MenuState next)
  {
    if (m_isTransitioning || next == null) return;
    m_isTransitioning = true;

    if (m_history.TryPeek(out var current))
      await current.OnExitAsync();

    m_history.Push(next);
    await next.OnEnterAsync();
    m_isTransitioning = false;
  }
}`;

  const ARCHITECTURE_FILES = {
    'MenuManager.cs': `// Core UI Navigation Stack & View Router
using System.Collections.Generic;
using System.Threading;

namespace Core.UI
{
  public sealed class MenuManager
  {
    private readonly Stack<MenuState> m_stack = new();
    private readonly Dictionary<string, MenuState> m_routes = new();
    private bool m_transitionLock;

    public async Task NavigateAsync(string routeId, CancellationToken ct)
    {
      if (m_transitionLock || !m_routes.TryGetValue(routeId, out var target))
        return;

      m_transitionLock = true;
      try
      {
        if (m_stack.TryPeek(out var active))
          await active.OnExitAsync(ct);

        m_stack.Push(target);
        await target.OnEnterAsync(ct);
      }
      finally
      {
        m_transitionLock = false;
      }
    }

    public async Task PopAsync(CancellationToken ct)
    {
      if (m_transitionLock || m_stack.Count <= 1) return;
      m_transitionLock = true;
      var closed = m_stack.Pop();
      await closed.OnExitAsync(ct);
      await m_stack.Peek().OnResumeAsync(ct);
      m_transitionLock = false;
    }
  }
}`,
    'FTUEPipeline.cs': `// Data-Driven First-Time User Experience Graph
using System.Collections.Generic;

namespace Core.Onboarding
{
  public sealed class FTUEPipeline
  {
    private readonly List<FTUEStep> m_steps;
    private int m_cursor;

    public FTUEPipeline(List<FTUEStep> orderedSteps)
    {
      m_steps = orderedSteps;
    }

    public async Task ExecuteAsync(UserSession session, CancellationToken ct)
    {
      while (m_cursor < m_steps.Count)
      {
        var step = m_steps[m_cursor];
        if (session.HasCompletedFlag(step.CheckpointKey))
        {
          m_cursor++;
          continue;
        }

        await step.ActivateAsync(session, ct);
        await step.WaitForCompletionAsync(ct);
        session.CommitCheckpoint(step.CheckpointKey);
        m_cursor++;
      }
    }
  }
}`,
    'AIBehavior.cs': `// Utility Scoring & Network-Synced Tactical Actions
using System.Collections.Generic;

namespace Gameplay.Tactics
{
  public sealed class AIBehavior
  {
    public ActionScore EvaluateBestAction(UnitContext unit, TacticalGrid grid)
    {
      ActionScore best = ActionScore.Idle();

      foreach (var tile in grid.GetReachableTiles(unit))
      {
        float coverWeight = grid.GetCoverBonus(tile) * 1.4f;
        float flankWeight = grid.ComputeFlankValue(unit, tile);
        float total = coverWeight + flankWeight - tile.HazardPenalty;

        if (total > best.Score)
          best = new ActionScore(tile, total);
      }

      return best;
    }
  }
}`
  };

  const heroCodeEl = document.getElementById('hero-code-block');
  if (heroCodeEl) {
    heroCodeEl.innerHTML = highlightCSharp(HERO_CODE);
  }

  /* ==========================================================================
     3. Mobile Navigation & Scroll Spy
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
     4. Hero Interactive 3D Wireframe Canvas
     ========================================================================== */
  const canvas = document.getElementById('hero-viewport');
  const angleLabel = document.getElementById('viewport-angle');
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  if (canvas && canvas.getContext) {
    const ctx = canvas.getContext('2d');
    let yaw = 0.6;
    let pitch = 0.42;
    let isDragging = false;
    let lastX = 0;
    let lastY = 0;

    function project(x, y, z, w, h) {
      const cosY = Math.cos(yaw);
      const sinY = Math.sin(yaw);
      const cosX = Math.cos(pitch);
      const sinX = Math.sin(pitch);

      const x1 = x * cosY - z * sinY;
      const z1 = x * sinY + z * cosY;
      const y2 = y * cosX - z1 * sinX;
      const z2 = y * sinX + z1 * cosX;

      const fov = 260;
      const dist = 5.4 + z2;
      const scale = fov / Math.max(dist, 0.5);

      return {
        x: w * 0.5 + x1 * scale,
        y: h * 0.52 - y2 * scale,
        depth: z2
      };
    }

    function drawScene(timeSec) {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const targetW = Math.max(200, Math.floor(rect.width * dpr));
      const targetH = Math.max(200, Math.floor(rect.height * dpr));

      if (canvas.width !== targetW || canvas.height !== targetH) {
        canvas.width = targetW;
        canvas.height = targetH;
      }

      const w = canvas.width / dpr;
      const h = canvas.height / dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      // Ground tactical grid
      ctx.lineWidth = 1;
      for (let i = -3; i <= 3; i++) {
        ctx.strokeStyle = i === 0 ? 'rgba(56, 189, 248, 0.36)' : 'rgba(148, 163, 184, 0.16)';
        const a = project(i * 0.65, -0.75, -1.95, w, h);
        const b = project(i * 0.65, -0.75, 1.95, w, h);
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();

        const c = project(-1.95, -0.75, i * 0.65, w, h);
        const d = project(1.95, -0.75, i * 0.65, w, h);
        ctx.beginPath();
        ctx.moveTo(c.x, c.y);
        ctx.lineTo(d.x, d.y);
        ctx.stroke();
      }

      // Floating state-machine wireframe cube / prism
      const bob = prefersReducedMotion ? 0 : Math.sin(timeSec * 1.8) * 0.08;
      const verts = [
        [-0.55, -0.35 + bob, -0.55],
        [0.55, -0.35 + bob, -0.55],
        [0.55, 0.65 + bob, -0.55],
        [-0.55, 0.65 + bob, -0.55],
        [-0.55, -0.35 + bob, 0.55],
        [0.55, -0.35 + bob, 0.55],
        [0.55, 0.65 + bob, 0.55],
        [-0.55, 0.65 + bob, 0.55]
      ].map((v) => project(v[0], v[1], v[2], w, h));

      const edges = [
        [0, 1], [1, 2], [2, 3], [3, 0],
        [4, 5], [5, 6], [6, 7], [7, 4],
        [0, 4], [1, 5], [2, 6], [3, 7]
      ];

      ctx.strokeStyle = '#38bdf8';
      ctx.lineWidth = 1.6;
      edges.forEach(([i, j]) => {
        ctx.beginPath();
        ctx.moveTo(verts[i].x, verts[i].y);
        ctx.lineTo(verts[j].x, verts[j].y);
        ctx.stroke();
      });

      // Inner core node + orbit ring
      const core = project(0, 0.15 + bob, 0, w, h);
      ctx.fillStyle = '#34d399';
      ctx.beginPath();
      ctx.arc(core.x, core.y, 4.5, 0, Math.PI * 2);
      ctx.fill();

      // Vertex anchor dots
      ctx.fillStyle = '#e2e8f0';
      verts.forEach((p) => {
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2.2, 0, Math.PI * 2);
        ctx.fill();
      });

      if (angleLabel) {
        const deg = Math.round((((yaw * 180) / Math.PI) % 360 + 360) % 360);
        angleLabel.textContent = `YAW ${deg}°`;
      }
    }

    canvas.addEventListener('pointerdown', (e) => {
      isDragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      canvas.setPointerCapture(e.pointerId);
    });

    canvas.addEventListener('pointermove', (e) => {
      if (!isDragging) return;
      const dx = e.clientX - lastX;
      const dy = e.clientY - lastY;
      lastX = e.clientX;
      lastY = e.clientY;
      yaw += dx * 0.01;
      pitch = Math.max(0.12, Math.min(1.1, pitch + dy * 0.008));
      if (prefersReducedMotion) drawScene(0);
    });

    const stopDrag = () => {
      isDragging = false;
    };
    canvas.addEventListener('pointerup', stopDrag);
    canvas.addEventListener('pointercancel', stopDrag);

    function animate(now) {
      const t = now * 0.001;
      if (!isDragging && !prefersReducedMotion) {
        yaw += 0.0055;
      }
      drawScene(t);
      if (!prefersReducedMotion) {
        requestAnimationFrame(animate);
      }
    }

    if (prefersReducedMotion) {
      drawScene(0);
      window.addEventListener('resize', () => drawScene(0));
    } else {
      requestAnimationFrame(animate);
    }
  }

  /* ==========================================================================
     5. Section 3: Shipped Projects Technical Deep-Dive Modal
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
      ],
      snippet: `// Utility-weighted tile evaluation\nfloat score = grid.GetCoverBonus(tile) * 1.4f\n            + grid.ComputeFlankValue(unit, tile)\n            - tile.HazardPenalty;`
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
  const modalEyebrow = document.getElementById('modal-eyebrow');
  const modalTitle = document.getElementById('modal-title');
  const modalBody = document.getElementById('modal-body');
  const modalCloseBtn = document.getElementById('modal-close');
  let lastFocusedCard = null;

  function openProjectModal(key, triggerEl) {
    const data = PROJECT_DETAILS[key];
    if (!data || !modal) return;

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
      <div class="modal-section">
        <h4>Architecture Excerpt</h4>
        <pre class="modal-code"><code>${highlightCSharp(data.snippet)}</code></pre>
      </div>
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
     6. Section 4: Interactive Systems Flowchart & Code Viewer
     ========================================================================== */
  const NODE_DETAILS = {
    'core-state': {
      title: 'Core Game State',
      desc: 'Top-level application lifecycle (Boot, Lobby, Match, Shutdown) coordinating deterministic state transitions.',
      edges: ['core-state->menu-fsm', 'core-state->user-session']
    },
    'menu-fsm': {
      title: 'Menu Manager State Machine',
      desc: 'Deterministic push/pop screen stack with transition locking and back-navigation recovery.',
      edges: ['core-state->menu-fsm', 'menu-fsm->ui-router', 'menu-fsm->ftue-pipeline']
    },
    'ui-router': {
      title: 'UI View Router',
      desc: 'Loads and caches Addressable UI prefabs asynchronously while managing canvas sort layers.',
      edges: ['menu-fsm->ui-router', 'ui-router->level-loader']
    },
    'user-session': {
      title: 'User Session',
      desc: 'Tracks player profile, inventory entitlements, and persisted FTUE completion checkpoints.',
      edges: ['core-state->user-session', 'user-session->ftue-pipeline']
    },
    'ftue-pipeline': {
      title: 'FTUE Onboarding Pipeline',
      desc: 'Sequential step graph gating HUD prompts, match tutorials, and reward claims without soft-locks.',
      edges: ['user-session->ftue-pipeline', 'menu-fsm->ftue-pipeline', 'ftue-pipeline->level-loader', 'ftue-pipeline->expression-sys']
    },
    'level-loader': {
      title: 'Level Loader',
      desc: 'Additive scene streaming with async progress hooks and memory cleanup between match rounds.',
      edges: ['ui-router->level-loader', 'ftue-pipeline->level-loader', 'level-loader->net-sync']
    },
    'expression-sys': {
      title: 'Expression / Social System',
      desc: 'Emote wheel, avatar expression states, and VO/VFX hooks cleanly decoupled from input bindings.',
      edges: ['ftue-pipeline->expression-sys', 'expression-sys->net-sync']
    },
    'net-sync': {
      title: 'Network Synced Actions',
      desc: 'Replicated RPC trigger layer validating expression and gameplay events across connected clients.',
      edges: ['expression-sys->net-sync', 'level-loader->net-sync']
    }
  };

  const FLOW_EDGES = [
    ['core-state', 'menu-fsm'],
    ['menu-fsm', 'ui-router'],
    ['core-state', 'user-session'],
    ['user-session', 'ftue-pipeline'],
    ['menu-fsm', 'ftue-pipeline'],
    ['ftue-pipeline', 'level-loader'],
    ['ui-router', 'level-loader'],
    ['ftue-pipeline', 'expression-sys'],
    ['expression-sys', 'net-sync'],
    ['level-loader', 'net-sync']
  ];

  const flowchartStage = document.getElementById('flowchart-stage');
  const flowWiresSvg = document.getElementById('flow-wires');
  const flowDetailBar = document.getElementById('flow-detail-bar');
  const archCodeEl = document.getElementById('architecture-code-block');
  const codeTabs = Array.from(document.querySelectorAll('.code-tab'));
  const flowNodes = Array.from(document.querySelectorAll('.flow-node'));
  const copyCodeBtn = document.getElementById('copy-code-btn');
  let activeCodeTab = 'MenuManager.cs';
  let activeFlowNode = 'menu-fsm';

  function renderCodeTab(tabName) {
    if (!archCodeEl || !ARCHITECTURE_FILES[tabName]) return;
    activeCodeTab = tabName;
    archCodeEl.innerHTML = highlightCSharp(ARCHITECTURE_FILES[tabName]);
    codeTabs.forEach((tab) => {
      const isMatch = tab.dataset.codeTab === tabName;
      tab.classList.toggle('is-active', isMatch);
      tab.setAttribute('aria-selected', String(isMatch));
    });
  }

  function drawFlowWires() {
    if (!flowchartStage || !flowWiresSvg) return;
    const stageRect = flowchartStage.getBoundingClientRect();
    if (stageRect.width === 0) return;

    flowWiresSvg.setAttribute('viewBox', `0 0 ${stageRect.width} ${stageRect.height}`);
    const activeEdges = new Set((NODE_DETAILS[activeFlowNode] || {}).edges || []);
    const nodePositions = {};

    flowNodes.forEach((node) => {
      const r = node.getBoundingClientRect();
      nodePositions[node.dataset.node] = {
        cx: r.left - stageRect.left + r.width / 2,
        cy: r.top - stageRect.top + r.height / 2,
        left: r.left - stageRect.left,
        right: r.right - stageRect.left,
        top: r.top - stageRect.top,
        bottom: r.bottom - stageRect.top
      };
    });

    const paths = FLOW_EDGES.map(([fromId, toId]) => {
      const a = nodePositions[fromId];
      const b = nodePositions[toId];
      if (!a || !b) return '';

      const sameRow = Math.abs(a.cy - b.cy) < 20;
      let d;
      if (sameRow) {
        const x1 = a.right;
        const y1 = a.cy;
        const x2 = b.left;
        const y2 = b.cy;
        d = `M ${x1} ${y1} L ${x2} ${y2}`;
      } else {
        const x1 = a.cx;
        const y1 = a.bottom;
        const x2 = b.cx;
        const y2 = b.top;
        const midY = (y1 + y2) / 2;
        d = `M ${x1} ${y1} C ${x1} ${midY}, ${x2} ${midY}, ${x2} ${y2}`;
      }

      const key = `${fromId}->${toId}`;
      const cls = activeEdges.has(key) ? 'flow-wire is-highlighted' : 'flow-wire';
      return `<path class="${cls}" d="${d}" />`;
    }).join('');

    flowWiresSvg.innerHTML = paths;
  }

  function selectFlowNode(nodeId) {
    const info = NODE_DETAILS[nodeId];
    if (!info) return;
    activeFlowNode = nodeId;

    flowNodes.forEach((n) => n.classList.toggle('is-active', n.dataset.node === nodeId));
    if (flowDetailBar) {
      flowDetailBar.innerHTML = `<strong>${escapeHtml(info.title)}:</strong> ${escapeHtml(info.desc)}`;
    }

    const clickedEl = flowNodes.find((n) => n.dataset.node === nodeId);
    if (clickedEl && clickedEl.dataset.tab) {
      renderCodeTab(clickedEl.dataset.tab);
    }
    drawFlowWires();
  }

  flowNodes.forEach((node) => {
    node.addEventListener('click', () => selectFlowNode(node.dataset.node));
  });

  codeTabs.forEach((tab) => {
    tab.addEventListener('click', () => renderCodeTab(tab.dataset.codeTab));
  });

  if (copyCodeBtn) {
    copyCodeBtn.addEventListener('click', async () => {
      const raw = ARCHITECTURE_FILES[activeCodeTab] || '';
      try {
        await navigator.clipboard.writeText(raw);
        copyCodeBtn.textContent = 'Copied!';
        setTimeout(() => {
          copyCodeBtn.textContent = 'Copy';
        }, 1600);
      } catch {
        copyCodeBtn.textContent = 'Copy Failed';
        setTimeout(() => {
          copyCodeBtn.textContent = 'Copy';
        }, 1600);
      }
    });
  }

  renderCodeTab('MenuManager.cs');
  window.addEventListener('load', drawFlowWires);
  window.addEventListener('resize', drawFlowWires);
  drawFlowWires();

  /* ==========================================================================
     7. Section 5: Interactive Custom Editor Tool Preview
     ========================================================================== */
  const TOOL_MODULES = {
    gui: {
      title: 'EditorWindow // CustomInspectorPipeline.cs',
      label: 'Custom Unity GUI',
      defaultAction: 'PropertyDrawer'
    },
    'node-editor': {
      title: 'EditorWindow // DialogueAndQuestNodes.cs',
      label: 'Node Editor',
      defaultAction: 'GraphView Port'
    },
    'node-graph': {
      title: 'EditorWindow // FTUEFlowGraphEditor.cs',
      label: 'Node Editor Graph',
      defaultAction: 'Topological Sort'
    },
    packaging: {
      title: 'EditorWindow // ScormAndSteamPackager.cs',
      label: 'Asset Packaging',
      defaultAction: 'BuildPipeline.Zip'
    }
  };

  const GRAPH_NODE_INFO = {
    source: { name: 'SO_Config', action: 'SerializedObject' },
    validator: { name: 'SchemaCheck', action: 'ValidateAssets()' },
    compiler: { name: 'BakeGraph', action: 'EmitRuntimeBlob()' },
    output: { name: 'OUT // Bundle', action: 'ExportArtifact()' }
  };

  const toolTabBtns = Array.from(document.querySelectorAll('.tool-tab-btn'));
  const graphNodes = Array.from(document.querySelectorAll('.tool-graph-node'));
  const unityToolTitle = document.getElementById('unity-tool-title');
  const inspModule = document.getElementById('insp-module');
  const inspNode = document.getElementById('insp-node');
  const inspAction = document.getElementById('insp-action');

  toolTabBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const mod = TOOL_MODULES[btn.dataset.tool];
      if (!mod) return;
      toolTabBtns.forEach((b) => b.classList.toggle('is-active', b === btn));
      if (unityToolTitle) unityToolTitle.textContent = mod.title;
      if (inspModule) inspModule.textContent = mod.label;
      if (inspAction) inspAction.textContent = mod.defaultAction;
    });
  });

  graphNodes.forEach((node) => {
    node.addEventListener('click', () => {
      const info = GRAPH_NODE_INFO[node.dataset.graphNode];
      if (!info) return;
      graphNodes.forEach((n) => n.classList.toggle('is-selected', n === node));
      if (inspNode) inspNode.textContent = info.name;
      if (inspAction) inspAction.textContent = info.action;
    });
  });

  /* ==========================================================================
     8. Section 7: Contact Form Handling (Static-Site Safe)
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
