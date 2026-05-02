// games/tetris.js — GameVerse Tetris Engine

window.launch_tetris = function(container, onScore) {
  const COLS = 10, ROWS = 20, CELL = 28;
  const W = COLS * CELL, H = ROWS * CELL;
  const canvas = document.createElement('canvas');
  const next = document.createElement('canvas');
  canvas.width = W; canvas.height = H;
  next.width = 100; next.height = 100;
  canvas.style.cssText = 'border-radius:8px;background:#080b12;';
  next.style.cssText = 'border-radius:8px;background:#080b12;margin-left:12px;';
  const wrap = document.createElement('div');
  wrap.style.cssText = 'display:flex;align-items:flex-start;justify-content:center;';
  wrap.appendChild(canvas);
  const info = document.createElement('div');
  info.style.cssText = 'margin-left:12px;color:#e8eaf6;font-family:Orbitron,monospace;font-size:12px;';
  info.innerHTML = '<p style="color:#7b849e;margin-bottom:4px">NEXT</p>';
  info.appendChild(next);
  wrap.appendChild(info);
  container.appendChild(wrap);
  const ctx = canvas.getContext('2d');
  const nctx = next.getContext('2d');

  const COLORS = ['','#ff3cac','#00f5c4','#ffd700','#ff6b2b','#7b61ff','#00cfff','#a8ff78'];
  const SHAPES = [
    null,
    [[1,1,1,1]],
    [[1,1],[1,1]],
    [[0,1,0],[1,1,1]],
    [[1,0,0],[1,1,1]],
    [[0,0,1],[1,1,1]],
    [[0,1,1],[1,1,0]],
    [[1,1,0],[0,1,1]],
  ];

  let board, score, lines, level, piece, nextPiece, loop, alive;

  function newBoard() { return Array.from({length:ROWS}, ()=>Array(COLS).fill(0)); }

  function randomPiece() {
    const t = Math.floor(Math.random()*7)+1;
    const shape = SHAPES[t].map(r=>[...r]);
    return { type:t, shape, x: Math.floor(COLS/2)-Math.ceil(shape[0].length/2), y:0 };
  }

  function rotate(p) {
    const r = p.shape[0].map((_,i)=>p.shape.map(r=>r[i]).reverse());
    return {...p, shape:r};
  }

  function valid(p) {
    return p.shape.every((row,ry)=>row.every((v,rx)=>{
      if (!v) return true;
      const bx=p.x+rx, by=p.y+ry;
      return bx>=0&&bx<COLS&&by<ROWS&&(by<0||!board[by][bx]);
    }));
  }

  function place() {
    piece.shape.forEach((row,ry)=>row.forEach((v,rx)=>{
      if (v && piece.y+ry>=0) board[piece.y+ry][piece.x+rx]=piece.type;
    }));
    // Clear lines
    let cleared=0;
    for (let r=ROWS-1;r>=0;r--) {
      if (board[r].every(c=>c)) { board.splice(r,1); board.unshift(Array(COLS).fill(0)); cleared++; r++; }
    }
    if (cleared) {
      lines+=cleared; score+=[0,100,300,500,800][cleared]*level;
      level=Math.floor(lines/10)+1;
      onScore(score);
      clearInterval(loop); loop=setInterval(tick,Math.max(100,700-level*60));
    }
    piece=nextPiece; nextPiece=randomPiece();
    if (!valid(piece)) { alive=false; }
  }

  function tick() { if (!alive) return; const p={...piece,y:piece.y+1}; if(valid(p))piece=p; else place(); draw(); }

  function draw() {
    ctx.fillStyle='#080b12'; ctx.fillRect(0,0,W,H);
    // Grid
    ctx.strokeStyle='rgba(255,255,255,0.03)';
    for(let c=0;c<COLS;c++){ctx.beginPath();ctx.moveTo(c*CELL,0);ctx.lineTo(c*CELL,H);ctx.stroke();}
    for(let r=0;r<ROWS;r++){ctx.beginPath();ctx.moveTo(0,r*CELL);ctx.lineTo(W,r*CELL);ctx.stroke();}

    // Board
    board.forEach((row,r)=>row.forEach((v,c)=>{if(v)drawCell(ctx,c,r,COLORS[v]);}));

    // Ghost piece
    let ghost={...piece}; while(valid({...ghost,y:ghost.y+1}))ghost.y++;
    ghost.shape.forEach((row,ry)=>row.forEach((v,rx)=>{
      if(v){
        ctx.fillStyle='rgba(255,255,255,0.08)';
        ctx.fillRect((ghost.x+rx)*CELL+1,(ghost.y+ry)*CELL+1,CELL-2,CELL-2);
      }
    }));

    // Active piece
    piece.shape.forEach((row,ry)=>row.forEach((v,rx)=>{if(v)drawCell(ctx,piece.x+rx,piece.y+ry,COLORS[piece.type]);}));

    // Game over
    if (!alive) {
      ctx.fillStyle='rgba(0,0,0,0.75)'; ctx.fillRect(0,0,W,H);
      ctx.fillStyle='#ff3cac'; ctx.font='bold 22px Orbitron,monospace'; ctx.textAlign='center';
      ctx.fillText('GAME OVER',W/2,H/2-20);
      ctx.fillStyle='#00f5c4'; ctx.font='13px Syne,sans-serif';
      ctx.fillText(`Score: ${score}`,W/2,H/2+10);
      ctx.fillText('Press R to restart',W/2,H/2+32); ctx.textAlign='left';
    }

    // Next piece
    nctx.fillStyle='#080b12'; nctx.fillRect(0,0,100,100);
    const np=nextPiece;
    const ox=Math.floor((4-np.shape[0].length)/2)*22+8;
    const oy=Math.floor((4-np.shape.length)/2)*22+8;
    np.shape.forEach((row,ry)=>row.forEach((v,rx)=>{if(v){
      nctx.fillStyle=COLORS[np.type];
      nctx.shadowColor=COLORS[np.type]; nctx.shadowBlur=6;
      nctx.fillRect(ox+rx*22+1,oy+ry*22+1,20,20);
      nctx.shadowBlur=0;
    }}));
  }

  function drawCell(c,x,y,color) {
    c.fillStyle=color; c.shadowColor=color; c.shadowBlur=8;
    c.fillRect(x*CELL+1,y*CELL+1,CELL-2,CELL-2);
    c.shadowBlur=0;
    c.fillStyle='rgba(255,255,255,0.15)';
    c.fillRect(x*CELL+2,y*CELL+2,CELL-4,4);
  }

  function init() {
    board=newBoard(); score=0; lines=0; level=1; alive=true;
    piece=randomPiece(); nextPiece=randomPiece();
    if(loop)clearInterval(loop);
    loop=setInterval(tick,600);
    draw();
  }

  const handler = e => {
    if(!alive){if(e.key==='r'||e.key==='R')init();return;}
    if(e.key==='ArrowLeft'){const p={...piece,x:piece.x-1};if(valid(p))piece=p;}
    if(e.key==='ArrowRight'){const p={...piece,x:piece.x+1};if(valid(p))piece=p;}
    if(e.key==='ArrowDown'){const p={...piece,y:piece.y+1};if(valid(p))piece=p;else place();}
    if(e.key==='ArrowUp'){const p=rotate(piece);if(valid(p))piece=p;}
    if(e.key===' '){while(valid({...piece,y:piece.y+1}))piece.y++;place(); e.preventDefault();}
    if(e.key==='r'||e.key==='R')init();
    draw();
  };
  document.addEventListener('keydown',handler);

  const obs=new MutationObserver(()=>{if(!canvas.isConnected){clearInterval(loop);document.removeEventListener('keydown',handler);obs.disconnect();}});
  obs.observe(container.parentElement||document.body,{childList:true,subtree:true});

  init();
};
