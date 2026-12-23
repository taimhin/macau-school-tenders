'use strict';
const $=id=>document.getElementById(id);
const {schools,updated}=window.BOARD;
const src='https://appl.dsedj.gov.mo/eduenquiry/edu/eduweb/schinf/schlistmain.jsp';
const ext='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linejoin="round" stroke-linecap="round" aria-hidden="true"><path d="M14 4h6v6M20 4l-9 9m8 1v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h5"/></svg>';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const link=(u,t)=>/^https?:\/\//i.test(u)?'<a href="'+esc(u)+'" target="_blank" rel="noopener noreferrer">'+esc(t)+ext+'</a>':'';
const sites=s=>s.urls.length?s.urls.map((u,j)=>link(u,'官網'+(s.urls.length>1?' '+(j+1):''))).join(' '):'<span class="muted">未列網址</span>';
const norm=s=>s.normalize('NFKC').toLowerCase().replace(/\s+/g,'');
function render(){
 const notices=location.hash==='#notices';
 for(const a of document.querySelectorAll('nav a')){
   if(a.dataset.tab===(notices?'notices':'schools'))a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')
 }
 $('title').textContent=notices?'招標公告':'學校名錄';
 $('summary').textContent=notices?'招標及詢價資料正在逐校核對。':'共 '+schools.length+' 間學校，'+schools.filter(s=>s.urls.length).length+' 間已列官網。招標資料整理中。';
 $('updated').textContent='名錄更新 '+updated.slice(0,10).replaceAll('-','.');
 document.querySelector('.tools').style.display=notices?'none':'flex';
 if(notices){
 $('result').textContent='整理進度';
 $('list').innerHTML='<div class="none"><h2>學校名錄已備妥</h2><p>正在逐間核對學校的公開招標和書面詢價。未核對的學校仍可能有公告，現時可從名錄前往校方網站。</p><a href="#schools">查看全部學校 →</a></div>';return
 }
 const q=norm($('search').value),f=$('filter').value;
 const rows=schools.filter(s=>(!f||Boolean(s.urls.length)===(f==='url'))&&norm([s.name,s.id,s.address,...s.urls].join(' ')).includes(q));
 $('result').textContent=rows.length+' 間學校';
 $('list').innerHTML=rows.length?'<div class="row thead"><div>學校名稱</div><div>登記地址</div><div>招標資料</div><div>學校網站</div></div>'+rows.map(s=>'<div class="row"><div class="school"><button class="name" data-id="'+s.id+'">'+esc(s.name)+'</button><span class="code">編號 '+s.id+'</span></div><div class="adr">'+esc(s.address)+'</div><div><span class="badge">'+(s.urls.length?'待核對':'未列網址')+'</span></div><div class="site">'+sites(s)+'</div></div>').join(''):'<div class="none">找不到符合條件的學校。<br><button class="act" id="reset">重設搜尋</button></div>';
}
function dialog(h){$('details').innerHTML=h;$('dialog').showModal()}
$('list').onclick=e=>{const id=e.target.closest('[data-id]')?.dataset.id;if(id){const s=schools.find(s=>s.id===id);dialog('<h2>'+esc(s.name)+'</h2><p class="muted">教青局學校編號 '+s.id+'</p><p>'+esc(s.address)+'</p><p>'+sites(s)+'</p><p>招標資料尚待核對。</p>')}if(e.target.id==='reset'){$('search').value='';$('filter').value='';render()}};
$('about').onclick=()=>dialog('<h2>資料說明</h2><p>本網站是獨立整理的澳門學校招標資訊。名錄取自教育及青年發展局 2026/2027 學年的非高等教育學校查詢，以學校編號整理，同一學校的多個網址一併列出。</p><p>「未列網址」指教青局學校名錄沒有提供網站。「待核對」表示仍需查看學校公開資料。兩者均不能推斷校方有沒有招標。</p><p>公告內容、截止時間及更正以校方原文為準。</p>'+link(src,'查閱教青局名錄'));
$('dialog').onclick=e=>{if(e.target===$('dialog')&&e.target.getBoundingClientRect().left>e.clientX)$('dialog').close()};
$('search').oninput=render;$('filter').onchange=render;window.addEventListener('hashchange',render);render();

