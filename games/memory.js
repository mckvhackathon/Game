// games/memory.js — Memory Match

window.launch_memory = function(container, onScore) {
  const EMOJIS = ['🦊','🐬','🦁','🐙','🦋','🌸','🍕','⚡','🎸','🚀','🧊','💎','🔮','🌙','🎯','🏆'];
  const pairs = [...EMOJIS.slice(0,8),...EMOJIS.slice(0,8)].sort(()=>Math.random()-0.5);
  let flipped=[], matched=[], score=0, moves=0, lock=false;

  const grid = document.createElement('div');
  grid.style.cssText = 'display:grid;grid-template-columns:repeat(4,1fr);gap:10px;max-width:360px;margin:0 auto;';
  container.appendChild(grid);

  const info = document.createElement('div');
  info.style.cssText = 'text-align:center;margin-bottom:12px;font-family:Orbitron,monospace;color:#00f5c4;font-size:13px;';
  container.insertBefore(info, grid);

  function updateInfo() {
    info.textContent = `Moves: ${moves}  |  Matched: ${matched.length/2}/8`;
  }

  function render() {
    grid.innerHTML = '';
    pairs.forEach((emoji, i) => {
      const card = document.createElement('div');
      const isFlipped = flipped.includes(i) || matched.includes(i);
      card.style.cssText = `
        width:80px;height:80px;border-radius:10px;
        display:flex;align-items:center;justify-content:center;
        font-size:2rem;cursor:pointer;
        border:1.5px solid ${matched.includes(i)?'rgba(0,245,196,0.5)':'rgba(255,255,255,0.1)'};
        background:${matched.includes(i)?'rgba(0,245,196,0.1)':isFlipped?'#1a2a3a':'#111827'};
        transition:all 0.25s;
        ${isFlipped?'':'filter:blur(2px);'}
        user-select:none;
      `;
      card.textContent = isFlipped ? emoji : '?';
      if (!matched.includes(i)) {
        card.onclick = () => {
          if (lock || flipped.includes(i) || matched.includes(i)) return;
          flipped.push(i);
          render(); updateInfo();
          if (flipped.length === 2) {
            lock = true; moves++;
            if (pairs[flipped[0]] === pairs[flipped[1]]) {
              matched.push(...flipped); flipped = []; lock = false;
              score += Math.max(10, 50 - moves);
              onScore(score);
              if (matched.length === pairs.length) {
                setTimeout(() => {
                  info.innerHTML = `<span style="color:#ffd700">🏆 Complete in ${moves} moves! Score: ${score}</span>`;
                }, 300);
              }
            } else {
              setTimeout(() => { flipped = []; lock = false; render(); updateInfo(); }, 900);
            }
          }
        };
      }
      grid.appendChild(card);
    });
    updateInfo();
  }
  render();
};

// ============================================================
// games/breakout.js — Breakout
// ============================================================
window.launch_breakout = function(container, onScore) {
  const W=480,H=360;
  const canvas=document.createElement('canvas');
  canvas.width=W;canvas.height=H;
  canvas.style.cssText='border-radius:8px;background:#080b12;display:block;margin:0 auto;';
  container.appendChild(canvas);
  const ctx=canvas.getContext('2d');

  const ROWS=5,COLS=10,BW=40,BH=14,PAD=3;
  let bricks,paddle,ball,score,lives,loop,alive;

  function init() {
    bricks=[];
    for(let r=0;r<ROWS;r++) for(let c=0;c<COLS;c++) {
      const colors=['#ff3cac','#ff6b2b','#ffd700','#00f5c4','#7b61ff'];
      bricks.push({x:c*(BW+PAD)+PAD,y:r*(BH+PAD)+40,w:BW,h:BH,alive:true,color:colors[r]});
    }
    paddle={x:W/2-50,y:H-20,w:100,h:10};
    ball={x:W/2,y:H-50,vx:3,vy:-4,r:7};
    score=0;lives=3;alive=true;
    if(loop)cancelAnimationFrame(loop);
    tick();
  }

  function tick() {
    if(!alive)return;
    // Move ball
    ball.x+=ball.vx; ball.y+=ball.vy;
    if(ball.x-ball.r<0){ball.x=ball.r;ball.vx*=-1;}
    if(ball.x+ball.r>W){ball.x=W-ball.r;ball.vx*=-1;}
    if(ball.y-ball.r<0){ball.y=ball.r;ball.vy*=-1;}
    if(ball.y+ball.r>H){
      lives--;
      if(lives===0){alive=false;draw();return;}
      ball={x:W/2,y:H-50,vx:3+(score/200),vy:-(4+score/200),r:7};
    }
    // Paddle collision
    if(ball.y+ball.r>paddle.y&&ball.x>paddle.x&&ball.x<paddle.x+paddle.w) {
      ball.vy=Math.abs(ball.vy)*-1;
      ball.vx=(ball.x-(paddle.x+paddle.w/2))/14;
    }
    // Brick collisions
    bricks.forEach(b=>{
      if(!b.alive)return;
      if(ball.x>b.x&&ball.x<b.x+b.w&&ball.y-ball.r<b.y+b.h&&ball.y+ball.r>b.y) {
        b.alive=false;ball.vy*=-1;score+=10;onScore(score);
      }
    });
    if(bricks.every(b=>!b.alive)){alive=false;draw();return;}
    draw();
    loop=requestAnimationFrame(tick);
  }

  function draw() {
    ctx.fillStyle='#080b12';ctx.fillRect(0,0,W,H);
    // Bricks
    bricks.forEach(b=>{
      if(!b.alive)return;
      ctx.fillStyle=b.color;ctx.shadowColor=b.color;ctx.shadowBlur=6;
      ctx.fillRect(b.x,b.y,b.w,b.h);
      ctx.shadowBlur=0;
    });
    // Paddle
    ctx.fillStyle='#00f5c4';ctx.shadowColor='#00f5c4';ctx.shadowBlur=10;
    ctx.beginPath();ctx.roundRect(paddle.x,paddle.y,paddle.w,paddle.h,5);ctx.fill();
    ctx.shadowBlur=0;
    // Ball
    ctx.fillStyle='#fff';ctx.shadowColor='#fff';ctx.shadowBlur=15;
    ctx.beginPath();ctx.arc(ball.x,ball.y,ball.r,0,Math.PI*2);ctx.fill();
    ctx.shadowBlur=0;
    // HUD
    ctx.fillStyle='#00f5c4';ctx.font='bold 13px Orbitron,monospace';
    ctx.fillText(`SCORE: ${score}`,10,24);
    ctx.fillText(`LIVES: ${'❤️'.repeat(lives)}`,W-120,24);
    if(!alive){
      ctx.fillStyle='rgba(0,0,0,0.8)';ctx.fillRect(0,0,W,H);
      const won=bricks.every(b=>!b.alive);
      ctx.fillStyle=won?'#ffd700':'#ff3cac';
      ctx.font='bold 24px Orbitron,monospace';ctx.textAlign='center';
      ctx.fillText(won?'YOU WIN!':'GAME OVER',W/2,H/2-16);
      ctx.fillStyle='#00f5c4';ctx.font='13px Syne,sans-serif';
      ctx.fillText(`Score: ${score} | Press R`,W/2,H/2+14);ctx.textAlign='left';
    }
  }

  // Mouse / touch control
  canvas.addEventListener('mousemove',e=>{
    const rect=canvas.getBoundingClientRect();
    const scale=W/rect.width;
    paddle.x=Math.max(0,Math.min(W-paddle.w,(e.clientX-rect.left)*scale-paddle.w/2));
  });
  canvas.addEventListener('touchmove',e=>{
    e.preventDefault();
    const rect=canvas.getBoundingClientRect();
    const scale=W/rect.width;
    paddle.x=Math.max(0,Math.min(W-paddle.w,(e.touches[0].clientX-rect.left)*scale-paddle.w/2));
  },{passive:false});

  const handler=e=>{if(e.key==='r'||e.key==='R')init();};
  document.addEventListener('keydown',handler);
  const obs=new MutationObserver(()=>{if(!canvas.isConnected){cancelAnimationFrame(loop);document.removeEventListener('keydown',handler);obs.disconnect();}});
  obs.observe(container.parentElement||document.body,{childList:true,subtree:true});
  init();
};

// ============================================================
// games/flappy.js — Flappy Bird
// ============================================================
window.launch_flappy = function(container, onScore) {
  const W=360,H=480;
  const canvas=document.createElement('canvas');
  canvas.width=W;canvas.height=H;
  canvas.style.cssText='border-radius:8px;display:block;margin:0 auto;cursor:pointer;';
  container.appendChild(canvas);
  const ctx=canvas.getContext('2d');

  let bird,pipes,score,alive,started,loop;
  const GAP=120,SPEED=2.5;

  function init(){
    bird={x:80,y:H/2,vy:0};
    pipes=[];score=0;alive=true;started=false;
    if(loop)cancelAnimationFrame(loop);
    tick();
  }

  function flap(){
    if(!alive){init();return;}
    started=true;
    bird.vy=-6.5;
  }

  function tick(){
    if(!alive)return;
    draw();
    if(!started){loop=requestAnimationFrame(tick);return;}
    bird.vy+=0.35;bird.y+=bird.vy;
    if(bird.y<0||bird.y>H){alive=false;draw();return;}
    if(frames%90===0){
      const top=60+Math.random()*(H-GAP-100);
      pipes.push({x:W,top,bottom:top+GAP});
    }
    pipes.forEach(p=>{
      p.x-=SPEED;
      if(p.x+40<bird.x-10&&!p.passed){p.passed=true;score++;onScore(score);}
      if(bird.x+10>p.x&&bird.x-10<p.x+40&&(bird.y-10<p.top||bird.y+10>p.bottom)){alive=false;draw();return;}
    });
    pipes=pipes.filter(p=>p.x>-50);
    frames++;
    loop=requestAnimationFrame(tick);
  }

  let frames=0;

  function draw(){
    // Sky
    const sky=ctx.createLinearGradient(0,0,0,H);
    sky.addColorStop(0,'#1a3a5c');sky.addColorStop(1,'#0d1a2e');
    ctx.fillStyle=sky;ctx.fillRect(0,0,W,H);
    // Pipes
    pipes.forEach(p=>{
      ctx.fillStyle='#2d9e5a';ctx.shadowColor='#2d9e5a';ctx.shadowBlur=8;
      ctx.fillRect(p.x,0,40,p.top);
      ctx.fillRect(p.x,p.bottom,40,H-p.bottom);
      ctx.fillStyle='#3dbf6e';
      ctx.fillRect(p.x-4,p.top-20,48,20);
      ctx.fillRect(p.x-4,p.bottom,48,20);
      ctx.shadowBlur=0;
    });
    // Ground
    ctx.fillStyle='#1a2e0d';ctx.fillRect(0,H-20,W,20);
    // Bird
    ctx.save();ctx.translate(bird.x,bird.y);
    ctx.rotate(Math.max(-0.4,Math.min(0.5,bird.vy*0.05)));
    ctx.fillStyle='#ffd700';ctx.shadowColor='#ffd700';ctx.shadowBlur=12;
    ctx.beginPath();ctx.ellipse(0,0,14,11,0,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#ff6b2b';ctx.beginPath();ctx.ellipse(12,2,7,5,0.3,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#1a1a1a';ctx.beginPath();ctx.arc(8,-4,3,0,Math.PI*2);ctx.fill();
    ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(9,-5,1.2,0,Math.PI*2);ctx.fill();
    ctx.shadowBlur=0;ctx.restore();
    // Score
    ctx.fillStyle='#fff';ctx.font='bold 28px Orbitron,monospace';ctx.textAlign='center';
    ctx.fillText(score,W/2,48);
    if(!started){
      ctx.fillStyle='rgba(0,0,0,0.5)';ctx.fillRect(0,0,W,H);
      ctx.fillStyle='#ffd700';ctx.font='bold 22px Orbitron,monospace';
      ctx.fillText('TAP TO START',W/2,H/2);
      ctx.fillStyle='#7b849e';ctx.font='14px Syne,sans-serif';
      ctx.fillText('Tap / Space / Click',W/2,H/2+30);
    }
    if(!alive&&started){
      ctx.fillStyle='rgba(0,0,0,0.7)';ctx.fillRect(0,0,W,H);
      ctx.fillStyle='#ff3cac';ctx.font='bold 26px Orbitron,monospace';
      ctx.fillText('GAME OVER',W/2,H/2-20);
      ctx.fillStyle='#ffd700';ctx.font='16px Syne,sans-serif';
      ctx.fillText(`Score: ${score}`,W/2,H/2+10);
      ctx.fillStyle='#7b849e';ctx.font='13px Syne,sans-serif';
      ctx.fillText('Tap to restart',W/2,H/2+34);
    }
    ctx.textAlign='left';
  }

  canvas.addEventListener('click',flap);
  canvas.addEventListener('touchstart',e=>{e.preventDefault();flap();},{passive:false});
  const handler=e=>{if(e.code==='Space'){e.preventDefault();flap();}};
  document.addEventListener('keydown',handler);
  const obs=new MutationObserver(()=>{if(!canvas.isConnected){cancelAnimationFrame(loop);document.removeEventListener('keydown',handler);obs.disconnect();}});
  obs.observe(container.parentElement||document.body,{childList:true,subtree:true});
  init();
};

// ============================================================
// games/tictactoe.js — Tic-Tac-Toe vs AI
// ============================================================
window.launch_tictactoe = function(container, onScore) {
  let board,human,ai,score;

  const div=document.createElement('div');
  div.style.cssText='text-align:center;';

  const info=document.createElement('p');
  info.style.cssText='font-family:Orbitron,monospace;color:#00f5c4;margin-bottom:16px;font-size:14px;';
  info.textContent='You are X — Your turn';

  const grid=document.createElement('div');
  grid.style.cssText='display:grid;grid-template-columns:repeat(3,1fr);gap:8px;max-width:240px;margin:0 auto 16px;';

  const restartBtn=document.createElement('button');
  restartBtn.style.cssText='background:rgba(0,245,196,0.1);border:1px solid rgba(0,245,196,0.3);color:#00f5c4;padding:10px 28px;border-radius:8px;font-size:14px;font-weight:600;';
  restartBtn.textContent='↺ New Game';
  restartBtn.onclick=initGame;

  div.appendChild(info);div.appendChild(grid);div.appendChild(restartBtn);
  container.appendChild(div);

  function initGame(){
    board=Array(9).fill(null);human='X';ai='O';score=0;
    render();info.textContent='You are X — Your turn';
  }

  function render(){
    grid.innerHTML='';
    board.forEach((cell,i)=>{
      const btn=document.createElement('button');
      btn.style.cssText=`
        width:72px;height:72px;border-radius:10px;font-size:2rem;font-weight:700;font-family:Orbitron,monospace;
        background:${cell?'rgba(0,245,196,0.05)':'#111827'};
        border:1.5px solid ${cell==='X'?'#00f5c4':cell==='O'?'#ff3cac':'rgba(255,255,255,0.1)'};
        color:${cell==='X'?'#00f5c4':cell==='O'?'#ff3cac':'transparent'};
        cursor:${cell?'default':'pointer'};transition:all 0.15s;
      `;
      btn.textContent=cell||'·';
      if(!cell) btn.onclick=()=>humanMove(i);
      grid.appendChild(btn);
    });
  }

  function humanMove(i){
    if(board[i]||checkWinner(board))return;
    board[i]=human;
    const w=checkWinner(board);
    if(w){endGame(w);return;}
    if(board.every(c=>c)){endGame(null);return;}
    info.textContent='AI thinking…';
    render();
    setTimeout(()=>{
      const move=bestMove(board,ai,human);
      if(move!=null)board[move]=ai;
      const w2=checkWinner(board);
      if(w2){endGame(w2);return;}
      if(board.every(c=>c)){endGame(null);return;}
      info.textContent='Your turn (X)';
      render();
    },300);
  }

  function bestMove(b,player,opp){
    const empty=b.map((v,i)=>v?null:i).filter(i=>i!=null);
    // Win
    for(const i of empty){const t=[...b];t[i]=player;if(checkWinner(t)===player)return i;}
    // Block
    for(const i of empty){const t=[...b];t[i]=opp;if(checkWinner(t)===opp)return i;}
    // Center, corners, sides
    for(const p of[4,0,2,6,8,1,3,5,7]){if(b[p]===null)return p;}
    return empty[0];
  }

  function checkWinner(b){
    const lines=[[0,1,2],[3,4,5],[6,7,8],[0,3,6],[1,4,7],[2,5,8],[0,4,8],[2,4,6]];
    for(const [a,c,d]of lines){if(b[a]&&b[a]===b[c]&&b[a]===b[d])return b[a];}
    return null;
  }

  function endGame(winner){
    render();
    if(winner==='X'){score+=10;onScore(score);info.innerHTML='<span style="color:#ffd700">🏆 You win! +10 pts</span>';}
    else if(winner==='O'){info.innerHTML='<span style="color:#ff3cac">AI wins. Try again!</span>';}
    else{info.innerHTML='<span style="color:#7b849e">Draw! Good game.</span>';}
  }

  initGame();
};
