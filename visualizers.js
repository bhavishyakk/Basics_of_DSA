// ===================== GENERIC STEP PLAYER =====================
// A "player" runs an array of step objects: {render, explain, working, pseudoLine}
function createPlayer({onStep}){
  return {
    steps: [],
    idx: -1,
    playing: false,
    timer: null,
    load(steps){
      this.pause();
      this.steps = steps;
      this.idx = -1;
    },
    renderAt(i){
      if(i<0 || i>=this.steps.length) return;
      this.idx = i;
      onStep(this.steps[i], i, this.steps.length);
    },
    next(){ if(this.idx < this.steps.length-1) this.renderAt(this.idx+1); else this.pause(); },
    prev(){ if(this.idx > 0) this.renderAt(this.idx-1); },
    reset(){ this.pause(); this.idx=-1; if(this.steps.length) this.renderAt(0); },
    play(){
      if(this.playing) return;
      if(this.idx >= this.steps.length-1) this.idx = -1;
      this.playing = true;
      const tick = ()=>{
        if(!this.playing) return;
        if(this.idx >= this.steps.length-1){ this.pause(); return; }
        this.next();
        this.timer = setTimeout(tick, APP.speed);
      };
      tick();
    },
    pause(){ this.playing=false; clearTimeout(this.timer); }
  };
}

function playbarHTML(){
  return `<div class="playbar">
    <button class="btn" id="pbPrev" title="Previous step">⏮ Prev</button>
    <button class="btn accent" id="pbPlay">▶ Play</button>
    <button class="btn" id="pbNext">Next ⏭</button>
    <button class="btn" id="pbReset">⟲ Reset</button>
    <span class="spacer"></span>
    <span class="step-indicator" id="pbIndicator">Step 0/0</span>
    <select class="speed-select" id="pbSpeed">
      <option value="1000">Slow</option>
      <option value="600" selected>Medium</option>
      <option value="250">Fast</option>
    </select>
  </div>`;
}
function wirePlaybar(player){
  document.getElementById("pbPrev").onclick = ()=>player.prev();
  document.getElementById("pbNext").onclick = ()=>player.next();
  document.getElementById("pbReset").onclick = ()=>player.reset();
  document.getElementById("pbPlay").onclick = (e)=>{
    if(player.playing){ player.pause(); e.target.innerHTML="▶ Play"; }
    else { player.play(); e.target.innerHTML="⏸ Pause"; }
  };
  document.getElementById("pbSpeed").onchange = (e)=>{ APP.speed = parseInt(e.target.value); };
}
function updateIndicator(i,total){
  const el = document.getElementById("pbIndicator");
  if(el) el.textContent = `Step ${Math.max(i+1,0)}/${total}`;
  const playBtn = document.getElementById("pbPlay");
  if(playBtn && (i>=total-1)) playBtn.innerHTML = "▶ Play";
}

// =========================================================
// ===================== ARRAY MODULE =====================
// =========================================================
let arrState = { data: [12, 45, 7, 23, 56, 3] };
let arrPlayer;

function renderArrayModule(content){
  content.innerHTML = `
    ${vizHeader("Array Visualizer","Linear Structures / Array","Contiguous, index-addressed storage. Watch how insert and delete require shifting elements, while access and update are instant.")}
    <div class="viz-layout">
      <div>
        <div class="controls">
          <input type="number" id="arrVal" placeholder="value">
          <input type="number" id="arrIdx" placeholder="index">
          <button class="btn accent" onclick="arrOp('insert')">Insert</button>
          <button class="btn danger" onclick="arrOp('delete')">Delete</button>
          <button class="btn" onclick="arrOp('search')">Search</button>
          <button class="btn" onclick="arrOp('update')">Update</button>
          <button class="btn" onclick="arrOp('traverse')">Traverse</button>
        </div>
        ${playbarHTML()}
        <div class="stage" id="arrStage"></div>
      </div>
      ${infoPanelShell("arrInfo")}
    </div>
  `;
  drawArrayStatic();
  arrPlayer = createPlayer({onStep:(step,i,total)=>{
    drawArrayState(step.snapshot, step.highlight||{});
    renderInfoPanel(document.getElementById("arrInfo"), step.info);
    updateIndicator(i,total);
  }});
  wirePlaybar(arrPlayer);
  renderInfoPanel(document.getElementById("arrInfo"), {step:"Idle — choose an operation to begin.", working:"Array currently holds "+arrState.data.length+" elements."});
}

function drawArrayStatic(){ drawArrayState(arrState.data.slice(), {}); }

function drawArrayState(arr, highlight){
  const stage = document.getElementById("arrStage");
  if(!stage) return;
  if(!arr.length){ stage.innerHTML = `<div class="empty-state">Array is empty</div>`; return; }
  stage.innerHTML = arr.map((v,i)=>{
    let cls = "array-box";
    if(highlight.active && highlight.active.includes(i)) cls+=" active";
    if(highlight.found===i) cls+=" found";
    if(highlight.swap && highlight.swap.includes(i)) cls+=" swap";
    if(highlight.faded && highlight.faded.includes(i)) cls+=" faded";
    return `<div class="${cls}">${v}<span class="idx">${i}</span></div>`;
  }).join("");
}

function arrOp(op){
  const valInput = document.getElementById("arrVal");
  const idxInput = document.getElementById("arrIdx");
  const val = valInput.value === "" ? Math.floor(Math.random()*90)+10 : parseInt(valInput.value);
  let idx = idxInput.value === "" ? arrState.data.length : parseInt(idxInput.value);
  const steps = [];
  const base = arrState.data.slice();

  if(op==="insert"){
    idx = Math.max(0, Math.min(idx, base.length));
    steps.push({snapshot:base.slice(), highlight:{active:[idx]}, info:{step:`Preparing to insert ${val} at index ${idx}.`, working:"Shift elements from the end down to index "+idx+" to make room.", refKey:"array.insert", pseudoKey:"array_insert"}});
    let working = base.slice();
    for(let i=working.length; i>idx; i--){
      working[i] = working[i-1];
      const snap = working.slice(0,i+1);
      steps.push({snapshot:snap, highlight:{active:[i,i-1]}, info:{step:`Shift value from index ${i-1} to index ${i}.`, working:"Element shifting right to free the target slot.", refKey:"array.insert", pseudoKey:"array_insert"}});
    }
    working[idx] = val;
    steps.push({snapshot:working.slice(), highlight:{found:idx}, info:{step:`Placed ${val} at index ${idx}.`, working:"Insert complete — array length increased by 1.", refKey:"array.insert", pseudoKey:"array_insert"}});
    arrState.data = working;
  } else if(op==="delete"){
    if(!base.length){ toast("Array is empty"); return; }
    idx = Math.max(0, Math.min(idx, base.length-1));
    steps.push({snapshot:base.slice(), highlight:{active:[idx]}, info:{step:`Removing element at index ${idx} (value ${base[idx]}).`, working:"Elements after this index will shift left by one.", refKey:"array.delete", pseudoKey:"array_delete"}});
    let working = base.slice();
    for(let i=idx; i<working.length-1; i++){
      working[i] = working[i+1];
      steps.push({snapshot:working.slice(0,working.length-1>i?working.length:working.length), highlight:{active:[i,i+1]}, info:{step:`Shift value from index ${i+1} to index ${i}.`, working:"Element shifting left to close the gap.", refKey:"array.delete", pseudoKey:"array_delete"}});
    }
    working.pop();
    steps.push({snapshot:working.slice(), highlight:{}, info:{step:"Deletion complete.", working:"Array length decreased by 1.", refKey:"array.delete", pseudoKey:"array_delete"}});
    arrState.data = working;
  } else if(op==="search"){
    if(!base.length){ toast("Array is empty"); return; }
    for(let i=0;i<base.length;i++){
      steps.push({snapshot:base.slice(), highlight:{active:[i]}, info:{step:`Comparing arr[${i}] = ${base[i]} with target ${val}.`, working: base[i]===val ? "Match found!" : "Not a match, moving to next index.", refKey:"array.search", pseudoKey:"array_search"}});
      if(base[i]===val){
        steps.push({snapshot:base.slice(), highlight:{found:i}, info:{step:`Found ${val} at index ${i}.`, working:"Search complete.", refKey:"array.search", pseudoKey:"array_search"}});
        break;
      }
      if(i===base.length-1) steps.push({snapshot:base.slice(), highlight:{}, info:{step:`${val} not found in array.`, working:"Reached end of array without a match.", refKey:"array.search", pseudoKey:"array_search"}});
    }
  } else if(op==="update"){
    if(!base.length){ toast("Array is empty"); return; }
    idx = Math.max(0, Math.min(idx, base.length-1));
    steps.push({snapshot:base.slice(), highlight:{active:[idx]}, info:{step:`Locating index ${idx} (direct access).`, working:"Array supports O(1) random access via index.", refKey:"array.update", pseudoKey:"array_update"}});
    let working = base.slice();
    working[idx] = val;
    steps.push({snapshot:working.slice(), highlight:{found:idx}, info:{step:`Updated index ${idx} to ${val}.`, working:"Update complete.", refKey:"array.update", pseudoKey:"array_update"}});
    arrState.data = working;
  } else if(op==="traverse"){
    if(!base.length){ toast("Array is empty"); return; }
    base.forEach((v,i)=>{
      steps.push({snapshot:base.slice(), highlight:{active:[i]}, info:{step:`Visiting index ${i}, value ${v}.`, working:"Sequential visit of each element.", refKey:"array.traverse", pseudoKey:"array_traverse"}});
    });
  }
  arrPlayer.load(steps);
  arrPlayer.reset();
}

// =========================================================
// =================== LINKED LIST MODULE ===================
// =========================================================
let llState = { data: [10, 20, 30] };
let llPlayer;

function renderLinkedListModule(content){
  content.innerHTML = `
    ${vizHeader("Singly Linked List Visualizer","Linear Structures / Linked List","Nodes connected by pointers rather than contiguous memory. Insertion at the head is instant; everything else requires traversal.")}
    <div class="viz-layout">
      <div>
        <div class="controls">
          <input type="number" id="llVal" placeholder="value">
          <input type="number" id="llPos" placeholder="position">
          <button class="btn accent" onclick="llOp('beginning')">Insert Beginning</button>
          <button class="btn accent" onclick="llOp('end')">Insert End</button>
          <button class="btn accent" onclick="llOp('position')">Insert at Position</button>
          <button class="btn danger" onclick="llOp('delete')">Delete Node</button>
          <button class="btn" onclick="llOp('search')">Search</button>
        </div>
        ${playbarHTML()}
        <div class="stage" id="llStage"></div>
      </div>
      ${infoPanelShell("llInfo")}
    </div>
  `;
  drawLLStatic();
  llPlayer = createPlayer({onStep:(step,i,total)=>{
    drawLLState(step.snapshot, step.highlight||{});
    renderInfoPanel(document.getElementById("llInfo"), step.info);
    updateIndicator(i,total);
  }});
  wirePlaybar(llPlayer);
  renderInfoPanel(document.getElementById("llInfo"), {step:"Idle — choose an operation to begin.", working:"List currently has "+llState.data.length+" nodes."});
}
function drawLLStatic(){ drawLLState(llState.data.slice(), {}); }
function drawLLState(arr, highlight){
  const stage = document.getElementById("llStage");
  if(!stage) return;
  if(!arr.length){ stage.innerHTML = `<div class="empty-state">List is empty</div>`; return; }
  stage.innerHTML = `<div class="linked-row">` + arr.map((v,i)=>{
    let cls = "node-box";
    if(highlight.active && highlight.active.includes(i)) cls+=" active";
    return `<div class="${cls}">${v}<span class="ptr-arrow">→</span></div>`;
  }).join("") + `<span class="null-tag">NULL</span></div>`;
}
function llOp(op){
  const valInput = document.getElementById("llVal");
  const posInput = document.getElementById("llPos");
  const val = valInput.value === "" ? Math.floor(Math.random()*90)+10 : parseInt(valInput.value);
  let pos = posInput.value === "" ? 0 : parseInt(posInput.value);
  const base = llState.data.slice();
  const steps = [];

  if(op==="beginning"){
    steps.push({snapshot:base.slice(), highlight:{}, info:{step:`Creating new node with value ${val}.`, working:"New node's next pointer will point to the current head.", refKey:"linkedlist.insertBeginning", pseudoKey:"ll_insertBeginning"}});
    const working = [val, ...base];
    steps.push({snapshot:working, highlight:{active:[0]}, info:{step:`Node ${val} is now the head.`, working:"Head pointer reassigned — O(1) operation.", refKey:"linkedlist.insertBeginning", pseudoKey:"ll_insertBeginning"}});
    llState.data = working;
  } else if(op==="end"){
    for(let i=0;i<base.length;i++){
      steps.push({snapshot:base.slice(), highlight:{active:[i]}, info:{step:`Traversing to node ${i} to find the tail.`, working:"Must walk the full list since we only track the head.", refKey:"linkedlist.insertEnd", pseudoKey:"ll_insertEnd"}});
    }
    const working = [...base, val];
    steps.push({snapshot:working, highlight:{active:[working.length-1]}, info:{step:`Appended ${val} at the end.`, working:"Previous tail's next pointer now points to the new node.", refKey:"linkedlist.insertEnd", pseudoKey:"ll_insertEnd"}});
    llState.data = working;
  } else if(op==="position"){
    pos = Math.max(0, Math.min(pos, base.length));
    for(let i=0;i<pos;i++){
      steps.push({snapshot:base.slice(), highlight:{active:[i]}, info:{step:`Traversing to position ${i}.`, working:"Walking node by node until reaching the target position.", refKey:"linkedlist.insertPosition", pseudoKey:"ll_insertPosition"}});
    }
    const working = base.slice(); working.splice(pos,0,val);
    steps.push({snapshot:working, highlight:{active:[pos]}, info:{step:`Inserted ${val} at position ${pos}.`, working:"Re-pointed neighboring nodes around the new node.", refKey:"linkedlist.insertPosition", pseudoKey:"ll_insertPosition"}});
    llState.data = working;
  } else if(op==="delete"){
    if(!base.length){ toast("List is empty"); return; }
    let foundIdx = -1;
    for(let i=0;i<base.length;i++){
      steps.push({snapshot:base.slice(), highlight:{active:[i]}, info:{step:`Checking node ${i} (value ${base[i]}) against target ${val}.`, working:"Searching for the node to unlink.", refKey:"linkedlist.delete", pseudoKey:"ll_delete"}});
      if(base[i]===val){ foundIdx=i; break; }
    }
    if(foundIdx===-1){ steps.push({snapshot:base.slice(), highlight:{}, info:{step:`Value ${val} not found — nothing deleted.`, working:"Reached end of list.", refKey:"linkedlist.delete", pseudoKey:"ll_delete"}}); }
    else {
      const working = base.slice(); working.splice(foundIdx,1);
      steps.push({snapshot:working, highlight:{}, info:{step:`Unlinked node with value ${val}.`, working:"Previous node's pointer now skips over the removed node.", refKey:"linkedlist.delete", pseudoKey:"ll_delete"}});
      llState.data = working;
    }
  } else if(op==="search"){
    if(!base.length){ toast("List is empty"); return; }
    let foundIdx=-1;
    for(let i=0;i<base.length;i++){
      steps.push({snapshot:base.slice(), highlight:{active:[i]}, info:{step:`Visiting node ${i} (value ${base[i]}).`, working: base[i]===val ? "Match found!" : "Not a match — following next pointer.", refKey:"linkedlist.search", pseudoKey:"ll_search"}});
      if(base[i]===val){ foundIdx=i; break; }
    }
    steps.push({snapshot:base.slice(), highlight: foundIdx>=0?{active:[foundIdx]}:{}, info:{step: foundIdx>=0? `Found ${val} at position ${foundIdx}.` : `${val} not found in list.`, working:"Search complete.", refKey:"linkedlist.search", pseudoKey:"ll_search"}});
  }
  llPlayer.load(steps);
  llPlayer.reset();
}

// =========================================================
// ===================== STACK MODULE =====================
// =========================================================
let stackState = { data: [5, 12, 8] };
let stackPlayer;
function renderStackModule(content){
  content.innerHTML = `
    ${vizHeader("Stack Visualizer","Linear Structures / Stack","LIFO discipline — the last element pushed is always the first popped. Watch the top pointer track the active end.")}
    <div class="viz-layout">
      <div>
        <div class="controls">
          <input type="number" id="stVal" placeholder="value">
          <button class="btn accent" onclick="stackOp('push')">Push</button>
          <button class="btn danger" onclick="stackOp('pop')">Pop</button>
          <button class="btn" onclick="stackOp('peek')">Peek</button>
        </div>
        ${playbarHTML()}
        <div class="stage tall" id="stStage"></div>
      </div>
      ${infoPanelShell("stInfo")}
    </div>
  `;
  drawStackStatic();
  stackPlayer = createPlayer({onStep:(step,i,total)=>{
    drawStackState(step.snapshot, step.highlight||{});
    renderInfoPanel(document.getElementById("stInfo"), step.info);
    updateIndicator(i,total);
  }});
  wirePlaybar(stackPlayer);
  renderInfoPanel(document.getElementById("stInfo"), {step:"Idle — choose an operation to begin.", working:"Stack currently holds "+stackState.data.length+" elements."});
}
function drawStackStatic(){ drawStackState(stackState.data.slice(), {}); }
function drawStackState(arr, highlight){
  const stage = document.getElementById("stStage");
  if(!stage) return;
  if(!arr.length){ stage.innerHTML = `<div class="empty-state">Stack is empty</div>`; return; }
  stage.innerHTML = `<div class="stack-col">` + arr.map((v,i)=>{
    let cls="array-box";
    if(highlight.active && highlight.active.includes(i)) cls+=" active";
    const top = i===arr.length-1 ? `<span class="label-tag">TOP →</span>` : "";
    return `<div style="position:relative">${top}<div class="${cls}">${v}</div></div>`;
  }).join("") + `</div>`;
}
function stackOp(op){
  const valInput = document.getElementById("stVal");
  const val = valInput.value === "" ? Math.floor(Math.random()*90)+10 : parseInt(valInput.value);
  const base = stackState.data.slice();
  const steps = [];
  if(op==="push"){
    steps.push({snapshot:base.slice(), highlight:{}, info:{step:`Pushing ${val} onto the stack.`, working:"New element placed above the current top.", refKey:"stack.push", pseudoKey:"stack_push"}});
    const working=[...base, val];
    steps.push({snapshot:working, highlight:{active:[working.length-1]}, info:{step:`${val} is now the top of the stack.`, working:"Top pointer moved up by one.", refKey:"stack.push", pseudoKey:"stack_push"}});
    stackState.data = working;
  } else if(op==="pop"){
    if(!base.length){ toast("Stack is empty"); return; }
    steps.push({snapshot:base.slice(), highlight:{active:[base.length-1]}, info:{step:`Popping top element (${base[base.length-1]}).`, working:"Top pointer will move down by one after removal.", refKey:"stack.pop", pseudoKey:"stack_pop"}});
    const working = base.slice(0,-1);
    steps.push({snapshot:working, highlight:{}, info:{step:`Removed ${base[base.length-1]}.`, working:"Pop complete.", refKey:"stack.pop", pseudoKey:"stack_pop"}});
    stackState.data = working;
  } else if(op==="peek"){
    if(!base.length){ toast("Stack is empty"); return; }
    steps.push({snapshot:base.slice(), highlight:{active:[base.length-1]}, info:{step:`Top element is ${base[base.length-1]}.`, working:"Peek does not remove the element, just reads it.", refKey:"stack.peek"}});
  }
  stackPlayer.load(steps);
  stackPlayer.reset();
}

// =========================================================
// ===================== QUEUE MODULE =====================
// =========================================================
let queueState = { data: [5, 12, 8] };
let queuePlayer;
function renderQueueModule(content){
  content.innerHTML = `
    ${vizHeader("Queue Visualizer","Linear Structures / Queue","FIFO discipline — elements leave in the same order they arrived. Front and rear pointers track both active ends.")}
    <div class="viz-layout">
      <div>
        <div class="controls">
          <input type="number" id="qVal" placeholder="value">
          <button class="btn accent" onclick="queueOp('enqueue')">Enqueue</button>
          <button class="btn danger" onclick="queueOp('dequeue')">Dequeue</button>
          <button class="btn" onclick="queueOp('front')">Front</button>
        </div>
        ${playbarHTML()}
        <div class="stage" id="qStage"></div>
      </div>
      ${infoPanelShell("qInfo")}
    </div>
  `;
  drawQueueStatic();
  queuePlayer = createPlayer({onStep:(step,i,total)=>{
    drawQueueState(step.snapshot, step.highlight||{});
    renderInfoPanel(document.getElementById("qInfo"), step.info);
    updateIndicator(i,total);
  }});
  wirePlaybar(queuePlayer);
  renderInfoPanel(document.getElementById("qInfo"), {step:"Idle — choose an operation to begin.", working:"Queue currently holds "+queueState.data.length+" elements."});
}
function drawQueueStatic(){ drawQueueState(queueState.data.slice(), {}); }
function drawQueueState(arr, highlight){
  const stage = document.getElementById("qStage");
  if(!stage) return;
  if(!arr.length){ stage.innerHTML = `<div class="empty-state">Queue is empty</div>`; return; }
  stage.innerHTML = `<div class="queue-row">` + arr.map((v,i)=>{
    let cls="array-box";
    if(highlight.active && highlight.active.includes(i)) cls+=" active";
    let tag = "";
    if(i===0) tag += `<span class="label-tag" style="left:0">FRONT</span>`;
    if(i===arr.length-1) tag += `<span class="label-tag" style="right:0">REAR</span>`;
    return `<div style="position:relative">${tag}<div class="${cls}">${v}</div></div>`;
  }).join("") + `</div>`;
}
function queueOp(op){
  const valInput = document.getElementById("qVal");
  const val = valInput.value === "" ? Math.floor(Math.random()*90)+10 : parseInt(valInput.value);
  const base = queueState.data.slice();
  const steps = [];
  if(op==="enqueue"){
    steps.push({snapshot:base.slice(), highlight:{}, info:{step:`Enqueueing ${val} at the rear.`, working:"New element added to the back of the queue.", refKey:"queue.enqueue", pseudoKey:"queue_enqueue"}});
    const working=[...base, val];
    steps.push({snapshot:working, highlight:{active:[working.length-1]}, info:{step:`${val} is now at the rear.`, working:"Rear pointer moved forward by one.", refKey:"queue.enqueue", pseudoKey:"queue_enqueue"}});
    queueState.data = working;
  } else if(op==="dequeue"){
    if(!base.length){ toast("Queue is empty"); return; }
    steps.push({snapshot:base.slice(), highlight:{active:[0]}, info:{step:`Dequeueing front element (${base[0]}).`, working:"Front pointer will advance to the next element.", refKey:"queue.dequeue", pseudoKey:"queue_dequeue"}});
    const working = base.slice(1);
    steps.push({snapshot:working, highlight:{}, info:{step:`Removed ${base[0]} from the front.`, working:"Dequeue complete.", refKey:"queue.dequeue", pseudoKey:"queue_dequeue"}});
    queueState.data = working;
  } else if(op==="front"){
    if(!base.length){ toast("Queue is empty"); return; }
    steps.push({snapshot:base.slice(), highlight:{active:[0]}, info:{step:`Front element is ${base[0]}.`, working:"Reading without removing.", refKey:"queue.front"}});
  }
  queuePlayer.load(steps);
  queuePlayer.reset();
}

// =========================================================
// ===================== BST MODULE =====================
// =========================================================
let bstRoot = null;
let bstPlayer;
function bstInsertPlain(node, val){
  if(!node) return {value:val, left:null, right:null};
  if(val < node.value) node.left = bstInsertPlain(node.left, val);
  else if(val > node.value) node.right = bstInsertPlain(node.right, val);
  return node;
}
[50,30,70,20,40,60,80].forEach(v=> bstRoot = bstInsertPlain(bstRoot, v));

function renderBSTModule(content){
  content.innerHTML = `
    ${vizHeader("Binary Search Tree Visualizer","Trees / BST","Each node's left subtree holds smaller values, right subtree holds larger — giving logarithmic search on average.")}
    <div class="viz-layout">
      <div>
        <div class="controls">
          <input type="number" id="bstVal" placeholder="value">
          <button class="btn accent" onclick="bstOp('insert')">Insert</button>
          <button class="btn danger" onclick="bstOp('delete')">Delete</button>
          <button class="btn" onclick="bstOp('search')">Search</button>
          <button class="btn" onclick="bstOp('inorder')">Inorder Traversal</button>
        </div>
        ${playbarHTML()}
        <div class="stage tall" id="bstStage"><svg class="tree-svg" id="bstSvg"></svg></div>
      </div>
      ${infoPanelShell("bstInfo")}
    </div>
  `;
  drawBSTState({});
  bstPlayer = createPlayer({onStep:(step,i,total)=>{
    drawBSTState(step.highlight||{}, step.treeOverride);
    renderInfoPanel(document.getElementById("bstInfo"), step.info);
    updateIndicator(i,total);
  }});
  wirePlaybar(bstPlayer);
  renderInfoPanel(document.getElementById("bstInfo"), {step:"Idle — choose an operation to begin.", working:"Tree is ready."});
}

function layoutTree(node, depth, xMin, xMax, positions){
  if(!node) return;
  const x = (xMin+xMax)/2;
  const y = 40 + depth*70;
  positions[node.value] = {x, y, node};
  layoutTree(node.left, depth+1, xMin, x, positions);
  layoutTree(node.right, depth+1, x, xMax, positions);
}

function drawBSTState(highlight, treeOverride){
  const svg = document.getElementById("bstSvg");
  if(!svg) return;
  const root = treeOverride !== undefined ? treeOverride : bstRoot;
  if(!root){ svg.innerHTML = ""; document.getElementById("bstStage").querySelector(".empty-state")?.remove();
    if(!document.getElementById("bstStage").querySelector(".empty-state")){
      const d=document.createElement("div"); d.className="empty-state"; d.textContent="Tree is empty"; document.getElementById("bstStage").appendChild(d);
    }
    return;
  }
  document.getElementById("bstStage").querySelector(".empty-state")?.remove();
  const positions = {};
  layoutTree(root, 0, 10, 690, positions);
  let edges = "", nodes = "";
  function walk(node){
    if(!node) return;
    const p = positions[node.value];
    if(node.left){ const c=positions[node.left.value]; const activeEdge = highlight.edge && highlight.edge.includes(node.value) && highlight.edge.includes(node.left.value);
      edges += `<line class="tree-edge${activeEdge?' active':''}" x1="${p.x}" y1="${p.y}" x2="${c.x}" y2="${c.y}"/>`; }
    if(node.right){ const c=positions[node.right.value]; const activeEdge = highlight.edge && highlight.edge.includes(node.value) && highlight.edge.includes(node.right.value);
      edges += `<line class="tree-edge${activeEdge?' active':''}" x1="${p.x}" y1="${p.y}" x2="${c.x}" y2="${c.y}"/>`; }
    let cls="tree-node";
    if(highlight.active && highlight.active.includes(node.value)) cls+=" active";
    if(highlight.found===node.value) cls+=" found";
    nodes += `<g class="${cls}"><circle cx="${p.x}" cy="${p.y}" r="20"/><text x="${p.x}" y="${p.y+5}" text-anchor="middle">${node.value}</text></g>`;
    walk(node.left); walk(node.right);
  }
  walk(root);
  svg.setAttribute("viewBox","0 0 700 380");
  svg.innerHTML = edges + nodes;
}

function bstOp(op){
  const valInput = document.getElementById("bstVal");
  const val = valInput.value === "" ? Math.floor(Math.random()*90)+10 : parseInt(valInput.value);
  const steps = [];
  if(op==="insert"){
    let cur = bstRoot, path=[];
    while(cur){
      path.push(cur.value);
      steps.push({highlight:{active:path.slice()}, info:{step:`Comparing ${val} with node ${cur.value}.`, working: val<cur.value? `${val} < ${cur.value} → go left.` : val>cur.value? `${val} > ${cur.value} → go right.` : "Value already exists.", refKey:"bst.insert", pseudoKey:"bst_insert"}});
      if(val===cur.value){ steps.push({highlight:{found:cur.value}, info:{step:"Duplicate value — BST unchanged.", working:"No insertion performed.", refKey:"bst.insert", pseudoKey:"bst_insert"}}); bstPlayer.load(steps); bstPlayer.reset(); return; }
      cur = val<cur.value ? cur.left : cur.right;
    }
    bstRoot = bstInsertPlain(bstRoot, val);
    steps.push({highlight:{found:val}, info:{step:`Inserted ${val} as a new leaf node.`, working:"New node attached at the correct position.", refKey:"bst.insert", pseudoKey:"bst_insert"}});
  } else if(op==="search"){
    if(!bstRoot){ toast("Tree is empty"); return; }
    let cur=bstRoot, path=[], found=false;
    while(cur){
      path.push(cur.value);
      if(cur.value===val){ steps.push({highlight:{active:path.slice(), found:val}, info:{step:`Found ${val}!`, working:"Search complete.", refKey:"bst.search", pseudoKey:"bst_search"}}); found=true; break; }
      steps.push({highlight:{active:path.slice()}, info:{step:`Comparing ${val} with node ${cur.value}.`, working: val<cur.value? "Go left." : "Go right.", refKey:"bst.search", pseudoKey:"bst_search"}});
      cur = val<cur.value ? cur.left : cur.right;
    }
    if(!found) steps.push({highlight:{active:path.slice()}, info:{step:`${val} not found in tree.`, working:"Reached a null pointer.", refKey:"bst.search", pseudoKey:"bst_search"}});
  } else if(op==="delete"){
    if(!bstRoot){ toast("Tree is empty"); return; }
    function findPath(node, v, path){ if(!node) return false; path.push(node.value); if(node.value===v) return true; return v<node.value ? findPath(node.left,v,path) : findPath(node.right,v,path); }
    let path=[];
    if(!findPath(bstRoot,val,path)){ steps.push({highlight:{}, info:{step:`${val} not found — nothing to delete.`, working:"", refKey:"bst.delete", pseudoKey:"bst_delete"}}); bstPlayer.load(steps); bstPlayer.reset(); return; }
    steps.push({highlight:{active:path}, info:{step:`Located node ${val} for deletion.`, working:"Determining replacement strategy (leaf / one child / two children).", refKey:"bst.delete", pseudoKey:"bst_delete"}});
    function deleteNode(node, v){
      if(!node) return null;
      if(v<node.value){ node.left = deleteNode(node.left,v); return node; }
      if(v>node.value){ node.right = deleteNode(node.right,v); return node; }
      if(!node.left) return node.right;
      if(!node.right) return node.left;
      let succ = node.right; while(succ.left) succ=succ.left;
      node.value = succ.value;
      node.right = deleteNode(node.right, succ.value);
      return node;
    }
    bstRoot = deleteNode(bstRoot, val);
    steps.push({highlight:{}, treeOverride:bstRoot, info:{step:`Deleted ${val} from the tree.`, working:"Tree restructured to maintain BST property.", refKey:"bst.delete", pseudoKey:"bst_delete"}});
  } else if(op==="inorder"){
    if(!bstRoot){ toast("Tree is empty"); return; }
    const order=[];
    function inorder(node){ if(!node) return; inorder(node.left); order.push(node.value); inorder(node.right); }
    inorder(bstRoot);
    order.forEach((v,i)=>{
      steps.push({highlight:{active:order.slice(0,i+1)}, info:{step:`Visiting ${v} (step ${i+1} of inorder traversal).`, working:"Inorder = Left → Node → Right. Produces sorted sequence: ["+order.slice(0,i+1).join(", ")+"]", refKey:"bst.traverse"}});
    });
  }
  bstPlayer.load(steps);
  bstPlayer.reset();
}
