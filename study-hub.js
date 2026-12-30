// Private Doomspace personal workspace: planner, weekly timetable, agenda and notes use a local cache with private cloud sync.
const days=["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"];
const hours=Array.from({length:13},(_,i)=>i+8);
const node=(tag,cls,text)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;};
const uid=()=>globalThis.crypto?.randomUUID?.()||String(Date.now())+Math.random().toString(16).slice(2);
export function renderStudyHub({workspace,user,channels=[],activityItems=[],resourceItems=[],onOpenChannel,onOpenMemories,onDataChange,initialPage="overview"}){
 const key="doomspace:study-hub:"+user.id+":"+workspace.id;
 let stored={};try{stored=JSON.parse(localStorage.getItem(key)||"{}")||{};}catch{}
 const data={tasks:Array.isArray(stored.tasks)?stored.tasks:[],notes:Array.isArray(stored.notes)?stored.notes:[],timetable:stored.timetable||{},events:Array.isArray(stored.events)?stored.events:[],deleted:stored.deleted&&typeof stored.deleted==="object"?stored.deleted:{tasks:[],notes:[],events:[]},timetableUpdatedAt:Number(stored.timetableUpdatedAt)||0};
 const dashboardKey=key+":dashboard";
 let dashboardPrefs={metrics:true,nextSteps:true,shortcuts:true,pinned:true,recent:true};
 try{const saved=JSON.parse(localStorage.getItem(dashboardKey)||"null");if(saved&&typeof saved==="object")dashboardPrefs={...dashboardPrefs,...saved};}catch{}
 const setDashboardPref=(name,value)=>{dashboardPrefs[name]=!!value;try{localStorage.setItem(dashboardKey,JSON.stringify(dashboardPrefs));}catch{}render();};
 const markDeleted=(kind,id)=>{const rows=Array.isArray(data.deleted[kind])?data.deleted[kind]:[];data.deleted[kind]=[...rows.filter(x=>x.id!==id),{id,deletedAt:Date.now()}].slice(-2000);};
 const save=()=>{try{localStorage.setItem(key,JSON.stringify(data));}catch{}try{onDataChange?.(JSON.parse(JSON.stringify(data)));}catch(error){console.warn("Cloud sync callback failed:",error);}};
 const pages=[["overview","⌂","Home"],["planner","✓","Workbench"],["notes","▤","Knowledge"],["activity","◷","Connect"],["timetable","▦","Schedule"]];
 let page=pages.some(p=>p[0]===initialPage)?initialPage:"overview";const root=node("section","study-hub");const content=node("div","study-hub-content");
 const empty=(a,b)=>{const n=node("div","study-hub-empty");n.append(node("strong","",a),node("p","",b));return n;};
 const card=(cls)=>node("section","study-hub-card "+(cls||""));
 const go=(id)=>{page=id;render();};
 function render(){
  content.replaceChildren();const titles={overview:"Your space, at a glance",planner:"Workbench",timetable:"Your schedule",notes:"Knowledge",activity:"Connect"};
  const subs={overview:"A clear starting point for your projects, ideas, people and next steps.",planner:"Capture tasks, track deadlines and keep your next actions moving.",timetable:"Give your week a shape with a simple, editable schedule.",notes:"Keep useful notes and shared resources close at hand.",activity:"Pick up conversations and see what is happening across your spaces."};
  const head=node("header","study-hub-heading");const copy=node("div","");copy.append(node("p","study-hub-eyebrow","YOUR PERSONAL WORKSPACE"),node("h1","",titles[page]),node("p","study-hub-subtitle",subs[page]));head.append(copy);if(page==="overview")head.append(node("span","study-hub-date",new Date().toLocaleDateString([],{weekday:"long",month:"long",day:"numeric"})));content.append(head);
  if(page==="overview")overview();if(page==="planner")planner();if(page==="timetable")timetable();if(page==="notes")notes();if(page==="activity")activity();
 }
 function overview(){
  const now=new Date(), pad=n=>String(n).padStart(2,"0");
  const localDate=d=>d.getFullYear()+"-"+pad(d.getMonth()+1)+"-"+pad(d.getDate());
  const todayKey=localDate(now), pending=data.tasks.filter(t=>!t.done);
  const overdue=pending.filter(t=>t.due&&t.due<todayKey), dueToday=pending.filter(t=>t.due===todayKey);
  const first=(user.email||"").split("@")[0]||"there";
  const rawName=user.user_metadata?.full_name||user.user_metadata?.name||first;
  const name=String(rawName).trim().split(/[ ._-]/)[0]||"there";
  const date=now.toLocaleDateString([],{weekday:"long",month:"long",day:"numeric"});
  const hero=node("section","ds-home-hero ds-home-hero-v2");
  const mast=node("div","ds-home-masthead");
  mast.append(node("span","ds-home-kicker","DOOMSPACE  /  PERSONAL WORKSPACE"),node("span","ds-home-date",date));
  const intro=node("div","ds-home-intro");
  intro.append(node("span","ds-home-overline","YOUR SPACE. YOUR PACE."),node("h1","","Welcome back, "+name+"."),node("p","","A calmer place to think clearly, keep your momentum and make today count."));
  const signal=node("div","ds-home-signal");
  const signalTop=node("div","ds-home-signal-top");
  signalTop.append(node("span","","TODAY'S BRIEFING"),node("span","ds-home-signal-mark","✦"));
  const message=overdue.length?overdue.length+" overdue "+(overdue.length===1?"task needs":"tasks need")+" your attention. Start with the most important one.":dueToday.length?dueToday.length+" "+(dueToday.length===1?"task is":"tasks are")+" due today. Give one a focused start.":pending.length?pending.length+" open "+(pending.length===1?"task is":"tasks are")+" on your list. Pick a meaningful next step.":"Nothing urgent is waiting. This is a good moment to plan, create or focus.";
  signal.append(signalTop,node("strong","",message),node("small","","A little progress, made consistently, adds up."));
  hero.append(mast,intro,signal);
  const capture=node("form","ds-capture ds-home-capture-v2");
  const capLabel=node("label","ds-home-capture-label","QUICK CAPTURE");
  const field=node("input","");field.placeholder="What do you want to get done?";field.maxLength=120;field.setAttribute("aria-label","Quick-add a task");
  const add=node("button","study-hub-primary","＋ Add to Workbench");add.type="submit";capture.append(capLabel,field,add);
  capture.onsubmit=e=>{e.preventDefault();let title=field.value.trim();if(!title)return;let due="";if(/\btoday\b/i.test(title))due=localDate(now);else if(/\btomorrow\b/i.test(title)){const d=new Date(now);d.setDate(d.getDate()+1);due=localDate(d);}const priority=/\b(urgent|asap|high priority)\b/i.test(title)?"high":"normal";title=title.replace(/\b(today|tomorrow|high priority|urgent|asap)\b/gi,"").replace(/\s+/g," ").trim();if(!title){toast("Add a task description first.");return;}data.tasks.unshift({id:uid(),title,subject:"",due,priority,done:false,createdAt:Date.now(),updatedAt:Date.now()});save();render();};
  hero.append(capture);content.append(hero);
  const metrics=node("div","ds-home-stats ds-home-stats-v2");
  [[pending.length,"In progress","↗"],[overdue.length,"Need attention","!"],[data.tasks.length-pending.length,"Completed","✓"],[data.notes.length,"In Knowledge","▤"]].forEach(([value,label,mark])=>{const tile=node("article","ds-home-stat ds-home-stat-v2");tile.append(node("span","ds-home-metric-mark",mark),node("strong","",String(value)),node("small","",label));metrics.append(tile);});
  metrics.hidden=!dashboardPrefs.metrics;
  content.append(metrics);
  const customizeBar=node("div","ds-home-customize-bar");
  const customizeButton=node("button","ds-home-customize-button","⚙  Customize Home");
  customizeButton.type="button";customizeButton.setAttribute("aria-expanded","false");
  const customizePanel=node("div","ds-home-customize-panel");customizePanel.hidden=true;
  customizeButton.onclick=()=>{customizePanel.hidden=!customizePanel.hidden;customizeButton.setAttribute("aria-expanded",String(!customizePanel.hidden));};
  customizeBar.append(customizeButton,customizePanel);
  [["metrics","Progress overview"],["nextSteps","Next steps"],["shortcuts","Quick actions"],["pinned","Pinned knowledge"],["recent","Recent activity"]].forEach(([id,label])=>{
   const wrap=node("label","ds-home-customize-option");const check=node("input","");check.type="checkbox";check.checked=dashboardPrefs[id];check.onchange=()=>setDashboardPref(id,check.checked);wrap.append(check,node("span","",label));customizePanel.append(wrap);
  });
  content.append(customizeBar);
  const sectionTitle=(eyebrow,title,action,fn)=>{const bar=node("div","ds-home-section-head");const copy=node("div","");copy.append(node("span","ds-home-section-kicker",eyebrow),node("h2","",title));bar.append(copy);if(action){const b=node("button","ds-home-section-link",action);b.type="button";b.onclick=fn;bar.append(b);}return bar;};
  const layout=node("div","ds-home-layout-v2");
  const focus=card("ds-home-panel ds-home-focus-v2");
  focus.append(sectionTitle("KEEP YOUR MOMENTUM","Your next steps","View Workbench →",()=>go("planner")));
  focus.hidden=!dashboardPrefs.nextSteps;
  const sorted=pending.slice().sort((a,b)=>(a.due||"9999").localeCompare(b.due||"9999")).slice(0,5);
  if(!sorted.length)focus.append(empty("Room to breathe","Your task list is clear. Capture a next step above whenever you're ready."));
  sorted.forEach((t,i)=>{const row=node("div","ds-home-task ds-home-task-v2");row.append(node("span","ds-home-task-index",String(i+1).padStart(2,"0")),node("strong","",t.title),node("small","",t.due?(t.due<todayKey?"Overdue · ":"Due · ")+new Date(t.due+"T12:00:00").toLocaleDateString([],{month:"short",day:"numeric"}):"No date"));focus.append(row);});
  const side=node("div","ds-home-side-v2");
  const shortcuts=card("ds-home-panel ds-home-shortcuts-v2");
  shortcuts.append(sectionTitle("QUICK ACTIONS","Your tools"));
  const actions=node("div","ds-home-actions ds-home-actions-v2");
  [["planner","＋","Add a task","Keep work moving"],["notes","✎","Write a note","Save a useful thought"],["timetable","◷","Plan your time","Make room to focus"],["activity","↗","Open Connect","Pick up a conversation"]].forEach(([id,mark,label,sub])=>{const b=node("button","ds-home-action ds-home-action-v2");b.type="button";const icon=node("span","ds-home-action-icon",mark),copy=node("span","ds-home-action-copy");copy.append(node("strong","",label),node("small","",sub));b.append(icon,copy,node("span","ds-home-action-arrow","↗"));b.onclick=()=>go(id);actions.append(b);});
  shortcuts.append(actions);shortcuts.hidden=!dashboardPrefs.shortcuts;side.append(shortcuts);
  const pinned=data.notes.filter(n=>n.pinned).slice(0,3);
  if(pinned.length){const pins=card("ds-home-panel ds-home-pinned ds-home-pinned-v2");pins.append(sectionTitle("QUICK REFERENCE","Pinned knowledge","Open Knowledge →",()=>go("notes")));pinned.forEach(n=>{const b=node("button","ds-home-pin",n.title||"Untitled note");b.type="button";b.onclick=()=>go("notes");pins.append(b);});pins.hidden=!dashboardPrefs.pinned;side.append(pins);}
  layout.append(focus,side);content.append(layout);
  const recent=card("ds-home-panel ds-home-recent ds-home-recent-v2");recent.append(sectionTitle("FROM YOUR WORKSPACE","Recent activity","Open Connect →",()=>go("activity")));
  if(activityItems.length){activityItems.slice(0,4).forEach(a=>{const item=node("div","study-hub-feed-item");const meta=node("div","ds-home-activity-meta");meta.append(node("strong","",a.channelName||"Workspace"),node("small","",a.author||"Member"));item.append(meta,node("p","",a.content||"A shared update"));recent.append(item);});}
  else recent.append(empty("Your space is just getting started","Messages and shared updates from your workspace will show up here."));
  recent.hidden=!dashboardPrefs.recent;
  content.append(recent);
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
  form.onsubmit=e=>{e.preventDefault();const value=title.value.trim();if(!value)return;data.tasks.unshift({id:uid(),title:value,subject:subject.value.trim(),due:due.value,priority:priority.value,done:false,createdAt:Date.now(),updatedAt:Date.now()});save();title.value="";subject.value="";due.value="";priority.value="normal";draw();};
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
    const check=node("input","");check.type="checkbox";check.checked=!!t.done;check.setAttribute("aria-label",(t.done?"Reopen ":"Complete ")+t.title);check.onchange=()=>{t.done=check.checked;t.completedAt=t.done?Date.now():null;t.updatedAt=Date.now();save();draw();};
    const copy=node("div","study-hub-task-copy");copy.append(node("strong","",t.title),node("small","",[t.subject||"No project",t.due?(t.due<new Date().toISOString().slice(0,10)&&!t.done?"Overdue · ":"Due · ")+new Date(t.due+"T12:00:00").toLocaleDateString([],{month:"short",day:"numeric"}):"No due date",t.priority==="high"?"High priority":t.priority==="low"?"Low priority":"Normal"].join(" · ")));
    const actions=node("div","ds-workbench-task-actions");
    const edit=node("button","study-hub-icon-button","✎");edit.type="button";edit.title="Edit task";edit.setAttribute("aria-label","Edit "+t.title);edit.onclick=()=>{const next=prompt("Task name:",t.title);if(next===null)return;if(!next.trim()){toast("Task name cannot be empty.");return;}const project=prompt("Project or area:",t.subject||"");if(project===null)return;const due=prompt("Due date (YYYY-MM-DD, blank for none):",t.due||"");if(due===null)return;const normalizedDue=due.trim();if(normalizedDue&&!/^\d{4}-\d{2}-\d{2}$/.test(normalizedDue)){toast("Use a date in YYYY-MM-DD format.");return;}const priority=prompt("Priority: high, normal or low",t.priority||"normal");if(priority===null)return;const normalizedPriority=priority.trim().toLowerCase();if(!["high","normal","low"].includes(normalizedPriority)){toast("Priority must be high, normal or low.");return;}t.title=next.trim().slice(0,120);t.subject=project.trim().slice(0,80);t.due=normalizedDue;t.priority=normalizedPriority;t.updatedAt=Date.now();save();draw();};
    const del=node("button","study-hub-icon-button","×");del.type="button";del.title="Delete task";del.setAttribute("aria-label","Delete "+t.title);del.onclick=()=>{if(confirm("Delete this task?")){markDeleted("tasks",t.id);data.tasks=data.tasks.filter(x=>x.id!==t.id);save();draw();}};
    actions.append(edit,del);r.append(check,copy,actions);list.append(r);
   });
  };
  search.oninput=draw;filter.onchange=draw;draw();
 } function timetable(){
  const intro=node("div","ds-schedule-intro");intro.append(node("div","",""),node("p","study-hub-muted","Plan appointments, reminders and focus time in one private agenda. Your existing weekly timetable remains below."));content.append(intro);
  const form=node("form","ds-schedule-form");
  const title=node("input","");title.placeholder="What needs a place in your day?";title.maxLength=120;title.required=true;
  const date=node("input","");date.type="date";date.required=true;date.value=new Date().toISOString().slice(0,10);
  const time=node("input","");time.type="time";time.setAttribute("aria-label","Start time");
  const kind=node("select","");[["event","Event"],["focus","Focus time"],["reminder","Reminder"]].forEach(([v,l])=>{const o=node("option","",l);o.value=v;kind.append(o);});
  const note=node("input","");note.placeholder="Short note (optional)";note.maxLength=180;
  const add=node("button","study-hub-primary","＋ Add to agenda");add.type="submit";form.append(title,date,time,kind,note,add);
  form.onsubmit=e=>{e.preventDefault();if(!title.value.trim()||!date.value)return;data.events.unshift({id:uid(),title:title.value.trim(),date:date.value,time:time.value,kind:kind.value,note:note.value.trim(),done:false,createdAt:Date.now(),updatedAt:Date.now()});save();title.value="";time.value="";note.value="";drawAgenda();};
  content.append(form);
  const agenda=card("ds-schedule-agenda");const agendaHead=node("div","study-hub-card-head");agendaHead.append(node("h2","","Your agenda"),node("span","study-hub-muted","Upcoming and past items"));agenda.append(agendaHead);
  const controls=node("div","ds-schedule-controls");const filter=node("select","ds-workbench-filter");[["all","All items"],["upcoming","Upcoming"],["done","Completed"]].forEach(([v,l])=>{const o=node("option","",l);o.value=v;filter.append(o);});const search=node("input","study-hub-search");search.placeholder="Find an agenda item…";search.setAttribute("aria-label","Search agenda");controls.append(search,filter);agenda.append(controls);
  const list=node("div","ds-schedule-list");agenda.append(list);content.append(agenda);
  const drawAgenda=()=>{list.replaceChildren();const today=new Date().toISOString().slice(0,10);const q=search.value.trim().toLowerCase();const rows=data.events.filter(e=>(filter.value==="all"||(filter.value==="upcoming"&&!e.done&&e.date>=today)||(filter.value==="done"&&e.done))&&[e.title,e.note,e.kind].join(" ").toLowerCase().includes(q)).slice().sort((a,b)=>(a.date+(a.time||"")).localeCompare(b.date+(b.time||"")));
   if(!rows.length)list.append(empty(q?"No matching agenda items":"Your agenda is clear","Add an appointment, reminder or focus block above."));
   rows.forEach(e=>{const item=node("article","ds-schedule-item"+(e.done?" is-done":""));const check=node("input","");check.type="checkbox";check.checked=!!e.done;check.setAttribute("aria-label",(e.done?"Reopen ":"Complete ")+e.title);check.onchange=()=>{e.done=check.checked;e.updatedAt=Date.now();save();drawAgenda();};const info=node("div","ds-schedule-item-copy");const label=e.kind==="focus"?"Focus time":e.kind==="reminder"?"Reminder":"Event";info.append(node("strong","",e.title),node("small","",label+" · "+new Date(e.date+"T12:00:00").toLocaleDateString([],{weekday:"short",month:"short",day:"numeric"})+(e.time?" · "+e.time:"")));if(e.note)info.append(node("p","",e.note));const del=node("button","study-hub-icon-button","×");del.type="button";del.title="Delete agenda item";del.onclick=()=>{if(confirm("Delete this agenda item?")){markDeleted("events",e.id);data.events=data.events.filter(x=>x.id!==e.id);save();drawAgenda();}};item.append(check,info,del);list.append(item);});
  };search.oninput=drawAgenda;filter.onchange=drawAgenda;drawAgenda();
  const section=node("div","ds-schedule-week-heading");section.append(node("h2","","Weekly timetable"),node("p","study-hub-muted","Select a time slot to add or edit a recurring weekly block."));content.append(section);
  const bar=node("div","study-hub-timetable-actions");bar.append(node("p","study-hub-muted","Your weekly timetable is saved privately on this device."));const clear=node("button","study-hub-text-button","Clear timetable");clear.type="button";clear.onclick=()=>{if(confirm("Clear your entire timetable?")){data.timetable={};data.timetableUpdatedAt=Date.now();save();render();}};bar.append(clear);content.append(bar);
  const wrap=node("div","study-hub-table-wrap");const table=node("table","study-hub-timetable");const head=node("thead","");const hr=node("tr","");["Time",...days].forEach(d=>hr.append(node("th","",d)));head.append(hr);table.append(head);const body=node("tbody","");
  hours.forEach(h=>{const tr=node("tr","");tr.append(node("th","study-hub-time",String(h).padStart(2,"0")+":00"));days.forEach(d=>{const td=node("td","");const id=d+"-"+h;const entry=data.timetable[id];const b=node("button","study-hub-period"+(entry?" has-class":""));b.type="button";if(entry)b.append(node("strong","",entry.subject),node("small","",entry.room||""));else b.append(node("span","study-hub-add-period","+"));b.onclick=()=>{const old=data.timetable[id]||{};const name=prompt("Event or focus block:",old.subject||"");if(name===null)return;if(!name.trim())delete data.timetable[id];else{const room=prompt("Location or short note (optional):",old.room||"");if(room===null)return;data.timetable[id]={subject:name.trim().slice(0,60),room:room.trim().slice(0,60)};}data.timetableUpdatedAt=Date.now();save();render();};td.append(b);tr.append(td);});body.append(tr);});table.append(body);wrap.append(table);content.append(wrap);
 }
 function notes(){
  const form=node("form","study-hub-note-form ds-knowledge-form");
  const title=node("input","");title.placeholder="Give this note a clear title";title.maxLength=120;title.required=true;
  const subject=node("input","");subject.placeholder="Collection or topic (optional)";subject.maxLength=80;
  const kind=node("select","");[["note","Note"],["idea","Idea"],["meeting","Meeting"],["reference","Reference"]].forEach(([v,l])=>{const o=node("option","",l);o.value=v;kind.append(o);});
  const tags=node("input","");tags.placeholder="Tags, separated by commas";tags.maxLength=160;
  const body=node("textarea","");body.placeholder="Capture the useful details, thoughts, links or decisions…";body.rows=5;body.required=true;
  const add=node("button","study-hub-primary","＋ Save to Knowledge");add.type="submit";form.append(title,subject,kind,tags,body,add);
  form.onsubmit=e=>{e.preventDefault();const text=body.value.trim();if(!title.value.trim()||!text)return;data.notes.unshift({id:uid(),title:title.value.trim(),subject:subject.value.trim(),kind:kind.value,tags:tags.value.split(",").map(x=>x.trim()).filter(Boolean).slice(0,10),body:text,created:Date.now(),updated:Date.now(),updatedAt:Date.now(),pinned:false});save();form.reset();draw();};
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
    const pin=node("button","study-hub-text-button",n.pinned?"Unpin":"Pin");pin.type="button";pin.onclick=()=>{n.pinned=!n.pinned;n.updated=Date.now();n.updatedAt=Date.now();save();draw();};
    const copy=node("button","study-hub-text-button","Copy");copy.type="button";copy.onclick=async()=>{try{await navigator.clipboard.writeText(n.body);copy.textContent="Copied";}catch{copy.textContent="Copy unavailable";}};
    const edit=node("button","study-hub-text-button","Edit");edit.type="button";edit.onclick=()=>{const nextTitle=prompt("Note title:",n.title);if(nextTitle===null)return;if(!nextTitle.trim()){toast("A note needs a title.");return;}const nextBody=prompt("Note content:",n.body);if(nextBody===null)return;if(!nextBody.trim()){toast("Note content cannot be empty.");return;}n.title=nextTitle.trim().slice(0,120);n.body=nextBody.trim();n.updated=Date.now();n.updatedAt=Date.now();save();draw();};
    const del=node("button","study-hub-text-button is-danger","Delete");del.type="button";del.onclick=()=>{if(confirm("Delete this saved item?")){markDeleted("notes",n.id);data.notes=data.notes.filter(x=>x.id!==n.id);save();draw();}};
    actions.append(pin,copy,edit,del);foot.append(actions);c.append(foot);list.append(c);
   });
   if(!rows.length)list.append(empty(q?"No matching knowledge":"Your knowledge starts here",q?"Try another search or type filter.":"Save notes, ideas, meeting outcomes and useful references above."));
  };
  search.oninput=draw;filter.onchange=draw;draw();resources();
 } function resources(){const heading=node("div","study-hub-section-heading");heading.append(node("h2","","Shared resources"),node("p","study-hub-muted","Files shared in your workspace conversations."));content.append(heading);const grid=node("div","study-hub-resource-grid");resourceItems.forEach((f,i)=>{const item=card("study-hub-resource-card");item.append(node("span","study-hub-resource-index","FILE"),node("h3","",f.name||"Shared resource"),node("p","study-hub-muted",(f.channelName||"Workspace")+" · "+(f.createdAt?new Date(f.createdAt).toLocaleDateString(): "Shared file")));const b=node("button","study-hub-primary","Open space");b.type="button";b.onclick=()=>onOpenChannel?.(f.channelId);item.append(b);grid.append(item);});if(!resourceItems.length)grid.append(empty("No shared files yet","Files shared in your workspace will appear here. Open Connect to browse spaces and conversations."));content.append(grid);}
 function activity(){
  const intro=node("div","ds-connect-intro");intro.append(node("p","study-hub-muted","Find a space or jump back into a real conversation. Select a channel to open its messages."));content.append(intro);
  const toolbar=node("div","ds-connect-toolbar");const search=node("input","study-hub-search");search.placeholder="Search spaces and recent messages…";search.setAttribute("aria-label","Search conversations");const mode=node("select","ds-workbench-filter");[["all","Everything"],["spaces","Spaces"],["messages","Messages"]].forEach(([v,l])=>{const o=node("option","",l);o.value=v;mode.append(o);});toolbar.append(search,mode);content.append(toolbar);
  const spaceSection=card("ds-connect-section");const sh=node("div","study-hub-card-head");sh.append(node("h2","","Your spaces"),node("span","study-hub-muted",channels.length+" spaces"));spaceSection.append(sh);const spaces=node("div","ds-connect-spaces");spaceSection.append(spaces);content.append(spaceSection);
  const feed=card("ds-connect-section");const fh=node("div","study-hub-card-head");fh.append(node("h2","","Recent conversations"),node("span","study-hub-muted",activityItems.length+" updates"));feed.append(fh);const messages=node("div","ds-connect-messages");feed.append(messages);content.append(feed);
  const draw=()=>{const q=search.value.trim().toLowerCase();const showSpaces=mode.value!=="messages";const showMessages=mode.value!=="spaces";spaceSection.hidden=!showSpaces;feed.hidden=!showMessages;spaces.replaceChildren();messages.replaceChildren();
   const filteredChannels=channels.filter(c=>(c.name||"").toLowerCase().includes(q));filteredChannels.forEach((c,i)=>{const b=node("button","ds-connect-space");b.type="button";b.append(node("span","ds-connect-space-icon",String(i+1).padStart(2,"0")),node("span","ds-connect-space-copy",c.name||"Untitled space"),node("span","ds-connect-space-arrow","Open →"));b.onclick=()=>onOpenChannel?.(c.id);spaces.append(b);});
   if(!filteredChannels.length)spaces.append(empty(q?"No matching spaces":"No spaces yet",q?"Try another search.":"Your joined workspaces will appear here."));
   const filteredActivity=activityItems.filter(a=>[a.channelName,a.author,a.content].join(" ").toLowerCase().includes(q)).slice(0,40);filteredActivity.forEach(a=>{const b=node("button","ds-connect-message");b.type="button";b.append(node("span","ds-connect-message-mark","✦"));const copy=node("span","ds-connect-message-copy");copy.append(node("strong","",a.channelName||"Workspace"),node("small","",a.author||"Member"),node("p","",a.content||""));b.append(copy,node("span","ds-connect-space-arrow","↗"));b.onclick=()=>onOpenChannel?.(a.channelId);messages.append(b);});
   if(!filteredActivity.length)messages.append(empty(q?"No matching conversations":"No recent messages","Messages from your spaces will appear here when people share an update."));
  };search.oninput=draw;mode.onchange=draw;draw();
 }


 const shell=node("div","study-hub-shell");shell.append(content);root.append(shell);render();return root;
}
