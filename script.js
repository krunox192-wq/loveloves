const canvas = document.getElementById("universe");
const ctx = canvas.getContext("2d");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

let stars = [];
let shootingStars = []; // se deja para no romper nada
let nebulaPulse = 0;
let hueShift = 260;

/* ===== NUEVO: METEORITOS REDONDOS ===== */
let rockMeteors = [];
const rockColors = [
  "#ff758f",
  "#ffd6ff",
  "#c77dff",
  "#a0c4ff",
  "#ffb3c6",
  "#ffe066"
];

/* ===== ESTRELLAS ===== */
for(let i=0;i<300;i++){
  stars.push({
    x:Math.random()*canvas.width,
    y:Math.random()*canvas.height,
    size:Math.random()*2,
    alpha:Math.random()
  });
}

/* ===== UNIVERSO + RESPIRACIÓN ===== */
function animateUniverse(){

  nebulaPulse += 0.01;
  hueShift += 0.05;

  const grad = ctx.createRadialGradient(
    canvas.width/2,
    canvas.height/2,
    100,
    canvas.width/2,
    canvas.height/2,
    700 + Math.sin(nebulaPulse)*120
  );

  grad.addColorStop(0,`hsl(${hueShift},50%,15%)`);
  grad.addColorStop(1,"black");

  ctx.fillStyle=grad;
  ctx.fillRect(0,0,canvas.width,canvas.height);

  /* estrellas normales */
  stars.forEach(s=>{
    ctx.fillStyle="rgba(255,255,255,"+s.alpha+")";
    ctx.fillRect(s.x,s.y,s.size,s.size);
    s.alpha += (Math.random()-0.5)*0.02;
  });

  /* ===== METEORITOS TIPO ROCA (REEMPLAZO DE LAS LÍNEAS) ===== */
  if(Math.random()<0.018){
    rockMeteors.push({
      x: Math.random()*canvas.width,
      y: Math.random()*canvas.height/10,
      r: Math.random()*4 + 3,
      vx: 4 + Math.random()*3,
      vy: 2 + Math.random()*2,
      color: rockColors[Math.floor(Math.random()*rockColors.length)]
    });
  }

  rockMeteors.forEach((m,i)=>{
    /* halo */
    const glow = ctx.createRadialGradient(m.x, m.y, 0, m.x, m.y, m.r*4);
    glow.addColorStop(0, m.color);
    glow.addColorStop(1, "transparent");
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(m.x, m.y, m.r*4, 0, Math.PI*2);
    ctx.fill();

    /* roca */
    ctx.fillStyle = m.color;
    ctx.beginPath();
    ctx.arc(m.x, m.y, m.r, 0, Math.PI*2);
    ctx.fill();

    m.x += m.vx;
    m.y += m.vy;

    /* empujar corazones cercanos */
    const hearts = document.querySelectorAll(".planet");
    hearts.forEach(h=>{
      const hx = h.offsetLeft + h.offsetWidth/3;
      const hy = h.offsetTop + h.offsetHeight/3;
      const dx = hx - m.x;
      const dy = hy - m.y;
      const dist = Math.sqrt(dx*dx + dy*dy);
      if(dist < 120){
        h.style.transform += ` translate(${dx/dist*2}px, ${dy/dist*2}px)`;
      }
    });

    if(m.x > canvas.width+80 || m.y > canvas.height+80){
      rockMeteors.splice(i,1);
    }
  });

  requestAnimationFrame(animateUniverse);
}
animateUniverse();

/* ===== ELEMENTOS ===== */
const heartBtn=document.getElementById("heartBtn");
const meteor=document.getElementById("meteor");
const text=document.getElementById("text");
const counter=document.getElementById("counter");
const music=document.getElementById("music");
music.volume = 0.2;

/* ===== FRASES ===== */
const frases=[
"Tu sonrisa ilumina mi universo ❤️",
"Eres mi lugar favorito",
"Desde 16/10/22 todo se volvio mágico",
"Mi vida eres tú",
"te elegiría siempre",
"Nuestro amor es infinito ✨",
"Eres mi persona favorita en este mundo",
"Contigo, cada día es hermoso",
"Gracias por ser mi compañera de aventuras",
"Eres el mejor regalo que la vida me dio"
];

let createdPlanets = 0;

/* ===== CLICK INICIAL ===== */
heartBtn.onclick=()=>{
  heartBtn.style.display="none";
  meteor.style.display="block";
  music.play();

  let y=-150;

  let fall=setInterval(()=>{

    y+=14;
    meteor.style.top=y+"px";

    let glow=document.createElement("div");
    glow.className="trail";
    glow.style.left=meteor.offsetLeft+"px";
    glow.style.top=y+"px";
    document.body.appendChild(glow);
    setTimeout(()=>glow.remove(),500);

    if(y>window.innerHeight/2){
      clearInterval(fall);
      meteor.style.display="none";
      explode();
      startText();
      startCounter();
    }

  },16);
};

/* ===== EXPLOSIÓN ===== */
function explode(){
  for(let i=0;i<35;i++){
    setTimeout(()=>createPlanet(i),i*80);
  }
}

/* ===== CREAR PLANETAS ===== */
function createPlanet(index){

  const p=document.createElement("div");
  p.className="planet";
  p.innerHTML="❤";

  const colores=[
    "#ff4d6d",
    "#ff99c8",
    "#c77dff",
    "#ff758f",
    "#ffd6ff",
    "#a0c4ff"
  ];

  p.style.color=colores[Math.floor(Math.random()*colores.length)];

  if(index===0){
    p.style.fontSize="42px";
    p.style.color="gold";
    p.style.filter="drop-shadow(0 0 15px gold)";
    p.dataset.special="true";
  }

  p.style.left=window.innerWidth/2+"px";
  p.style.top=window.innerHeight/2+"px";

  document.body.appendChild(p);

  const targetX=Math.random()*window.innerWidth;
  const targetY=Math.random()*window.innerHeight;

  setTimeout(()=>{
    p.style.left=targetX+"px";
    p.style.top=targetY+"px";
  },50);

  setInterval(()=>{
    p.style.transform=
      `translate(${Math.sin(Date.now()/1000+index)*8}px,
                 ${Math.cos(Date.now()/1000+index)*8}px)`;
  },40);

  p.onclick=()=>{

    document.getElementById("pop")?.play();

    if(p.dataset.special){
      showPhrase("Eres el amor de mi vida, pronto tendrás una sorpresa muy especial 💖");
    }else{
      showPhrase(frases[Math.floor(Math.random()*frases.length)]);
    }

    disintegrate(p);
  };

  createdPlanets++;
}

/* ===== DESINTEGRAR ===== */
function disintegrate(el){
  el.style.transition="0.6s";
  el.style.transform="scale(2)";
  el.style.opacity="0";
  setTimeout(()=>el.remove(),600);
}

/* ===== FRASE CENTRO ===== */
function showPhrase(message){

  const t=document.createElement("div");
  t.className="dedication";
  t.innerText=message;

  document.body.appendChild(t);

  setTimeout(()=>{
    t.style.opacity="0";
    t.style.transform="translate(-50%,-50%) scale(1.4)";
  },2000);

  setTimeout(()=>t.remove(),3000);
}

/* ===== TEXTO CENTRAL ===== */
const mensaje=`Mi amor por ti es tan grande como el universo mismo.

Nunca dudes de todo lo que siento por ti, porque eres mi persona única en este mundo. Soy inmensamente feliz con la decisión que tomamos de estar juntos; ha sido lo más hermoso que me ha pasado.

Eres mi niña, mi amor, mi mejor amiga, mi todo… y sin duda alguna, el amor de mi vida.

Te daría mi corazón si me lo pidieras, porque soy completamente tuyo.

Te amo muchísimo, mi niña hermosa.

¿Quieres ser mi San Valentín? 💖
 (toca los corazones)`
;
  
function startText(){
  text.style.opacity=1;
  text.innerHTML="";
  let i=0;
  function escribir(){
    if(i<mensaje.length){
      text.innerHTML+=mensaje[i];
      i++;
      setTimeout(escribir,50);
    }
  }
  escribir();
}

/* ===== CONTADOR ARRIBA ===== */
function startCounter(){
  counter.style.opacity=1;
  const inicio=new Date("2022-10-16");

  setInterval(()=>{
    const ahora=new Date();
    const diff=ahora-inicio;

    const dias=Math.floor(diff/1000/60/60/24);
    const horas=Math.floor(diff/1000/60/60)%24;
    const mins=Math.floor(diff/1000/60)%60;
    const segs=Math.floor(diff/1000)%60;

   counter.innerHTML =
`💫 Juntos desde el 16 Oct 2022 💫<br>
<b>${dias}</b> días • <b>${horas}</b>h • <b>${mins}</b>m • <b>${segs}</b>s`;
  },1000);
}

/* ===== BOTÓN SECRETO ===== */
const secret=document.getElementById("secret");
const letter=document.getElementById("letter");

if(secret){
  secret.onclick=()=>{
    letter.style.display="block";
    letter.innerHTML=`
    <h2>Para ti 💌</h2>
    Gracias por existir en mi universo.<br><br>
    Eres mi vida entera,<br>
    mi alegría,<br>
    y mi persona favorita.
    `;
  };
}
