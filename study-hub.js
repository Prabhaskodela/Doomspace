// Private Doomspace study hub: planner, weekly timetable and notes are stored per user and workspace on this device.
const days=["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"];
const hours=Array.from({length:13},(_,i)=>i+8);
const node=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const uid=()=>globalThis.crypto?.randomUUID?.()||String(Date.now())+Math.random().toString(16).slice(2);
export function renderStudyHub({workspace,user,channels=[],activityItems=[],resourceItems=[],onOpenChannel,onOpenMemories,initialPage="overview"}){
 const key="doomspace:study-hub:"+user.id+":"+workspace.id;
 let stored={};try{stored=JSON.parse(localStorage.getItem(key)||"{}")||{};}catch{}
 const data={tasks:Array.isArray(stored.tasks)?stored.tasks:[],notes:Array.isArray(stored.notes)?stored.notes:[],timetable:stored.timetable||{}};
 const save=()=>{try{localStorage.setItem(key,JSON.stringify(data));}catch{}};
 const pages=[["overview","⌂","Home"],["planner","✓","Workbench"],["notes","▤","Knowledge"],["activity","◷","Connect"],["timetable","▦","Schedule"]];
 let page=pages.some(p=>p[0]===initialPage)?initialPage:"overview";const root=node("section","study-hub");const side=node("aside","study-hub-side");const nav=node("nav","study-hub-nav");const content=node("div","study-hub-content");
 const empty=(a,b)=>{const n=node("div","study-hub-empty");n.append(node("strong","",a),node("p","",b));return n;};
 const card=(cls)=>node("section","study-hub-card "+(cls||""));
 const go=(id)=>{page=id;render();};
 function render(){
  nav.replaceChildren();pages.forEach(([id,icon,label])=>{const b=node("button","study-hub-nav-item"+(page===id?" is-active":""));b.type="button";b.append(node("span","study-hub-nav-icon",icon),node("span","",label));b.addEventListener("click",()=>go(id));nav.append(b);});
  content.replaceChildren();const titles={overview:"Your space, at a glance",planner:"Workbench",timetable:"Your schedule",notes:"Knowledge",activity:"Connect"};
  const subs={overview:"A clear starting point for your projects, ideas, people and next steps.",planner:"Capture tasks, track deadlines and keep your next actions moving.",timetable:"Give your week a shape with a simple, editable schedule.",notes:"Keep useful notes and shared resources close at hand.",activity:"Pick up conversations and see what is happening across your spaces."};
  const head=node("header","study-hub-heading");const copy=node("div","");copy.append(node("p","study-hub-eyebrow","YOUR PERSONAL WORKSPACE"),node("h1","",titles[page]),node("p","study-hub-subtitle",subs[page]));head.append(copy);if(page==="overview")head.append(node("span","study-hub-date",new Date().toLocaleDateString([],{weekday:"long",month:"long",day:"numeric"})));content.append(head);
  if(page==="overview")overview();if(page==="planner")planner();if(page==="timetable")timetable();if(page==="notes")notes();if(page==="activity")activity();
 }
 function overview(){
  const pending=data.tasks.filter(t=>!t.done);
  const today=new Date();const date=today.toLocaleDateString([],{weekday:"long",month:"long",day:"numeric"});
  const first=(user.email||"").split("@")[0]||"there";const name=(user.user_metadata?.full_name||user.user_metadata?.name||first).split(/[ ._-]/)[0];
  const head=node("section","ds-home-hero");const top=node("div","ds-home-top");
  top.append(node("span","ds-home-kicker","YOUR SPACE · "+date.toUpperCase()),node("span","ds-home-live","● PERSONAL WORKSPACE"));
  head.append(top,node("h1","","Good to see you, "+name+"."),node("p","","A calmer place to think clearly, move your work forward and keep everything that matters connected."));
  const capture=node("form","ds-capture");const field=node("input","");field.placeholder="Capture an idea, task or next step…";field.maxLength=180;field.setAttribute("aria-label","Quick capture");const add=node("button","study-hub-primary","＋ Capture");add.type="submit";capture.append(field,add);capture.onsubmit=e=>{e.preventDefault();const title=field.value.trim();if(!title)return;data.tasks.unshift({id:uid(),title,subject:"",due:"",priority:"normal",done:false});save();render();};head.append(capture);content.append(head);
  const stats=node("div","ds-home-stats");[[pending.length,"Open tasks","circle-dot"],[pending.filter(t=>t.due&&t.due<today.toISOString().slice(0,10)).length,"Past due","alert-circle"],[data.tasks.length-pending.length,"Completed","check-circle"],[data.notes.length,"Saved notes","book-open"]].forEach(([v,l])=>{const c=node("div","ds-home-stat");c.append(node("strong","",String(v)),node("span","",l));stats.append(c);});content.append(stats);
  const grid=node("div","ds-home-grid");const work=card("ds-home-panel");const workHead=node("div","study-hub-card-head");workHead.append(node("div","",""),node("h2","","Your next steps"));const view=node("button","study-hub-text-button","Open Workbench →");view.type="button";view.onclick=()=>go("planner");workHead.append(view);work.append(workHead);
  if(!pending.length)work.append(empty("A fresh page","Capture a task or next step and it will show up here."));
  pending.slice().sort((a,b)=>(a.due||"9999").localeCompare(b.due||"9999")).slice(0,6).forEach(t=>{const r=node("div","ds-home-task");const check=node("input","");check.type="checkbox";check.checked=false;check.setAttribute("aria-label","Complete "+t.title);check.onchange=()=>{t.done=check.checked;save();render();};r.append(check,node("strong","",t.title),node("small","",t.due?new Date(t.due+"T12:00:00").toLocaleDateString([],{month:"short",day:"numeric"}):"Anytime"));work.append(r);});
  const right=node("div","ds-home-stack");const launch=card("ds-home-panel ds-home-launch");launch.append(node("p","study-hub-eyebrow","JUMP BACK IN"),node("h2","","Make room for momentum"),node("p","study-hub-muted","Pick up where you left off or create a fresh starting point."));const actions=node("div","ds-home-actions");[["planner","＋","New task"],["notes","✎","Write a note"],["timetable","◷","Plan time"],["activity","↗","Open conversations"]].forEach(([id,mark,label])=>{const b=node("button","ds-home-action");b.type="button";b.append(node("span","",mark),node("strong","",label));b.onclick=()=>go(id);actions.append(b);});launch.append(actions);right.append(launch);
  const spaces=card("ds-home-panel");spaces.append(node("div","study-hub-card-head","",""));spaces.append(node("h2","","Your spaces"),node("p","study-hub-muted","Your shared rooms and project conversations."));const links=node("div","ds-home-spaces");channels.slice(0,6).forEach((c,i)=>{const b=node("button","ds-home-space");b.type="button";b.append(node("span","ds-home-space-mark",String(i+1).padStart(2,"0")),node("strong","",c.name),node("span","","↗"));b.onclick=()=>onOpenChannel?.(c.id);links.append(b);});if(!channels.length)links.append(empty("Your spaces will appear here","Create or join a workspace to bring people and projects together."));spaces.append(links);right.append(spaces);grid.append(work,right);content.append(grid);
  const recent=card("ds-home-panel ds-home-recent");const rh=node("div","study-hub-card-head");rh.append(node("h2","","Recent activity"),node("span","study-hub-muted",activityItems.length?activityItems.length+" updates":"Your latest updates"));recent.append(rh);if(activityItems.length){activityItems.slice(0,5).forEach(a=>{const item=node("div","study-hub-feed-item");item.append(node("strong","",a.channelName||"Workspace"),node("p","",a.content||"A shared update"),node("small","",a.author||"Member"));recent.append(item);});}else recent.append(empty("Your activity starts here","Messages and shared updates from your spaces will appear here."));content.append(recent);
 } function taskRow(t){const r=node("div","study-hub-task-row"+(t.done?" is-done":""));const check=node("input","");check.type="checkbox";check.checked=t.done;check.setAttribute("aria-label","Mark task complete");check.onchange=()=>{t.done=check.checked;save();render();};const copy=node("div","study-hub-task-copy");copy.append(node("strong","",t.title),node("small","",[t.subject,t.due||"No due date",t.priority+" priority"].filter(Boolean).join(" · ")));const del=node("button","study-hub-icon-button","×");del.type="button";del.title="Delete task";del.onclick=()=>{data.tasks=data.tasks.filter(x=>x.id!==t.id);save();render();};r.append(check,copy,del);return r;}
 function planner(){
  const toolbar=node("div","ds-workbench-toolbar");
  const search=node("input","study-hub-search");search.placeholder="Search tasks and projects…";search.setAttribute("aria-label","Search tasks and projects");
  const filter=node("select","ds-workbench-filter");[["all","All tasks"],["open","To do"],["done","Completed"]].forEach(([v,l])=>{const o=node("option","",l);o.value=v;filter.append(o);});
  toolbar.append(search,filter);content.append(toolbar);
  const form=node("form","study-hub-form ds-workbench-form");
  const title=node("input","");title.placeholder="Add a task or next action";title.maxLength=120;title.required=true;
  const subject=node("input","");subject.placeholder="Project / area";subject.maxLength=80;
  const due=node("input","");due.type="date";due.setAttribute("aria-label","Due date");
  const priority=node("select","");[["normal","Normal"],["high","High priority"],["low","Low priority"]].forEach(([v,l])=>{const o=node("option","",l);o.value=v;priority.append(o);});
  const add=node("button","study-hub-primary","＋ Add task");add.type="submit";form.append(title,subject,due,priority,add);
  form.onsubmit=e=>{e.preventDefault();const value=title.value.trim();if(!value)return;data.tasks.unshift({id:uid(),title:value,subject:subject.value.trim(),due:due.value,priority:priority.value,done:false,createdAt:Date.now()});save();title.value="";subject.value="";due.value="";priority.value="normal";draw();};
  content.append(form);
  const summary=node("div","ds-workbench-summary");
  const list=card("study-hub-list-card ds-workbench-list");content.append(summary,list);
  const draw=()=>{
   const all=data.tasks;const open=all.filter(t=>!t.done);const completed=all.length-open.length;
   summary.replaceChildren(...[[open.length,"Open"],[all.filter(t=>!t.done&&t.due&&t.due<new Date().toISOString().slice(0,10)).length,"Overdue"],[completed,"Completed"]].map(([v,l])=>{const item=node("div","ds-workbench-metric");item.append(node("strong","",String(v)),node("span","",l));return item;}));
   const q=search.value.trim().toLowerCase();const mode=filter.value;
   const shown=all.filter(t=>(mode==="all"||(mode==="open"&&!t.done)||(mode==="done"&&t.done))&&[t.title,t.subject].join(" ").toLowerCase().includes(q)).slice().sort((a,b)=>Number(a.done)-Number(b.done)||(a.due||"9999").localeCompare(b.due||"9999"));
   list.replaceChildren(node("h2","","Tasks · "+shown.length));
   if(!shown.length)list.append(empty(q?"No matching tasks":"Nothing in this view",q?"Try a different search or filter.":"Add your first next action above."));
   shown.forEach(t=>{
    const r=node("div","study-hub-task-row ds-workbench-task"+(t.done?" is-done":""));
    const check=node("input","");check.type="checkbox";check.checked=!!t.done;check.setAttribute("aria-label",(t.done?"Reopen ":"Complete ")+t.title);check.onchange=()=>{t.done=check.checked;t.completedAt=t.done?Date.now():null;save();draw();};
    const copy=node("div","study-hub-task-copy");copy.append(node("strong","",t.title),node("small","",[t.subject||"No project",t.due?(t.due<new Date().toISOString().slice(0,10)&&!t.done?"Overdue · ":"Due · ")+new Date(t.due+"T12:00:00").toLocaleDateString([],{month:"short",day:"numeric"}):"No due date",t.priority==="high"?"High priority":t.priority==="low"?"Low priority":"Normal"].join(" · ")));
    const actions=node("div","ds-workbench-task-actions");
    const edit=node("button","study-hub-icon-button","✎");edit.type="button";edit.title="Edit task";edit.setAttribute("aria-label","Edit "+t.title);edit.onclick=()=>{const next=prompt("Task name:",t.title);if(next===null)return;if(!next.trim()){toast("Task name cannot be empty.");return;}const project=prompt("Project or area:",t.subject||"");if(project===null)return;t.title=next.trim().slice(0,120);t.subject=project.trim().slice(0,80);save();draw();};
    const del=node("button","study-hub-icon-button","×");del.type="button";del.title="Delete task";del.setAttribute("aria-label","Delete "+t.title);del.onclick=()=>{if(confirm("Delete this task?")){data.tasks=data.tasks.filter(x=>x.id!==t.id);save();draw();}};
    actions.append(edit,del);r.append(check,copy,actions);list.append(r);
   });
  };
  search.oninput=draw;filter.onchange=draw;draw();
 } function timetable(){
  const bar=node("div","study-hub-timetable-actions");bar.append(node("p","study-hub-muted","Select a time slot to add or edit an event. Your schedule is private and saved on this device."));const clear=node("button","study-hub-text-button","Clear timetable");clear.type="button";clear.onclick=()=>{if(confirm("Clear your entire timetable?")){data.timetable={};save();render();}};bar.append(clear);content.append(bar);
  const wrap=node("div","study-hub-table-wrap");const table=node("table","study-hub-timetable");const head=node("thead","");const hr=node("tr","");["Time",...days].forEach(d=>hr.append(node("th","",d)));head.append(hr);table.append(head);const body=node("tbody","");
  hours.forEach(h=>{const tr=node("tr","");tr.append(node("th","study-hub-time",String(h).padStart(2,"0")+":00"));days.forEach(d=>{const td=node("td","");const id=d+"-"+h;const entry=data.timetable[id];const b=node("button","study-hub-period"+(entry?" has-class":""));b.type="button";if(entry)b.append(node("strong","",entry.subject),node("small","",entry.room||""));else b.append(node("span","study-hub-add-period","+"));b.onclick=()=>{const old=data.timetable[id]||{};const name=prompt("Event or focus block:",old.subject||"");if(name===null)return;if(!name.trim())delete data.timetable[id];else{const room=prompt("Location or short note (optional):",old.room||"");if(room===null)return;data.timetable[id]={subject:name.trim().slice(0,60),room:room.trim().slice(0,60)};}save();render();};td.append(b);tr.append(td);});body.append(tr);});table.append(body);wrap.append(table);content.append(wrap);
 }
 function notes(){
  const form=node("form","study-hub-note-form ds-knowledge-form");
  const title=node("input","");title.placeholder="Give this note a clear title";title.maxLength=120;title.required=true;
  const subject=node("input","");subject.placeholder="Collection or topic (optional)";subject.maxLength=80;
  const kind=node("select","");[["note","Note"],["idea","Idea"],["meeting","Meeting"],["reference","Reference"]].forEach(([v,l])=>{const o=node("option","",l);o.value=v;kind.append(o);});
  const tags=node("input","");tags.placeholder="Tags, separated by commas";tags.maxLength=160;
  const body=node("textarea","");body.placeholder="Capture the useful details, thoughts, links or decisions…";body.rows=5;body.required=true;
  const add=node("button","study-hub-primary","＋ Save to Knowledge");add.type="submit";form.append(title,subject,kind,tags,body,add);
  form.onsubmit=e=>{e.preventDefault();const text=body.value.trim();if(!title.value.trim()||!text)return;data.notes.unshift({id:uid(),title:title.value.trim(),subject:subject.value.trim(),kind:kind.value,tags:tags.value.split(",").map(x=>x.trim()).filter(Boolean).slice(0,10),body:text,created:Date.now(),updated:Date.now(),pinned:false});save();form.reset();draw();};
  content.append(form);
  const tools=node("div","ds-knowledge-tools");const search=node("input","study-hub-search");search.placeholder="Search titles, tags and note content…";search.setAttribute("aria-label","Search knowledge");const filter=node("select","ds-workbench-filter");[["all","All types"],["note","Notes"],["idea","Ideas"],["meeting","Meetings"],["reference","References"]].forEach(([v,l])=>{const o=node("option","",l);o.value=v;filter.append(o);});tools.append(search,filter);
  const memoriesButton=node("button","study-hub-text-button","Open shared memories →");memoriesButton.type="button";memoriesButton.onclick=()=>onOpenMemories?.();tools.append(memoriesButton);content.append(tools);
  const meta=node("div","ds-knowledge-meta");const list=node("div","study-hub-notes-grid");content.append(meta,list);
  const draw=()=>{
   list.replaceChildren();const q=search.value.trim().toLowerCase();const mode=filter.value;
   const rows=data.notes.filter(n=>(mode==="all"||(n.kind||"note")===mode)&&[n.title,n.subject,n.body,(n.tags||[]).join(" ")].join(" ").toLowerCase().includes(q)).sort((a,b)=>Number(!!b.pinned)-Number(!!a.pinned)||(b.updated||0)-(a.updated||0));
   meta.textContent=rows.length+" saved item"+(rows.length===1?"":"s")+" · "+data.notes.filter(n=>n.pinned).length+" pinned";
   rows.forEach(n=>{
    const c=card("study-hub-note ds-knowledge-card");const head=node("div","study-hub-note-head");head.append(node("h3","",n.title),node("span","study-hub-note-subject",(n.kind||"note").toUpperCase()));c.append(head);
    if(n.subject)c.append(node("p","ds-knowledge-collection",n.subject));
    c.append(node("p","study-hub-note-body",n.body));
    if(n.tags?.length){const tagrow=node("div","ds-knowledge-tags");n.tags.forEach(tag=>tagrow.append(node("span","ds-knowledge-tag","#"+tag)));c.append(tagrow);}
    const foot=node("div","ds-knowledge-foot");foot.append(node("small","",n.updated?"Updated "+new Date(n.updated).toLocaleDateString([],{month:"short",day:"numeric"}):"Saved note"));
    const actions=node("div","study-hub-note-actions");
    const pin=node("button","study-hub-text-button",n.pinned?"Unpin":"Pin");pin.type="button";pin.onclick=()=>{n.pinned=!n.pinned;save();draw();};
    const copy=node("button","study-hub-text-button","Copy");copy.type="button";copy.onclick=async()=>{try{await navigator.clipboard.writeText(n.body);toast("Note copied.");}catch{toast("Clipboard access is unavailable in this browser.");}};
    const edit=node("button","study-hub-text-button","Edit");edit.type="button";edit.onclick=()=>{const nextTitle=prompt("Note title:",n.title);if(nextTitle===null)return;if(!nextTitle.trim()){toast("A note needs a title.");return;}const nextBody=prompt("Note content:",n.body);if(nextBody===null)return;if(!nextBody.trim()){toast("Note content cannot be empty.");return;}n.title=nextTitle.trim().slice(0,120);n.body=nextBody.trim();n.updated=Date.now();save();draw();};
    const del=node("button","study-hub-text-button is-danger","Delete");del.type="button";del.onclick=()=>{if(confirm("Delete this saved item?")){data.notes=data.notes.filter(x=>x.id!==n.id);save();draw();}};
    actions.append(pin,copy,edit,del);foot.append(actions);c.append(foot);list.append(c);
   });
   if(!rows.length)list.append(empty(q?"No matching knowledge":"Your knowledge starts here",q?"Try another search or type filter.":"Save notes, ideas, meeting outcomes and useful references above."));
  };
  search.oninput=draw;filter.onchange=draw;draw();resources();
 } function resources(){const heading=node("div","study-hub-section-heading");heading.append(node("h2","","Shared resources"),node("p","study-hub-muted","Files and channels shared across this workspace."));content.append(heading);const grid=node("div","study-hub-resource-grid");resourceItems.forEach((f,i)=>{const item=card("study-hub-resource-card");item.append(node("span","study-hub-resource-index","FILE"),node("h3","",f.name||"Shared resource"),node("p","study-hub-muted",(f.channelName||"Workspace")+" · "+(f.createdAt?new Date(f.createdAt).toLocaleDateString(): "Shared file")));const b=node("button","study-hub-primary","Open space");b.type="button";b.onclick=()=>onOpenChannel?.(f.channelId);item.append(b);grid.append(item);});channels.forEach((c,i)=>{const item=card("study-hub-resource-card");item.append(node("span","study-hub-resource-index",String(i+1).padStart(2,"0")),node("h3","",c.name),node("p","study-hub-muted","Open the shared library and conversations for this space."));const b=node("button","study-hub-primary","Open space");b.type="button";b.onclick=()=>onOpenChannel?.(c.id);item.append(b);grid.append(item);});if(!channels.length)grid.append(empty("No shared resources yet","Shared files and channels will appear here."));content.append(grid);}
 function activity(){const list=node("div","study-hub-activity-list");list.append(node("p","study-hub-muted","Latest messages from your shared spaces."));activityItems.slice(0,30).forEach(a=>{const item=node("div","study-hub-activity-item");item.append(node("span","study-hub-activity-mark","✦"),node("strong","",a.channelName||"Class channel"),node("small","",a.author||"Class member"),node("p","",a.content||""));item.onclick=()=>onOpenChannel?.(a.channelId);item.tabIndex=0;item.setAttribute("role","button");item.onkeydown=e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();item.click();}};list.append(item);});channels.forEach((c,i)=>{const b=node("button","study-hub-activity-item");b.type="button";b.append(node("span","study-hub-activity-mark",String(i+1).padStart(2,"0")),node("strong","",c.name),node("small","","Open channel →"));b.onclick=()=>onOpenChannel?.(c.id);list.append(b);});content.append(list);}
 side.append(node("div","study-hub-brand","✦  Doomspace"),nav);const tip=node("div","study-hub-side-tip");tip.append(node("strong","","Make space for what matters"),node("p","","Keep your work, knowledge and conversations moving in one place."));side.append(tip);const shell=node("div","study-hub-shell");shell.append(side,content);root.append(shell);render();return root;
}
