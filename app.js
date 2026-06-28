// ===================== STATE =====================
const APP = {
  current: "home",
  visited: new Set(),
  speed: 600, // ms per step
};

function toast(msg){
  let t = document.getElementById("appToast");
  if(!t){
    t = document.createElement("div");
    t.id = "appToast"; t.className="toast";
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(t._timer);
  t._timer = setTimeout(()=>t.classList.remove("show"), 1800);
}

function escapeHtml(s){
  return String(s).replace(/[&<>"']/g, c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}

// ===================== SIDEBAR =====================
function renderSidebar(){
  const nav = document.getElementById("sideNav");
  nav.innerHTML = "";
  NAV.forEach(group=>{
    const title = document.createElement("div");
    title.className = "nav-group-title";
    title.textContent = group.group;
    nav.appendChild(title);
    group.items.forEach(item=>{
      const el = document.createElement("div");
      el.className = "nav-item" + (item.id===APP.current ? " active" : "") + (APP.visited.has(item.id) ? " visited":"");
      el.innerHTML = `<span class="dot"></span><span>${item.glyph} &nbsp;${item.label}</span>`;
      el.onclick = ()=> navigate(item.id);
      nav.appendChild(el);
    });
  });
}

function updateStreakPill(){
  document.getElementById("streakPill").textContent = `${APP.visited.size} module${APP.visited.size===1?"":"s"} visited`;
}

// ===================== ROUTING =====================
const RENDERERS = {
  home: renderHome,
  array: ()=> renderArrayModule(document.getElementById("content")),
  linkedlist: ()=> renderLinkedListModule(document.getElementById("content")),
  stack: ()=> renderStackModule(document.getElementById("content")),
  queue: ()=> renderQueueModule(document.getElementById("content")),
  bst: ()=> renderBSTModule(document.getElementById("content")),
  sorting: ()=> renderSortingModule(document.getElementById("content")),
  searching: ()=> renderSearchingModule(document.getElementById("content")),
  recursion: ()=> renderRecursionModule(document.getElementById("content")),
  quiz: ()=> renderQuizModule(document.getElementById("content")),
};

function navigate(id){
  APP.current = id;
  if(id!=="home") APP.visited.add(id);
  renderSidebar();
  updateStreakPill();
  const content = document.getElementById("content");
  content.style.opacity = 0;
  setTimeout(()=>{
    (RENDERERS[id] || renderHome)();
    content.style.opacity = 1;
    window.scrollTo({top:0, behavior:"smooth"});
    if(window.innerWidth <= 880) document.getElementById("sidebar").classList.remove("open");
  }, 90);
}
function goHome(){ navigate("home"); }

// ===================== VIZ HEADER HELPER =====================
function vizHeader(title, crumb, desc){
  return `<div class="viz-header">
    <div class="crumb">${crumb}</div>
    <h2>${title}</h2>
    <div class="desc">${desc}</div>
  </div>`;
}

function infoPanelShell(id){
  return `<div class="panel" id="${id}"></div>`;
}

function renderInfoPanel(el, {opName, step, working, refKey, pseudoKey, highlightLine}){
  const ref = refKey ? getRef(refKey) : null;
  el.innerHTML = `
    <div class="info-block">
      <h4>Current Step</h4>
      <p>${step || "Idle — choose an operation to begin."}</p>
    </div>
    <div class="info-block">
      <h4>Internal Working</h4>
      <p>${working || "—"}</p>
    </div>
    ${ref ? `<div class="info-block">
      <h4>Complexity</h4>
      <div class="complexity-grid">
        <div><div class="k">Time</div><div class="v">${ref.time}</div></div>
        <div><div class="k">Space</div><div class="v">${ref.space}</div></div>
      </div>
      ${ref.note ? `<p style="margin-top:8px;">${ref.note}</p>` : ""}
    </div>` : ""}
    ${pseudoKey ? `<div class="info-block">
      <h4>Pseudocode</h4>
      <pre class="pseudocode">${escapeHtml(PSEUDOCODE[pseudoKey]||"")}</pre>
    </div>` : ""}
  `;
}

function getRef(path){
  const [mod, op] = path.split(".");
  return (REFERENCE[mod] && REFERENCE[mod][op]) || null;
}

// ===================== HOME PAGE =====================
function renderHome(){
  const content = document.getElementById("content");
  content.innerHTML = `
    <section class="hero">
      <div class="hero-eyebrow">// learn by watching it run</div>
      <h1>See every <span class="accent">push</span>, <span class="accent">pivot</span> &amp; <span class="accent">pointer</span> move in real time.</h1>
      <p>DSA/LAB is a step-by-step visualization lab for data structures and algorithms. No skipped frames, no "trust me" — every operation plays out one move at a time, with the internal state, complexity, and pseudocode right beside it.</p>
      <div class="hero-actions">
        <button class="btn-primary" onclick="navigate('array')">Start Learning →</button>
        <button class="btn-ghost" onclick="navigate('sorting')">Jump to Sorting</button>
      </div>
      <div class="hero-trace">
        STEP 04/12<br>
        compare(arr[2], arr[3])<br>
        <span style="color:var(--green)">→ swap triggered</span><br>
        next: shift pointer
      </div>
    </section>

    <div class="section-label">Data Structures</div>
    <div class="card-grid">
      ${catCard("array","[ ]","Array","Insert, delete, search, update with live shifting")}
      ${catCard("linkedlist","→","Linked List","Singly-linked nodes with pointer animation")}
      ${catCard("stack","▥","Stack","LIFO push / pop with a tracked top pointer")}
      ${catCard("queue","▤","Queue","FIFO enqueue / dequeue with front &amp; rear")}
      ${catCard("bst","▲","Binary Search Tree","Insert, search, delete and traversal paths")}
    </div>

    <div class="section-label">Algorithms</div>
    <div class="card-grid">
      ${catCard("sorting","≡","Sorting","Bubble, selection, insertion, merge, quick")}
      ${catCard("searching","⌕","Searching","Linear vs. binary search side by side")}
      ${catCard("recursion","ƒ","Recursion","Factorial &amp; Fibonacci call-stack tracing")}
    </div>

    <div class="section-label">Learning Roadmap</div>
    <div class="roadmap">
      ${roadStep("01","Master the Array","Understand contiguous memory, indexing and shifting costs.")}
      ${roadStep("02","Pointers &amp; Links","Move on to linked lists to see indirection in action.")}
      ${roadStep("03","Restricted Access — Stack &amp; Queue","Learn LIFO and FIFO disciplines built on simpler structures.")}
      ${roadStep("04","Branch Out — Trees","Step into the Binary Search Tree to see logarithmic search.")}
      ${roadStep("05","Algorithmic Thinking","Compare sorting strategies and trace recursive call stacks.")}
    </div>

    <div class="section-label">Your Progress</div>
    <div class="progress-dash" id="progressDash"></div>

    <footer class="appfoot">DSA/LAB — a visual playground for data structures &amp; algorithms. Built with plain HTML, CSS &amp; JS.</footer>
  `;
  renderProgressDash();
}

function catCard(id, glyph, title, desc){
  return `<div class="cat-card" onclick="navigate('${id}')">
    <span class="glyph">${glyph}</span>
    <h3>${title}</h3>
    <p>${desc}</p>
  </div>`;
}
function roadStep(num, title, desc){
  return `<div class="road-step"><b>${num} · ${title}</b><span>${desc}</span></div>`;
}
function renderProgressDash(){
  const total = SEARCH_INDEX.length;
  const visited = APP.visited.size;
  const pct = Math.round((visited/total)*100);
  document.getElementById("progressDash").innerHTML = `
    <div class="stat-box"><div class="num">${visited}/${total}</div><div class="lbl">Modules explored</div></div>
    <div class="stat-box"><div class="num">${pct}%</div><div class="lbl">Roadmap coverage</div></div>
    <div class="stat-box"><div class="num">${QUIZ_BANK.length}</div><div class="lbl">Quiz questions ready</div></div>
    <div class="stat-box"><div class="num">${localStorage.getItem("dsa_quiz_score")||0}</div><div class="lbl">Best quiz score</div></div>
  `;
}

// ===================== SEARCH =====================
function setupSearch(){
  const input = document.getElementById("globalSearch");
  const results = document.getElementById("searchResults");
  input.addEventListener("input", ()=>{
    const q = input.value.trim().toLowerCase();
    if(!q){ results.classList.remove("show"); return; }
    const matches = SEARCH_INDEX.filter(i=> i.label.toLowerCase().includes(q) || i.group.toLowerCase().includes(q));
    if(!matches.length){ results.innerHTML = `<div>No matches</div>`; results.classList.add("show"); return; }
    results.innerHTML = matches.map(m=>`<div onclick="selectSearch('${m.id}')">${m.glyph} ${m.label} <small>${m.group}</small></div>`).join("");
    results.classList.add("show");
  });
  document.addEventListener("click", (e)=>{
    if(!e.target.closest(".navbar-search")) results.classList.remove("show");
  });
}
function selectSearch(id){
  document.getElementById("globalSearch").value = "";
  document.getElementById("searchResults").classList.remove("show");
  navigate(id);
}

// ===================== THEME =====================
function setupTheme(){
  const saved = localStorage.getItem("dsa_theme") || "dark";
  document.body.setAttribute("data-theme", saved);
  document.getElementById("themeToggle").addEventListener("click", ()=>{
    const cur = document.body.getAttribute("data-theme");
    const next = cur === "dark" ? "light" : "dark";
    document.body.setAttribute("data-theme", next);
    localStorage.setItem("dsa_theme", next);
  });
}

// ===================== SIDEBAR TOGGLE =====================
function setupSidebarToggle(){
  const sidebar = document.getElementById("sidebar");
  document.getElementById("hamburgerBtn").addEventListener("click", ()=>{
    if(window.innerWidth <= 880) sidebar.classList.toggle("open");
    else sidebar.classList.toggle("collapsed");
  });
}

// ===================== INIT =====================
window.addEventListener("DOMContentLoaded", ()=>{
  renderSidebar();
  updateStreakPill();
  setupSearch();
  setupTheme();
  setupSidebarToggle();
  renderHome();
});
