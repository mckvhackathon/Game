// games/snake.js — GameVerse Snake Engine
// Runs in HTML5 Canvas, no dependencies

window.launch_snake = function(container, onScore) {
  const CELL = 20, COLS = 20, ROWS = 20;
  const W = CELL * COLS, H = CELL * ROWS;

  const canvas = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  canvas.style.borderRadius = '8px';
  canvas.style.background = '#0a1a0f';
  container.appendChild(canvas);

  const ctx = canvas.getContext('2d');

  let snake, dir, nextDir, food, score, speed, loop, alive;

  function init() {
    snake = [{ x: 10, y: 10 }];
    dir = { x: 1, y: 0 };
    nextDir = { x: 1, y: 0 };
    score = 0; speed = 150; alive = true;
    placeFood();
    if (loop) clearInterval(loop);
    loop = setInterval(tick, speed);
  }

  function placeFood() {
    let pos;
    do { pos = { x: Math.floor(Math.random()*COLS), y: Math.floor(Math.random()*ROWS) }; }
    while (snake.some(s => s.x === pos.x && s.y === pos.y));
    food = pos;
  }

  function tick() {
    if (!alive) return;
    dir = nextDir;
    const head = { x: (snake[0].x + dir.x + COLS) % COLS, y: (snake[0].y + dir.y + ROWS) % ROWS };
    if (snake.some(s => s.x === head.x && s.y === head.y)) { alive = false; draw(); return; }
    snake.unshift(head);
    if (head.x === food.x && head.y === food.y) {
      score += 10;
      onScore(score);
      placeFood();
      if (score % 50 === 0) { clearInterval(loop); speed = Math.max(60, speed - 15); loop = setInterval(tick, speed); }
    } else { snake.pop(); }
    draw();
  }

  function draw() {
    ctx.fillStyle = '#0a1a0f';
    ctx.fillRect(0, 0, W, H);

    // Grid dots
    ctx.fillStyle = 'rgba(0,100,50,0.3)';
    for (let x = 0; x < COLS; x++) for (let y = 0; y < ROWS; y++) {
      ctx.fillRect(x * CELL + CELL/2 - 1, y * CELL + CELL/2 - 1, 2, 2);
    }

    // Food
    ctx.fillStyle = '#ff3cac';
    ctx.shadowColor = '#ff3cac';
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(food.x*CELL+CELL/2, food.y*CELL+CELL/2, CELL/2-2, 0, Math.PI*2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Snake
    snake.forEach((seg, i) => {
      const ratio = 1 - i/snake.length;
      ctx.fillStyle = `rgba(0,${Math.floor(200*ratio+55)},${Math.floor(100*ratio+50)},1)`;
      ctx.shadowColor = i === 0 ? '#00f5c4' : 'transparent';
      ctx.shadowBlur = i === 0 ? 12 : 0;
      const pad = i === 0 ? 1 : 2;
      ctx.beginPath();
      ctx.roundRect(seg.x*CELL+pad, seg.y*CELL+pad, CELL-pad*2, CELL-pad*2, 4);
      ctx.fill();
    });
    ctx.shadowBlur = 0;

    // Score
    ctx.fillStyle = '#00f5c4';
    ctx.font = 'bold 14px Orbitron, monospace';
    ctx.fillText(`SCORE: ${score}`, 12, 24);

    if (!alive) {
      ctx.fillStyle = 'rgba(0,0,0,0.7)';
      ctx.fillRect(0, 0, W, H);
      ctx.fillStyle = '#ff3cac';
      ctx.font = 'bold 28px Orbitron, monospace';
      ctx.textAlign = 'center';
      ctx.fillText('GAME OVER', W/2, H/2-16);
      ctx.fillStyle = '#00f5c4';
      ctx.font = '14px Syne, sans-serif';
      ctx.fillText(`Score: ${score} — Press R to restart`, W/2, H/2+16);
      ctx.textAlign = 'left';
    }
  }

  // Controls
  const keyMap = { ArrowUp:{x:0,y:-1}, ArrowDown:{x:0,y:1}, ArrowLeft:{x:-1,y:0}, ArrowRight:{x:1,y:0}, w:{x:0,y:-1}, s:{x:0,y:1}, a:{x:-1,y:0}, d:{x:1,y:0} };
  const handler = e => {
    const d = keyMap[e.key];
    if (d && !(d.x === -dir.x && d.y === -dir.y)) { nextDir = d; e.preventDefault(); }
    if (e.key === 'r' || e.key === 'R') init();
  };
  document.addEventListener('keydown', handler);

  // Touch swipe
  let sx, sy;
  canvas.addEventListener('touchstart', e => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; });
  canvas.addEventListener('touchend', e => {
    const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy;
    if (Math.abs(dx) > Math.abs(dy)) nextDir = dx > 0 ? {x:1,y:0} : {x:-1,y:0};
    else nextDir = dy > 0 ? {x:0,y:1} : {x:0,y:-1};
  });

  // Mobile buttons
  const btns = document.createElement('div');
  btns.style.cssText = 'display:grid;grid-template-columns:1fr 1fr 1fr;gap:6px;margin-top:12px;max-width:200px;margin-left:auto;margin-right:auto';
  btns.innerHTML = `
    <div></div><button style="padding:12px;background:rgba(0,245,196,0.1);border:1px solid rgba(0,245,196,0.3);color:#00f5c4;border-radius:8px;font-size:1.2rem">▲</button><div></div>
    <button style="padding:12px;background:rgba(0,245,196,0.1);border:1px solid rgba(0,245,196,0.3);color:#00f5c4;border-radius:8px;font-size:1.2rem">◄</button>
    <button style="padding:12px;background:rgba(0,245,196,0.1);border:1px solid rgba(0,245,196,0.3);color:#00f5c4;border-radius:8px;font-size:1.2rem">▼</button>
    <button style="padding:12px;background:rgba(0,245,196,0.1);border:1px solid rgba(0,245,196,0.3);color:#00f5c4;border-radius:8px;font-size:1.2rem">►</button>`;
  const [up,,left,down,right] = btns.querySelectorAll('button');
  up.onclick = () => { if (dir.y !== 1) nextDir={x:0,y:-1}; };
  down.onclick = () => { if (dir.y !== -1) nextDir={x:0,y:1}; };
  left.onclick = () => { if (dir.x !== 1) nextDir={x:-1,y:0}; };
  right.onclick = () => { if (dir.x !== -1) nextDir={x:1,y:0}; };
  container.appendChild(btns);

  // Cleanup when container is cleared
  const observer = new MutationObserver(() => {
    if (!canvas.isConnected) {
      clearInterval(loop);
      document.removeEventListener('keydown', handler);
      observer.disconnect();
    }
  });
  observer.observe(container.parentElement || document.body, { childList: true, subtree: true });

  init();
};
