/* ====== Router & kerangka aplikasi ====== */
(function(){
const esc=U.esc;
const NAV=[
  {k:'beranda',     ico:'🏠', t:'My Workspace'},
  {k:'planner',     ico:'🗂️', t:'Teaching Planner'},
  {k:'kelas',       ico:'🧒', t:'Classroom Manager'},
  {k:'asesmen',     ico:'📊', t:'Assessment Center'},
  {k:'kurikulum',   ico:'🧭', t:'Curriculum Control'},
  {k:'pengembangan',ico:'🌱', t:'Teacher Development'},
  {k:'pustaka',     ico:'📚', t:'Resource Library'},
  {k:'analitik',    ico:'📈', t:'School Analytics'},
  {k:'program',     ico:'🎪', t:'Program Manager'},
  {k:'ai',          ico:'✨', t:'AI Assistant'}
];
const states={};
let cur='beranda';

const App={
  go(route,state){
    if(!Views[route]) route='beranda';
    cur=route; states[route]=Object.assign({},state||{});
    if(location.hash.slice(1)!==route){ history.replaceState(null,'',location.pathname+location.search+'#'+route); }
    App.render();
  },
  refresh(){ App.render(); },
  render(){
    const v=Views[cur]; if(!v) return;
    document.getElementById('pageTitle').textContent=v.title;
    document.getElementById('pageSub').textContent=v.sub;
    document.title=v.title+' — Ruang Guru';
    document.querySelectorAll('#nav button').forEach(b=>{
      if(b.dataset.k===cur) b.setAttribute('aria-current','page'); else b.removeAttribute('aria-current'); });
    const el=document.getElementById('view');
    UI.hideTip();
    el.innerHTML='';
    try{ v.render(el,states[cur]||{}); }
    catch(e){ el.innerHTML=UI.card({title:'Terjadi kesalahan',ico:'🐞',body:`<p style="font-size:.82rem">Bagian ini gagal dimuat. Coba muat ulang halaman. (${esc(e.message||e)})</p>`}); }
    el.querySelectorAll('[data-go]').forEach(b=>{ if(!b._g){ b._g=1; b.onclick=()=>App.go(b.dataset.go); } });
    UI.bindTips(el);
    el.scrollIntoView({block:'start'});
    window.scrollTo({top:0});
    document.getElementById('app').classList.remove('side-open');
    document.getElementById('scrim').hidden=true;
  }
};
window.App=App;

/* --- sidebar & topbar --- */
function buildNav(){
  document.getElementById('nav').innerHTML=NAV.map((n,i)=>
    `<button data-k="${n.k}"><span class="ni">${n.ico}</span><span>${esc(String(i+1).padStart(2,'0'))}. ${esc(n.t)}</span></button>`).join('');
  document.querySelectorAll('#nav button').forEach(b=>b.onclick=()=>App.go(b.dataset.k));
}
function applyTheme(t){
  document.documentElement.setAttribute('data-theme',t);
  document.getElementById('btnTheme').textContent = t==='dark'?'☀️':'🌙';
  try{ localStorage.setItem('ruangguru.theme',t); }catch(e){}
}

/* --- pencarian global --- */
function search(q){
  q=(q||'').trim().toLowerCase(); const panel=document.getElementById('searchPanel');
  if(q.length<2){ panel.hidden=true; return; }
  const hit=[];
  S.murid.filter(m=>m.nama.toLowerCase().includes(q)).slice(0,5).forEach(m=>hit.push({e:'🧒',t:m.nama,s:'Murid · '+m.kelas,go:['kelas',{tab:'kembang',kelas:m.kelas,murid:m.id}]}));
  S.tp.filter(t=>(t.tujuan+t.kode).toLowerCase().includes(q)).slice(0,4).forEach(t=>hit.push({e:'🎯',t:t.kode+' — '+t.tujuan.slice(0,50),s:'Tujuan Pembelajaran · '+t.mapel,go:['planner',{tab:'tp'}]}));
  S.soal.filter(s=>s.butir.toLowerCase().includes(q)).slice(0,4).forEach(s=>hit.push({e:'❓',t:s.butir.slice(0,55),s:'Bank soal · '+s.mapel,go:['asesmen',{tab:'bank'}]}));
  S.pustaka.filter(p=>(p.judul+' '+p.topik+' '+(p.tag||'')).toLowerCase().includes(q)).slice(0,5).forEach(p=>hit.push({e:'📚',t:p.judul,s:'Perpustakaan · '+p.jenis,go:['pustaka',{tab:'koleksi'}]}));
  S.program.filter(p=>p.nama.toLowerCase().includes(q)).slice(0,4).forEach(p=>hit.push({e:'🎪',t:p.nama,s:'Program · '+p.status,go:['program',{tab:'daftar'}]}));
  S.prompts.filter(p=>(p.judul+p.isi).toLowerCase().includes(q)).slice(0,3).forEach(p=>hit.push({e:'✨',t:p.judul,s:'Prompt AI · '+p.kategori,go:['pustaka',{tab:'prompt'}]}));
  window.KALDIK.agenda.filter(a=>a.judul.toLowerCase().includes(q)).slice(0,4).forEach(a=>hit.push({e:'🗓️',t:a.judul,s:'Kalender · '+U.tglPanjang(a.mulai),go:['kurikulum',{tab:'kaldik'}]}));
  panel.hidden=false;
  panel.innerHTML = hit.length? hit.map((h,i)=>`<div class="sr-item" data-i="${i}">
      <div class="r-ico" style="background:var(--surface-3)">${h.e}</div>
      <div class="r-main"><div class="r-t">${esc(h.t)}</div><div class="r-s">${esc(h.s)}</div></div></div>`).join('')
    : `<div class="empty">Tidak ada hasil untuk “${esc(q)}”</div>`;
  panel.querySelectorAll('[data-i]').forEach(d=>d.onclick=()=>{
    const h=hit[Number(d.dataset.i)]; panel.hidden=true;
    document.getElementById('globalSearch').value=''; App.go(h.go[0],h.go[1]); });
}

/* --- cadangan data --- */
async function backupModal(){
  const dl = await (window.claude&&window.claude.use? window.claude.use('downloads').catch(()=>null) : null);
  UI.modal({title:'Cadangkan & pulihkan data',wide:true,okText:null,cancelText:'Tutup',
    body:`<div class="ai-note mb" style="background:var(--mint);color:var(--mint-ink)">✅ Semua perubahan Ibu <b>tersimpan otomatis</b> — tidak ada tombol simpan yang perlu ditekan. Jendela ini hanya untuk membuat salinan cadangan atau memulihkan data lama.</div>
      <p style="font-size:.82rem" class="mb">Tersimpan di peramban ini${Store.synced?' dan disinkronkan ke akun Claude Ibu':''}. Cukup unduh cadangan sebulan sekali sebagai pengaman.</p>
      <div class="inline mb">
        <button type="button" class="btn sm" id="bkCopy">📋 Salin cadangan (JSON)</button>
        ${dl?`<button type="button" class="btn sm ghost" id="bkDl">⬇️ Unduh berkas cadangan</button>`:''}
      </div>
      <div class="fld mb"><label>Pulihkan dari cadangan — tempel isi JSON di sini</label><textarea id="bkText" rows="5" placeholder='{"app":"Ruang Guru", ...}'></textarea></div>
      <div class="inline"><button type="button" class="btn sm soft" id="bkImp">Pulihkan</button>
        <input type="file" id="bkFile" accept=".json,application/json" style="max-width:220px"></div>
      <p class="muted mt" style="font-size:.72rem">Zona berbahaya — menghapus semua data yang sudah Ibu masukkan:</p>
      <button type="button" class="btn sm ghost" id="bkReset" style="color:var(--bad);border-color:var(--bad)">Kembalikan ke data contoh</button>`});
  const $=i=>document.getElementById(i);
  $('bkCopy').onclick=()=>UI.copy(Store.exportJSON(),'Cadangan disalin ke papan klip');
  if(dl) $('bkDl').onclick=async()=>{
    try{ await dl.save({filename:`cadangan-ruang-guru-${U.iso(new Date())}.json`, data:Store.exportJSON()}); UI.toast('Berkas cadangan disimpan'); }
    catch(e){ UI.toast('Unduhan dibatalkan'); } };
  $('bkImp').onclick=()=>{
    try{ const n=Store.importJSON($('bkText').value); UI.toast(`${n} bagian data dipulihkan`); App.refresh(); }
    catch(e){ UI.toast('Isi cadangan tidak dikenali'); } };
  $('bkFile').onchange=e=>{ const f=e.target.files[0]; if(!f) return;
    const r=new FileReader(); r.onload=()=>{ $('bkText').value=r.result; UI.toast('Berkas terbaca — tekan Pulihkan'); }; r.readAsText(f); };
  $('bkReset').onclick=()=>UI.confirm('Kembalikan semua data ke contoh awal? Data yang Ibu masukkan akan hilang.',()=>{
    Store.reset(); App.refresh(); UI.toast('Data dikembalikan ke contoh awal'); },'Ya, kembalikan');
}

/* --- pengingat --- */
function bell(){
  const t=U.iso(new Date());
  const dl=S.deadlines.filter(d=>d.status!=='Selesai'&&U.selisihHari(t,d.tanggal)<=7);
  const rp=S.rapat.filter(r=>U.selisihHari(t,r.tanggal)>=0&&U.selisihHari(t,r.tanggal)<=7);
  const ag=window.KALDIK.agenda.filter(a=>U.selisihHari(t,a.mulai)>=0&&U.selisihHari(t,a.mulai)<=7);
  const n=dl.length+rp.length+ag.length;
  document.getElementById('bellDot').hidden = n===0;
  return {dl,rp,ag,n};
}
function bellModal(){
  const {dl,rp,ag,n}=bell();
  const row=(e,t2,s)=>`<div class="row"><div class="r-ico" style="background:var(--surface-3)">${e}</div>
    <div class="r-main"><div class="r-t">${esc(t2)}</div><div class="r-s">${esc(s)}</div></div></div>`;
  UI.modal({title:`Pengingat 7 hari ke depan (${n})`,okText:null,cancelText:'Tutup',
    body: n? `<div class="list">
      ${dl.map(d=>row('📌',d.judul,'Deadline · '+U.tglPanjang(d.tanggal))).join('')}
      ${rp.map(r=>row('📅',r.judul,'Rapat · '+U.tglPanjang(r.tanggal)+' · '+r.jam)).join('')}
      ${ag.map(a=>row('🗓️',a.judul,'Kalender akademik · '+U.tglPanjang(a.mulai))).join('')}</div>`
      : UI.empty('Tidak ada pengingat dalam 7 hari ke depan 🌿')});
}

/* --- aplikasi desktop --- */
function gambarIkon(){
  try{
    const c=document.createElement('canvas'); c.width=c.height=256; const x=c.getContext('2d');
    const g=x.createLinearGradient(0,0,256,256);
    g.addColorStop(0,'#FDE3C6'); g.addColorStop(.55,'#FBDCE2'); g.addColorStop(1,'#E4DEF8');
    const r=58;
    x.beginPath(); x.moveTo(r,0); x.lineTo(256-r,0); x.quadraticCurveTo(256,0,256,r);
    x.lineTo(256,256-r); x.quadraticCurveTo(256,256,256-r,256); x.lineTo(r,256);
    x.quadraticCurveTo(0,256,0,256-r); x.lineTo(0,r); x.quadraticCurveTo(0,0,r,0); x.closePath();
    x.fillStyle=g; x.fill();
    // buku terbuka
    x.fillStyle='#FFFFFF';
    x.beginPath(); x.moveTo(44,88); x.quadraticCurveTo(84,70,122,94); x.lineTo(122,188);
    x.quadraticCurveTo(84,166,44,182); x.closePath(); x.fill();
    x.beginPath(); x.moveTo(212,88); x.quadraticCurveTo(172,70,134,94); x.lineTo(134,188);
    x.quadraticCurveTo(172,166,212,182); x.closePath(); x.fill();
    x.fillStyle='#E06C4F'; x.fillRect(122,92,12,96);
    x.strokeStyle='#F6CFC3'; x.lineWidth=7; x.lineCap='round';
    [118,142,166].forEach(y=>{
      x.beginPath(); x.moveTo(64,y-10); x.lineTo(106,y-4); x.stroke();
      x.beginPath(); x.moveTo(150,y-4); x.lineTo(192,y-10); x.stroke();
    });
    return c.toDataURL('image/png');
  }catch(e){ return null; }
}
async function siapkanDesktop(){
  let d=null;
  try{ d = await (window.claude&&window.claude.use? window.claude.use('desktop') : null); }catch(e){ d=null; }
  if(!d) return;
  // di dalam jendela aplikasi: pasang ikonnya sendiri
  try{ if(d.app&&d.app.dock&&d.app.dock.setIcon){ const ico=gambarIkon(); if(ico) d.app.dock.setIcon(ico).catch(()=>{}); } }catch(e){}
  if(!d.install) return;
  const btn=document.getElementById('btnInstall'); if(!btn) return;
  const tawarkan=state=>{
    if(state==='opened'||state==='cancelled') return;            // biarkan tombolnya
    const bisaBuka = state==='installed' && d.install.open;
    if(bisaBuka||state==='available'){
      btn.hidden=false;
      btn.textContent = bisaBuka? '🖥️ Buka aplikasi desktop' : '🖥️ Pasang sebagai aplikasi';
      btn.onclick=()=>{
        btn.disabled=true;
        d.install[bisaBuka?'open':'request']()
          .then(st=>{ btn.disabled=false;
            if(st==='installed') UI.toast('Aplikasi desktop dipasang 🎉');
            else if(st==='failed') UI.toast('Pemasangan gagal, coba lagi');
            tawarkan(st); })
          .catch(()=>{ btn.disabled=false; UI.toast('Belum bisa dipasang dari sini'); });
      };
    } else btn.hidden=true;
  };
  try{ tawarkan(await d.install.state()); }catch(e){}
}

/* --- init --- */
function init(){
  Store.init();
  buildNav();
  let th='light'; try{ th=localStorage.getItem('ruangguru.theme')|| (matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'); }catch(e){}
  applyTheme(th);
  document.getElementById('sideName').textContent=S.profil.nama;
  document.getElementById('sideRole').textContent=S.profil.peran;
  document.getElementById('sideAvatar').textContent=S.profil.emoji||'👩‍🏫';
  document.getElementById('promoSub').textContent='TP '+window.KALDIK.tahunPelajaran;

  document.getElementById('btnTheme').onclick=()=>applyTheme(document.documentElement.getAttribute('data-theme')==='dark'?'light':'dark');
  document.getElementById('btnBell').onclick=bellModal;
  document.getElementById('btnData').onclick=backupModal;
  document.getElementById('footBackup').onclick=backupModal;
  document.getElementById('menuBtn').onclick=()=>{
    document.getElementById('app').classList.add('side-open'); document.getElementById('scrim').hidden=false; };
  const closeSide=()=>{ document.getElementById('app').classList.remove('side-open'); document.getElementById('scrim').hidden=true; };
  document.getElementById('sideClose').onclick=closeSide;
  document.getElementById('scrim').onclick=closeSide;
  document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>App.go(b.dataset.go));

  const gs=document.getElementById('globalSearch');
  let st; gs.oninput=()=>{ clearTimeout(st); st=setTimeout(()=>search(gs.value),180); };
  gs.onblur=()=>setTimeout(()=>{ document.getElementById('searchPanel').hidden=true; },200);
  gs.onfocus=()=>{ if(gs.value.length>1) search(gs.value); };
  document.addEventListener('keydown',e=>{ if(e.key==='/'&&document.activeElement!==gs&&!/input|textarea|select/i.test(document.activeElement.tagName)){ e.preventDefault(); gs.focus(); } });

  addEventListener('hashchange',()=>{ const h=location.hash.slice(1); if(h&&Views[h]&&h!==cur) App.go(h,states[h]); });
  addEventListener('store:remote',()=>{ UI.toast('Data disinkronkan dari perangkat lain'); App.refresh(); });

  const h=location.hash.slice(1);
  App.go(Views[h]?h:'beranda');
  bell();
  siapkanDesktop();
}
if(document.readyState==='loading') addEventListener('DOMContentLoaded',init); else init();
})();
