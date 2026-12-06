'use strict';
/* FieldPulse / Editorial V4 — precision pass.
   Deliberately local: inline sample data + localStorage. No external APIs.
   Decisions are synchronous, idempotent, and recorded in the local activity log. */
const $ = (s, root=document) => root.querySelector(s);
const $$ = (s, root=document) => [...root.querySelectorAll(s)];
const MIN = 60000;
const NOW = new Date('2026-12-06T13:42:00+07:00').getTime();
const startedAt = Date.now();
const demoNow = () => NOW + Date.now() - startedAt;
const STORAGE_KEY = 'fieldpulse-v4-crafted-workspace';
const esc = value => String(value ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pad = n => String(n).padStart(2,'0');
function mulberry(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
const rnd=mulberry(20261206), pick=a=>a[Math.floor(rnd()*a.length)], ri=(a,b)=>a+Math.floor(rnd()*(b-a+1));
const ICONS={arrow:'<path d="M3 8h10m-4-4 4 4-4 4"/>',upRight:'<path d="M4 12 12 4M4 4h8v8"/>',phone:'<path d="M4 2 2 3c-1 4 7 12 11 11l1-2-3-3-2 1-3-3 1-2Z"/>',check:'<path d="m3 8 3 3 7-7"/>',close:'<path d="m4 4 8 8M4 12l8-8"/>',expand:'<path d="M6 2H2v4m8-4h4v4M2 10v4h4m4 0h4v-4"/>',sun:'<circle cx="8" cy="8" r="3"/><path d="M8 0v2m0 12v2M0 8h2m12 0h2M2 2l1.5 1.5m9 9L14 14M2 14l1.5-1.5m9-9L14 2"/>',moon:'<path d="M14 9.5A6 6 0 0 1 6.5 2 6 6 0 1 0 14 9.5Z"/>',history:'<path d="M2 4v4h4M2.5 8a5.5 5.5 0 1 1 1 3.5M8 5v3l2 1"/>'};
const icon=(name,size=12)=>`<svg width="${size}" height="${size}" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[name]||ICONS.arrow}</svg>`;
const ZONES=[{id:'z-bgr',code:'BGR',name:'Bogor',region:'Jawa Barat'},{id:'z-jkt',code:'JKT',name:'Jakarta Utara',region:'DKI Jakarta'},{id:'z-dpk',code:'DPK',name:'Depok',region:'Jawa Barat'},{id:'z-bks',code:'BKS',name:'Bekasi',region:'Jawa Barat'},{id:'z-tng',code:'TNG',name:'Tangerang',region:'Banten'}];
const POINTS=[
{id:'sp-1',code:'BGR-HUB-01',name:'Bogor Hub — Baranangsiang',zone:'z-bgr',lat:-6.595,lng:106.816,cap:'congested'},
{id:'sp-2',code:'STL-NODE-04',name:'Sentul Node',zone:'z-bgr',lat:-6.567,lng:106.875,cap:'normal'},
{id:'sp-3',code:'DPK-NODE-02',name:'Depok Margonda Node',zone:'z-dpk',lat:-6.370,lng:106.832,cap:'normal'},
{id:'sp-4',code:'JKT-DC-01',name:'Jakarta Utara DC',zone:'z-jkt',lat:-6.110,lng:106.890,cap:'congested'},
{id:'sp-5',code:'BKS-HUB-03',name:'Bekasi Hub — Summarecon',zone:'z-bks',lat:-6.238,lng:106.994,cap:'normal'},
{id:'sp-6',code:'TNG-NODE-05',name:'Tangerang BSD Node',zone:'z-tng',lat:-6.302,lng:106.652,cap:'normal'},
{id:'sp-7',code:'CBN-BTS-11',name:'Cibinong BTS 11',zone:'z-bgr',lat:-6.484,lng:106.855,cap:'outage'},
{id:'sp-8',code:'JKT-BTS-07',name:'Kelapa Gading BTS 07',zone:'z-jkt',lat:-6.162,lng:106.908,cap:'normal'}];
const AVC=['#B96346','#64836A','#8B835F','#717B67','#988265','#7B8376','#7F775A','#7C8C68'];
const TECHS=[
{id:'u-rizky',name:'Rizky Pratama',phone:'+62 812-2041-778',zone:'z-bgr',unit:'FP Van 014',skill:'Fiber & ONT'},
{id:'u-siti',name:'Siti Rahmawati',phone:'+62 813-8810-442',zone:'z-bgr',unit:'FP Van 009',skill:'Fiber & BTS'},
{id:'u-budi',name:'Budi Santoso',phone:'+62 821-3345-901',zone:'z-dpk',unit:'FP Motor 22',skill:'Perbaikan'},
{id:'u-dewi',name:'Dewi Anggraini',phone:'+62 856-7712-308',zone:'z-jkt',unit:'FP Van 017',skill:'Instalasi'},
{id:'u-fajar',name:'Fajar Nugroho',phone:'+62 812-9904-617',zone:'z-bks',unit:'FP Van 011',skill:'Fiber & ONT'},
{id:'u-maria',name:'Maria Lestari',phone:'+62 877-2208-554',zone:'z-tng',unit:'FP Motor 31',skill:'Survey & Aktivasi'},
{id:'u-omar',name:'Omar Siddiq',phone:'+62 819-6650-229',zone:'z-jkt',unit:'FP Van 020',skill:'BTS & Node'},
{id:'u-agus',name:'Agus Wijaya',phone:'+62 852-4417-880',zone:'z-dpk',unit:'FP Van 006',skill:'Instalasi'}
].map((t,i)=>({...t,color:AVC[i],initials:t.name.split(' ').map(w=>w[0]).slice(0,2).join('')}));
const SUPERVISOR={id:'u-sara',name:'Sara Khan',role:'supervisor'};
const TITLES=['Instalasi fiber baru','Perbaikan gangguan kabel','Aktivasi BTS & node','Penggantian ONT pelanggan','Pemeliharaan node distribusi','Survey lokasi instalasi','Penarikan kabel feeder','Perbaikan sinyal pelanggan','Aktivasi layanan corporate','Inspeksi & uji jalur'];
const CUSTOMERS=['Apartemen Sentul Tower','Perumahan Bogor Raya','Kantor PT Sinar Abadi','RS Hermina Depok','Mall Summarecon Bekasi','Perumahan BSD City','Gudang Logistik Cibitung','Kampus UI Depok','Hotel Padjadjaran Suites','Ruko Kelapa Gading','Perumahan Bintaro Jaya','Sekolah Al-Azhar Sentul'];
const zName=id=>ZONES.find(z=>z.id===id)?.name||id;
const pName=id=>POINTS.find(p=>p.id===id)?.name||'Belum ditentukan';
const tech=id=>TECHS.find(t=>t.id===id);
const fmtT=ts=>new Date(ts).toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit',timeZone:'Asia/Jakarta'});
const fmtDT=ts=>new Date(ts).toLocaleString('id-ID',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit',timeZone:'Asia/Jakarta'}).replace(/\.(?=\d{2}$)/,':');
const inputDate=ts=>new Date(ts+7*60*MIN).toISOString().slice(0,16);
const parseInput=value=>new Date(value+'+07:00').getTime();
let seq=1042;
function mkTask(f={}){
 const tc=tech(f.tech)||pick(TECHS),zone=f.zone||tc.zone,status=f.status||'queued';
 const due=NOW+(f.dueIn??ri(70,240))*MIN;
 return{id:'t-'+(++seq),code:'FP-'+(seq+4000),title:f.title||pick(TITLES),customer:f.customer||pick(CUSTOMERS),zone,point:f.point||pick(POINTS.filter(p=>p.zone===zone))?.id,tech:tc.id,status,risk:'none',progress:f.progress??(status==='completed'?100:status==='in_progress'?ri(25,80):0),slaStart:due-100*MIN,slaDue:due,schedStart:due-75*MIN,schedEnd:due,distKm:ri(8,38),remainingKm:ri(4,22),logs:[],blocked:false,...f};
}
let TASKS=[];
const heroTask=mkTask({title:'Instalasi fiber · rute multi-node',customer:'Apartemen Sentul Tower',zone:'z-bgr',tech:'u-rizky',point:'sp-1',status:'in_progress',dueIn:34,progress:58,remainingKm:18,blocked:true,from:'Hub Bogor',to:'Jakarta Utara'});
heroTask.schedStart=NOW-56*MIN;heroTask.schedEnd=NOW+34*MIN;heroTask.slaStart=NOW-102*MIN;
TASKS.push(heroTask);
const dueTimes=[86,-12,52,110,128,18,102];
TECHS.slice(1).forEach((tc,i)=>{
 const t=mkTask({tech:tc.id,status:'in_progress',dueIn:dueTimes[i],progress:[64,82,46,33,24,71,39][i]});
 t.schedStart=NOW-(35+i*4)*MIN;t.schedEnd=t.slaDue;t.slaStart=t.schedStart-20*MIN;
 if(tc.id==='u-omar')t.blocked=true;
 TASKS.push(t);
});
for(let i=0;i<14;i++){
 const tc=TECHS[i%8],dueIn=i===0?22:i===1?38:145+i*12;
 const t=mkTask({tech:tc.id,status:'queued',dueIn,progress:0});
 t.schedStart=NOW+(i<2?8:85+i*14)*MIN;t.schedEnd=t.schedStart+45*MIN;t.slaStart=t.schedStart;
 // Queue pressure is a risk; only the explicit Jakarta overlap is a dispatch conflict.
 t.checkOverlap=false;
 if(i===3){t.schedStart=NOW+10*MIN;t.schedEnd=NOW+45*MIN;t.doubleBooking=true;}
 TASKS.push(t);
}
for(let i=0;i<2;i++){
 const t=mkTask({tech:TECHS[i+4].id,status:'pending_issue',dueIn:i===0?-6:65,progress:i===0?65:40});
 t.schedStart=NOW-80*MIN;t.schedEnd=NOW-5*MIN;TASKS.push(t);
}
const dayBase=new Date('2026-12-06T08:00:00+07:00').getTime();
for(let i=0;i<37;i++){
 const t=mkTask({tech:TECHS[i%8].id,status:'completed',progress:100});
 t.schedStart=dayBase+Math.floor(i/8)*57*MIN;t.schedEnd=t.schedStart+45*MIN;t.slaStart=t.schedStart;t.slaDue=t.schedEnd+10*MIN;
 t.completedAt=t.slaDue+(i===11||i===28?5:-7)*MIN;TASKS.push(t);
}
for(let i=0;i<3;i++)TASKS.push(mkTask({tech:TECHS[i].id,status:'cancelled',progress:0}));
const SETTINGS={riskMax:45,riskMin:15};
function computeRisk(t){
 const remain=Math.round((t.slaDue-demoNow())/MIN);
 if(['completed','cancelled'].includes(t.status))return{level:'none',remain,why:''};
 if(remain<0)return{level:'exception',remain,why:'Melewati batas SLA'};
 if(t.status==='pending_issue')return{level:'exception',remain,why:'Kendala dilaporkan dari lapangan'};
 const overlap=t.doubleBooking||TASKS.some(o=>o.doubleBooking&&o.id!==t.id&&o.tech===t.tech&&o.schedStart<t.schedEnd&&t.schedStart<o.schedEnd);
 if(overlap)return{level:'exception',remain,why:'Jadwal teknisi bertabrakan'};
 if(remain<=SETTINGS.riskMax&&(t.status==='queued'||t.blocked))return{level:'at_risk',remain,why:t.blocked?'Waktu tempuh meningkat di rute aktif':'Window SLA dekat; tugas belum dimulai'};
 if(remain<=SETTINGS.riskMin)return{level:'at_risk',remain,why:'Sisa SLA kritis'};
 return{level:'none',remain,why:''};
}
function refreshRisks(){TASKS.forEach(t=>{const r=computeRisk(t);t.risk=r.level;t.remain=r.remain;t.riskWhy=r.why})}
refreshRisks();
function freeTechFor(t){return TECHS.filter(tc=>tc.id!==t.tech).sort((a,b)=>((a.zone===t.zone?0:1)-(b.zone===t.zone?0:1)))[0]}
let recSeq=0;
function makeRecs(){
 const risky=[TASKS[0],TASKS[2],TASKS[3],TASKS[6],TASKS[8],TASKS[22]].filter(t=>t&&t.risk!=='none');
 const types=['reassign','notify','reschedule','reassign','reschedule','escalate'];
 return risky.map((t,i)=>{const sug=freeTechFor(t),type=types[i%types.length];return{id:'r-'+(++recSeq),taskId:t.id,type,label:type==='reassign'?'Alihkan ke '+sug.name:type==='notify'?'Kabari pelanggan & teknisi':type==='reschedule'?'Sesuaikan window layanan':'Eskalasi ke supervisor zona',conf:[94,91,88,92,87,90][i%6],decision:'pending',sugId:sug.id,saves:[31,18,24,22,35,19][i%6],summary:t.riskWhy}});
}
let RECS=makeRecs(),LOGS=[];
function addLog(taskId,text,by=SUPERVISOR.name){LOGS.unshift({id:'l-'+Date.now()+'-'+Math.floor(Math.random()*10000),taskId,text,by,at:new Date(demoNow()).toISOString()})}
function taskLog(t,to,notes,by=SUPERVISOR.name){t.logs.unshift({from:t.status,to,notes,by,at:new Date(demoNow()).toISOString()})}
addLog(heroTask.id,'Rute Jagorawi melambat. Estimasi perjalanan bertambah 31 menit.','Route agent');
addLog(heroTask.id,'Progres diperbarui menjadi 58%. Teknisi menuju Sentul.','Rizky Pratama');
addLog(TASKS[2].id,'Batas SLA terlewati. Supervisor disarankan menghubungi pelanggan.','SLA engine');
addLog(TASKS[3].id,'Dua window penugasan bertabrakan. Perlu penyesuaian jadwal.','Dispatch agent');
try{
 const saved=JSON.parse(localStorage.getItem(STORAGE_KEY)||'null');
 if(saved?.version===1&&saved.day==='2026-12-06'&&Array.isArray(saved.tasks)&&Array.isArray(saved.recs)){
  TASKS=saved.tasks;RECS=saved.recs;LOGS=saved.logs||LOGS;Object.assign(SETTINGS,saved.settings||{});
  seq=Math.max(1042,...TASKS.map(t=>Number(t.id.split('-')[1])||0));recSeq=Math.max(0,...RECS.map(r=>Number(r.id.split('-')[1])||0));
 }
}catch(e){/* A restricted storage context remains fully usable in memory. */}
let selectedId=TASKS[0].id,kpiFilter='active',zoneFilter='all',query='',pointFilter='all',currentView='dashboard';
let briefSlots=[],queueReviewed=new Set();
const sel=()=>TASKS.find(t=>t.id===selectedId)||TASKS[0];
const zoneTasks=()=>TASKS.filter(t=>zoneFilter==='all'||t.zone===zoneFilter);
const zoneRecs=()=>RECS.filter(r=>zoneFilter==='all'||TASKS.find(t=>t.id===r.taskId)?.zone===zoneFilter);
function announce(message){const el=$('#liveAnnounce');el.textContent='';requestAnimationFrame(()=>{el.textContent=message})}
function persist(){
 let saved=true;
 try{localStorage.setItem(STORAGE_KEY,JSON.stringify({version:1,day:'2026-12-06',tasks:TASKS,recs:RECS,logs:LOGS,settings:SETTINGS}))}catch(e){saved=false}
 $('#syncState').innerHTML=icon('check',10)+`<span class="sync-copy">${saved?'Tersimpan di perangkat':'Tersimpan pada sesi ini'}</span>`;
 $('#syncState').title=(saved?'Tersimpan lokal di perangkat ini':'Penyimpanan perangkat tidak tersedia. Data ada pada sesi ini')+' · '+fmtT(demoNow())+' WIB';
}
function matchKpi(t){
 if(kpiFilter==='all')return true;
 if(kpiFilter==='active')return ['queued','in_progress','pending_issue'].includes(t.status);
 if(kpiFilter==='in_progress'||kpiFilter==='completed')return t.status===kpiFilter;
 if(kpiFilter==='at_risk'||kpiFilter==='exception')return t.risk===kpiFilter;
 if(kpiFilter==='late')return t.remain<0&&!['completed','cancelled'].includes(t.status);
 return true;
}
function visibleTasks(list=TASKS){return list.filter(t=>(zoneFilter==='all'||t.zone===zoneFilter)&&(pointFilter==='all'||t.point===pointFilter)&&matchKpi(t)&&(!query||(t.code+' '+t.title+' '+t.customer+' '+tech(t.tech)?.name).toLowerCase().includes(query)))}
function kpis(){
 const v=zoneTasks(),active=v.filter(t=>['queued','in_progress','pending_issue'].includes(t.status)),done=v.filter(t=>t.status==='completed');
 return{active:active.length,inprog:v.filter(t=>t.status==='in_progress').length,done:done.length,late:active.filter(t=>t.remain<0).length,risk:active.filter(t=>t.risk==='at_risk').length,exc:active.filter(t=>t.risk==='exception').length,crit:active.filter(t=>t.risk==='exception'&&t.remain<0).length,onField:new Set(v.filter(t=>t.status==='in_progress').map(t=>t.tech)).size,slaRate:done.length?Math.round(done.filter(t=>!t.completedAt||t.completedAt<=t.slaDue).length/done.length*100):0};
}
function statusPill(status){const map={queued:['grey','Queued'],in_progress:['pur','In progress'],pending_issue:['amber','Pending issue'],completed:['green','Completed'],cancelled:['grey','Cancelled']};const[c,l]=map[status]||map.queued;return`<span class="pill ${c}">${l}</span>`}
function riskPill(t){return t.risk==='exception'?'<span class="pill red">Exception</span>':t.risk==='at_risk'?'<span class="pill amber">At risk</span>':'<span class="pill green">On track</span>'}
function avatar(t,size=28){return`<span class="av" aria-hidden="true" style="background:${t.color};width:${size}px;height:${size}px;font-size:${Math.round(size*.32)}px">${t.initials}</span>`}
let toastId=0;
function toast(message,type='success',action){
 const el=document.createElement('div');el.className='toast'+(type==='error'?' err':'');el.dataset.toast=++toastId;
 el.innerHTML=`<span class="tk">${type==='error'?'!':icon('check',11)}</span><span class="toast-text">${esc(message)}</span>${action?`<button class="toast-action">${esc(action.label)}</button>`:''}<button class="toast-close" aria-label="Tutup notifikasi">×</button>`;
 const close=()=>{el.classList.add('out');setTimeout(()=>el.remove(),170)};
 $('.toast-close',el).onclick=close;
 if(action)$('.toast-action',el).onclick=()=>{action.run();close()};
 $('#toasts').appendChild(el);while($('#toasts').children.length>3)$('#toasts').firstElementChild.remove();
 let timer=setTimeout(close,type==='error'?6500:4300);el.onmouseenter=()=>clearTimeout(timer);el.onmouseleave=()=>{timer=setTimeout(close,2500)};
 announce(message);
}
/* KPI values are real text on first paint, never a 700 ms count-up. */
function sparkSVG(data,color){const max=Math.max(...data),min=Math.min(...data)-1,range=max-min||1;const points=data.map((v,i)=>`${i*7},${16-(v-min)/range*11}`).join(' ');return`<svg class="spark" viewBox="0 0 58 19" width="47" height="18" aria-hidden="true"><path d="M0 18h58" stroke="var(--line)" stroke-width=".6"/><polyline points="${points}" fill="none" stroke="${color}" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"/></svg>`}
function renderKPIs(){
 const k=kpis();
 const cards=[['active','Active tasks',k.active,'+3','dari shift lalu','var(--accent)',[8,9,7,10,9,11,10,12]],['in_progress','In progress',k.inprog,k.onField+'','teknisi di lapangan','var(--green)',[3,4,4,6,5,5,7,7]],['completed','Completed today',k.done,'+12%','vs. shift kemarin','var(--green)',[3,5,5,6,7,8,8,10]],['late','Late',k.late,'SLA','perlu tindak lanjut','var(--accent)',[7,6,6,4,5,3,3,2]],['at_risk','At risk',k.risk,'AI','dalam pengawasan','var(--amber)',[6,5,4,6,3,4,4,3]],['exception','Exceptions',k.exc,k.crit+'','kritis · terbuka','var(--accent)',[3,5,4,5,6,5,5,4]]];
 $('#kpiStrip').innerHTML=cards.map(([key,label,value,delta,sub,col,sp])=>`<button type="button" class="kpi ${kpiFilter===key?'on':''}" data-kf="${key}" aria-pressed="${kpiFilter===key}" aria-label="${label}: ${value}. Filter tabel tugas."><span class="lb">${label}</span><span class="value-line"><span class="n">${pad(value)}</span>${sparkSVG(sp,col)}</span><span class="sb"><span class="delta ${key==='late'||key==='exception'?'negative':key==='in_progress'||key==='at_risk'?'neutral':''}">${delta}</span>${sub}</span></button>`).join('');
 $('#monTxt').textContent=`Monitoring ${k.active} tasks`;
 $('#cntTasks').textContent=k.active;$('#cntRec').textContent=zoneRecs().filter(r=>r.decision==='pending').length;$('#cntTechs').textContent=TECHS.filter(t=>zoneFilter==='all'||t.zone===zoneFilter).length;
 $$('#kpiStrip [data-kf]').forEach(b=>b.onclick=()=>{kpiFilter=b.dataset.kf;renderKPIs();syncChips();renderTasks();announce(`Filter ${b.querySelector('.lb').textContent} aktif. ${visibleTasks().length} tugas ditampilkan.`)});
}
function syncChips(){$$('.chip[data-kf]').forEach(c=>{c.classList.toggle('on',c.dataset.kf===kpiFilter);c.setAttribute('aria-pressed',String(c.dataset.kf===kpiFilter))})}
function vanSVG(unit='014'){return`<svg viewBox="0 0 310 134" role="img" aria-label="Ilustrasi unit FieldPulse"><ellipse cx="155" cy="120" rx="133" ry="4" fill="#DCDDD1" opacity=".6"/><path d="M29 45q0-8 8-8h168v69H29Z" fill="#E5DFCE" stroke="#B8B6A6" stroke-width=".9"/><path d="M205 49h38l28 25v32h-66Z" fill="#DED7C4" stroke="#B8B6A6" stroke-width=".9"/><path d="M214 56h24l22 22h-46Z" fill="#B7C5BB" stroke="#9BA99A" stroke-width=".7"/><path d="M240 57v21m-26 5h46" stroke="#9FA593" stroke-width=".7"/><rect x="38" y="46" width="156" height="48" rx="1" fill="#EEE8D9"/><path d="M36 98h168M207 98h60" stroke="#B8AF97" stroke-width="2.5"/><path d="M29 102h243v6H29Z" fill="#C4BAA2"/><rect x="59" y="64" width="101" height="23" rx="2" fill="#343B31"/><path d="M66 75h6l2-5 4 10 3-5h6" stroke="#ECEDE3" fill="none" stroke-width="1.1"/><text x="92" y="78" font-family="Arial,sans-serif" font-size="9.5" font-weight="700" fill="#FAF9F6" letter-spacing=".1">FieldPulse.</text><rect x="164" y="64" width="22" height="23" rx="2" fill="#B96747"/><text x="168" y="78" font-size="7" font-family="monospace" fill="#fff">${esc(unit)}</text><path d="M39 42h153M41 90h150" stroke="#D9D1BB" stroke-width=".6"/><rect x="91" y="27" width="66" height="9" rx="2" fill="#C7C5B7" stroke="#ADAD9C" stroke-width=".7"/><path d="M102 27v-5h45v5M218 86h8" stroke="#A5A58F" stroke-width="1.2" fill="none"/><circle cx="74" cy="109" r="13" fill="#373B33"/><circle cx="74" cy="109" r="6.5" fill="#B5B8A6"/><circle cx="74" cy="109" r="2" fill="#E4E4D7"/><circle cx="240" cy="109" r="13" fill="#373B33"/><circle cx="240" cy="109" r="6.5" fill="#B5B8A6"/><circle cx="240" cy="109" r="2" fill="#E4E4D7"/><path d="M28 103h10m225 0h10" stroke="#989B87" stroke-width="3"/><rect x="267" y="86" width="4" height="6" rx="1" fill="#C5A166"/><path d="M43 47v45m149-45v45" stroke="#C2B9A0" stroke-width=".6"/></svg>`}
function renderHero(){
 const t=sel(),tc=tech(t.tech)||TECHS[0],progress=Math.max(0,Math.min(100,t.progress));
 const from=t.from||('Hub '+zName(t.zone)),to=t.to||(pName(t.point).split(' — ')[0].replace('Bogor Hub','Baranangsiang'));
 const title=from===to?esc(t.title):`${esc(from)} <span class="route-arrow" aria-label="menuju">→</span> ${esc(to)}`;
 const remaining=t.remain<0?`<strong>${Math.abs(t.remain)} mnt</strong> melewati SLA`:`<strong>${t.remain} mnt</strong> menuju SLA`;
 const load=TASKS.filter(x=>x.tech===tc.id&&['queued','in_progress','pending_issue'].includes(x.status)).length;
 const routeNames=t.from?[from,'Sentul','Depok',t.to]:[from,'Berangkat',pName(t.point).split(' — ')[0],'Lokasi layanan'];
 const stations=routeNames.map((n,i)=>({n,at:t.slaStart+(t.slaDue-t.slaStart)*i/3}));
 $('#heroCard').innerHTML=`<div class="focus-kicker"><div class="eyebrow"><span class="section-number">01</span>TASK FOCUS <span style="color:var(--line2);margin:0 2px">/</span> ${t.blocked?'ROUTE AGENT FLAGGED':'PENUGASAN TERPILIH'}</div><button class="text-button" id="focusHistoryBtn">Detail & riwayat ${icon('upRight',9)}</button></div>
 <div class="focus-content"><div class="focus-copy"><div class="task-meta"><span class="mini-code">${esc(t.code)}</span><span class="meta-separator"></span><span class="customer-label">${esc(t.customer)}</span></div><h2 title="${esc(from+' → '+to)}">${title}</h2><div class="focus-subline">${riskPill(t)}<span class="task-title">${esc(t.title.split(' · ')[0])}</span><span>${t.remainingKm} km tersisa</span></div><div class="focus-owner">${avatar(tc,27)}<div><b>${tc.name}</b><div class="owner-sub">${tc.unit} · ${tc.skill}</div></div><a class="contact-link" href="tel:${tc.phone.replace(/\s/g,'')}" aria-label="Hubungi ${tc.name}, ${tc.phone}" title="Hubungi ${tc.name}">${icon('phone',11)}</a><div class="owner-load"><b>${pad(load)}</b> tugas aktif<br>Zona ${zName(tc.zone)}</div></div></div>
 <div class="hero-visual"><span class="progress-watermark" aria-hidden="true">${progress}%</span><div class="vanfloat">${vanSVG(tc.unit.match(/\d+/)?.[0]||'014')}</div><span class="unit-caption">FIELD UNIT / ${esc(tc.unit.replace('FP ',''))}</span></div>
 <div class="focus-timing"><div class="eta-label"><i></i>ETA TERBARU</div><div class="eta-value ${t.risk!=='none'?'red':''}">${fmtT(t.slaDue)}</div><div class="eta-remaining">${remaining}</div><div class="eta-plan">Awal <s>${fmtT(t.slaDue+31*MIN)}</s> <span>−31 mnt</span><br>Window ${fmtT(t.schedStart)}–${fmtT(t.schedEnd)}</div></div></div>
 <div class="focus-route"><div class="route" aria-label="Progres rute ${progress} persen"><div class="line"><span class="fill" style="width:${progress}%"></span>${stations.map((st,i)=>`<span class="stp ${progress>=i/3*100?'done':''} ${Math.abs(progress-i/3*100)<22?'now':''}" style="left:${i/3*100}%"></span>`).join('')}</div><div class="lbls">${stations.map((st,i)=>`<div class="rl" style="--stop:${i/3*100}%" title="${esc(st.n)} · ${fmtT(st.at)}"><b>${esc(st.n)}</b><time>${fmtT(st.at)}</time></div>`).join('')}</div></div><div class="route-status"><span><strong class="progress-number">${pad(progress)}%</strong> perjalanan selesai</span><span>${t.blocked?'Jagorawi · waktu tempuh +31 mnt':t.status==='completed'?'Tugas selesai · terima kasih.':'Pembaruan GPS · '+fmtT(demoNow())+' WIB'}</span></div></div>`;
 $('#focusHistoryBtn').onclick=()=>openTaskDetails(t.id);
}
/* Receipts stay in their slot until "Berikutnya" is chosen. This prevents a second
   action moving beneath the pointer and makes success/rejection unambiguous. */
function ensureBriefSlots(){
 const valid=zoneRecs();briefSlots=briefSlots.filter(id=>valid.some(r=>r.id===id));
 for(const r of valid.filter(r=>r.decision==='pending')){if(briefSlots.length>=2)break;if(!briefSlots.includes(r.id))briefSlots.push(r.id)}
}
function renderBrief(){
 const k=kpis(),risky=k.risk+k.exc,all=zoneRecs(),pending=all.filter(r=>r.decision==='pending');
 $('#briefHead').innerHTML=risky?`<span class="hl">${pad(risky)} tugas</span> <span class="brief-long">perlu<br>sedikit perhatian.</span><span class="brief-short">perlu perhatian.</span>`:'Semua terkendali.<br><span class="hl">Terus bergerak.</span>';
 $('#briefNote').innerHTML=risky?`<strong>${pad(k.risk)} at risk</strong> · ${pad(k.exc)} exceptions.<br>Utamakan yang masih bisa diselamatkan.`:'Tidak ada tugas berisiko pada zona ini.<br>Kami tetap memantau, Anda bisa bernapas.';
 const route=zoneTasks().filter(t=>t.blocked&&t.risk!=='none').length,conflict=zoneTasks().filter(t=>t.riskWhy?.includes('bertabrakan')).length,node=zoneTasks().filter(t=>t.status==='pending_issue').length;
 $('#causes').innerHTML=[[route,'Waktu tempuh meningkat',72],[conflict,'Window teknisi bertabrakan',53],[node,'Kendala di service point',38]].map(([n,name,percent])=>`<div class="cause"><span class="cn">${pad(n)}</span><span class="cause-name">${name}</span><span class="cb" aria-hidden="true"><i style="width:${n?percent:0}%"></i></span></div>`).join('');
 $('#briefMeta').textContent=`${pad(pending.length)} rekomendasi · ${pending.length?Math.round(pending.reduce((a,r)=>a+r.conf,0)/pending.length):'—'}% confidence`;
 $('#pendingRecCount').textContent=pad(pending.length)+' MENUNGGU';
 ensureBriefSlots();
 $('#recList').innerHTML=briefSlots.length?briefSlots.map(id=>{
 const r=RECS.find(r=>r.id===id),t=TASKS.find(t=>t.id===r.taskId);
 if(r.decision!=='pending')return`<div class="rec is-${r.decision} rec-receipt" data-rec="${r.id}"><span class="decision-symbol">${r.decision==='approved'?icon('check',11):'−'}</span><div class="rt"><b>${r.decision==='approved'?'Disetujui. Langkah berikutnya siap.':'Ditolak. Penugasan tidak berubah.'}</b><div class="rec-meta">${esc(t?.code||'')} · tercatat ${fmtT(r.decidedAt)}</div></div><button class="next-rec" data-next="${r.id}">Berikutnya ${icon('arrow',9)}</button></div>`;
 return`<div class="rec" data-rec="${r.id}"><div class="rt"><b title="${esc(r.label)}">${esc(r.label)}</b><div class="rec-meta"><span>${esc(t?.code||'')}</span><span>·</span><span>hemat ~${r.saves} mnt</span><span class="confidence" title="Tingkat keyakinan rekomendasi">${r.conf}% yakin</span></div></div><button class="ap" data-approve="${r.id}" aria-label="Approve: ${esc(r.label)} untuk ${esc(t?.code||'')}">Approve</button><button class="rj" data-reject="${r.id}" aria-label="Reject: ${esc(r.label)} untuk ${esc(t?.code||'')}">Reject</button></div>`;
 }).join(''):`<div class="brief-empty">${icon('check',16)}<div>Antrean sudah bersih.<small>Semua rekomendasi di zona ini telah ditinjau.</small></div></div>`;
 bindDecisionButtons($('#recList'));
 $$('[data-next]',$('#recList')).forEach(b=>b.onclick=()=>{const slot=briefSlots.indexOf(b.dataset.next),next=pending.find(r=>!briefSlots.includes(r.id));if(next)briefSlots[slot]=next.id;else briefSlots.splice(slot,1);renderBrief();const target=$$('[data-rec]',$('#recList'))[Math.max(0,slot)];(target?.querySelector('button')||$('#reviewBtn')).focus({preventScroll:true})});
}
function bindDecisionButtons(scope){$$('[data-approve]',scope).forEach(b=>b.onclick=()=>decideRec(b.dataset.approve,true));$$('[data-reject]',scope).forEach(b=>b.onclick=()=>decideRec(b.dataset.reject,false))}
function decideRec(id,approve){
 const r=RECS.find(r=>r.id===id);if(!r||r.decision!=='pending')return;
 const t=TASKS.find(t=>t.id===r.taskId);if(!t){toast('Tugas tidak ditemukan. Muat ulang workspace.','error');return}
 const focused=document.activeElement,fromBrief=!!focused.closest('#recList'),fromQueue=!!focused.closest('#recQueue');
 $$(`[data-approve="${id}"],[data-reject="${id}"]`).forEach(b=>{b.disabled=true;b.setAttribute('aria-disabled','true')});
 r.decision=approve?'approved':'rejected';r.decidedAt=new Date(demoNow()).toISOString();r.decidedBy=SUPERVISOR.name;queueReviewed.add(id);
 let detail='Penugasan tetap seperti semula.';
 if(approve){
  if(r.type==='reassign'){
   const old=tech(t.tech),next=tech(r.sugId);if(next){t.tech=next.id;t.blocked=false;t.doubleBooking=false;t.schedStart+=15*MIN;detail=`${old?.name} → ${next.name}.`;taskLog(t,t.status,`Penugasan dialihkan ke ${next.name}.`)}
  }else if(r.type==='reschedule'){
   t.schedStart+=60*MIN;t.schedEnd+=60*MIN;t.slaDue+=60*MIN;t.doubleBooking=false;detail='Window layanan digeser 60 menit.';taskLog(t,t.status,detail);
  }else if(r.type==='escalate'){
   taskLog(t,'pending_issue','Dieskalasi ke supervisor zona.');t.status='pending_issue';detail='Tugas masuk tinjauan supervisor zona.';
  }else{detail='Notifikasi dicatat untuk pelanggan dan teknisi (simulasi).';taskLog(t,t.status,detail)}
 }
 addLog(t.id,`${approve?'Disetujui':'Ditolak'}: ${r.label}. ${detail}`);refreshRisks();persist();renderAll();
 $('#tkMsg').textContent=`${t.code} · keputusan ${approve?'disetujui':'ditolak'} dan tercatat.`;
 if(fromBrief){const receipt=$(`[data-rec="${id}"]`);receipt?.querySelector('button')?.focus({preventScroll:true})}
 if(fromQueue)$(`[data-queue="${id}"] .queue-log`)?.focus({preventScroll:true});
 toast(`${t.code} ${approve?'disetujui':'ditolak'}. ${detail}`,'success',{label:'Lihat log',run:()=>openAudit(t.id)});
}
/* Map geometry is an intentionally schematic, local SVG: no tiles, keys, or
   network requests. Focus, hover, click, and keyboard all share the same state. */
const TECH_POS={'u-rizky':[327,229],'u-siti':[392,217],'u-budi':[312,158],'u-dewi':[416,69],'u-fajar':[526,130],'u-maria':[123,138],'u-omar':[373,52],'u-agus':[267,165]};
const POINT_POS={'sp-1':[331,249],'sp-2':[399,240],'sp-3':[319,178],'sp-4':[382,38],'sp-5':[537,111],'sp-6':[111,158],'sp-7':[359,209],'sp-8':[432,54]};
function mapTasks(){const seen=new Set();return zoneTasks().filter(t=>t.status==='in_progress').sort((a,b)=>(a.id===selectedId?-1:b.id===selectedId?1:0)).filter(t=>{if(seen.has(t.tech))return false;seen.add(t.tech);return true})}
function mapRoute(t){const [x,y]=TECH_POS[t.tech]||[327,229],[tx,ty]=POINT_POS[t.point]||[399,240];return`M${x} ${y} C${x-8} ${y-21},${tx+10} ${ty-18},${tx} ${ty}`}
function mapPreviewHTML(){const t=sel(),tc=tech(t.tech)||TECHS[0];return`${avatar(tc,22)}<div><b>${tc.name}</b><div class="mini">${esc(t.code)} · ETA ${fmtT(t.slaDue)} · ${t.risk==='none'?'On track':t.risk==='at_risk'?'At risk':'Exception'}</div></div><button class="map-focus" data-map-detail="${t.id}" aria-label="Lihat detail ${esc(t.code)}">Detail ${icon('upRight',8)}</button>`}
function mapSVG(big=false){
 const markers=mapTasks(),selected=sel();
 const buildings=Array.from({length:38},(_,i)=>{const x=27+(i*73)%558,y=25+(i*41)%242;return`<rect x="${x}" y="${y}" width="${14+(i%4)*7}" height="${7+(i%3)*6}" rx="2" fill="${i%3?'#E0E4D6':'#DCE1D0'}" opacity=".8" transform="rotate(${i%2?5:-7} ${x} ${y})"/>`}).join('');
 const smallRoads=['M12 91C128 79 180 91 282 78S487 55 609 66','M-2 210C111 188 218 204 311 216S500 229 615 209','M69 -6C89 81 64 156 91 312','M210 -1C192 80 211 185 199 308','M475 -4C450 76 480 181 458 308','M561 0C548 91 569 209 585 310','M0 132C139 140 213 109 340 117S489 161 607 142','M-8 252C153 258 218 243 338 260S518 272 609 250','M148 -8C152 88 132 208 161 308','M261 -8C252 65 278 139 264 313','M417 0C399 101 419 175 410 305'];
 const roads=['M-10 176C120 168 245 180 354 153S500 102 615 105','M353 -5C355 89 345 149 360 214S370 266 359 309','M4 54C138 57 238 40 342 51S520 78 609 62'];
 return`<div class="map-shell${big?' map-big':''}"${big?' style="height:460px"':''}>
 <svg class="map-svg" viewBox="0 0 600 300" preserveAspectRatio="xMidYMid slice" role="group" aria-label="Peta skematis posisi teknisi Jabodetabek. Gunakan Tab untuk memilih marker.">
 <defs><pattern id="${big?'big':'dash'}-grain" width="7" height="7" patternUnits="userSpaceOnUse"><circle cx="2" cy="2" r=".35" fill="#A4AD97" opacity=".13"/></pattern></defs>
 <rect width="600" height="300" fill="#EBEEE4"/>
 <path d="M0 0h165l-18 35-31 19-42-8L0 65ZM440 0h160v92l-35-8-29-22-44 4-36-31ZM0 234l45 6 36 29 75 11 6 20H0ZM435 300l6-54 46-18 65 9 48-11v74Z" fill="#DFE5D4"/>
 ${buildings}
 <path d="M228 -10C246 41 215 81 237 118S289 152 281 195 297 237 276 312" fill="none" stroke="#CEDBD2" stroke-width="6"/>
 <path d="M230 -10C248 41 217 81 239 118S291 152 283 195 299 237 278 312" fill="none" stroke="#E0E9E0" stroke-width="1"/>
 ${smallRoads.map(d=>`<path d="${d}" fill="none" stroke="#F8F9F2" stroke-width="3"/>`).join('')}
 ${roads.map(d=>`<path d="${d}" fill="none" stroke="#D7DDCC" stroke-width="10"/><path d="${d}" fill="none" stroke="#FCFCF6" stroke-width="7"/><path d="${d}" fill="none" stroke="#E3E7DC" stroke-width=".5"/>`).join('')}
 <path d="M388 17C407 68 389 112 373 155S351 219 341 288" fill="none" stroke="#D6DCC9" stroke-width="8"/>
 <path d="M388 17C407 68 389 112 373 155S351 219 341 288" fill="none" stroke="#FBFBF4" stroke-width="5"/>
 <path d="M331 249 359 209 373 155 399 107 416 69" fill="none" stroke="#B7C5A8" stroke-width="1.4" stroke-dasharray="3 3"/>
 <path class="map-route-active" d="${mapRoute(selected)}" fill="none" stroke="#BB6F4D" stroke-width="2.2"/>
 <text class="map-label" x="349" y="29">JAKARTA</text><text class="map-label" x="497" y="94">BEKASI</text><text class="map-label" x="84" y="118">TANGERANG</text><text class="map-label" x="289" y="145">DEPOK</text><text class="map-label" x="290" y="281">BOGOR</text><text class="map-minor-label" x="402" y="258">Sentul</text><text class="map-minor-label" x="374" y="198">Cibinong</text><text class="map-road-label" x="391" y="175" transform="rotate(-68 391 175)">JAGORAWI</text>
 ${POINTS.filter(p=>zoneFilter==='all'||p.zone===zoneFilter).map(p=>{const[x,y]=POINT_POS[p.id];return`<g aria-label="${esc(p.name)}, ${p.cap}"><rect x="${x-3}" y="${y-3}" width="6" height="6" rx="1" fill="${p.cap==='normal'?'#FBFCF5':'#646D59'}" stroke="#757D68" stroke-width=".8"/></g>`}).join('')}
 ${markers.map(t=>{const[x,y]=TECH_POS[t.tech]||[327,229],tc=tech(t.tech),c=t.risk==='exception'?'#A45B40':t.risk==='at_risk'?'#8A7036':'#657D59';return`<g class="mapmarker ${t.id===selectedId?'selected':''}" data-map-task="${t.id}" transform="translate(${x} ${y})" tabindex="0" role="button" aria-pressed="${t.id===selectedId}" aria-label="${tc.name}, ${esc(t.code)}, ${t.risk==='none'?'on track':t.risk==='at_risk'?'at risk':'exception'}, ETA ${fmtT(t.slaDue)}"><circle r="17" fill="transparent"/><circle class="selection-ring" r="13"/><g class="marker-body"><circle class="marker-core" r="8.3" fill="${c}"/><text class="marker-initials" text-anchor="middle" y="2.3">${tc.initials}</text></g></g>`}).join('')}
 <rect width="600" height="300" fill="url(#${big?'big':'dash'}-grain)" pointer-events="none"/>
 </svg>
 <div class="map-topline"><span class="map-scope">${zoneFilter==='all'?'JABODETABEK':esc(zName(zoneFilter).toUpperCase())} / ${pad(markers.length)} FIELD UNITS</span><button class="map-expand" data-expand-map aria-label="${big?'Kembali ke dashboard':'Buka peta lebih besar'}" title="${big?'Dashboard':'Buka peta lebih besar'}">${icon('expand',11)}</button></div>
 <div class="map-tooltip" role="tooltip" aria-hidden="true"></div><div class="map-preview" aria-label="Tugas terpilih">${mapPreviewHTML()}</div><div class="map-scale">5 km</div></div>`;
}
function selectTask(id,{feedback=true}={}){
 const t=TASKS.find(t=>t.id===id);if(!t)return;selectedId=id;
 renderHero();markSelectedTask();
 $$('.map-preview').forEach(el=>{el.innerHTML=mapPreviewHTML()});
 $$('.map-route-active').forEach(path=>path.setAttribute('d',mapRoute(t)));
 bindMapDetail();
 if(feedback)announce(`${tech(t.tech)?.name}. ${t.code} dipilih. ETA ${fmtT(t.slaDue)}. Kartu fokus dan detail peta diperbarui.`);
}
function markSelectedTask(){
 $$('.mapmarker').forEach(m=>{const yes=m.dataset.mapTask===selectedId;m.classList.toggle('selected',yes);m.setAttribute('aria-pressed',String(yes))});
 $$('.trow[data-task],.gbar[data-task]').forEach(m=>m.classList.toggle('selected',m.dataset.task===selectedId));
}
function bindMapDetail(){$$('[data-map-detail]').forEach(b=>b.onclick=()=>openTaskDetails(b.dataset.mapDetail))}
function bindMap(){
 $$('.map-shell').forEach(shell=>{
 const tip=$('.map-tooltip',shell);
 $$('.mapmarker',shell).forEach(marker=>{
  const t=TASKS.find(t=>t.id===marker.dataset.mapTask),tc=tech(t.tech);
  const show=()=>{
   tip.innerHTML=`<strong>${tc.name}</strong><small>${esc(t.code)} · ETA ${fmtT(t.slaDue)} · ${t.risk==='none'?'On track':t.risk==='at_risk'?'At risk':'Exception'}</small>`;
   const r=marker.getBoundingClientRect(),p=shell.getBoundingClientRect();
   tip.style.left=Math.max(8,Math.min(p.width-190,r.left-p.left+10))+'px';tip.style.top=Math.max(42,Math.min(p.height-97,r.top-p.top-31))+'px';tip.classList.add('on');tip.setAttribute('aria-hidden','false');
  };
  const hide=()=>{tip.classList.remove('on');tip.setAttribute('aria-hidden','true')};
  marker.onmouseenter=show;marker.onmouseleave=hide;marker.onfocus=show;marker.onblur=hide;
  marker.onclick=()=>{selectTask(t.id);hide()};
  marker.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();selectTask(t.id);hide()}};
 });
 $('[data-expand-map]',shell).onclick=()=>showView(shell.classList.contains('map-big')?'dashboard':'livemap');
 });bindMapDetail();
}
function renderMaps(){
 $('#dashMap').innerHTML=mapSVG();$('#bigMap').innerHTML=mapSVG(true);bindMap();
 $('#mapMeta').textContent=(zoneFilter==='all'?'Jabodetabek':zName(zoneFilter))+' · '+kpis().onField+' teknisi';
}
/* The schedule has fixed figure widths, an explicit now line, and separate lanes
   for genuine overlap instead of exaggerated hover scaling. */
function timelineHTML(full=false){
 const listTech=TECHS.filter(tc=>zoneFilter==='all'||tc.zone===zoneFilter).slice(0,full?8:4),nowPct=Math.max(0,Math.min(100,(demoNow()-dayBase)/(10*60*MIN)*100));
 const conflictCount=zoneTasks().filter(t=>t.doubleBooking&&!['completed','cancelled'].includes(t.status)).length;
 const rows=listTech.map(tc=>{
  const mine=TASKS.filter(t=>t.tech===tc.id&&t.status!=='cancelled'),current=mine.filter(t=>['in_progress','pending_issue'].includes(t.status)),queued=mine.filter(t=>t.status==='queued').sort((a,b)=>a.schedStart-b.schedStart),done=mine.filter(t=>t.status==='completed').sort((a,b)=>b.schedEnd-a.schedEnd);
  const list=[...done.slice(0,1),...current.slice(0,full?2:1),...queued.slice(0,full?2:1)];
  const conflict=list.some(t=>t.doubleBooking);
  const bars=list.map((t,i)=>{
   const raw=(t.schedStart-dayBase)/(10*60*MIN)*100,left=Math.max(0,Math.min(97,raw)),width=Math.max(3,Math.min(100-left,(t.schedEnd-t.schedStart)/(10*60*MIN)*100));
   const col=t.risk==='exception'?'#9C6348':t.risk==='at_risk'?'#A58C53':t.status==='queued'?'#8F9A7D':'#617258';
   const lane=conflict&&t.status!=='completed'?(t.doubleBooking?`top:${full?34:25}px;height:${full?18:14}px;`:`top:${full?10:5}px;height:${full?18:14}px;`):'';
   return`<button class="gbar ${t.status==='completed'?'done':''} ${t.doubleBooking?'conflict':''} ${selectedId===t.id?'selected':''}" style="left:${left}%;width:${width}%;background:${col};color:${t.status==='completed'?'#4A5240':t.risk==='at_risk'||t.status==='queued'?'#222522':'#FFFFFF'};${lane}" data-task="${t.id}" aria-label="${esc(t.code)}, ${esc(t.title)}, ${fmtT(t.schedStart)} sampai ${fmtT(t.schedEnd)}${t.doubleBooking?', konflik jadwal':''}" title="${esc(t.code)} · ${fmtT(t.schedStart)}–${fmtT(t.schedEnd)} · ${esc(t.title)}">${width<6?'':width<10?esc(t.code.replace('FP-','')):esc(t.code)}${t.doubleBooking?' !':''}</button>`;
  }).join('');
  const idle=!current.length?'<span class="gbar idle" style="left:59%;width:22%">Slot tersedia</span>':'';
  return`<div class="tl-row"><div class="tl-who">${avatar(tc,23)}<div><b>${tc.name}</b><span class="${conflict?'conflict-label':''}">${conflict?'Konflik window':tc.unit}</span></div></div><div class="tl-track">${bars}${idle}</div></div>`;
 }).join('');
 return`<div class="timeline ${full?'timeline-full':''}" style="--now:${nowPct}%"><div class="tl-head">${[8,10,12,14,16,18].map(h=>`<span style="left:${(h-8)*10}%">${pad(h)}:00</span>`).join('')}<span class="now-label" style="left:${nowPct}%">${fmtT(demoNow())}</span></div>${rows||'<div class="empty">Belum ada teknisi di zona ini.</div>'}</div><div class="timeline-footer"><span class="${conflictCount?'conflict-text':''}">${conflictCount?`${pad(conflictCount)} konflik jadwal · perlu penyesuaian`:'Tidak ada konflik jadwal'}</span><span>${full?'08:00–18:00 WIB':pad(listTech.length)+' / '+pad(TECHS.length)+' teknisi'} · hari ini</span></div>`;
}
function renderTimelines(){
 $('#dashTimeline').innerHTML=timelineHTML();$('#fullTimeline').innerHTML=timelineHTML(true);
 $$('.gbar[data-task]').forEach(b=>b.onclick=()=>{selectTask(b.dataset.task,{feedback:false});openTaskDetails(b.dataset.task)});
}
function taskRow(t,full){
 const tc=tech(t.tech);
 return`<tr class="trow ${t.id===selectedId?'selected':''}" data-task="${t.id}" tabindex="0" aria-label="Buka ${esc(t.code)}, ${esc(t.title)}"><td><b>${esc(t.code)}</b><div class="mini">${esc(t.title)}</div></td>${full?`<td>${esc(t.customer)}</td>`:''}<td>${zName(t.zone)}<div class="mini">${esc(pName(t.point))}</div></td><td><span style="display:inline-flex;gap:7px;align-items:center">${avatar(tc,23)}<span>${tc.name}<span class="mini" style="display:block">${tc.unit}</span></span></span></td><td>${statusPill(t.status)}</td><td>${riskPill(t)}</td><td class="sla-cell"><b>${fmtT(t.slaDue)}</b><div class="mini">${t.status==='completed'?'Selesai':t.remain<0?Math.abs(t.remain)+' mnt lewat':t.remain+' mnt lagi'}</div></td><td class="progress-cell"><span class="mbar"><i style="width:${t.progress}%;${t.risk==='exception'?'background:var(--accent)':''}"></i></span><b>${pad(t.progress)}%</b></td><td style="color:var(--muted)">${icon('upRight',10)}</td></tr>`;
}
function resetFilters(){kpiFilter='all';zoneFilter='all';pointFilter='all';query='';$('#zoneFilter').value='all';$('#globalSearch').value='';$('#fStatus').value='';$('#fRisk').value='';briefSlots=[];renderAll();announce('Semua filter direset.')}
function renderTasks(){
 const list=visibleTasks(),dash=list.slice(0,6),status=$('#fStatus').value,risk=$('#fRisk').value;
 $('#dashTasks').innerHTML=dash.map(t=>taskRow(t,false)).join('');$('#dashTasksEmpty').style.display=dash.length?'none':'block';
 if(!dash.length)$('#dashTasksEmpty').innerHTML='<span class="empty-title">Tidak ada yang terlewat.</span>Tidak ada tugas yang cocok dengan filter ini.<br><button class="btn-ghost" data-reset-filter>Reset filter</button>';
 const all=TASKS.filter(t=>(zoneFilter==='all'||t.zone===zoneFilter)&&(pointFilter==='all'||t.point===pointFilter)&&(!status||t.status===status)&&(!risk||t.risk===risk)&&(!query||(t.code+' '+t.title+' '+t.customer+' '+tech(t.tech)?.name).toLowerCase().includes(query)));
 $('#allTasks').innerHTML=all.map(t=>taskRow(t,true)).join('');$('#allTasksEmpty').style.display=all.length?'none':'block';
 if(!all.length)$('#allTasksEmpty').innerHTML='<span class="empty-title">Belum menemukan yang dicari?</span>Coba kata kunci lain atau longgarkan filter Anda.<br><button class="btn-ghost" data-reset-filter>Reset semua filter</button>';
 $$('[data-reset-filter]').forEach(b=>b.onclick=resetFilters);
 $$('.trow[data-task]').forEach(row=>{
  const focus=()=>{selectTask(row.dataset.task,{feedback:false});openTaskDetails(row.dataset.task)};
  row.onclick=focus;row.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();focus()}};
 });
 $('#taskHint').textContent=`${pad(list.length)} tugas · pilih baris untuk detail`;
}
/* Existing destinations, with the same navigation order and responsibilities. */
function renderTechs(){
 $('#techCards').innerHTML=TECHS.filter(tc=>zoneFilter==='all'||tc.zone===zoneFilter).map(tc=>{
  const mine=TASKS.filter(t=>t.tech===tc.id),active=mine.filter(t=>['queued','in_progress','pending_issue'].includes(t.status)),done=mine.filter(t=>t.status==='completed').length,risk=active.filter(t=>t.risk!=='none').length;
  return`<div class="tcard"><div style="display:flex;gap:10px;align-items:center">${avatar(tc,35)}<div><h4>${tc.name}</h4><div class="mini" style="margin-top:3px">${tc.unit} · ${tc.skill}</div></div><span class="pill ${risk?'amber':'green'}" style="margin-left:auto">${risk?risk+' berisiko':'On track'}</span></div><div style="margin-top:14px"><div class="stat-row"><span>Tugas aktif</span><b>${pad(active.length)}</b></div><div class="stat-row"><span>Selesai hari ini</span><b>${pad(done)}</b></div><div class="stat-row"><span>Zona</span><b>${zName(tc.zone)}</b></div><div class="stat-row"><span>Kontak</span><a class="link" href="tel:${tc.phone.replace(/\s/g,'')}">${tc.phone}</a></div></div><div class="label-mono" style="margin-top:14px;font-size:8px">Kapasitas terjadwal / ${Math.min(100,active.length*20)}%</div><div class="bar"><i style="width:${Math.min(100,active.length*20)}%;background:${active.length>4?'var(--accent)':'var(--green)'}"></i></div></div>`;
 }).join('');
}
function renderPoints(){
 const rows=POINTS.filter(p=>zoneFilter==='all'||p.zone===zoneFilter).map(p=>({p,active:TASKS.filter(t=>t.point===p.id&&['queued','in_progress','pending_issue'].includes(t.status)).length,pill:`<span class="pill ${p.cap==='normal'?'green':p.cap==='congested'?'amber':'red'}">${p.cap==='normal'?'Normal':p.cap==='congested'?'Congested':'Outage'}</span>`}));
 $('#pointRows').innerHTML=rows.map(({p,active,pill})=>`<tr class="trow" data-point="${p.id}" tabindex="0"><td><b>${p.code}</b><div class="mini">${p.name}</div></td><td>${zName(p.zone)}</td><td>${pill}</td><td style="font-family:var(--mono);text-align:right">${pad(active)}</td></tr>`).join('');
 $('#pointTable').innerHTML=rows.map(({p,active,pill})=>`<tr><td><b>${p.code}</b></td><td>${p.name}</td><td>${zName(p.zone)}</td><td class="mini" style="font-family:var(--mono)">${p.lat.toFixed(4)}, ${p.lng.toFixed(4)}</td><td>${pill}</td><td style="font-family:var(--mono);text-align:right">${pad(active)}</td></tr>`).join('');
 $$('#pointRows [data-point]').forEach(row=>{const run=()=>{pointFilter=row.dataset.point;$('#fStatus').value='';$('#fRisk').value='';showView('tasks');renderTasks();toast('Menampilkan tugas di '+pName(pointFilter))};row.onclick=run;row.onkeydown=e=>{if(e.key==='Enter')run()}});
}
function renderCustomers(){
 const grouped={};zoneTasks().forEach(t=>{const c=grouped[t.customer]??={name:t.customer,zone:t.zone,total:0,done:0,risk:0,next:null};c.total++;if(t.status==='completed')c.done++;if(t.risk!=='none')c.risk++;if(!['completed','cancelled'].includes(t.status)&&(!c.next||t.slaDue<c.next))c.next=t.slaDue});
 $('#custRows').innerHTML=Object.values(grouped).sort((a,b)=>b.total-a.total).map(c=>`<tr><td><b>${esc(c.name)}</b></td><td>${zName(c.zone)}</td><td class="num">${pad(c.total)}</td><td class="num">${pad(c.done)}</td><td>${c.risk?`<span class="pill amber">${pad(c.risk)} berisiko</span>`:'<span class="pill green">Aman</span>'}</td><td class="num">${c.next?fmtDT(c.next):'—'}</td></tr>`).join('');
}
function renderRecQueue(){
 const list=zoneRecs().filter(r=>r.decision==='pending'||queueReviewed.has(r.id));
 $('#recQueue').innerHTML=list.length?list.map(r=>{
  const t=TASKS.find(t=>t.id===r.taskId),sug=tech(r.sugId),decided=r.decision!=='pending';
  return`<div class="tcard queue-card ${decided?'is-'+r.decision:''}" data-queue="${r.id}"><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><span class="pill ${decided?r.decision==='approved'?'green':'grey':'pur'}">${decided?r.decision==='approved'?'Disetujui':'Ditolak':r.type}</span><b style="font-size:12px;font-weight:500">${esc(r.label)}</b><span class="mini" style="margin-left:auto;font-family:var(--mono)">${r.conf}% yakin</span></div><p style="font-size:11px;color:var(--muted);line-height:1.6;margin:12px 0">${esc(t?.code)} · ${esc(t?.title)}<br>${esc(r.summary)}</p><div class="stat-row"><span>Teknisi saat ini</span><b>${tech(t?.tech)?.name||'—'}</b></div><div class="stat-row"><span>Teknisi alternatif</span><b>${sug?.name||'—'} · ${sug?zName(sug.zone):''}</b></div><div class="stat-row"><span>Potensi penghematan</span><b>~${r.saves} menit</b></div>${decided?`<div class="queue-decision ${r.decision==='rejected'?'rejected':''}">${r.decision==='approved'?icon('check',12):'−'}<span>${r.decision==='approved'?'Keputusan diterapkan.':'Penugasan tidak berubah.'}</span><button class="link queue-log" style="margin-left:auto" data-log-task="${t?.id}">Lihat log ↗</button></div>`:`<div style="display:flex;gap:8px;margin-top:16px"><button class="btn-pur" data-approve="${r.id}">${icon('check',12)} Approve</button><button class="btn-ghost" data-reject="${r.id}">Reject</button><button class="text-button" style="margin-left:auto" data-queue-detail="${t?.id}">Detail ${icon('upRight',10)}</button></div>`}</div>`;
 }).join(''):'<div class="tcard empty" style="grid-column:1/-1"><span class="empty-title">Ruang untuk bernapas.</span>Semua rekomendasi pada zona ini sudah ditinjau. Terima kasih.</div>';
 bindDecisionButtons($('#recQueue'));$$('[data-log-task]',$('#recQueue')).forEach(b=>b.onclick=()=>openAudit(b.dataset.logTask));$$('[data-queue-detail]',$('#recQueue')).forEach(b=>b.onclick=()=>openTaskDetails(b.dataset.queueDetail));
}
function renderReports(){
 const k=kpis(),decided=zoneRecs().filter(r=>r.decision!=='pending'),approved=decided.filter(r=>r.decision==='approved'),saved=approved.filter(r=>TASKS.find(t=>t.id===r.taskId)?.risk==='none').length;
 const cards=[['SLA on-time completion',k.slaRate+'%','Target ≥ 94%',k.slaRate>=94?'green':'amber'],['Rekomendasi ditinjau',pad(decided.length),'dari '+pad(zoneRecs().length)+' rekomendasi','grey'],['Saved-at-risk rate',approved.length?Math.round(saved/approved.length*100)+'%':'—','Target ≥ 80%','green']];
 $('#successMetrics').innerHTML=cards.map(([label,value,sub,color])=>`<div class="tcard"><div class="label-mono" style="font-size:8px">${label}</div><div class="kbig" style="margin-top:14px">${value}</div><span class="pill ${color}" style="margin-top:14px">${sub}</span></div>`).join('');
 $('#acceptList').innerHTML=['CSV mengikuti filter zona, status KPI, dan pencarian aktif.','Ringkasan menyertakan status tugas dan antrean rekomendasi.','Cetak / PDF memakai tampilan laporan yang bersih.','Data contoh dan keputusan tersimpan lokal, bukan di server.'].map(t=>`<div class="checkline"><span class="ck">${icon('check',11)}</span><span>${t}</span></div>`).join('');
}
function renderField(){
 const mine=zoneTasks().filter(t=>['queued','in_progress','pending_issue'].includes(t.status)),prior=$('#ffTask').value;
 $('#ffTask').innerHTML=mine.map(t=>`<option value="${t.id}">${esc(t.code)} — ${esc(t.title)} (${zName(t.zone)})</option>`).join('');
 if(mine.some(t=>t.id===prior))$('#ffTask').value=prior;
 const sync=()=>{const t=TASKS.find(t=>t.id===$('#ffTask').value);if(!t)return;const tc=tech(t.tech);$('#fieldAv').textContent=tc.initials;$('#fieldAv').style.background=tc.color;$('#fieldTechName').textContent=tc.name;$('#ffProgress').value=t.progress;$('#ffPctLbl').textContent=t.progress+'%';$('#ffStatus').value=t.status;$('#fieldTechName').parentElement.querySelector('div').textContent='Field Technician · Zona '+zName(tc.zone)};
 $('#ffTask').onchange=sync;$('#ffProgress').oninput=e=>$('#ffPctLbl').textContent=e.target.value+'%';sync();
 $('#fieldLogs').innerHTML=LOGS.slice(0,8).map(logHTML).join('')||'<div class="empty">Belum ada pembaruan pada sesi ini.</div>';
}
function renderSettings(){
 $('#zoneList').innerHTML=ZONES.map(z=>`<div class="stat-row"><span><b style="display:inline;font-family:var(--mono)">${z.code}</b> · ${z.name}<br><span class="mini">${z.region}</span></span><b>${pad(TASKS.filter(t=>t.zone===z.id&&['queued','in_progress','pending_issue'].includes(t.status)).length)} aktif</b></div>`).join('');
}
function renderHelp(){
 const steps=[['Lihat gambaran besarnya','Mulai dari KPI. Pilih zona atau klik angka untuk memfilter penugasan.'],['Fokus pada yang mendesak','Task Focus menyatukan teknisi, window layanan, ETA, dan progres rute.'],['Tinjau rekomendasi','Baca sinyal dan tingkat keyakinan. Approve atau Reject tanpa berpindah halaman.'],['Beri kabar dari lapangan','Field update mengubah status tugas. KPI dan peta langsung mengikuti.'],['Simpan jejak keputusan','Buka aktivitas untuk riwayat, lalu ekspor CSV atau ringkasan untuk tim.']];
 $('#flowSteps').innerHTML=steps.map(([title,text],i)=>`<div class="flowstep"><span class="fn">${pad(i+1)}</span><div><b style="font-size:12px;font-weight:500">${title}</b><p style="font-size:11px;color:var(--muted);line-height:1.6;margin-top:4px">${text}</p></div></div>`).join('');
}
function logHTML(l){const t=TASKS.find(t=>t.id===l.taskId);return`<div class="logitem"><time class="lt">${fmtT(l.at)} WIB</time><div><b style="font-weight:500">${esc(t?.code||'WORKSPACE')}</b> ${esc(l.text)}<div class="mini">${esc(l.by)} · aktivitas lokal</div></div></div>`}
function renderAudit(taskId){
 const t=TASKS.find(t=>t.id===taskId),logs=taskId?LOGS.filter(l=>l.taskId===taskId):LOGS;
 $('#auditOverlay h3').textContent=t?'Aktivitas · '+t.code:'AI activity & audit log';
 $('#auditList').innerHTML=logs.slice(0,40).map(logHTML).join('')||'<div class="empty"><span class="empty-title">Belum ada jejak di sini.</span>Perubahan berikutnya akan tercatat pada panel ini.</div>';
}
function openAudit(taskId){renderAudit(taskId);openOverlay('auditOverlay')}
function openTaskDetails(id){
 const t=TASKS.find(t=>t.id===id);if(!t)return;const tc=tech(t.tech);
 $('#detailCode').textContent=t.code+' / TASK DETAILS';$('#detailModalTitle').textContent=t.customer;
 const logs=LOGS.filter(l=>l.taskId===id).slice(0,5);
 $('#detailBody').innerHTML=`<div class="task-detail-status">${statusPill(t.status)}${riskPill(t)}</div><div class="detail-heading">${esc(t.title)}</div><div class="task-detail-grid"><div class="stat-row"><span>Teknisi</span><b>${tc.name}</b></div><div class="stat-row"><span>Unit & zona</span><b>${tc.unit} · ${zName(t.zone)}</b></div><div class="stat-row"><span>Service point</span><b>${esc(pName(t.point))}</b></div><div class="stat-row"><span>Window layanan</span><b class="mono">${fmtT(t.schedStart)}–${fmtT(t.schedEnd)} WIB</b></div><div class="stat-row"><span>ETA / batas SLA</span><b class="mono" style="color:${t.risk!=='none'?'var(--accent)':'var(--ink)'}">${fmtT(t.slaDue)} WIB</b></div><div class="stat-row"><span>Progres</span><b class="mono">${pad(t.progress)}%</b></div></div><div class="bar" aria-label="Progres ${t.progress} persen"><i style="width:${t.progress}%"></i></div>${t.riskWhy?`<p style="font-size:11px;line-height:1.6;color:var(--accent);margin-top:13px">${esc(t.riskWhy)}</p>`:''}<div class="detail-contact"><a class="btn-ghost" href="tel:${tc.phone.replace(/\s/g,'')}">${icon('phone',12)} Hubungi ${tc.name.split(' ')[0]} · ${tc.phone}</a></div><div class="detail-history-title">Riwayat terbaru</div>${logs.length?logs.map(logHTML).join(''):'<p class="mini" style="margin-top:10px">Belum ada perubahan pada tugas ini dalam sesi demo.</p>'}`;
 openOverlay('detailOverlay');
}
/* Native download and print are intentionally client-side. */
function filteredForExport(){if(currentView==='tasks'){const ids=new Set($$('#allTasks [data-task]').map(r=>r.dataset.task));return TASKS.filter(t=>ids.has(t.id))}return visibleTasks()}
function download(name,content,type){const a=document.createElement('a'),url=URL.createObjectURL(new Blob([content],{type}));a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1200)}
function exportCSV(){
 const rows=filteredForExport(),cell=v=>{let s=String(v??'');if(/^[=+@]/.test(s))s="'"+s;return'"'+s.replace(/"/g,'""')+'"'},headers=['task_code','title','customer','zone','service_point','technician','status','risk_level','progress_pct','sla_due_at'];
 const csv='\uFEFF'+[headers.join(','),...rows.map(t=>[t.code,t.title,t.customer,zName(t.zone),pName(t.point),tech(t.tech)?.name,t.status,t.risk,t.progress,new Date(t.slaDue).toISOString()].map(cell).join(','))].join('\r\n');
 download('fieldpulse-tasks-2026-12-06.csv',csv,'text/csv;charset=utf-8');toast(`CSV siap. ${rows.length} tugas diekspor sesuai filter.`);
}
function exportSummary(){const k=kpis();download('fieldpulse-summary-2026-12-06.txt',`FieldPulse — Ringkasan Operasional\n06 Desember 2026 · ${fmtT(demoNow())} WIB\nData contoh / workspace lokal\nZona: ${zoneFilter==='all'?'Semua zona':zName(zoneFilter)}\n\nActive tasks : ${k.active}\nIn progress  : ${k.inprog}\nCompleted    : ${k.done}\nLate         : ${k.late}\nAt risk      : ${k.risk}\nExceptions   : ${k.exc}\n\nRekomendasi menunggu: ${zoneRecs().filter(r=>r.decision==='pending').length}\n`+zoneRecs().map(r=>`- [${r.decision}] ${r.label} (${r.conf}% yakin)`).join('\n'),'text/plain;charset=utf-8');toast('Ringkasan operasional berhasil diunduh.')}
function renderAll(){refreshRisks();renderKPIs();renderHero();renderBrief();renderMaps();renderTimelines();renderTasks();renderTechs();renderPoints();renderCustomers();renderRecQueue();renderReports();renderSettings();renderHelp();syncChips()}
let overlayTrigger=null;
function openOverlay(id){
 const target=document.getElementById(id);if(!target)return;
 const visible=$('.overlay.on');if(visible&&visible!==target){visible.classList.remove('on');visible.setAttribute('aria-hidden','true')}
 if(!visible)overlayTrigger=document.activeElement;
 target.classList.add('on');target.setAttribute('aria-hidden','false');document.body.style.overflow='hidden';
 requestAnimationFrame(()=>{const first=$('input,select,textarea,button:not([data-close]),[tabindex="0"]',target);(first||$('.modal',target))?.focus({preventScroll:true})});
}
function closeOverlay(id){
 const target=id?document.getElementById(id):$('.overlay.on');if(!target)return;
 target.classList.remove('on');target.setAttribute('aria-hidden','true');document.body.style.overflow='';
 if(overlayTrigger?.isConnected)overlayTrigger.focus({preventScroll:true});else $('#newTaskBtn').focus({preventScroll:true});
}
const reduced=()=>matchMedia('(prefers-reduced-motion: reduce)').matches;
function showView(name){
 const view=document.getElementById('view-'+name);if(!view)return;
 currentView=name;$$('.view').forEach(v=>v.classList.toggle('on',v===view));
 $$('#sidenav [data-view]').forEach(b=>{const yes=b.dataset.view===name;b.classList.toggle('on',yes);if(yes)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')});
 if(name==='field')renderField();if(name==='reports')renderReports();if(name==='dispatch')renderRecQueue();
 window.scrollTo({top:0,behavior:reduced()?'instant':'smooth'});announce($('#sidenav [data-view="'+name+'"]').getAttribute('aria-label')+' terbuka.');
}
let palItems=[],palIndex=0;
function buildPalette(q=''){
 const actions=[{label:'Buat tugas baru',tag:'ACTION',run:()=>$('#newTaskBtn').click()},{label:'Export CSV',tag:'ACTION',run:exportCSV},{label:'Ganti mode tampilan',tag:'ACTION',run:toggleTheme},...$$('#sidenav [data-view]').map(b=>({label:b.getAttribute('aria-label'),tag:'PAGE',run:()=>showView(b.dataset.view)}))];
 const tasks=TASKS.map(t=>({label:t.code+' — '+t.title,tag:tech(t.tech)?.name||'TASK',run:()=>{selectTask(t.id,{feedback:false});openTaskDetails(t.id)}}));
 return [...actions,...tasks].filter(a=>(a.label+' '+a.tag).toLowerCase().includes(q.toLowerCase())).slice(0,12);
}
function renderPalette(){
 palItems=buildPalette($('#palInput').value);palIndex=Math.max(0,Math.min(palIndex,palItems.length-1));
 $('#paletteList').innerHTML=palItems.length?palItems.map((it,i)=>`<button class="pal-item ${i===palIndex?'sel':''}" id="pal-option-${i}" role="option" aria-selected="${i===palIndex}" tabindex="-1" data-pal-index="${i}"><span>${esc(it.label)}</span><span class="pal-tag">${esc(it.tag)}</span></button>`).join(''):'<div class="empty">Tidak ada hasil. Coba kode tugas atau nama teknisi.</div>';
 $('#palInput').setAttribute('aria-activedescendant',palItems.length?'pal-option-'+palIndex:'');
 $$('[data-pal-index]').forEach(b=>b.onclick=()=>{const action=palItems[+b.dataset.palIndex];closeOverlay('paletteOverlay');action?.run()});
}
function openPalette(){palIndex=0;$('#palInput').value='';renderPalette();openOverlay('paletteOverlay')}
function syncTheme(){const dark=document.documentElement.dataset.theme==='dark';$('#themeBtn').innerHTML=icon(dark?'sun':'moon',15);$('#themeBtn').setAttribute('aria-label',dark?'Aktifkan mode terang':'Aktifkan mode gelap');$('#themeBtn').setAttribute('aria-pressed',String(dark))}
function toggleTheme(){const root=document.documentElement,dark=root.dataset.theme!=='dark';if(dark)root.dataset.theme='dark';else delete root.dataset.theme;try{localStorage.setItem('fp-theme',dark?'dark':'light')}catch(e){}syncTheme();announce(dark?'Mode gelap aktif.':'Mode terang aktif.')}
function init(){
 try{if(localStorage.getItem('fp-theme')==='dark')document.documentElement.dataset.theme='dark'}catch(e){}syncTheme();
 $('#todayLine').textContent='MINGGU, 06 DESEMBER 2026 · OPERATIONS';$('#localClock').textContent=fmtT(demoNow())+' WIB';
 $('#zoneFilter').innerHTML='<option value="all">Semua zona</option>'+ZONES.map(z=>`<option value="${z.id}">${z.code} — ${z.name}</option>`).join('');
 $('#zoneFilter').onchange=e=>{zoneFilter=e.target.value;pointFilter='all';briefSlots=[];const candidates=zoneTasks();if(!candidates.some(t=>t.id===selectedId))selectedId=(candidates.find(t=>t.status==='in_progress')||candidates[0]||TASKS[0]).id;renderAll();if(currentView==='field')renderField();announce(zoneFilter==='all'?'Menampilkan semua zona.':'Zona '+zName(zoneFilter)+' dipilih.')};
 $('#globalSearch').oninput=e=>{query=e.target.value.trim().toLowerCase();renderTasks()};
 $('#globalSearch').onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();showView('tasks');renderTasks()}if(e.key==='Escape'){e.currentTarget.value='';query='';renderTasks()}};
 $('.search').onclick=e=>{if(matchMedia('(max-width:850px)').matches)openPalette()};
 $('#commandBtn').textContent=/Mac|iPhone|iPad/.test(navigator.platform)?'⌘ K':'Ctrl K';$('#commandBtn').onclick=e=>{e.stopPropagation();openPalette()};
 $('#themeBtn').onclick=toggleTheme;
 $$('#sidenav [data-view]').forEach(b=>b.onclick=()=>showView(b.dataset.view));$$('[data-goto]').forEach(b=>b.onclick=()=>showView(b.dataset.goto));
 $$('.chip[data-kf]').forEach(b=>b.onclick=()=>{kpiFilter=b.dataset.kf;renderKPIs();renderTasks();syncChips();announce('Filter tugas diperbarui.')});
 $('#reviewBtn').onclick=()=>showView('dispatch');$('#activityBtn').onclick=()=>openAudit();$('#bellBtn').onclick=()=>openAudit();$('#auditClose').onclick=()=>closeOverlay('auditOverlay');
 $('#fStatus').onchange=renderTasks;$('#fRisk').onchange=renderTasks;
 ['exportCsvBtn','exportCsvBtn2','expCsv'].forEach(id=>document.getElementById(id).onclick=exportCSV);$('#expSummary').onclick=exportSummary;$('#expPdf').onclick=()=>window.print();
 /* New task: validation is local, and every successful submit updates every view. */
 $('#ntZone').innerHTML=ZONES.map(z=>`<option value="${z.id}">${z.name}</option>`).join('');
 const syncNewZone=()=>{const zone=$('#ntZone').value;$('#ntPoint').innerHTML=POINTS.filter(p=>p.zone===zone).map(p=>`<option value="${p.id}">${p.code} — ${p.name}</option>`).join('');$('#ntTech').innerHTML=TECHS.filter(t=>t.zone===zone).map(t=>`<option value="${t.id}">${t.name}</option>`).join('')};
 $('#ntZone').onchange=syncNewZone;syncNewZone();
 $('#newTaskBtn').onclick=()=>{$('#newTaskForm').reset();$('#ntZone').value=zoneFilter==='all'?'z-bgr':zoneFilter;syncNewZone();$('#ntDue').value=inputDate(NOW+180*MIN);$('#ntStart').value=inputDate(NOW+60*MIN);openOverlay('newTaskOverlay')};
 $('#ntCancel').onclick=()=>closeOverlay('newTaskOverlay');
 $('#newTaskForm').onsubmit=e=>{
  e.preventDefault();const title=$('#ntTitle').value.trim(),due=parseInput($('#ntDue').value),start=parseInput($('#ntStart').value||inputDate(NOW+30*MIN));
  if(!title){toast('Tambahkan judul agar teknisi tahu apa yang perlu dikerjakan.','error');$('#ntTitle').focus();return}
  if(!Number.isFinite(due)||!Number.isFinite(start)||due<=start){toast('Batas SLA harus sesudah waktu mulai. Cek kembali window layanan.','error');$('#ntDue').focus();return}
  const t=mkTask({title,customer:$('#ntCustomer').value.trim()||'Pelanggan baru',zone:$('#ntZone').value,point:$('#ntPoint').value,tech:$('#ntTech').value,status:'queued',progress:0});
  t.slaDue=due;t.schedStart=start;t.schedEnd=due;t.slaStart=start;TASKS.unshift(t);selectedId=t.id;addLog(t.id,'Tugas baru dibuat: '+t.title+'.');taskLog(t,'queued','Dibuat melalui command center.');refreshRisks();persist();renderAll();closeOverlay('newTaskOverlay');showView('dashboard');toast(`${t.code} dibuat. Teknisi dan window layanan sudah ditetapkan.`);
 };
 /* Field update: inline error affordance, immediate mutation, no artificial wait. */
 $('#gpsBtn').onclick=()=>{const t=TASKS.find(t=>t.id===$('#ffTask').value),point=POINTS.find(p=>p.id===t?.point)||POINTS[0];$('#ffGps').value=point.lat.toFixed(4)+', '+point.lng.toFixed(4);toast('Koordinat contoh diperbarui dari service point terpilih.')};
 $('#ffNotes').oninput=()=>$('#ffNotes').removeAttribute('aria-invalid');
 $('#fieldForm').onsubmit=e=>{
  e.preventDefault();const t=TASKS.find(t=>t.id===$('#ffTask').value);if(!t)return;
  const status=$('#ffStatus').value,notes=$('#ffNotes').value.trim();
  if(status==='pending_issue'&&!notes){$('#ffNotes').setAttribute('aria-invalid','true');toast('Ceritakan kendalanya. Catatan wajib untuk status Pending issue.','error');$('#ffNotes').focus();return}
  const old=t.status;taskLog(t,status,notes||'Pembaruan dari lapangan.',tech(t.tech)?.name);t.status=status;t.progress=status==='completed'?100:+$('#ffProgress').value;if(status==='completed')t.completedAt=demoNow();
  addLog(t.id,`${old.replaceAll('_',' ')} → ${status.replaceAll('_',' ')}. Progres ${t.progress}%. ${notes}`,tech(t.tech)?.name);refreshRisks();persist();renderAll();renderField();$('#ffNotes').value='';
  toast(`${t.code} diperbarui. KPI, peta, dan timeline sudah mengikuti.`);
 };
 $('#setRiskMax').value=SETTINGS.riskMax;$('#setRiskMin').value=SETTINGS.riskMin;
 $('#saveSettings').onclick=()=>{
  const max=+$('#setRiskMax').value,min=+$('#setRiskMin').value;
  if(!Number.isFinite(max)||!Number.isFinite(min)||max<10||max>240||min<1||min>=max){$('#settingsMsg').textContent='Ambang kritis harus lebih kecil dari at-risk (1–240 menit).';$('#settingsMsg').style.color='var(--accent)';toast('Konfigurasi belum valid. Periksa kembali kedua ambang SLA.','error');return}
  SETTINGS.riskMax=max;SETTINGS.riskMin=min;refreshRisks();persist();renderAll();$('#settingsMsg').textContent=`Tersimpan. ${kpis().risk} at risk · ${kpis().exc} exceptions.`;$('#settingsMsg').style.color='var(--green)';toast('Ambang SLA tersimpan dan risiko telah dihitung ulang.');
 };
 /* Accessible modals: close, outside click, Escape, focus trap, focus return. */
 $$('[data-close]').forEach(b=>b.onclick=()=>closeOverlay(b.dataset.close));$$('.overlay').forEach(o=>o.onclick=e=>{if(e.target===o)closeOverlay(o.id)});
 $('#palInput').oninput=()=>{palIndex=0;renderPalette()};$('#palInput').onkeydown=e=>{
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();palIndex=Math.max(0,Math.min(palItems.length-1,palIndex+(e.key==='ArrowDown'?1:-1)));renderPalette();$('#pal-option-'+palIndex)?.scrollIntoView({block:'nearest'})}
  if(e.key==='Enter'){e.preventDefault();const action=palItems[palIndex];if(action){closeOverlay('paletteOverlay');action.run()}}
 };
 document.addEventListener('keydown',e=>{
  if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();$('#paletteOverlay').classList.contains('on')?closeOverlay('paletteOverlay'):openPalette();return}
  const overlay=$('.overlay.on');if(!overlay)return;
  if(e.key==='Escape'){e.preventDefault();closeOverlay(overlay.id)}
  if(e.key==='Tab'){
   const items=$$('button:not([disabled]):not([tabindex="-1"]),a[href],input:not([disabled]),select:not([disabled]),textarea:not([disabled]),[tabindex="0"]',overlay).filter(el=>el.getClientRects().length),first=items[0],last=items.at(-1);
   if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus()}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus()}
  }
 });
 renderAll();renderField();
 // Reflect actual completed decisions immediately when returning to a saved session.
 const decided=RECS.filter(r=>r.decision!=='pending').length;$('#tkMsg').textContent=decided?`Workspace dipulihkan · ${decided} keputusan sudah tercatat.`:`${pad(kpis().onField)} teknisi bergerak · ${pad(zoneRecs().filter(r=>r.decision==='pending').length)} keputusan menunggu Anda.`;
 const reportsHeading=$('#view-reports #acceptList')?.previousElementSibling;if(reportsHeading)reportsHeading.textContent='Tentang rekapitulasi ini';
 $('#ntTitle').maxLength=140;$('#ntCustomer').maxLength=100;$('#ffNotes').maxLength=600;
 setInterval(()=>{$('#localClock').textContent=fmtT(demoNow())+' WIB'},15000);
}
init();
