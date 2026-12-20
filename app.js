"use strict";
const drops = [
  {gate:"Library gate", time:"12:45 pm", cutoff:"12:20 pm", peers:3},
  {gate:"Hostel gate", time:"1:15 pm", cutoff:"12:50 pm", peers:1}
];
const meals = [
  {name:"Paneer tikka bowl", detail:"Charred paneer, saffron rice & mint chutney", price:99, icon:"◒"},
  {name:"Chole rice bowl", detail:"Chickpeas, basmati rice & pickled onion", price:85, icon:"◉"}
];
const sharedFee = 8, soloFee = 30, minimum = 4;
const key = "gateplate.pass.v1";
const $ = id => document.getElementById(id);
let selectedDrop = 0, selectedMeal = 0, pass = null;
const stages = {
  reserved:["Meal reserved","Your reservation counts toward the four meals needed. Advance to the cutoff to see whether the kitchen can confirm the batch."],
  confirmed:["Batch confirmed","The kitchen has four labelled meals to prepare. One rider will take the batch to your gate."],
  arrived:["Ready at the gate","Match your pickup code to the label on your meal. Mark it collected after the handoff."],
  collected:["Lunch collected","Your gate pickup is complete."],
  expired:["Drop closed","Too few students reserved by cutoff. Your reservation expired and you owe ₹0."],
  cancelled:["Reservation cancelled","You released your place before cutoff. You owe ₹0."]
};
let canPersist = true;
function readPass() {
  if (!canPersist) return pass;
  let raw;
  try { raw = localStorage.getItem(key); }
  catch { canPersist = false; return pass; }
  try {
    const saved = JSON.parse(raw);
    if (saved && Number.isInteger(saved.drop) && drops[saved.drop] &&
        Number.isInteger(saved.meal) && meals[saved.meal] &&
        typeof saved.stage === "string" && Object.hasOwn(stages, saved.stage) &&
        typeof saved.code === "string" && /^[1-9][0-9]{3}$/.test(saved.code)) return saved;
  } catch {}
  return null;
}
pass = readPass();
function updatePass(change) {
  const update = () => {
    pass = readPass();
    const view = change();
    try { if (canPersist) localStorage.setItem(key, JSON.stringify(pass)); }
    catch { canPersist = false; }
    show(view);
  };
  if (canPersist && navigator.locks) return navigator.locks.request(key, update);
  update();
}
window.addEventListener("storage", event => {
  if (event.key !== key && event.key !== null) return;
  pass = readPass();
  show($("board").hidden ? "pass" : "board", false);
});
function active(){return pass && ["reserved","confirmed","arrived"].includes(pass.stage)}
function row(label,value,cls=""){return '<div class="row '+cls+'"><span>'+label+'</span><b>'+value+'</b></div>'}
function head(label,ref){return '<div class="ticketHead"><span class="eyebrow">'+label+'</span><span>'+ref+'</span></div>'}
function meter(count){return '<div class="meter" aria-hidden="true"><i style="width:'+Math.min(100,count/minimum*100)+'%"></i></div><span class="caption">'+count+' of '+minimum+' meals reserved</span>'}
function show(view,scroll=true){
  const isBoard=view==="board";
  $("board").hidden=!isBoard; $("pass").hidden=isBoard;
  $("browse").classList.toggle("active",isBoard); $("passTab").classList.toggle("active",!isBoard);
  $(isBoard ? "browse" : "passTab").setAttribute("aria-current","page");
  $(isBoard ? "passTab" : "browse").removeAttribute("aria-current");
  if(isBoard) renderBoard(); else renderPass();
  if(scroll){window.scrollTo({top:0,behavior:"instant"}); if(!isBoard)$("pass").focus({preventScroll:true})}
}
function renderBoard(){
  const drop=drops[selectedDrop], meal=meals[selectedMeal], locked=active();
  $("windows").innerHTML=drops.map((d,i)=>'<button class="window" data-drop="'+i+'" aria-pressed="'+(i===selectedDrop)+'"><i class="radio"></i><strong>'+d.time+'</strong><small>'+d.gate+'</small><b>'+ (d.peers+(locked && pass.drop===i?1:0))+' / 4 reserved</b></button>').join("");
  $("meals").innerHTML=meals.map((m,i)=>'<button class="meal" data-meal="'+i+'" aria-pressed="'+(i===selectedMeal)+'"><span class="mealIcon" aria-hidden="true">'+m.icon+'</span><span class="mealText"><strong>'+m.name+'</strong><small>'+m.detail+'</small></span><b>₹'+m.price+'</b></button>').join("");
  $("quote").innerHTML=head("YOUR DROP ESTIMATE","GP / 0"+(selectedDrop+1))+'<div class="ticketBody"><h3>'+drop.gate+'</h3><span class="caption">'+drop.time+' pickup · Closes '+drop.cutoff+'</span>'+meter(drop.peers+(locked && pass.drop===selectedDrop?1:0))+'<hr class="tear">'+row(meal.name,"₹"+meal.price)+row("Shared delivery","₹"+sharedFee)+row("Total if confirmed","₹"+(meal.price+sharedFee),"total")+'<div class="saving">₹'+(soloFee-sharedFee)+' less than the ₹'+(meal.price+soloFee)+' solo example</div><button id="reserve" class="cta">'+(locked?"View active pass":"Reserve this meal")+'</button><p class="fine">'+(locked?"Finish your current pickup before reserving another.":"Four meals unlock the drop. If it falls short, you pay ₹0.")+'</p></div>';
  $("reserve").onclick=()=>updatePass(()=>{
    if(!active()) pass={drop:selectedDrop,meal:selectedMeal,stage:"reserved",code:String(1000+Math.floor(Math.random()*9000))};
    return "pass";
  });
}
function renderPass(){
  const area=$("pass");
  if(!pass){area.innerHTML='<div class="passLayout"><div class="eyebrow muted">MY PASS</div><h1>Your lunch pass</h1><p>Reserve a meal to get a pickup pass.</p><button class="cta" id="back">Browse lunch drops</button></div>'; $("back").onclick=()=>show("board");return}
  const d=drops[pass.drop], m=meals[pass.meal], s=pass.stage;
  const actions={reserved:"Advance to cutoff",confirmed:"Simulate arrival",arrived:"Mark meal collected",collected:"Start another demo",expired:"Try another drop",cancelled:"Browse lunch drops"};
  const failed=s==="expired"||s==="cancelled";
  area.innerHTML='<div class="passLayout"><div class="eyebrow muted">MY PICKUP PASS</div><h1>'+stages[s][0]+'</h1><p>'+stages[s][1]+'</p><div class="ticket">'+head("GATEPLATE PICKUP","GP / 0"+(pass.drop+1))+'<div class="ticketBody"><h3>'+d.gate+'</h3><div class="caption">'+d.time+' · Quad Kitchen</div><hr class="tear">'+row("One meal",m.name)+row(s==="reserved"?"Total if confirmed":"Demo total",failed?"₹0":"₹"+(m.price+sharedFee))+(s==="reserved"?meter(d.peers+1):"")+(s==="arrived"?'<hr class="tear"><div class="eyebrow muted">YOUR PICKUP CODE</div><div class="code">'+pass.code+'</div>':"")+'<button id="advance" class="cta">'+actions[s]+'</button>'+(s==="reserved"?'<button id="cancel" class="secondary">Cancel reservation</button>':"")+'</div></div></div>';
  const displayedCode=pass.code;
  function stillCurrent(){return pass && pass.code===displayedCode && pass.stage===s && drops[pass.drop]===d && meals[pass.meal]===m}
  $("advance").onclick=()=>updatePass(()=>{
    if(!stillCurrent()) return "pass";
    if(!active()){pass=null;return "board"}
    if(s==="reserved") pass.stage=d.peers+1>=minimum?"confirmed":"expired";
    else pass.stage=s==="confirmed"?"arrived":"collected";
    return "pass";
  });
  if($("cancel"))$("cancel").onclick=()=>updatePass(()=>{
    if(stillCurrent()) pass.stage="cancelled";
    return "pass";
  });
}
for(const [id,attribute] of [["windows","drop"],["meals","meal"]]){
  $(id).onclick=e=>{const button=e.target.closest("button");if(!button)return;
    const value=Number(button.dataset[attribute]);
    if(attribute==="drop")selectedDrop=value;else selectedMeal=value;
    renderBoard();$(id).querySelector('[aria-pressed="true"]').focus({preventScroll:true});
  };
}
$("browse").onclick=()=>show("board");$("passTab").onclick=()=>show("pass");
document.querySelector(".brand").onclick=e=>{e.preventDefault();show("board")};
$("help").onclick=()=>$("info").showModal();
show(active()?"pass":"board",false);
