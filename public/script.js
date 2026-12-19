const DEFAULT_MODE = "light";     // "light" or "dark" (set this so localhost and your live link open the same)
const PHOTO_FRAME  = "stamp-f";  // Photo frame
const SKILLS = [   // [small label, title, tags]
  ["Engineer","VLSI & Electronics",["Verilog HDL","Digital Electronics","ESP32","Sensor interfacing"]],
  ["Coder","Programming",["Java","C","C++","Python","SQL","DSA"]],
  ["Builder","Full Stack Development",["HTML","CSS","JavaScript","MERN Stack"]],
  ["Toolkit","Tools",["GitHub","VS Code","EDA Playground","Arduino IDE","MS Office","Vercel"]],
  ["Evolving","Currently Learning",["AWS","Microsoft Azure","Agentic AI"]]
];
const backupProjects = [   // shown only if the database is empty or offline
  {title:"MediMind",type:"IoT · Hackathon",description:"Smart IoT medicine dispenser built at Blaze a Trail 3.0. Sends timed reminders and logs doses to improve medication adherence.",techStack:"NodeMCU ESP8266, C++, Arduino IDE, Blynk IoT",githubLink:"https://github.com/your-username/MediMind"},
  {title:"Smart Gas Detector",type:"IoT · Mini Project",description:"Gas leak detection and automated emergency shutdown with MQ-2 sensing, servo valve shut-off, buzzer and LED alerts.",techStack:"Arduino Uno, C++, Servo Motor, MQ-2",githubLink:"https://github.com/your-username/LPG-Gas-Leak-Detector"},
  {title:"4-bit ALU",type:"VLSI · Verilog",description:"4-bit ALU with 16 operations and 4 status flags, simulated in Verilog HDL with a self-checking testbench.",techStack:"Verilog HDL, Icarus Verilog, Testbench Simulation",githubLink:"https://github.com/your-username/4-bit-ALU-Verilog"},
  {title:"Personal Portfolio",type:"Full Stack",description:"This website, with a Node.js and Express backend and a MongoDB database, deployed live.",techStack:"HTML, CSS, JavaScript, Node.js, MongoDB",githubLink:"https://github.com/your-username/portfolio"}
];

const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const safeUrl=u=>/^https?:\/\//i.test(u||"")?u:"#";

$("#skillGrid").innerHTML=SKILLS.map(s=>`<div class="nt"><span class="sl">${s[0]}</span><h3>${s[1]}</h3>${s[2].map(t=>`<b>${t}</b>`).join("")}</div>`).join("");
{const f=new URLSearchParams(location.search).get("frame")||PHOTO_FRAME;if(f)$("#frame").classList.add(f)}

function showProjects(list){
  $("#project-list").innerHTML=list.map((p,i)=>{
    const tags=(Array.isArray(p.techStack)?p.techStack:String(p.techStack||"").split(",")).map(t=>t.trim()).filter(Boolean);
    return `<div class="pc"><article class="folder" tabindex="0"><div class="paper">${esc(p.description)}</div>
      <div class="front"><small>${esc(p.type||"Project")}</small><h3>${esc(p.title)}</h3>
      <a href="${safeUrl(p.githubLink)}" target="_blank" rel="noopener">View GitHub ↗</a></div></article>
      <div class="tools">${tags.map(t=>`<span>${esc(t)}</span>`).join("")}</div></div>`;
  }).join("");
  $$(".folder").forEach(f=>f.addEventListener("click",e=>{if(!e.target.closest("a"))f.classList.toggle("open")}));
}
fetch("/api/projects").then(r=>r.json()).then(d=>showProjects(Array.isArray(d)&&d.length?d:backupProjects)).catch(()=>showProjects(backupProjects));

$("#burger").onclick=()=>$("#menu").classList.toggle("open");
$$("#menu a").forEach(a=>a.onclick=()=>$("#menu").classList.remove("open"));
const spy=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting)$$("#menu a").forEach(a=>a.classList.toggle("on",a.getAttribute("href")==="#"+e.target.id))}),{threshold:.55});
$$("header.sec,section.sec").forEach(s=>spy.observe(s));
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("show");io.unobserve(e.target)}}),{threshold:.08});
$$(".rv").forEach(e=>io.observe(e));

/* light / dark (sun = light, moon = dark) */
function setMode(m){
  document.body.classList.toggle("dark",m==="dark");
  //$("#mode i").className=m==="dark"?"fa-solid fa-moon":"fa-solid fa-sun";
  localStorage.setItem("mode",m);
}
setMode(localStorage.getItem("mode")||DEFAULT_MODE);
$("#mode").onclick=()=>setMode(document.body.classList.contains("dark")?"light":"dark");
/* cursor: short, elegant sparkle trail */
const cv=$("#fx"),cx=cv.getContext("2d");let W,H,parts=[],lx=null,ly=null,acc=0;
function size(){const r=devicePixelRatio||1;W=innerWidth;H=innerHeight;cv.width=W*r;cv.height=H*r;cx.setTransform(r,0,0,r,0,0)}
size();addEventListener("resize",size);
const pal=()=>document.body.classList.contains("dark")?["#d6e9ed","#f3e4c4","#e8c9a8"]:["#5f97ad","#d9b25f","#8a5a4a"];
addEventListener("pointermove",e=>{
  if(e.pointerType==="touch")return;
  if(lx===null){lx=e.clientX;ly=e.clientY}
  const sp=Math.hypot(e.clientX-lx,e.clientY-ly);acc+=sp;lx=e.clientX;ly=e.clientY;
  const c=pal();let n=0;
  while(acc>18&&n<2){acc-=18;n++;
    parts.push({x:e.clientX+(Math.random()-.5)*10,y:e.clientY+(Math.random()-.5)*10,vx:(Math.random()-.5)*.35,vy:Math.random()*.35+.1,s:Math.random()*3.5+2.5,l:1,r:Math.random()*Math.PI,d:Math.max(.74,.88-sp/400),c:c[Math.random()*c.length|0]});
  }
  if(acc>18)acc=0;                                   // on fast moves, drop the extra so the tail stays short
  if(parts.length>70)parts.splice(0,parts.length-70);
});
function star(x,y,s,r){cx.save();cx.translate(x,y);cx.rotate(r);cx.beginPath();for(let i=0;i<8;i++){const a=i*Math.PI/4,d=i%2?s*.28:s;cx.lineTo(Math.cos(a)*d,Math.sin(a)*d)}cx.closePath();cx.fill();cx.restore()}
(function loop(){
  cx.clearRect(0,0,W,H);parts=parts.filter(p=>p.l>.03);
  for(const p of parts){p.x+=p.vx;p.y+=p.vy;p.l*=p.d;p.r+=.04;cx.globalAlpha=p.l;cx.fillStyle=p.c;cx.shadowColor=p.c;cx.shadowBlur=6;star(p.x,p.y,p.s*(.5+p.l*.5),p.r)}
  cx.globalAlpha=1;requestAnimationFrame(loop);
})();