// main.js — GameVerse Core

// ============================================================
//  GAME CATALOG
// ============================================================
const GAMES = [
  {
    id: 'snake', title: 'Snake', emoji: '🐍', category: 'arcade',
    bg: 'bg-snake', badge: 'LIVE',
    desc: 'Classic snake — eat, grow, survive. How long can you last?',
    players: 0,
  },
  {
    id: 'tetris', title: 'Tetris', emoji: '🟦', category: 'puzzle',
    bg: 'bg-tetris', badge: 'HOT',
    desc: 'Stack the falling blocks and clear lines before the top fills.',
    players: 0,
  },
  {
    id: 'memory', title: 'Memory Match', emoji: '🃏', category: 'memory',
    bg: 'bg-memory', badge: null,
    desc: 'Flip cards and find all matching pairs. Test your recall.',
    players: 0,
  },
  {
    id: 'breakout', title: 'Breakout', emoji: '🧱', category: 'action',
    bg: 'bg-breakout', badge: null,
    desc: 'Bounce the ball, smash every brick, never let it fall.',
    players: 0,
  },
  {
    id: 'flappy', title: 'Flappy Bird', emoji: '🐦', category: 'arcade',
    bg: 'bg-flappy', badge: 'NEW',
    desc: 'Tap to flap. One touch controls, infinite frustration.',
    players: 0,
  },
  {
    id: 'tictactoe', title: 'Tic-Tac-Toe', emoji: '⭕', category: 'strategy',
    bg: 'bg-tictactoe', badge: null,
    desc: 'Play vs the AI. Three in a row wins — but can you beat it?',
    players: 0,
  },
  {
    id: '2048', title: '2048', emoji: '🔢', category: 'puzzle',
    bg: 'bg-2048', badge: null,
    desc: 'Slide tiles, merge numbers, reach the legendary 2048 tile.',
    players: 0,
  },
  {
    id: 'pong', title: 'Pong', emoji: '🏓', category: 'arcade',
    bg: 'bg-pong', badge: null,
    desc: 'The original arcade game. First to 7 points wins.',
    players: 0,
  },
  {
    id: 'minesweeper', title: 'Minesweeper', emoji: '💣', category: 'strategy',
    bg: 'bg-minesweeper', badge: null,
    desc: 'Reveal the board without hitting a mine. Logic under pressure.',
    players: 0,
  },
  {
    id: 'wordle', title: 'Wordle', emoji: '📝', category: 'puzzle',
    bg: 'bg-wordle', badge: 'DAILY',
    desc: 'Guess the hidden 5-letter word in 6 tries. Fresh puzzle daily.',
    players: 0,
  },
  {
    id: 'quiz', title: 'Trivia Quiz', emoji: '🎯', category: 'memory',
    bg: 'bg-quiz', badge: null,
    desc: '10 rapid-fire questions. Science, history, pop culture — all in.',
    players: 0,
  },
  {
    id: 'chess', title: 'Chess', emoji: '♟️', category: 'strategy',
    bg: 'bg-chess', badge: 'AI',
    desc: 'Play chess against an AI opponent. Three difficulty levels.',
    players: 0,
  },
];

// ============================================================
//  STATE
// ============================================================
let activeCategory = 'all';
let currentGame = null;
let gameScore = 0;

// ============================================================
//  RENDER GAMES GRID
// ============================================================
function renderGames(cat = 'all') {
  const grid = document.getElementById('gamesGrid');
  const filtered = cat === 'all' ? GAMES : GAMES.filter(g => g.category === cat);

  grid.innerHTML = filtered.map(game => `
    <div class="game-card" data-id="${game.id}">
      <div class="game-card-thumb ${game.bg}">
        <span style="position:relative;z-index:1">${game.emoji}</span>
        ${game.badge ? `<span class="game-card-badge live-badge">${game.badge}</span>` : ''}
      </div>
      <div class="game-card-body">
        <div class="game-card-title">${game.title}</div>
        <div class="game-card-desc">${game.desc}</div>
        <div class="game-card-meta">
          <span class="game-cat-tag">${game.category}</span>
          <span class="game-players" id="players-${game.id}">
            ${game.players > 0 ? `${game.players} playing` : 'Play now'}
          </span>
        </div>
        <button class="btn-play" data-id="${game.id}">▶ Play Free</button>
      </div>
    </div>
  `).join('');

  // Attach events
  grid.querySelectorAll('[data-id]').forEach(el => {
    el.addEventListener('click', () => {
      const id = el.dataset.id;
      if (id) openGame(id);
    });
  });
}

// ============================================================
//  OPEN GAME MODAL
// ============================================================
function openGame(id) {
  const game = GAMES.find(g => g.id === id);
  if (!game) return;
  currentGame = id;
  gameScore = 0;

  document.getElementById('modalIcon').textContent = game.emoji;
  document.getElementById('modalTitle').textContent = game.title;
  document.getElementById('modalCat').textContent = game.category;
  document.getElementById('modalPlayers').textContent = game.players || '—';
  document.getElementById('liveScore').textContent = '0';

  const frame = document.getElementById('gameFrame');
  frame.innerHTML = '';

  // Launch game
  const launcher = window[`launch_${id}`];
  if (typeof launcher === 'function') {
    launcher(frame, updateScore);
  } else {
    frame.innerHTML = `<div style="padding:60px;text-align:center;color:var(--text-dim)">
      <div style="font-size:4rem;margin-bottom:16px">${game.emoji}</div>
      <h3 style="font-family:'Orbitron',sans-serif;margin-bottom:8px">${game.title}</h3>
      <p>Loading engine…</p>
    </div>`;
  }

  document.getElementById('gameModal').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeGame() {
  document.getElementById('gameModal').classList.remove('open');
  document.body.style.overflow = '';
  const frame = document.getElementById('gameFrame');
  frame.innerHTML = ''; // Stop game loops
  currentGame = null;
}

function updateScore(score) {
  gameScore = score;
  document.getElementById('liveScore').textContent = score;

  // Submit to Firebase (async, non-blocking)
  if (window.firebaseSubmitScore && currentGame) {
    window.firebaseSubmitScore(currentGame, score);
  }
}

// ============================================================
//  LEADERBOARD
// ============================================================
function renderLeaderboard(entries) {
  const table = document.getElementById('leaderboardTable');
  if (!entries || entries.length === 0) {
    table.innerHTML = '<div class="lb-loading">No scores yet. Be the first!</div>';
    return;
  }
  const rankColors = ['gold', 'silver', 'bronze'];
  const rankEmoji = ['🥇', '🥈', '🥉'];
  table.innerHTML = entries.map((e, i) => `
    <div class="lb-row">
      <div class="lb-rank ${rankColors[i] || ''}">${rankEmoji[i] || i + 1}</div>
      <div class="lb-name">${e.name || 'Anonymous'}</div>
      <div class="lb-score">${e.score?.toLocaleString()}</div>
    </div>
  `).join('');
}

// ============================================================
//  HERO CANVAS — Particle grid
// ============================================================
function initHeroCanvas() {
  const canvas = document.getElementById('heroCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  let W, H, particles = [], animId;

  function resize() {
    W = canvas.width = canvas.offsetWidth;
    H = canvas.height = canvas.offsetHeight;
  }
  resize();
  window.addEventListener('resize', resize);

  const N = 80;
  for (let i = 0; i < N; i++) {
    particles.push({
      x: Math.random() * 1200,
      y: Math.random() * 800,
      vx: (Math.random() - 0.5) * 0.4,
      vy: (Math.random() - 0.5) * 0.4,
      r: Math.random() * 2 + 0.5,
      alpha: Math.random() * 0.5 + 0.1,
    });
  }

  let mouseX = -1000, mouseY = -1000;
  canvas.addEventListener('mousemove', e => {
    const rect = canvas.getBoundingClientRect();
    mouseX = e.clientX - rect.left;
    mouseY = e.clientY - rect.top;
  });

  function draw() {
    ctx.clearRect(0, 0, W, H);

    // Background gradient
    const grad = ctx.createRadialGradient(W/2, H/2, 0, W/2, H/2, Math.max(W,H)*0.7);
    grad.addColorStop(0, 'rgba(0,60,40,0.4)');
    grad.addColorStop(1, 'rgba(8,11,18,0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    // Connect nearby particles
    for (let i = 0; i < particles.length; i++) {
      for (let j = i + 1; j < particles.length; j++) {
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.sqrt(dx*dx + dy*dy);
        if (dist < 120) {
          ctx.beginPath();
          ctx.strokeStyle = `rgba(0,245,196,${0.12 * (1 - dist/120)})`;
          ctx.lineWidth = 0.5;
          ctx.moveTo(particles[i].x, particles[i].y);
          ctx.lineTo(particles[j].x, particles[j].y);
          ctx.stroke();
        }
      }
    }

    // Draw particles
    particles.forEach(p => {
      // Mouse repulsion
      const dx = p.x - mouseX, dy = p.y - mouseY;
      const d = Math.sqrt(dx*dx + dy*dy);
      if (d < 80) {
        p.vx += dx / d * 0.3;
        p.vy += dy / d * 0.3;
      }
      // Dampen velocity
      p.vx *= 0.98; p.vy *= 0.98;
      p.x += p.vx; p.y += p.vy;
      // Wrap
      if (p.x < 0) p.x = W; if (p.x > W) p.x = 0;
      if (p.y < 0) p.y = H; if (p.y > H) p.y = 0;

      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(0,245,196,${p.alpha})`;
      ctx.fill();
    });

    animId = requestAnimationFrame(draw);
  }
  draw();
}

// ============================================================
//  CUSTOM CURSOR
// ============================================================
function initCursor() {
  const cursor = document.getElementById('cursor');
  const trail = document.getElementById('cursorTrail');
  let tx = 0, ty = 0, cx = 0, cy = 0;

  document.addEventListener('mousemove', e => {
    tx = e.clientX; ty = e.clientY;
    cursor.style.left = tx + 'px';
    cursor.style.top = ty + 'px';
  });

  function animTrail() {
    cx += (tx - cx) * 0.12;
    cy += (ty - cy) * 0.12;
    trail.style.left = cx + 'px';
    trail.style.top = cy + 'px';
    requestAnimationFrame(animTrail);
  }
  animTrail();
}

// ============================================================
//  ANIMATED COUNTERS
// ============================================================
function animateCounter(el, target, duration = 1500) {
  if (!el) return;
  const start = parseInt(el.textContent.replace(/,/g,'')) || 0;
  const range = target - start;
  const startTime = performance.now();
  function step(now) {
    const t = Math.min((now - startTime) / duration, 1);
    const ease = 1 - Math.pow(1 - t, 3);
    el.textContent = Math.round(start + range * ease).toLocaleString();
    if (t < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

// ============================================================
//  NAVBAR SCROLL
// ============================================================
window.addEventListener('scroll', () => {
  document.getElementById('navbar').classList.toggle('scrolled', window.scrollY > 20);
});

// ============================================================
//  INIT
// ============================================================
document.addEventListener('DOMContentLoaded', () => {
  initHeroCanvas();
  initCursor();
  renderGames();

  // Category pills
  document.querySelectorAll('.pill').forEach(pill => {
    pill.addEventListener('click', () => {
      document.querySelectorAll('.pill').forEach(p => p.classList.remove('active'));
      pill.classList.add('active');
      activeCategory = pill.dataset.cat;
      renderGames(activeCategory);
    });
  });

  // Modal close
  document.getElementById('modalClose').addEventListener('click', closeGame);
  document.getElementById('gameModal').addEventListener('click', e => {
    if (e.target === document.getElementById('gameModal')) closeGame();
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeGame(); });

  // Restart
  document.getElementById('restartBtn').addEventListener('click', () => {
    if (currentGame) {
      const frame = document.getElementById('gameFrame');
      frame.innerHTML = '';
      openGame(currentGame);
    }
  });

  // Auth button
  document.getElementById('authBtn').addEventListener('click', () => {
    document.getElementById('authModal').classList.add('open');
  });
  document.getElementById('authModalClose').addEventListener('click', () => {
    document.getElementById('authModal').classList.remove('open');
  });
  document.getElementById('googleSignIn').addEventListener('click', async () => {
    const status = document.getElementById('authStatus');
    status.textContent = 'Signing in...';
    try {
      const { signInWithGoogle } = await import('./firebase.js');
      const user = await signInWithGoogle();
      status.textContent = `✓ Welcome, ${user.displayName}!`;
      document.getElementById('authBtn').textContent = user.displayName.split(' ')[0];
      setTimeout(() => document.getElementById('authModal').classList.remove('open'), 1200);
    } catch (e) {
      status.textContent = '✗ Sign-in failed. Check Firebase config.';
    }
  });

  // Leaderboard tabs
  document.querySelectorAll('.lb-tab').forEach(tab => {
    tab.addEventListener('click', async () => {
      document.querySelectorAll('.lb-tab').forEach(t => t.classList.remove('active'));
      tab.classList.add('active');
      document.getElementById('leaderboardTable').innerHTML = '<div class="lb-loading">Loading...</div>';
      try {
        const { watchLeaderboard } = await import('./firebase.js');
        watchLeaderboard(tab.dataset.game, renderLeaderboard);
      } catch(e) {
        document.getElementById('leaderboardTable').innerHTML = '<div class="lb-loading">Connect Firebase to see scores.</div>';
      }
    });
  });

  // Firebase integrations (async — won't block page)
  import('./firebase.js').then(({ watchOnlineCount, watchTotalPlays, watchLeaderboard, submitScore }) => {
    window.firebaseSubmitScore = submitScore;

    watchOnlineCount(count => {
      const c = Math.max(count, 1);
      document.getElementById('onlineCount').textContent = c;
      document.getElementById('livePlayersHero').textContent = c;
      animateCounter(document.getElementById('livePlayersHero'), c, 800);
    });

    watchTotalPlays(plays => {
      animateCounter(document.getElementById('totalPlays'), plays, 2000);
    });

    // Default leaderboard
    watchLeaderboard('snake', renderLeaderboard);
  }).catch(() => {
    // Firebase not configured — show placeholder
    document.getElementById('onlineCount').textContent = '—';
    document.getElementById('totalPlays').textContent = '—';
    const MOCK = [
      { name: 'Configure Firebase', score: 9999 },
      { name: 'See README.md', score: 8888 },
      { name: 'Add your config', score: 7777 },
    ];
    renderLeaderboard(MOCK);
  });

  // Animate hero stat counters on load
  setTimeout(() => animateCounter(document.getElementById('activeGames'), 12, 1000), 500);
});
