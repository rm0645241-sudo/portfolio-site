/* ===== JavaScript: objects & arrays hold the content ===== */
const profile = {
  name: "Your Name",   // <-- change this to your name
  about: "I am a student who completed a six-week web development internship. I enjoy turning ideas into clean, accessible pages and I am learning to ship them with Git and GitHub.",
  roles: ["a front-end developer.", "a problem solver.", "a Git and GitHub learner.", "a responsive design fan."]
};
const skills = [
  {name:"HTML & Semantic HTML", level:90},
  {name:"CSS, Flexbox & Grid", level:85},
  {name:"Responsive Design", level:85},
  {name:"JavaScript & DOM", level:75},
  {name:"Git & GitHub", level:70}
];
const projects = [
  {title:"Personal Landing Page", cat:"HTML/CSS", desc:"A semantic one-page profile styled with the box model and Flexbox.", tech:"HTML, CSS"},
  {title:"Responsive Gallery", cat:"HTML/CSS", desc:"An image grid that adapts across desktop, tablet and mobile with media queries.", tech:"CSS Grid, Media Queries"},
  {title:"Calculator", cat:"JavaScript", desc:"A working calculator built with functions and event listeners.", tech:"JavaScript, DOM"},
  {title:"Quiz App", cat:"JavaScript", desc:"Questions stored in an array of objects, scored as you answer.", tech:"JavaScript, Arrays"},
  {title:"Restaurant Website", cat:"Full Site", desc:"A multi-section site with a menu, booking form and validation.", tech:"HTML, CSS, JS"},
  {title:"Final Portfolio (this site)", cat:"Full Site", desc:"Search, filters, task manager, form validation and dark mode.", tech:"HTML, CSS, JS, GitHub Pages"}
];

const $ = s => document.querySelector(s);
const esc = t => t.replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

/* ----- Static content ----- */
$("#name").textContent = profile.name;
$("#aboutText").textContent = profile.about;
$("#year").textContent = new Date().getFullYear();
$("#statProjects").textContent = projects.length;
$("#statSkills").textContent = skills.length;

/* ----- Typing effect (dynamic content) ----- */
(function typing(){
  const el = $("#typed"); let r = 0, c = 0, del = false;
  function tick(){
    const word = profile.roles[r];
    c += del ? -1 : 1;
    el.innerHTML = "I am <b>" + esc(word.slice(0,c)) + "</b>|";
    let t = del ? 40 : 90;
    if(!del && c === word.length){del = true; t = 1400}
    else if(del && c === 0){del = false; r = (r+1) % profile.roles.length; t = 300}
    setTimeout(tick, t);
  }
  tick();
})();

/* ----- Skills ----- */
$("#skillGrid").innerHTML = skills.map(s =>
  `<div class="card"><strong>${s.name}</strong> <span style="float:right">${s.level}%</span><div class="bar"><i data-w="${s.level}" style="width:0"></i></div></div>`).join("");
new IntersectionObserver((es,o)=>es.forEach(e=>{if(e.isIntersecting){e.target.querySelectorAll("i").forEach(i=>i.style.width=i.dataset.w+"%");o.unobserve(e.target)}}),{threshold:.3}).observe($("#skillGrid"));

/* ----- Projects: search + filter ----- */
const cats = ["All", ...new Set(projects.map(p => p.cat))];
let activeCat = "All";
$("#filters").style.cssText = "display:flex;gap:8px;flex-wrap:wrap";
$("#filters").innerHTML = cats.map(c => `<button class="chip${c==="All"?" active":""}" data-cat="${c}">${c}</button>`).join("");
function renderProjects(){
  const q = $("#search").value.trim().toLowerCase();
  const list = projects.filter(p => (activeCat==="All"||p.cat===activeCat) && (p.title+p.desc+p.tech).toLowerCase().includes(q));
  $("#projectGrid").innerHTML = list.length ? list.map(p =>
    `<article class="card proj"><span class="tag">${p.cat}</span><h3>${p.title}</h3><p>${p.desc}</p><p class="tech">${p.tech}</p></article>`).join("")
    : `<p class="empty">No projects match your search. Try a different word or filter.</p>`;
}
$("#search").addEventListener("input", renderProjects);
$("#filters").addEventListener("click", e => {
  if(!e.target.dataset.cat) return;
  activeCat = e.target.dataset.cat;
  document.querySelectorAll(".chip").forEach(b => b.classList.toggle("active", b === e.target));
  renderProjects();
});
renderProjects();

/* ----- Task manager: add / edit / delete ----- */
let tasks = [];
try{ tasks = JSON.parse(localStorage.getItem("tasks")) || [] }catch(e){}
if(!tasks.length) tasks = [{id:1,text:"Create GitHub repository",done:true},{id:2,text:"Deploy with GitHub Pages",done:false}];
let editId = null;
const save = () => { try{localStorage.setItem("tasks",JSON.stringify(tasks))}catch(e){} };
function renderTasks(){
  $("#tasks").innerHTML = tasks.map(t =>
    `<li class="${t.done?"done":""}" data-id="${t.id}">
      <input type="checkbox" ${t.done?"checked":""} data-act="toggle" aria-label="Mark done">
      <span>${esc(t.text)}</span>
      <button class="btn ghost sm" data-act="edit">Edit</button>
      <button class="btn ghost sm" data-act="del">Delete</button></li>`).join("");
  const left = tasks.filter(t => !t.done).length;
  $("#taskCount").textContent = tasks.length ? `${left} of ${tasks.length} tasks left` : "No tasks yet. Add your first one above.";
}
$("#taskForm").addEventListener("submit", e => {
  e.preventDefault();
  const text = $("#taskInput").value.trim();
  if(!text) return;
  if(editId !== null){ tasks.find(t => t.id === editId).text = text; editId = null; $("#taskSubmit").textContent = "Add task"; }
  else tasks.push({id:Date.now(), text, done:false});
  $("#taskInput").value = ""; save(); renderTasks();
});
$("#tasks").addEventListener("click", e => {
  const li = e.target.closest("li"); if(!li) return;
  const id = Number(li.dataset.id), act = e.target.dataset.act;
  if(act === "toggle"){ const t = tasks.find(t => t.id === id); t.done = !t.done; }
  else if(act === "del"){ tasks = tasks.filter(t => t.id !== id); }
  else if(act === "edit"){ editId = id; $("#taskInput").value = tasks.find(t => t.id === id).text; $("#taskInput").focus(); $("#taskSubmit").textContent = "Save task"; return; }
  else return;
  save(); renderTasks();
});
renderTasks();

/* ----- Contact form validation ----- */
$("#contactForm").addEventListener("submit", e => {
  e.preventDefault();
  const f = {name:$("#cName"), email:$("#cEmail"), msg:$("#cMsg")};
  const rules = [
    [f.name, "#eName", v => v.length >= 2, "Enter your name (at least 2 characters)."],
    [f.email, "#eEmail", v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v), "Enter a valid email like name@example.com."],
    [f.msg, "#eMsg", v => v.length >= 10, "Write a message of at least 10 characters."]
  ];
  let ok = true;
  rules.forEach(([el, err, test, text]) => {
    const valid = test(el.value.trim());
    $(err).textContent = valid ? "" : text;
    el.classList.toggle("bad", !valid);
    if(!valid) ok = false;
  });
  const box = $("#ok");
  if(ok){ box.textContent = `Thanks ${f.name.value.trim()}, your message is ready to send.`; box.style.display = "block"; e.target.reset(); }
  else box.style.display = "none";
});

/* ----- Theme toggle & mobile menu ----- */
const root = document.documentElement;
try{ if(localStorage.getItem("theme") === "dark") root.dataset.theme = "dark" }catch(e){}
const setThemeLabel = () => $("#themeBtn").textContent = root.dataset.theme === "dark" ? "Light mode" : "Dark mode";
setThemeLabel();
$("#themeBtn").addEventListener("click", () => {
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  try{localStorage.setItem("theme", root.dataset.theme)}catch(e){}
  setThemeLabel();
});
$("#menuBtn").addEventListener("click", e => {
  const open = $("#nav").classList.toggle("open");
  e.target.setAttribute("aria-expanded", open);
});
$("#nav").addEventListener("click", e => { if(e.target.tagName === "A") $("#nav").classList.remove("open"); });
