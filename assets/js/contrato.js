// =================== CONTRATO.JS ===================
// Lógica exclusiva da página de contrato / ficha H.C.R.
// Depende de: global.js
// ====================================================

// =================== DATE ===================
(function(){
  const d=new Date();
  document.getElementById('data-hoje').textContent=
    d.toLocaleDateString('pt-BR',{day:'2-digit',month:'long',year:'numeric'});
})();

// =================== CHECKBOX MENOR ===================
let isMenor=false;
const cbMenor=document.getElementById('cb-menor');
const respSec=document.getElementById('resp-sec');
function toggleMenor(){
  isMenor=!isMenor;
  cbMenor.classList.toggle('on',isMenor);
  respSec.style.display=isMenor?'block':'none';
  validateAll();
}
cbMenor.addEventListener('click',toggleMenor);
document.getElementById('cb-lbl').addEventListener('click',toggleMenor);

document.getElementById('nasc').addEventListener('change',function(){
  const v=this.value; if(!v)return;
  const age=getAge(v);
  if(age<18&&!isMenor) toggleMenor();
  else if(age>=18&&isMenor) toggleMenor();
  validateField('nasc'); validateAll();
});

function getAge(dob){
  const t=new Date(), b=new Date(dob);
  let a=t.getFullYear()-b.getFullYear();
  if(t.getMonth()-b.getMonth()<0||(t.getMonth()===b.getMonth()&&t.getDate()<b.getDate())) a--;
  return a;
}

// =================== CPF ===================
let cpfDigits='';
const cpfVis=document.getElementById('cpf-vis');
const cpfChars=document.getElementById('cpf-chars');
const cpfCur=document.getElementById('cpf-cur');
const cpfWrap=document.getElementById('cpf-wrap');
const cpfHidden=document.getElementById('cpf-hidden');

function renderCPF(){
  cpfChars.innerHTML='';
  const d=cpfDigits;
  const VISIBLE_IDX=[0,1,2,9,10];

  for(let i=0;i<11;i++){
    if(i===3||i===6){ const s=document.createElement('span'); s.className='cpf-sep'; s.textContent='.'; s.style.opacity=(i<d.length)?'0.5':'0.15'; cpfChars.appendChild(s); }
    if(i===9){ const s=document.createElement('span'); s.className='cpf-sep'; s.textContent='-'; s.style.opacity=(i<d.length)?'0.5':'0.15'; cpfChars.appendChild(s); }
    const sp=document.createElement('span');
    if(i<d.length){
      sp.className='cpf-d'+(VISIBLE_IDX.includes(i)?'':' hidden-d');
      sp.textContent=d[i];
    } else {
      sp.className='cpf-d cpf-ph'; sp.textContent='_';
    }
    cpfChars.appendChild(sp);
  }
}

cpfWrap.addEventListener('click',()=>{ cpfWrap.focus(); cpfCur.style.display='inline-block'; });
cpfWrap.addEventListener('focus',()=>{ cpfCur.style.display='inline-block'; });
cpfWrap.addEventListener('blur',()=>{ cpfCur.style.display='none'; validateField('cpf'); });
cpfWrap.addEventListener('keydown',e=>{
  if(e.key==='Backspace'){ cpfDigits=cpfDigits.slice(0,-1); renderCPF(); validateAll(); }
});
cpfWrap.addEventListener('keypress',e=>{
  if(/\d/.test(e.key)&&cpfDigits.length<11){ cpfDigits+=e.key; renderCPF(); validateAll(); }
});
cpfHidden.addEventListener('input',()=>{
  cpfDigits=cpfHidden.value.replace(/\D/g,'').slice(0,11); renderCPF(); validateAll();
});
renderCPF();

// =================== VALIDATION ===================
function validCPF(c){
  if(c.length!==11||/^(\d)\1+$/.test(c))return false;
  let s=0; for(let i=0;i<9;i++)s+=+c[i]*(10-i);
  let r=(s*10)%11; if(r===10||r===11)r=0;
  if(r!==+c[9])return false;
  s=0; for(let i=0;i<10;i++)s+=+c[i]*(11-i);
  r=(s*10)%11; if(r===10||r===11)r=0;
  return r===+c[10];
}

function hasTwoWords(v){ return v.trim().split(/\s+/).filter(p=>p.length>0).length>=2; }

function getErrors(){
  const e={};
  const nome=document.getElementById('nome').value.trim();
  if(!nome) e.nome='⚠ campo obrigatório';
  else if(!hasTwoWords(nome)) e.nome='⚠ informe nome e sobrenome';

  const nasc=document.getElementById('nasc').value;
  if(!nasc) e.nasc='⚠ campo obrigatório';
  else { const a=getAge(nasc); if(a<0||a>130) e.nasc='⚠ data inválida'; }

  const end=document.getElementById('end').value.trim();
  if(!end) e.end='⚠ campo obrigatório';
  else if(end.length<10) e.end='⚠ endereço muito curto';

  if(cpfDigits.length<11) e.cpf='⚠ CPF incompleto';
  else if(!validCPF(cpfDigits)) e.cpf='⚠ CPF inválido';

  if(isMenor){
    const resp=document.getElementById('resp').value.trim();
    if(!resp) e.resp='⚠ obrigatório para menores';
    else if(!hasTwoWords(resp)) e.resp='⚠ informe nome e sobrenome';
  }
  return e;
}

function validateField(name){
  const errs=getErrors();
  const map={
    nome:{fg:'fg-nome',err:'err-nome'},
    nasc:{fg:'fg-nasc',err:'err-nasc'},
    end:{fg:'fg-end',err:'err-end'},
    cpf:{fg:'fg-cpf',err:'err-cpf'},
    resp:{fg:'fg-resp',err:'err-resp'},
  };
  const m=map[name]; if(!m)return;
  const fg=document.getElementById(m.fg);
  const er=document.getElementById(m.err);
  if(errs[name]){ er.textContent=errs[name]; fg.classList.add('has-error'); }
  else { er.textContent=''; fg.classList.remove('has-error'); }
}

const signBtn=document.getElementById('sign-btn');
const valMsg=document.getElementById('val-msg');

function validateAll(){
  const errs=getErrors();
  const ok=Object.keys(errs).length===0;
  signBtn.disabled=!ok;
  // update all fields
  ['nome','nasc','end','cpf','resp'].forEach(f=>validateField(f));
  valMsg.textContent=ok?'':('⚠ '+Object.keys(errs).length+' campo(s) inválido(s)');
}

document.getElementById('nome').addEventListener('input',()=>{validateField('nome');validateAll();});
document.getElementById('end').addEventListener('input',()=>{validateField('end');validateAll();});
document.getElementById('nasc').addEventListener('change',validateAll);
document.getElementById('resp').addEventListener('input',()=>{validateField('resp');validateAll();});

// =================== MODAL ===================
function abrirModal(){
  if(Object.keys(getErrors()).length>0)return;
  document.getElementById('sig-modal').style.display='flex';
  const c=document.getElementById('sig-canvas');
  const ctx=c.getContext('2d');
  ctx.clearRect(0,0,c.width,c.height);
  const nome=document.getElementById('nome').value.trim();
  ctx.font='italic 38px "Special Elite",cursive';
  ctx.fillStyle='#1a1008'; ctx.globalAlpha=0.88;
  ctx.save(); ctx.translate(18,c.height/2+14); ctx.rotate(-0.018);
  ctx.fillText(nome,0,0); ctx.restore();
  // underline flourish
  ctx.globalAlpha=0.45; ctx.strokeStyle='#1a1008'; ctx.lineWidth=1;
  const tw=ctx.measureText(nome).width+18;
  ctx.beginPath();
  ctx.moveTo(14,c.height/2+22);
  ctx.bezierCurveTo(tw*0.3,c.height/2+26,tw*0.65,c.height/2+20,tw+8,c.height/2+24);
  ctx.stroke(); ctx.globalAlpha=1;
}
function fecharModal(){ document.getElementById('sig-modal').style.display='none'; }
function confirmar(){ fecharModal(); startHorror(); }

// =================== PIXEL ART ===================
// Scale
const S=4;

function px(ctx,x,y,c,w=1,h=1){
  ctx.fillStyle=c;
  ctx.fillRect(x*S,y*S,w*S,h*S);
}

// ---- RICHARD TRAGER pixel art ----
// Trager: tall, gaunt, receding slicked hair, wide grin, pinstripe vest/suit,
// one hand missing (replaced by bolt cutters), bloody apron over suit
function drawTrager(canvas, frame){
  const ctx=canvas.getContext('2d');
  ctx.clearRect(0,0,canvas.width,canvas.height);

  const bob = frame%2===0 ? 0 : 1; // breathing bob

  const P={
    skin:'#c8a882',
    skinS:'#a88060',
    skinD:'#8a6040',
    hair:'#1a1208',
    hairH:'#2a2010',
    white:'#e8e4d8',
    whiteD:'#c8c0b0',
    suit:'#2a2820',
    suitL:'#3a3830',
    suitS:'#1a1810',
    vest:'#222018',
    stripe:'#3a3830',
    apron:'#d4c8a0',
    apronS:'#b4a880',
    blood:'#880000',
    bloodB:'#cc2200',
    eye:'#cc2200',
    eyeW:'#e8e4d0',
    tooth:'#f0ecd8',
    toothS:'#c8c4b0',
    bolt:'#888070',
    boltD:'#605848',
    gum:'#cc6060',
    lash:'#1a1208',
    tie:'#1a0808',
  };

  function r(x,y,w,h,c){ px(ctx,x,y+bob,c,w,h); }

  // HEAD (gaunt, long)
  // Hair — slicked back, widow's peak
  for(let i=3;i<=14;i++) r(i,0,1,2,P.hair);
  r(4,0,1,1,P.hairH); r(12,0,1,1,P.hairH);
  r(3,2,1,1,P.hair); r(14,2,1,1,P.hair);
  // Widow's peak
  r(8,2,2,1,P.hair);

  // Face — long and gaunt
  for(let y=2;y<=14;y++) for(let x=3;x<=14;x++) r(x,y,1,1,P.skin);
  // Gaunt cheeks (darker sides)
  for(let y=4;y<=11;y++){ r(3,y,1,1,P.skinS); r(14,y,1,1,P.skinS); }
  r(3,8,1,4,P.skinD); r(14,8,1,4,P.skinD);

  // Ears
  r(2,5,1,3,P.skin); r(15,5,1,3,P.skin);
  r(2,6,1,1,P.skinS);

  // Brows — severe, furrowed inward
  r(4,3,3,1,P.hair); r(10,3,3,1,P.hair);
  r(6,2,1,1,P.hair); r(10,2,1,1,P.hair);

  // Eyes — one wide open (manic), one slightly squinted
  // Left eye (squinted)
  r(4,5,3,1,P.lash);
  r(4,6,3,1,P.eyeW);
  r(5,6,1,1,P.eye);
  r(4,7,3,1,P.lash);

  // Right eye (WIDE, manic — larger)
  r(10,4,4,1,P.lash);
  r(10,5,4,2,P.eyeW);
  r(11,5,2,2,P.eye);
  r(11,6,1,1,P.hair); // pupil
  r(10,7,4,1,P.lash);

  // Nose — sharp, bony
  r(8,7,2,1,P.skinS);
  r(7,9,1,1,P.skinS); r(10,9,1,1,P.skinS);
  r(8,8,2,2,P.skinD);

  // Mouth — huge fixed grin
  // Upper lip
  r(4,11,1,1,P.skinS); r(13,11,1,1,P.skinS);
  r(5,10,1,1,P.hair); r(12,10,1,1,P.hair);
  // Teeth (wide grin showing many teeth)
  r(5,11,8,1,P.tooth);
  r(5,12,8,1,P.tooth);
  // Tooth gaps
  for(let i=6;i<=12;i+=2) r(i,11,1,2,P.toothS);
  // Lower lip/gum
  r(4,13,1,1,P.skinS); r(13,13,1,1,P.skinS);
  r(5,13,8,1,P.gum);
  // Blood in mouth
  r(7,12,1,1,P.blood); r(9,12,1,1,P.bloodB);
  r(6,11,1,1,P.bloodB);

  // Jaw/chin
  for(let x=5;x<=12;x++) r(x,14,1,1,P.skin);
  for(let x=6;x<=11;x++) r(x,15,1,1,P.skinS);

  // Neck
  r(7,16,4,2,P.skin);
  r(7,16,1,2,P.skinS); r(10,16,1,2,P.skinS);

  // COLLAR / SHIRT
  r(6,18,6,1,P.white);
  r(7,19,2,1,P.white); r(9,19,2,1,P.white);
  // Tie
  r(8,18,2,6,P.tie);
  r(8,20,2,1,P.suitS); // tie shadow

  // SUIT JACKET
  for(let y=18;y<=40;y++) for(let x=1;x<=16;x++) r(x,y,1,1,P.suit);
  // Lapels
  for(let y=18;y<=26;y++){
    r(6,y,2,1,P.suitL);
    r(10,y,2,1,P.suitL);
  }
  // Jacket edges/shadow
  for(let y=18;y<=40;y++){
    r(1,y,1,1,P.suitS); r(16,y,1,1,P.suitS);
  }
  // Pinstripes
  for(let y=28;y<=40;y++){
    r(4,y,1,1,P.stripe); r(8,y,1,1,P.stripe); r(12,y,1,1,P.stripe);
  }

  // VEST over suit (center)
  for(let y=22;y<=40;y++) for(let x=6;x<=11;x++) r(x,y,1,1,P.vest);
  // Vest buttons
  r(8,24,2,1,P.suitS); r(8,27,2,1,P.suitS); r(8,30,2,1,P.suitS);

  // APRON (blood-stained, worn over everything)
  // Left side of apron
  for(let y=22;y<=42;y++) for(let x=2;x<=7;x++) r(x,y,1,1,P.apron);
  // Apron shadow
  for(let y=22;y<=42;y++){ r(2,y,1,1,P.apronS); }
  // Apron blood stains
  for(const [ax,ay,aw,ah] of [[2,24,4,3],[3,28,3,2],[2,32,5,2],[4,23,2,2],[2,36,3,3],[3,38,4,2]]){
    r(ax,ay,aw,ah,P.blood);
  }
  r(2,25,2,1,P.bloodB); r(4,30,2,2,P.bloodB);
  // Apron drips
  r(3,42,1,3,P.blood); r(5,41,1,4,P.blood); r(2,43,1,2,P.bloodB);

  // LEFT ARM (normal, holding apron edge)
  for(let y=18;y<=36;y++) r(0,y,2,1,P.suit);
  // Left hand
  r(0,37,2,2,P.skin); r(0,38,1,1,P.skinS);
  // blood on left hand
  r(0,37,1,1,P.blood);

  // RIGHT ARM — Bolt cutters replacing hand (Trager's signature)
  for(let y=18;y<=30;y++) r(16,y,2,1,P.suit);
  // Stump/wrist wrap
  r(16,30,2,3,P.white);
  r(16,31,2,2,P.blood);
  // Bolt cutter handles
  r(15,33,4,2,P.bolt);
  r(16,35,2,6,P.boltD);
  r(15,36,1,4,P.bolt);
  r(18,36,1,4,P.bolt);
  // Bolt cutter blades
  r(14,41,2,2,P.boltD); r(18,41,2,2,P.boltD);
  r(15,43,4,1,P.bolt);
  // Blood on bolt cutters
  r(15,41,1,2,P.blood); r(18,42,1,1,P.bloodB);

  // LEGS
  for(let y=40;y<=52;y++){
    r(3,y,4,1,P.suit); // left leg
    r(10,y,4,1,P.suit); // right leg
  }
  // Leg pinstripes
  for(let y=42;y<=52;y++){
    r(4,y,1,1,P.stripe); r(11,y,1,1,P.stripe);
  }

  // Shoes
  r(2,53,5,2,P.hair); r(9,53,5,2,P.hair);
  r(2,54,1,1,P.suitS); r(13,54,1,1,P.suitS);
}

// ---- JASON VOORHEES pixel art ----
function drawJason(canvas){
  const ctx=canvas.getContext('2d');
  ctx.clearRect(0,0,canvas.width,canvas.height);
  const P={
    mask:'#e0d8c8',maskS:'#b8b0a0',maskD:'#888078',
    hole:'#1a1008',holeR:'#440000',
    body:'#2a2820',bodyS:'#1a1810',
    skin:'#8a7060',
    machete:'#808878',macheteD:'#585e50',macheteH:'#5a4030',
    blood:'#880000',bloodB:'#cc2200',
    boot:'#1a1008',
  };
  function r(x,y,w,h,c){ px(ctx,x,y,c,w,h); }

  // Body / jacket
  for(let y=18;y<=40;y++) for(let x=2;x<=18;x++) r(x,y,1,1,P.body);
  for(let y=18;y<=40;y++){ r(2,y,1,1,P.bodyS); r(18,y,1,1,P.bodyS); }

  // Head — bulky
  for(let y=4;y<=18;y++) for(let x=4;x<=16;x++) r(x,y,1,1,P.mask);
  // Mask shading
  for(let y=4;y<=18;y++){ r(4,y,1,1,P.maskS); r(16,y,1,1,P.maskS); }
  for(let y=10;y<=18;y++) r(5,y,1,1,P.maskS);

  // Mask eye holes (3 holes - classic hockey mask)
  // Left eye hole
  r(6,8,2,2,P.hole); r(6,8,1,1,P.holeR);
  // Right eye hole
  r(12,8,2,2,P.hole); r(12,8,1,1,P.holeR);
  // Center forehead hole (hockey mask detail)
  r(9,5,2,2,P.hole);
  // Nose ridge holes
  r(7,12,1,2,P.hole); r(12,12,1,2,P.hole);
  // Mouth bars
  for(let i=7;i<=13;i+=2) r(i,15,1,2,P.maskS);
  for(let i=7;i<=13;i++) r(i,15,1,1,P.maskD);

  // Hockey mask ridge lines
  for(let y=5;y<=17;y++) r(9,y,2,1,P.maskS);

  // Blood on mask
  r(6,9,1,1,P.bloodB); r(7,8,1,1,P.blood);
  r(10,4,1,3,P.blood);

  // Neck
  r(8,18,4,2,P.skin);

  // Arms
  for(let y=18;y<=36;y++) r(1,y,2,1,P.body);
  for(let y=18;y<=34;y++) r(19,y,2,1,P.body);

  // Left hand
  r(1,37,2,3,P.skin); r(1,38,1,1,P.bodyS);

  // Right arm raised holding machete
  r(18,14,3,6,P.body);
  r(19,13,2,2,P.skin);

  // Machete
  r(20,2,2,14,P.machete);
  r(20,2,1,14,P.macheteD);
  r(19,14,4,3,P.macheteH);
  // Blood on machete
  r(20,3,2,5,P.blood); r(21,4,1,4,P.bloodB);

  // Legs
  for(let y=40;y<=52;y++) r(4,y,5,1,P.body);
  for(let y=40;y<=52;y++) r(11,y,5,1,P.body);

  // Boots
  r(3,52,7,3,P.boot); r(10,52,7,3,P.boot);
}

// ---- SLENDER MAN pixel art ----
function drawSlender(canvas){
  const ctx=canvas.getContext('2d');
  ctx.clearRect(0,0,canvas.width,canvas.height);
  const P={
    white:'#e8e4e0',whiteS:'#c0bcb8',
    suit:'#080808',suitL:'#181818',
    tie:'#cc0000',
    tentacle:'#0a0a0a',tentacleT:'#1a1a1a',
    eye:'#ffffff',
    static:'rgba(200,200,200,0.15)',
  };
  function r(x,y,w,h,c){ px(ctx,x,y,c,w,h); }

  // Tentacles (extending from back, creeping)
  // Left tentacles
  r(0,20,1,8,P.tentacle); r(0,28,2,1,P.tentacle);
  r(1,15,1,12,P.tentacleT); r(0,14,1,3,P.tentacle);
  r(2,10,1,20,P.tentacle); r(1,30,2,1,P.tentacle);
  // Right tentacles
  r(19,18,1,10,P.tentacle); r(18,28,2,1,P.tentacle);
  r(18,12,1,15,P.tentacleT); r(19,12,1,4,P.tentacle);
  r(17,8,1,22,P.tentacle); r(18,30,2,1,P.tentacle);

  // Body — tall thin suit
  for(let y=16;y<=50;y++) for(let x=6;x<=13;x++) r(x,y,1,1,P.suit);
  // Suit shading
  for(let y=16;y<=50;y++){ r(6,y,1,1,P.suitL); r(13,y,1,1,P.suitL); }
  // Suit lapels
  r(8,16,1,8,P.suitL); r(11,16,1,8,P.suitL);
  // Shirt
  r(9,16,2,8,P.white);
  // Tie (red)
  r(9,16,2,12,P.tie);

  // Arms — unnaturally long
  for(let y=16;y<=44,y<=canvas.height/4;y++) r(3,y,3,1,P.suit);
  for(let y=16;y<=44;y++) r(14,y,3,1,P.suit);
  // Fingers (long)
  r(2,44,1,4,P.white); r(4,45,1,5,P.white); r(3,46,1,4,P.white);
  r(15,44,1,5,P.white); r(17,45,1,4,P.white); r(16,46,1,5,P.white);

  // HEAD — featureless white oval
  for(let y=2;y<=16;y++) for(let x=6;x<=13;x++) r(x,y,1,1,P.white);
  // Head shading
  for(let y=2;y<=16;y++){ r(6,y,1,1,P.whiteS); r(13,y,1,1,P.whiteS); }
  // Barely visible eye outlines (subtle, eerie)
  r(8,8,1,1,P.whiteS); r(11,8,1,1,P.whiteS);
  // Static artifact on face
  r(7,6,2,1,P.static); r(10,10,2,1,P.static); r(9,12,1,1,P.static);

  // Legs
  for(let y=50;y<=58;y++) r(6,y,3,1,P.suit);
  for(let y=50;y<=58;y++) r(11,y,3,1,P.suit);
}

// ---- PYRAMID HEAD pixel art ----
function drawPyramidHead(canvas){
  const ctx=canvas.getContext('2d');
  ctx.clearRect(0,0,canvas.width,canvas.height);
  const P={
    pyramid:'#5a4830',pyramidL:'#8a7050',pyramidS:'#2a1808',pyramidR:'#cc2200',
    body:'#3a2818',bodyS:'#1a0808',
    apron:'#1a1010',apronL:'#2a2020',
    skin:'#8a7060',
    blade:'#6a6860',bladeL:'#9a9890',bladeS:'#2a2820',
    handle:'#4a3828',blood:'#880000',bloodB:'#cc2200',
    boot:'#1a1008',
  };
  function r(x,y,w,h,c){ px(ctx,x,y,c,w,h); }

  // Great Knife (massive, dragging on ground)
  // Blade
  for(let y=16;y<=58;y++) r(0,y,1,1,P.blade);
  r(1,16,1,42,P.bladeL);
  r(0,16,2,1,P.bladeL);
  // Handle
  r(0,10,2,8,P.handle);
  r(1,10,1,8,P.bladeS);
  // Blood on blade
  for(const [bx,by,bw,bh] of [[0,30,1,5],[0,40,2,4],[1,22,1,8],[0,50,1,6]]){
    r(bx,by,bw,bh,P.blood);
  }
  r(1,32,1,3,P.bloodB); r(0,42,1,3,P.bloodB);

  // Body — massive, hunched
  for(let y=28;y<=50;y++) for(let x=4;x<=18;x++) r(x,y,1,1,P.body);
  for(let y=28;y<=50;y++){ r(4,y,1,1,P.bodyS); r(18,y,1,1,P.bodyS); }

  // Apron (butcher style, dark stained)
  for(let y=28;y<=52;y++) for(let x=7;x<=15;x++) r(x,y,1,1,P.apron);
  for(let y=28;y<=52;y++){ r(7,y,1,1,P.apronL); }
  // Blood on apron
  for(const [ax,ay,aw,ah] of [[8,30,4,3],[9,36,3,2],[8,42,5,2],[10,28,2,3],[7,46,4,3]]){
    r(ax,ay,aw,ah,P.blood);
  }

  // Arms — reaching forward (left arm free, right holds knife)
  for(let y=28;y<=44;y++) r(19,y,3,1,P.body);
  r(20,44,2,3,P.skin);
  for(let y=28;y<=40;y++) r(2,y,3,1,P.body);
  r(2,40,3,2,P.handle); // gripping knife

  // PYRAMID HEAD — the iconic pyramid helmet
  // Pyramid shape: builds from wide base to point
  for(let y=0;y<=28;y++){
    const half=Math.round((y/28)*9);
    const left=9-half, right=9+half;
    for(let x=left;x<=right;x++) r(x,y,1,1,P.pyramid);
    // Pyramid shading (left face lighter, right darker)
    r(left,y,1,1,P.pyramidL);
    r(right,y,1,1,P.pyramidS);
  }
  // Rust streaks on pyramid
  for(let y=4;y<=26;y+=3) r(9,y,1,1,P.pyramidS);
  // Blood dripping from pyramid base
  r(5,28,1,3,P.pyramidR); r(8,28,1,4,P.pyramidR); r(12,28,1,3,P.pyramidR); r(15,28,1,4,P.pyramidR);
  r(8,29,1,1,P.bloodB); r(12,30,1,1,P.bloodB);

  // Legs
  for(let y=50;y<=58;y++) r(5,y,4,1,P.body);
  for(let y=50;y<=58;y++) r(13,y,4,1,P.body);
  r(4,56,6,3,P.boot); r(12,56,6,3,P.boot);
}

// ---- SCP-096 pixel art ----
function drawSCP096(canvas){
  const ctx=canvas.getContext('2d');
  ctx.clearRect(0,0,canvas.width,canvas.height);
  const P={
    body:'#c8c0b0',bodyS:'#a8a090',bodyD:'#888078',
    eye:'#cc1100',eyeW:'#fff0e0',
    mouth:'#220000',tooth:'#fffde0',toothS:'#e0dcc0',
    arm:'#c0b8a8',armS:'#908880',
    claw:'#a09880',clawT:'#807860',
    tear:'#ff2200',
    joint:'#a8a098',
    dark:'#1a1810',
  };
  function r(x,y,w,h,c){ px(ctx,x,y,c,w,h); }

  // SCP-096: emaciated, extremely tall, elongated limbs, covering face/screaming

  // BODY — very thin
  for(let y=18;y<=50;y++) for(let x=8;x<=12;x++) r(x,y,1,1,P.body);
  // Ribs showing
  for(let y=22;y<=40;y+=3){ r(8,y,1,1,P.bodyS); r(11,y,1,1,P.bodyS); }
  for(let y=22;y<=40;y++){ r(7,y,1,1,P.bodyD); r(12,y,1,1,P.bodyD); }

  // Extremely long left arm (reaching toward viewer)
  r(4,18,4,1,P.arm); r(2,19,5,1,P.arm); r(1,20,4,1,P.arm);
  r(0,21,3,1,P.arm); r(0,22,2,2,P.arm); r(1,24,2,1,P.arm);
  // Left claws (long fingers)
  r(0,25,1,4,P.claw); r(1,26,1,5,P.claw); r(2,24,1,6,P.claw); r(3,25,1,4,P.claw);
  // Claw tips
  r(0,28,1,1,P.clawT); r(1,30,1,1,P.clawT); r(2,29,1,1,P.clawT); r(3,28,1,1,P.clawT);

  // Long right arm (other side)
  r(13,18,4,1,P.arm); r(14,19,5,1,P.arm); r(15,20,4,1,P.arm);
  r(17,21,3,1,P.arm); r(18,22,2,2,P.arm); r(17,24,2,1,P.arm);
  // Right claws
  r(16,25,1,5,P.claw); r(17,26,1,4,P.claw); r(18,24,1,6,P.claw); r(19,25,1,4,P.claw);
  r(16,29,1,1,P.clawT); r(17,29,1,1,P.clawT); r(18,29,1,1,P.clawT);

  // HEAD — elongated, narrow skull
  for(let y=2;y<=18;y++) for(let x=7;x<=13;x++) r(x,y,1,1,P.body);
  for(let y=2;y<=18;y++){ r(7,y,1,1,P.bodyS); r(13,y,1,1,P.bodyS); }
  for(let y=2;y<=6;y++) for(let x=8;x<=12;x++) r(x,y,1,1,P.bodyD);

  // Eyes — glowing red, wide open crying
  r(8,8,2,2,P.eyeW); r(10,8,2,2,P.eyeW);
  r(8,8,2,2,P.eye); r(10,8,2,2,P.eye);
  // Tears of blood
  r(8,10,1,3,P.tear); r(11,10,1,4,P.tear);
  r(9,11,1,2,P.tear); r(10,12,1,2,P.tear);

  // Mouth — SCREAMING, wide open
  for(let y=13;y<=18;y++) for(let x=8;x<=12;x++) r(x,y,1,1,P.mouth);
  r(8,13,4,1,P.mouth); // top of mouth
  // Teeth top
  for(let i=8;i<=11;i++) r(i,13,1,1,P.tooth);
  // Teeth bottom
  for(let i=8;i<=11;i++) r(i,17,1,1,P.toothS);
  // Tongue/void
  r(9,15,2,2,'#110000');

  // Legs (very long, thin)
  for(let y=50;y<=62;y++) r(8,y,2,1,P.arm);
  for(let y=50;y<=62;y++) r(10,y,2,1,P.arm);
  // Feet (long)
  r(6,62,5,2,P.bodyS); r(9,62,5,2,P.bodyS);

  // Joint marks (elbows, knees — like bones showing)
  r(3,22,1,1,P.joint); r(16,22,1,1,P.joint);
}

// =================== DRAW CREATURES ===================
function drawAllCreatures(){
  drawJason(document.getElementById('crt-tl'));
  drawSlender(document.getElementById('crt-tr'));
  drawPyramidHead(document.getElementById('crt-bl'));
  drawSCP096(document.getElementById('crt-br'));
}

// =================== HORROR SEQUENCE ===================
let userName='';

function startHorror(){
  const nome=document.getElementById('nome').value.trim();
  const parts=nome.split(/\s+/);
  userName=parts[0]+(parts[1]?' '+parts[1]:'');

  document.getElementById('horror-wrap').style.display='block';
  document.getElementById('msg-screen').style.display='none';
  document.getElementById('drip-screen').style.display='none';
  document.getElementById('final-red').style.display='none';

  // Draw all characters
  drawAllCreatures();
  const dc=document.getElementById('dc');
  drawTrager(dc,0);

  // Animate doctor entrance
  dc.style.transform='translateY(60px) scale(0.4)';
  dc.style.opacity='0';
  setTimeout(()=>{
    dc.style.transform='translateY(0) scale(1)';
    dc.style.opacity='1';
  },100);

  // Doctor idle animation
  let f=0;
  const idle=setInterval(()=>{ drawTrager(dc,f++); },700);

  // Start speech after entrance
  setTimeout(()=>{
    clearInterval(idle);
    let talking=true;
    let tf=0;
    const talkAnim=setInterval(()=>{ if(talking){ drawTrager(dc,tf++); } },220);

    const bubble=document.getElementById('bubble');
    bubble.style.display='block';
    bubble.style.opacity='0';
    bubble.style.transition='opacity 0.9s';
    setTimeout(()=>{ bubble.style.opacity='1'; },80);

    const speech=buildSpeech(userName);
    typeText(speech, document.getElementById('typed'), 38, ()=>{
      talking=false;
      clearInterval(talkAnim);
      drawTrager(dc,0);
      document.getElementById('tcur').style.display='none';

      // Creatures appear
      setTimeout(()=>{ showCreatures(); },600);

      // Vignette closes
      setTimeout(()=>{ closeVignette(); },3500);
    });
  },2400);
}

function buildSpeech(nome){
  return [
    'Ah... '+nome+'.',
    'Que... alegria receber mais um.',
    'Você acabou de assinar sua admissão voluntária no H.C.R. — o Hospital de Contenção e Reabilitação.',
    'Não se preocupe com a data de alta.',
    'Isso... não é algo com que você precisará se preocupar.',
    'Seja bem-vindo ao seu novo lar, '+nome+'.',
    '...Por tempo indeterminado.'
  ];
}

function typeText(text,el,speed,cb){
  const segments = Array.isArray(text) ? text : text.split('\n\n');
  let segmentIndex = 0;

  function typeSegment(segment, done){
    el.innerHTML = '';
    const chars = [];

    for(let c = 0; c < segment.length; c++){
      chars.push(segment[c]);
    }

    let i = 0;
    let html = '';

    function nextChar(){
      if(i >= chars.length){
        if(done) done();
        return;
      }

      const ch = chars[i++];
      html += ch === ' ' ? '&nbsp;' : '<span style="animation:fadeInChar .08s forwards;opacity:0">' + ch + '</span>';
      el.innerHTML = html;

      const delay = ch === '.' || ch === '!' || ch === '?' ? speed * 7
        : ch === ',' ? speed * 4
        : speed;

      setTimeout(nextChar, delay);
    }

    nextChar();
  }

  function nextSegment(){
    if(segmentIndex >= segments.length){
      if(cb) cb();
      return;
    }

    typeSegment(segments[segmentIndex++], () => {
      setTimeout(nextSegment, 900);
    });
  }

  nextSegment();
}

function showCreatures(){
  const crts=document.querySelectorAll('.crt');
  crts.forEach((c,i)=>{
    setTimeout(()=>{
      c.style.opacity='1';
      c.style.transform = ['translateX(80px) translateY(80px)','translateX(-80px) translateY(80px) scaleX(-1)','translateX(80px) translateY(-80px) scaleY(-1)','translateX(-80px) translateY(-80px) scale(-1,-1)'][i];
    }, i*700);
  });
}

function closeVignette(){
  const v=document.getElementById('vignette');
  // Animate vignette from outer edges inward (black closing in)
  let prog=0;
  const anim=setInterval(()=>{
    prog+=2;
    const size=Math.max(0,100-prog);
    v.style.background='radial-gradient(ellipse at center, transparent '+size+'%, rgba(0,0,0,0.97) '+(size+8)+'%)';
    v.style.opacity='1';
    if(prog>=100){
      clearInterval(anim);
      setTimeout(showBloodMessage,600);
    }
  },30);
}

function showBloodMessage(){
  // Hide the contract content so only the dark message screen is visible.
  document.getElementById('horror-wrap').style.display='none';
  const pageBody=document.querySelector('.page-body');
  if(pageBody) pageBody.style.display='none';
  const pageHeader=document.querySelector('header');
  if(pageHeader) pageHeader.style.display='none';
  const pageFooter=document.querySelector('footer');
  if(pageFooter) pageFooter.style.display='none';
  document.body.style.background='#000';

  const ms=document.getElementById('msg-screen');
  ms.style.display='flex';
  ms.style.background='#000';
  const bm=document.getElementById('blood-msg');
  setTimeout(()=>{ bm.style.opacity='1'; },100);

  // After message is shown, start drip
  setTimeout(()=>{ startBloodDrip(); },2800);
}

function startBloodDrip(){
  const ms=document.getElementById('msg-screen');
  ms.style.display='none';

  const ds=document.getElementById('drip-screen');
  ds.style.display='block';
  const canvas=document.getElementById('drip-canvas');
  canvas.width=window.innerWidth;
  canvas.height=window.innerHeight;
  const ctx=canvas.getContext('2d');

  // Laugh audio
  playLaugh();

  // Create drips
  const drips=[];
  const N=40;
  for(let i=0;i<N;i++){
    drips.push({
      x: (i/N)*window.innerWidth + (Math.random()-0.5)*30,
      y: -Math.random()*180,
      speed: 1.5+Math.random()*3.5,
      w: 5+Math.random()*28,
      h: 0,
      maxH: window.innerHeight*(0.25+Math.random()*0.75),
      r: 80+Math.floor(Math.random()*40),
      g: 0, b:0,
    });
  }

  let bgAlpha=0;
  let done=false;

  function frame(){
    ctx.clearRect(0,0,canvas.width,canvas.height);

    // Background fill creeping
    bgAlpha=Math.min(bgAlpha+0.008,1);
    ctx.fillStyle='rgba(70,0,0,'+(bgAlpha*0.88).toFixed(3)+')';
    ctx.fillRect(0,0,canvas.width,canvas.height);

    let allDone=true;
    for(const d of drips){
      d.y+=d.speed*0.2;
      d.h=Math.min(d.h+d.speed,d.maxH);
      if(d.h<d.maxH) allDone=false;

      // Drip body gradient
      const g=ctx.createLinearGradient(d.x,d.y,d.x,d.y+d.h);
      g.addColorStop(0,'rgba('+d.r+',0,0,0.97)');
      g.addColorStop(0.6,'rgba('+(d.r-10)+',0,0,0.92)');
      g.addColorStop(1,'rgba('+(d.r-30)+',0,0,0.7)');
      ctx.fillStyle=g;
      ctx.beginPath();
      if(ctx.roundRect) ctx.roundRect(d.x-d.w/2,d.y,d.w,d.h,[0,0,d.w/2,d.w/2]);
      else ctx.rect(d.x-d.w/2,d.y,d.w,d.h);
      ctx.fill();

      // Drip tip
      ctx.beginPath();
      ctx.arc(d.x,d.y+d.h,d.w/2.2,0,Math.PI*2);
      ctx.fillStyle='rgba('+d.r+',0,0,0.85)';
      ctx.fill();
    }

    if(allDone&&!done){
      done=true;
      setTimeout(showFinalRed,400);
      return;
    }
    if(!done) requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

function showFinalRed(){
  document.getElementById('drip-screen').style.display='none';
  const fr=document.getElementById('final-red');
  fr.style.display='block';
}

// =================== LAUGH AUDIO ===================
function playLaugh(){
  try{
    const AC=window.AudioContext||window.webkitAudioContext;
    if(!AC) return;
    const ctx=new AC();

    function note(start,freq,dur,gain,type='sawtooth'){
      const o=ctx.createOscillator();
      const g=ctx.createGain();
      const d=ctx.createWaveShaper();
      const curve=new Float32Array(256);
      for(let i=0;i<256;i++){
        const x=(i*2/256)-1;
        curve[i]=(Math.PI+200)*x/(Math.PI+200*Math.abs(x));
      }
      d.curve=curve;
      o.type=type; o.frequency.setValueAtTime(freq,ctx.currentTime+start);
      o.frequency.setValueAtTime(freq*1.25,ctx.currentTime+start+dur*0.25);
      o.frequency.setValueAtTime(freq*0.75,ctx.currentTime+start+dur*0.65);
      g.gain.setValueAtTime(0,ctx.currentTime+start);
      g.gain.linearRampToValueAtTime(gain,ctx.currentTime+start+0.04);
      g.gain.exponentialRampToValueAtTime(0.001,ctx.currentTime+start+dur);
      o.connect(d); d.connect(g); g.connect(ctx.destination);
      o.start(ctx.currentTime+start); o.stop(ctx.currentTime+start+dur+0.1);
    }

    // Maniacal laugh: close and intense, fading into distance
    const laughs=[
      [0.0,190,0.28,0.4],[0.32,170,0.28,0.38],[0.64,155,0.32,0.36],
      [1.0,210,0.45,0.42],[1.55,230,0.45,0.38],[2.1,200,0.38,0.3],
      [2.6,175,0.38,0.22],[3.1,155,0.42,0.16],[3.65,135,0.5,0.1],
      [4.3,115,0.6,0.06],[5.1,95,0.8,0.03],[6.2,80,1.0,0.015],
    ];
    laughs.forEach(([s,f,d,g])=>note(s,f,d,g));
  }catch(e){}
}

// =================== INIT ===================
validateAll();

// fadeInChar keyframe
const st=document.createElement('style');
st.textContent='@keyframes fadeInChar{from{opacity:0}to{opacity:1}}';
document.head.appendChild(st);