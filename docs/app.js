'use strict';
const $=id=>document.getElementById(id),B=window.BOARD,S=B.schools,N=B.notices,school=id=>S.find(s=>s.id===id),near=n=>n.deadline&&!n.closed&&Date.parse(n.deadline+(n.deadline.includes('T')?'':"T23:59")+':00+08:00')>Date.now(),op=N.filter(near),cats=[...new Set(N.map(n=>n.category))],colors=['#3266ff','#9d85ff','#13c4a3','#fbb444','#48c7ff','#e366bf','#e67d60','#6784ab','#84cd7d','#63a1ff','#8e7dfd','#d0c975'];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),link=(u,t)=>/^https?:/.test(u)?'<a href="'+esc(u)+'" target="_blank" rel="noopener noreferrer">'+esc(t)+' ↗</a>':'',opt=(s,a)=>'<option value="">'+s+'</option>'+a.map(v=>'<option>'+esc(v)+'</option>').join(''),date=s=>s?s.replace('T',' '):'查閱原文',uniq=a=>new Set(a).size;
const citedDate=n=>n.basis||'發佈日期',quote=n=>/詢價|報價/.test(n.method),restricted=n=>n.method==='邀請報價'||/指定邀請|限獲邀|限受邀|校方邀請|只限獲邀/.test(n.note||'');
const dateFilter='只看已知發佈日';
let tab='home',directory=false,rows=[],monthly=0,metric='items',period=0,saved=[];try{saved=JSON.parse(localStorage.getItem('starred')||'[]')}catch{}
const icons={menu:'M3 6h18M3 12h12M3 18h18',dash:'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',doc:'M5 3h10l4 4v14H5zM9 11h6m-6 4h6',clock:'M12 3a9 9 0 1 0 .01 0M12 7v5l4 2',save:'M6 3h12v18l-6-4-6 4z',school:'m2 10 10-6 10 6-10 6zM6 13v5l6 3 6-3v-5M22 10v7',globe:'M12 3a9 9 0 1 0 .01 0M3 12h18M12 3q-8 9 0 18M12 3q8 9 0 18',down:'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',info:'M12 3a9 9 0 1 0 .01 0M12 11v5M12 7v.6',search:'M10 3a7 7 0 1 0 .01 0M15 15l6 6',sun:'M12 7a5 5 0 1 0 .01 0M12 2v1m0 18v1M2 12h1m18 0h1M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1',arrow:'M5 18 18 5M6 5h12v12'};
const icon=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+icons[k]+'"/></svg>';
document.querySelectorAll('[data-icon]').forEach(e=>e.innerHTML=icon(e.dataset.icon));
$('openN').textContent=op.length;$('synced').textContent='更新於 '+B.updated;$('scope').textContent='2026 年 8 月 1 日至 12 月 23 日 · 全澳 '+S.length+' 間學校';$('topstatus').textContent=B.final?'本期已整理':'分批更新中';
function bySchool(s){return N.filter(n=>n.school===s.id)}
const state=n=>near(n)?'未截止':n.closed||n.deadline?'已截止':'期限待核';
function graph(vals,color,mini=false){
 const max=mini?Math.max(...vals,1):Math.ceil(Math.max(...vals,1)/4)*4,w=mini?200:580,h=mini?28:145,g=mini?1:33;
 const pt=vals.map((v,i)=>[g+i*(w-g-9)/Math.max(1,vals.length-1),h-v*(h-9)/max]);
 return '<svg class="chart" viewBox="0 0 '+w+' '+(h+(mini?2:28))+'" '+(mini?'preserveAspectRatio="none"':'')+'>'+(mini?'':[0,.25,.5,.75,1].map((y,i)=>'<path d="M30 '+(h-(h-9)*y)+'H580" stroke="var(--border)"/><text x="5" y="'+(h-(h-9)*y+3)+'">'+(+(y*max).toFixed(1))+'</text>').join(''))+'<polygon points="'+g+','+h+' '+pt.join(' ')+' '+pt.at(-1)[0]+','+h+'" fill="'+color+'" opacity=".11"/><polyline fill="none" stroke-linejoin="round" stroke="'+color+'" stroke-width="2" points="'+pt.join(' ')+'"/>'+pt.map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="2.7" fill="'+color+'" stroke="#d5e3ff"><title>'+vals[i]+'</title></circle>'+(mini?'':'<text x="'+(i===vals.length-1?x-6:x)+'" y="'+(h+19)+'" text-anchor="middle">'+labels[i]+'</text>')).join('')+'</svg>'
}
let labels=[];const count=(a,m)=>m==='schools'?uniq(a.map(n=>n.school)):a.length;
const bins=(a,m='items')=>[8,9,10,11,12].map(mm=>count(a.filter(n=>+n.published.slice(5,7)===mm),m));
function charts(){
 const since=new Date(B.end+'T00:00:00Z');since.setUTCDate(since.getUTCDate()-(period||145)+1);
 const list=N.filter(n=>n.published>=(period?since.toISOString().slice(0,10):B.start));
 $('range').textContent=(period?since.toISOString().slice(0,10):B.start)+'  —  '+B.end;
 let values=bins(list,metric);labels=['8月','9月','10月','11月','12月'];
 if(period){let length=period===7?7:period===30?6:9;let dates=Array.from({length},(_,i)=>new Date(+since+i*86400000*period/length).toISOString().slice(0,10));labels=dates.map(d=>d.slice(5).replace('-','/'));values=dates.map((d,i)=>count(list.filter(n=>n.published>=d&&n.published<(dates[i+1]||'9999')),metric))}
 $('line').innerHTML=graph(values,'#396bff');
 let a=0;const chunks=cats.map((c,i)=>[c,count(list.filter(n=>n.category===c),metric),colors[i%colors.length]]).filter(e=>e[1]).sort((a,b)=>b[1]-a[1]);const total=chunks.reduce((s,r)=>s+r[1],0);
 $('distribution').innerHTML=total?'<div class="ring" style="background:conic-gradient('+chunks.map(([c,v,col])=>{let b=a;a+=v*100/total;return col+' '+b+'% '+a+'%'}).join(',')+')"><span>'+count(list,metric)+'<small>'+(metric==='items'?'個項目':'間學校')+'</small></span></div><div class="legend">'+chunks.map(([c,v,col])=>'<button data-cat="'+esc(c)+'"><i style="background:'+col+'"></i>'+esc(c)+' <b>'+v+'</b></button>').join('')+'</div>':'暫無資料';
}
function stats(){
 const p=N.filter(n=>n.method==='公開招標'),q=N.filter(n=>quote(n)),c=N.filter(n=>state(n)==='已截止');
 $('cards').innerHTML=[['已收錄項目',N,'notices'],['尚未截止',op,'open'],['公開招標',p,'notices'],['詢價項目',q,'notices'],['已截止',c,'notices'],['有公告學校',N,'schools']].map(([name,data,target],i)=>'<button data-card="'+i+'" style="--c:'+['#3764ff','#07cfb0','#bc6be8','#38a4ff','#f6a83b','#6f8ef5'][i]+'"><span>'+name+'<small>查看 ›</small></span><strong>'+count(data,i===5?'schools':'items')+'</strong>'+graph(bins(data,i===5?'schools':'items'),'var(--c)',true)+'</button>').join('');charts()
}
function modal(t){$('details').innerHTML=t;$('dialog').showModal()}
function notice(n){return '<article class="row"><button data-save="'+n.id+'" class="star '+(saved.includes(n.id)?'yes':'')+'" aria-label="收藏項目">'+icon('save')+'</button><div><button class="name" data-item="'+n.id+'">'+esc(n.title)+'</button><div class="muted"><button data-id="'+n.school+'">'+esc(school(n.school).name)+'</button> · '+n.method+(restricted(n)?' <span class="yellow">· 限獲邀</span>':'')+(n.label?' · '+esc(n.label):'')+'</div></div><span class="cat">'+esc(n.category)+'</span><div class="published" data-prefix="'+citedDate(n)+'">'+n.published+(n.basis?'<small>'+esc(n.basis)+'</small>':'')+'</div><div><span class="badge '+(near(n)?'green':state(n)==='期限待核'?'yellow':'')+'">'+state(n)+'</span><div class="time">'+date(n.deadline)+'</div></div><div>'+link(n.file||n.url,n.file?.toLowerCase().includes('.zip')?'ZIP':n.file?'文件':'原文')+'</div></article>'}
function sites(s){return s.urls.map((u,i)=>link(u,'官網'+(s.urls.length>1?i+1:''))).join(' ')||'未列網址'}
function reason(s){return ({pending:'待核對',checked:'暫未見期內公告',missing:'名錄未列網址',failed:'未能讀取',partial:'資料未齊',limited:'部分資料受限'})[s.state]||'待核對'}
function schoolrow(s){let a=bySchool(s);return '<article class="row sr"><div><button class="name" data-id="'+s.id+'">'+esc(s.name)+'</button><small>編號 '+s.id+'</small></div><span>'+esc(s.address)+'</span><button data-id="'+s.id+'">'+(a.length?'<span class="green">'+a.length+' 個項目</span> · '+a.filter(near).length+' 未截止':reason(s))+'</button><div>'+sites(s)+'</div></article>'}
function progress(s){
 const items=bySchool(s);
 return '<article class="row sr"><div><button class="name" data-id="'+s.id+'">'+esc(s.name)+'</button><small>編號 '+s.id+'</small></div><span>'+esc(s.note|| (items.length?'已收錄 '+items.length+' 個項目':'尚未收錄項目'))+'</span><button data-id="'+s.id+'">'+(s.state==='checked'&&items.length?'<span class="green">已核對公告</span>':reason(s))+'</button><div>'+((s.sources||[]).map((u,i)=>link(u,'公告頁'+(s.sources.length>1?i+1:''))).join(' ')||sites(s))+'</div></article>'
}
function render(){
 let q=$('search').value.trim().normalize('NFKC').toLowerCase(),f=$('filter').value,m=$('method').value,st=$('stage').value,mo=parseInt($('month').value);
 let a=directory?S.filter(s=>(!f||({'已收錄項目':bySchool(s).length,'資料未齊':['partial','limited'].includes(s.state),'未列網址':!s.urls.length,'有官網':s.urls.length,'待核對':s.state==='pending','未能讀取':s.state==='failed','暫未見公告':s.state==='checked'&&!bySchool(s).length})[f])&&[s.name,s.address,s.id,...s.urls].join(' ').normalize('NFKC').toLowerCase().includes(q)):N.filter(n=>($('sinceLabel').hidden||n.published>=$('range').textContent.slice(0,10))&&(tab!=='open'||near(n))&&(tab!=='saved'||saved.includes(n.id))&&(!f||n.category===f)&&(!m||m===n.method||m==='所有詢價及報價'&&quote(n))&&(!st||state(n)===st||st==='已公佈結果'&&n.label||st==='限獲邀'&&restricted(n)||st==='未標明限邀'&&!restricted(n))&&(!$('dateKnown').checked||!n.basis)&&(!mo||+n.published.slice(5,7)===mo)&&[school(n.school).name,n.school,n.title,n.category,n.method,n.note,n.label,restricted(n)?'限獲邀':''].join(' ').normalize('NFKC').toLowerCase().includes(q));
 if(!directory)a.sort((x,y)=>$('sort').value==='截標先後'?(x.deadline||'9999').localeCompare(y.deadline||'9999'):y.published.localeCompare(x.published));
 rows=a;$('result').textContent=a.length+(directory?' 間學校':' 個項目');$('updated').textContent='更新於 '+B.updated;$('list').innerHTML=a.length?(tab==='sources'?'<div class="row sr th"><span>學校名稱</span><span>核對說明</span><span>核對狀態</span><span>核對來源</span></div>':directory?'<div class="row sr th"><span>學校名稱</span><span>登記地址</span><span>招標資料</span><span>學校網站</span></div>':'<div class="row th"><span></span><span>項目及學校</span><span>內容分類</span><span>公告日期及依據</span><span>截標時間（澳門）</span><span>來源</span></div>')+a.map(tab==='sources'?progress:directory?schoolrow:notice).join(''):'<div class="none">'+(tab==='saved'?'按項目旁的書籤即可收藏。':'暫無符合條件的記錄。')+'</div>'
}
function route(reset=true){
 $('sinceLabel').hidden=true;tab=location.hash.slice(1)||'home';if(!['home','open','notices','schools','sources','saved'].includes(tab))tab='home';directory=['schools','sources'].includes(tab);
 document.body.classList.remove('mobile');document.querySelector('header .menu').setAttribute('aria-expanded','false');$('overview').hidden=tab!=='home';document.querySelectorAll('a[href^="#"]').forEach(a=>a.classList.toggle('active',a.hash==='#'+tab));
 $('title').textContent=({home:'最新招標項目',notices:'全部招標',open:'尚未截止',schools:'學校名錄',sources:'核對進度',saved:'我的收藏'})[tab];
 $('desc').textContent=tab==='sources'?'共 '+S.length+' 間 · '+S.filter(s=>s.state==='checked').length+' 間已核對 · '+S.filter(s=>['partial','limited','failed','missing'].includes(s.state)).length+' 間資料受限 · '+S.filter(s=>s.state==='pending').length+' 間待核對。未收錄項目不代表沒有招標。':directory?'教青局非高等教育學校名錄 · 按校名可查閱相關項目':tab==='saved'?'只儲存於這個瀏覽器':'2026.08.01 至 2026.12.23 · 非發佈日期已另註來源 · 詢價可能限獲邀公司';
 $('search').placeholder=directory?'搜尋校名、編號或地址':'搜尋學校、項目或關鍵字';
 for(const id of ['month','stage','sort','method'])$(id).hidden=directory;
 $('dateLabel').hidden=directory;if(reset){$('dateKnown').checked=false;$('search').value='';$('filter').innerHTML=directory?opt('全部學校',['已收錄項目','有官網','未列網址','待核對','未能讀取','資料未齊','暫未見公告']):opt('全部分類',cats);$('method').innerHTML=opt('採購方式',['所有詢價及報價',...new Set(N.map(n=>n.method))]);$('stage').innerHTML=opt('全部狀態',tab==='open'?['限獲邀','未標明限邀']:['未截止','已截止','已公佈結果','期限待核','限獲邀','未標明限邀']);$('month').innerHTML=opt('全部月份',['8月','9月','10月','11月','12月']);$('sort').innerHTML=opt('最新發佈',['截標先後']);if(tab==='open')$('sort').value='截標先後'}
 render()
}
function go(t,filters={}){if($('dialog').open)$('dialog').close();history.pushState(null,'','#'+t);route();for(let [k,v] of Object.entries(filters))$(k).value=v;render();window.scrollTo(0,0)}
function details(n){modal('<p class="category">'+esc(n.category)+' · '+n.method+(restricted(n)?' · 限獲邀':'')+'</p><h2>'+esc(n.title)+'</h2><p><button data-id="'+n.school+'">'+esc(school(n.school).name)+' ›</button></p><p>'+citedDate(n)+'　'+n.published+'<br>截標時間　'+date(n.deadline)+'　'+state(n)+(n.label?' · '+esc(n.label):'')+'</p><p>'+esc(n.note)+'</p><p class="muted">澳門時間。報價資格、遞交方式及更正請以校方原文為準。</p>'+link(n.url,'校方公告')+'　'+link(n.file,n.file?.toLowerCase().includes('.zip')?'下載 ZIP 標書':'相關文件'))}
function showSchool(s){let a=bySchool(s);modal('<h2>'+esc(s.name)+'</h2><p class="muted">編號 '+s.id+' · '+esc(s.address)+'</p><p>'+sites(s)+'　'+(s.sources||[]).map((u,j)=>link(u,'公告頁'+(s.sources.length>1?j+1:''))).join('　')+'</p><p>'+esc(s.note||'')+'</p><h3>'+(a.length?a.length+' 個項目':reason(s))+'</h3>'+a.map(n=>'<button class="minirow" data-item="'+n.id+'">'+esc(n.title)+'<small>'+n.published+(n.basis?'（'+n.basis+'）':'')+'　'+n.method+' · '+state(n)+'</small></button>').join(''))}
function help(){modal('<h2>資料說明</h2><p>收錄教青局 75 間非高等教育學校於 2026 年 8 月 1 日至 12 月 23 日發佈的招標及詢價。按校方發佈或公告落款日期整理。未列發佈日的文件，另註招標、詢價、領標或收標開始日。僅有原檔更新時間的項目會標明「文件更新」，這個日期未必是正式發佈日，可勾選「只看已知發佈日」排除這些記錄，同一公告內可獨立競投的項目分開列出。</p><p>未能核實截標時間的項目標為「期限待核」。未截止只按校方列出的期限計算，書面詢價可能限指定公司。請先查閱校方原文。</p><p>部分學校的網站或附件未能讀取，沒有收錄公告亦不能推斷學校沒有招標。統計只反映已收錄的項目，各分類的學校數可能重疊。資料由人手整理，並非即時更新。</p>'+link('https://appl.dsedj.gov.mo/eduenquiry/edu/eduweb/schinf/schlistmain.jsp','教青局名錄'))}
function csv(){const v=directory?[['編號','學校','地址','官網','已收錄','核對狀態','說明','核對來源'],...rows.map(s=>[s.id,s.name,s.address,s.urls.join(' '),bySchool(s).length,s.state==='checked'&&bySchool(s).length?'已核對公告':reason(s),s.note,(s.sources||[]).join(' ')])]:[['學校','項目','分類','採購方式','公告或參考日期','日期依據','截標時間','狀態','是否限邀','結果','原文','附件','補充'],...rows.map(n=>[school(n.school).name,n.title,n.category,n.method,n.published,citedDate(n),date(n.deadline),state(n),restricted(n)?'限獲邀':'請查閱原文',n.label,n.url,n.file,n.note])];let a=document.createElement('a');a.href=URL.createObjectURL(new Blob(['\ufeff'+v.map(r=>r.map(t=>'"'+String(t??'').replaceAll('"','""')+'"').join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));a.download='澳門學校'+(directory?'名錄':'招標')+'.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
document.addEventListener('click',e=>{
 const nav=e.target.closest('a[href^="#"]');
 if(nav&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&nav.hash!=='#main'){e.preventDefault();go(nav.hash.slice(1));return}
 const el=e.target.closest('button');if(!el)return;const d=el.dataset;
 if(d.action==='menu'){document.body.classList.toggle(innerWidth<850?'mobile':'small');document.querySelector('header .menu').setAttribute('aria-expanded',String(document.body.classList.contains('mobile')))}
 if(d.action==='theme')document.body.classList.toggle('light');
 if(d.action==='csv')csv();if(d.action==='help')help();if(d.action==='reset')route();
 if(d.id)showSchool(school(d.id));if(d.item)details(N.find(n=>n.id===d.item));
 if(d.cat){go('notices',{filter:d.cat});if(period){$('sinceLabel').hidden=false;$('sinceLabel').textContent=$('range').textContent;render()}}
 if(d.save){saved=saved.includes(d.save)?saved.filter(s=>s!==d.save):[...saved,d.save];try{localStorage.setItem('starred',JSON.stringify(saved))}catch{}render()}
 if(d.card!==undefined)go(['notices','open','notices','notices','notices','schools'][d.card],[{},{},{method:'公開招標'},{method:'所有詢價及報價'},{stage:'已截止'},{filter:'已收錄項目'}][d.card]);
 if(d.range||d.metric){if(d.range)period=+d.range;else metric=d.metric;el.parentNode.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b===el));charts()}
});
function hideMenu(){document.body.classList.remove('mobile');document.querySelector('header .menu').setAttribute('aria-expanded','false')}
$('shade').onclick=hideMenu;document.addEventListener('keydown',e=>{if(e.key==='Escape')hideMenu()});
$('dateKnown').onchange=render;$('tools').oninput=render;window.onhashchange=()=>{route();window.scrollTo(0,0)};stats();route();
