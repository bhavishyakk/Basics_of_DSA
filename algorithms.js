// =========================================================
// ===================== SORTING MODULE =====================
// =========================================================
let sortState = { data: [62, 23, 88, 14, 47, 31, 75, 9, 53] };
let sortPlayer;
const SORT_ALGOS = [
  {id:"bubble", label:"Bubble Sort"},
  {id:"selection", label:"Selection Sort"},
  {id:"insertion", label:"Insertion Sort"},
  {id:"merge", label:"Merge Sort"},
  {id:"quick", label:"Quick Sort"},
];
let currentSortAlgo = "bubble";

function renderSortingModule(content){
  content.innerHTML = `
    ${vizHeader("Sorting Algorithm Visualizer","Algorithms / Sorting","Watch comparisons and swaps happen bar by bar. Pick an algorithm to see its specific strategy in action.")}
    <div class="tag-row" id="sortTags"></div>
    <div class="viz-layout">
      <div>
        <div class="controls">
          <button class="btn accent" onclick="runSort()">Run Sort</button>
          <button class="btn" onclick="shuffleSort()">Shuffle Data</button>
        </div>
        ${playbarHTML()}
        <div class="stage tall" id="sortStage"><div class="bar-wrap" id="barWrap"></div></div>
      </div>
      ${infoPanelShell("sortInfo")}
    </div>
  `;
  document.getElementById("sortTags").innerHTML = SORT_ALGOS.map(a=>
    `<span class="tag ${a.id===currentSortAlgo?'active':''}" onclick="selectSortAlgo('${a.id}')">${a.label}</span>`
  ).join("");
  drawBars(sortState.data, {});
  sortPlayer = createPlayer({onStep:(step,i,total)=>{
    drawBars(step.snapshot, step.highlight||{});
    renderInfoPanel(document.getElementById("sortInfo"), step.info);
    updateIndicator(i,total);
  }});
  wirePlaybar(sortPlayer);
  renderInfoPanel(document.getElementById("sortInfo"), {step:"Idle — press Run Sort to begin.", working:"Array has "+sortState.data.length+" elements.", refKey:"sorting."+currentSortAlgo, pseudoKey:"sort_"+currentSortAlgo});
}
function selectSortAlgo(id){
  currentSortAlgo = id;
  document.querySelectorAll("#sortTags .tag").forEach(t=>t.classList.remove("active"));
  renderSortingModule(document.getElementById("content"));
}
function shuffleSort(){
  sortState.data = sortState.data.map(v=>v).sort(()=>Math.random()-0.5).map(()=>Math.floor(Math.random()*90)+10);
  drawBars(sortState.data, {});
}
function drawBars(arr, highlight){
  const wrap = document.getElementById("barWrap");
  if(!wrap) return;
  const max = Math.max(...arr, 1);
  wrap.innerHTML = arr.map((v,i)=>{
    let cls = "bar";
    if(highlight.compare && highlight.compare.includes(i)) cls+=" compare";
    if(highlight.swap && highlight.swap.includes(i)) cls+=" swap";
    if(highlight.sorted && highlight.sorted.includes(i)) cls+=" sorted";
    const h = Math.max(10, (v/max)*230);
    return `<div class="bar ${cls.replace('bar ','')}" style="height:${h}px"><span style="position:absolute;top:-18px;left:50%;transform:translateX(-50%);font-family:var(--font-mono);font-size:10px;color:var(--text-faint)">${v}</span></div>`;
  }).join("");
}

function runSort(){
  const arr = sortState.data.slice();
  const steps = [];
  const refKey = "sorting."+currentSortAlgo, pseudoKey = "sort_"+currentSortAlgo;

  if(currentSortAlgo==="bubble"){
    const a = arr.slice(); const n=a.length;
    for(let i=0;i<n;i++){
      for(let j=0;j<n-i-1;j++){
        steps.push({snapshot:a.slice(), highlight:{compare:[j,j+1]}, info:{step:`Comparing index ${j} (${a[j]}) and ${j+1} (${a[j+1]}).`, working:"If left > right, swap them.", refKey, pseudoKey}});
        if(a[j]>a[j+1]){ [a[j],a[j+1]]=[a[j+1],a[j]];
          steps.push({snapshot:a.slice(), highlight:{swap:[j,j+1]}, info:{step:`Swapped — ${a[j]} and ${a[j+1]} reordered.`, working:"Larger value bubbles toward the end.", refKey, pseudoKey}});
        }
      }
      steps.push({snapshot:a.slice(), highlight:{sorted:range(n-i-1,n)}, info:{step:`Pass ${i+1} complete — largest remaining value settled.`, working:"", refKey, pseudoKey}});
    }
  } else if(currentSortAlgo==="selection"){
    const a = arr.slice(); const n=a.length;
    for(let i=0;i<n;i++){
      let minIdx=i;
      for(let j=i+1;j<n;j++){
        steps.push({snapshot:a.slice(), highlight:{compare:[minIdx,j], sorted:range(0,i)}, info:{step:`Comparing current min (${a[minIdx]}) with index ${j} (${a[j]}).`, working:"Tracking smallest value in unsorted region.", refKey, pseudoKey}});
        if(a[j]<a[minIdx]) minIdx=j;
      }
      if(minIdx!==i){ [a[i],a[minIdx]]=[a[minIdx],a[i]];
        steps.push({snapshot:a.slice(), highlight:{swap:[i,minIdx], sorted:range(0,i)}, info:{step:`Swapped index ${i} with minimum found at ${minIdx}.`, working:"Smallest unsorted value moved into place.", refKey, pseudoKey}});
      }
      steps.push({snapshot:a.slice(), highlight:{sorted:range(0,i+1)}, info:{step:`Index ${i} finalized.`, working:"", refKey, pseudoKey}});
    }
  } else if(currentSortAlgo==="insertion"){
    const a = arr.slice(); const n=a.length;
    for(let i=1;i<n;i++){
      let key=a[i], j=i-1;
      steps.push({snapshot:a.slice(), highlight:{compare:[i], sorted:range(0,i)}, info:{step:`Picking key ${key} from index ${i}.`, working:"Will insert into sorted region to its left.", refKey, pseudoKey}});
      while(j>=0 && a[j]>key){
        a[j+1]=a[j];
        steps.push({snapshot:a.slice(), highlight:{compare:[j,j+1]}, info:{step:`${a[j]} > ${key}, shifting right.`, working:"Making room for the key.", refKey, pseudoKey}});
        j--;
      }
      a[j+1]=key;
      steps.push({snapshot:a.slice(), highlight:{sorted:range(0,i+1)}, info:{step:`Inserted key ${key} at index ${j+1}.`, working:"", refKey, pseudoKey}});
    }
  } else if(currentSortAlgo==="merge"){
    const a = arr.slice();
    function mergeSort(lo,hi){
      if(hi-lo<=1) return;
      const mid = Math.floor((lo+hi)/2);
      mergeSort(lo,mid); mergeSort(mid,hi);
      const left=a.slice(lo,mid), right=a.slice(mid,hi);
      let i=0,j=0,k=lo;
      steps.push({snapshot:a.slice(), highlight:{compare:range(lo,hi)}, info:{step:`Merging subarrays [${left.join(",")}] and [${right.join(",")}].`, working:"Combine two sorted halves into one.", refKey, pseudoKey}});
      while(i<left.length && j<right.length){
        a[k] = left[i]<=right[j] ? left[i++] : right[j++];
        steps.push({snapshot:a.slice(), highlight:{swap:[k]}, info:{step:`Placed ${a[k]} at index ${k}.`, working:"Choosing smaller of the two front elements.", refKey, pseudoKey}});
        k++;
      }
      while(i<left.length){ a[k]=left[i++]; steps.push({snapshot:a.slice(), highlight:{swap:[k]}, info:{step:`Copied remaining left value ${a[k]}.`, working:"", refKey, pseudoKey}}); k++; }
      while(j<right.length){ a[k]=right[j++]; steps.push({snapshot:a.slice(), highlight:{swap:[k]}, info:{step:`Copied remaining right value ${a[k]}.`, working:"", refKey, pseudoKey}}); k++; }
    }
    mergeSort(0,a.length);
    steps.push({snapshot:a.slice(), highlight:{sorted:range(0,a.length)}, info:{step:"Merge sort complete.", working:"All subarrays merged into a fully sorted array.", refKey, pseudoKey}});
  } else if(currentSortAlgo==="quick"){
    const a = arr.slice();
    function partition(lo,hi){
      const pivot=a[hi]; let i=lo;
      steps.push({snapshot:a.slice(), highlight:{compare:[hi]}, info:{step:`Pivot chosen: ${pivot} (index ${hi}).`, working:"Partitioning elements around the pivot.", refKey, pseudoKey}});
      for(let j=lo;j<hi;j++){
        steps.push({snapshot:a.slice(), highlight:{compare:[j,hi]}, info:{step:`Comparing ${a[j]} with pivot ${pivot}.`, working: a[j]<pivot ? "Smaller — move into left partition." : "Larger or equal — stays right.", refKey, pseudoKey}});
        if(a[j]<pivot){ [a[i],a[j]]=[a[j],a[i]]; steps.push({snapshot:a.slice(), highlight:{swap:[i,j]}, info:{step:`Swapped index ${i} and ${j}.`, working:"", refKey, pseudoKey}}); i++; }
      }
      [a[i],a[hi]]=[a[hi],a[i]];
      steps.push({snapshot:a.slice(), highlight:{swap:[i,hi]}, info:{step:`Pivot placed at its correct sorted position (index ${i}).`, working:"", refKey, pseudoKey}});
      return i;
    }
    function quickSort(lo,hi){ if(lo<hi){ const p=partition(lo,hi); quickSort(lo,p-1); quickSort(p+1,hi); } }
    quickSort(0,a.length-1);
    steps.push({snapshot:a.slice(), highlight:{sorted:range(0,a.length)}, info:{step:"Quick sort complete.", working:"All partitions resolved.", refKey, pseudoKey}});
  }
  sortPlayer.load(steps);
  sortPlayer.reset();
}
function range(a,b){ const r=[]; for(let i=a;i<b;i++) r.push(i); return r; }

// =========================================================
// ===================== SEARCHING MODULE =====================
// =========================================================
let searchState = { data: [3,9,14,21,28,35,42,50,61,77] };
let searchPlayer;
let currentSearchAlgo = "linear";
function renderSearchingModule(content){
  content.innerHTML = `
    ${vizHeader("Searching Algorithm Visualizer","Algorithms / Searching","Compare a brute-force linear scan against the divide-and-conquer efficiency of binary search.")}
    <div class="tag-row">
      <span class="tag ${currentSearchAlgo==='linear'?'active':''}" onclick="selectSearchAlgo('linear')">Linear Search</span>
      <span class="tag ${currentSearchAlgo==='binary'?'active':''}" onclick="selectSearchAlgo('binary')">Binary Search</span>
    </div>
    <div class="viz-layout">
      <div>
        <div class="controls">
          <input type="number" id="searchVal" placeholder="target value">
          <button class="btn accent" onclick="runSearch()">Search</button>
        </div>
        ${playbarHTML()}
        <div class="stage" id="searchStage"></div>
      </div>
      ${infoPanelShell("searchInfo")}
    </div>
  `;
  drawArrayState2(searchState.data, {});
  searchPlayer = createPlayer({onStep:(step,i,total)=>{
    drawArrayState2(searchState.data, step.highlight||{});
    renderInfoPanel(document.getElementById("searchInfo"), step.info);
    updateIndicator(i,total);
  }});
  wirePlaybar(searchPlayer);
  renderInfoPanel(document.getElementById("searchInfo"), {step:"Idle — enter a value and press Search.", working:"Sorted array of "+searchState.data.length+" elements: ["+searchState.data.join(", ")+"]", refKey:"searching."+currentSearchAlgo, pseudoKey:"search_"+currentSearchAlgo});
}
function selectSearchAlgo(id){ currentSearchAlgo=id; renderSearchingModule(document.getElementById("content")); }
function drawArrayState2(arr, highlight){
  const stage = document.getElementById("searchStage");
  if(!stage) return;
  stage.innerHTML = arr.map((v,i)=>{
    let cls="array-box";
    if(highlight.active && highlight.active.includes(i)) cls+=" active";
    if(highlight.found===i) cls+=" found";
    if(highlight.faded && highlight.faded.includes(i)) cls+=" faded";
    return `<div class="${cls}">${v}<span class="idx">${i}</span></div>`;
  }).join("");
}
function runSearch(){
  const valInput = document.getElementById("searchVal");
  const target = valInput.value==="" ? searchState.data[Math.floor(Math.random()*searchState.data.length)] : parseInt(valInput.value);
  const a = searchState.data;
  const steps = [];
  const refKey="searching."+currentSearchAlgo, pseudoKey="search_"+currentSearchAlgo;
  if(currentSearchAlgo==="linear"){
    let found=-1;
    for(let i=0;i<a.length;i++){
      steps.push({highlight:{active:[i]}, info:{step:`Checking index ${i} (${a[i]}) against target ${target}.`, working: a[i]===target?"Match!":"No match, continue scanning.", refKey, pseudoKey}});
      if(a[i]===target){ found=i; steps.push({highlight:{found:i}, info:{step:`Found ${target} at index ${i}.`, working:"Search complete.", refKey, pseudoKey}}); break; }
    }
    if(found===-1) steps.push({highlight:{}, info:{step:`${target} not found.`, working:"Reached end of array.", refKey, pseudoKey}});
  } else {
    let lo=0, hi=a.length-1, found=-1;
    while(lo<=hi){
      const mid = Math.floor((lo+hi)/2);
      const faded = [...range(0,lo), ...range(hi+1,a.length)];
      steps.push({highlight:{active:[mid], faded}, info:{step:`Checking midpoint index ${mid} (${a[mid]}). Range [${lo}, ${hi}].`, working: a[mid]===target?"Match!" : a[mid]<target ? "Target is larger — search right half." : "Target is smaller — search left half.", refKey, pseudoKey}});
      if(a[mid]===target){ found=mid; steps.push({highlight:{found:mid, faded}, info:{step:`Found ${target} at index ${mid}.`, working:"Search complete.", refKey, pseudoKey}}); break; }
      else if(a[mid]<target) lo=mid+1; else hi=mid-1;
    }
    if(found===-1) steps.push({highlight:{faded:range(0,a.length)}, info:{step:`${target} not found.`, working:"Search range exhausted.", refKey, pseudoKey}});
  }
  searchPlayer.load(steps);
  searchPlayer.reset();
}

// =========================================================
// ===================== RECURSION MODULE =====================
// =========================================================
let recursionPlayer;
let currentRecursionAlgo = "factorial";
function renderRecursionModule(content){
  content.innerHTML = `
    ${vizHeader("Recursion Visualizer","Algorithms / Recursion","Trace the call stack as it grows on the way down and resolves on the way back up.")}
    <div class="tag-row">
      <span class="tag ${currentRecursionAlgo==='factorial'?'active':''}" onclick="selectRecursionAlgo('factorial')">Factorial</span>
      <span class="tag ${currentRecursionAlgo==='fibonacci'?'active':''}" onclick="selectRecursionAlgo('fibonacci')">Fibonacci</span>
    </div>
    <div class="viz-layout">
      <div>
        <div class="controls">
          <input type="number" id="recVal" placeholder="n" value="${currentRecursionAlgo==='factorial'?5:5}">
          <button class="btn accent" onclick="runRecursion()">Run</button>
        </div>
        ${playbarHTML()}
        <div class="stage tall" id="recStage"><div class="callstack" id="callstackEl"></div></div>
      </div>
      ${infoPanelShell("recInfo")}
    </div>
  `;
  document.getElementById("callstackEl").innerHTML = `<div class="empty-state">Call stack is empty</div>`;
  recursionPlayer = createPlayer({onStep:(step,i,total)=>{
    drawCallstack(step.frames||[]);
    renderInfoPanel(document.getElementById("recInfo"), step.info);
    updateIndicator(i,total);
  }});
  wirePlaybar(recursionPlayer);
  renderInfoPanel(document.getElementById("recInfo"), {step:"Idle — choose n and press Run.", working:"Recursive calls will appear here as a call stack."});
}
function selectRecursionAlgo(id){ currentRecursionAlgo=id; renderRecursionModule(document.getElementById("content")); }
function drawCallstack(frames){
  const el = document.getElementById("callstackEl");
  if(!frames.length){ el.innerHTML = `<div class="empty-state">Call stack is empty</div>`; return; }
  el.innerHTML = frames.map(f=>`<div class="callstack-frame${f.returning?' returning':''}">${f.label}</div>`).join("");
}
function runRecursion(){
  const n = parseInt(document.getElementById("recVal").value || "5");
  if(n<0 || n>10){ toast("Please use n between 0 and 10"); return; }
  const steps = [];
  if(currentRecursionAlgo==="factorial"){
    const frames = [];
    function fact(k, depth){
      frames.push({label:`factorial(${k}) called`, returning:false});
      steps.push({frames:frames.slice(), info:{step:`Calling factorial(${k}).`, working: k<=1 ? "Base case reached." : `Will call factorial(${k-1}) and multiply by ${k}.`, pseudoKey:undefined}});
      if(k<=1){
        frames[frames.length-1] = {label:`factorial(${k}) = 1 (base case)`, returning:true};
        steps.push({frames:frames.slice(), info:{step:`Base case: factorial(${k}) = 1.`, working:"Returning 1 up the call stack."}});
        return 1;
      }
      const sub = fact(k-1, depth+1);
      const result = k*sub;
      frames[frames.length-1] = {label:`factorial(${k}) returns ${result}`, returning:true};
      steps.push({frames:frames.slice(), info:{step:`factorial(${k}) = ${k} × factorial(${k-1}) = ${result}.`, working:"Popping this frame off the call stack."}});
      frames.pop();
      return result;
    }
    fact(n,0);
  } else {
    const frames = [];
    function fib(k){
      frames.push({label:`fib(${k}) called`, returning:false});
      steps.push({frames:frames.slice(), info:{step:`Calling fib(${k}).`, working: k<=1 ? "Base case reached." : `Will call fib(${k-1}) and fib(${k-2}).`}});
      if(k<=1){
        frames[frames.length-1] = {label:`fib(${k}) = ${k}`, returning:true};
        steps.push({frames:frames.slice(), info:{step:`Base case: fib(${k}) = ${k}.`, working:"Returning up the call stack."}});
        frames.pop();
        return k;
      }
      const a = fib(k-1);
      const b = fib(k-2);
      const result = a+b;
      frames.push({label:`fib(${k}) returns ${result}`, returning:true});
      steps.push({frames:frames.slice(), info:{step:`fib(${k}) = fib(${k-1}) + fib(${k-2}) = ${a} + ${b} = ${result}.`, working:"Combining both subcalls' results."}});
      frames.pop();
      return result;
    }
    fib(Math.min(n,8));
  }
  recursionPlayer.load(steps);
  recursionPlayer.reset();
}

// =========================================================
// ===================== QUIZ MODULE =====================
// =========================================================
let quizIdx = 0, quizScore = 0, quizAnswered=false;
function renderQuizModule(content){
  quizIdx = 0; quizScore = 0;
  content.innerHTML = `
    ${vizHeader("Practice Quiz","Practice / Quiz","Quick multiple-choice checks across arrays, lists, trees and algorithms.")}
    <div id="quizArea"></div>
  `;
  renderQuizQuestion();
}
function renderQuizQuestion(){
  const area = document.getElementById("quizArea");
  if(quizIdx >= QUIZ_BANK.length){
    const best = Math.max(quizScore, parseInt(localStorage.getItem("dsa_quiz_score")||0));
    localStorage.setItem("dsa_quiz_score", best);
    area.innerHTML = `<div class="quiz-card">
      <h4>Quiz complete 🎉</h4>
      <p>You scored ${quizScore} / ${QUIZ_BANK.length}.</p>
      <button class="btn accent" onclick="renderQuizModule(document.getElementById('content'))">Try Again</button>
    </div>`;
    return;
  }
  quizAnswered = false;
  const q = QUIZ_BANK[quizIdx];
  area.innerHTML = `<div class="quiz-card">
    <div class="step-indicator" style="margin-bottom:8px;">Question ${quizIdx+1}/${QUIZ_BANK.length} · Score: ${quizScore}</div>
    <h4>${q.q}</h4>
    ${q.opts.map((o,i)=>`<button class="quiz-opt" id="qopt${i}" onclick="answerQuiz(${i})">${o}</button>`).join("")}
  </div>`;
}
function answerQuiz(i){
  if(quizAnswered) return;
  quizAnswered = true;
  const q = QUIZ_BANK[quizIdx];
  document.getElementById(`qopt${q.a}`).classList.add("correct");
  if(i!==q.a) document.getElementById(`qopt${i}`).classList.add("wrong");
  else quizScore++;
  setTimeout(()=>{ quizIdx++; renderQuizQuestion(); }, 1100);
}
