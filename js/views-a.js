/* ====== Modul 01–05 ====== */
(function(){
const esc=U.esc, V={};
const TODAY=()=>U.iso(new Date());
function tabs(id,items,active){
  return `<div class="tabs" role="tablist" data-tabs="${id}">${items.map(t=>
    `<button role="tab" aria-selected="${t.k===active}" data-tab="${t.k}">${esc(t.t)}</button>`).join('')}</div>`;
}
function onTabs(el,cb){
  el.querySelectorAll('[data-tabs] [data-tab]').forEach(b=>b.onclick=()=>cb(b.dataset.tab));
}
const PRIO={Tinggi:'pink',Sedang:'peach',Rendah:'mint'};

/* =================== 01. MY WORKSPACE =================== */
V.beranda={ title:'Beranda', sub:'Pusat informasi pekerjaan sehari-hari', ico:'🏠',
render(el){
  const t=TODAY(), hari=U.hari(t), bulanKode=t.slice(0,7);
  const info=U.bulanInfo(bulanKode);
  const jad=S.jadwal.filter(j=>j.hari===hari);
  const lib=U.libur(t);
  const belum=S.todos.filter(x=>!x.selesai);
  const dl=U.sortBy(S.deadlines.filter(d=>d.status!=='Selesai'),d=>d.tanggal);
  const dekat=dl.filter(d=>U.selisihHari(t,d.tanggal)<=14).length;
  const jpMinggu=S.jadwal.reduce((a,j)=>a+(j.jp||0),0);
  const mulai=window.KALDIK.periode[0], hariLagi=U.selisihHari(t,'2027-01-04');

  el.innerHTML=`
  <div class="hero mb">
    <div style="flex:1;min-width:0">
      <h2>Selamat datang kembali, ${esc(S.profil.nama)}! ☀️</h2>
      <p>${U.tglPanjang(t)} · ${lib.libur?`<b>${esc(lib.sebab)}</b>`:`${jad.length} sesi mengajar hari ini`}</p>
      <div class="hero-actions">
        <button class="btn" data-a="todo-add">+ Tugas baru</button>
        <button class="btn ghost" data-a="note-add">📝 Catatan cepat</button>
        <button class="btn ghost" data-go="ai">✨ Minta bantuan AI</button>
      </div>
    </div>
    <div class="hero-emo">🧸</div>
  </div>

  <div class="grid g4 mb">
    ${UI.tile({tone:'mint',ico:'📚',lab:'JP per minggu',num:jpMinggu,sub:`${S.jadwal.length} sesi · 2 kelas`})}
    ${UI.tile({tone:'pink',ico:'✅',lab:'Tugas belum selesai',num:belum.length,sub:`${S.todos.filter(x=>x.prio==='Tinggi'&&!x.selesai).length} prioritas tinggi`})}
    ${UI.tile({tone:'peach',ico:'⏰',lab:'Deadline ≤ 14 hari',num:dekat,sub:dl[0]?`terdekat: ${U.tglPendek(dl[0].tanggal)}`:'aman'})}
    ${UI.tile({tone:'lav',ico:'🗓️',lab:'Hari efektif bulan ini',num:info?info.he:'–',sub:info?`${info.me} minggu efektif`:'di luar semester'})}
  </div>

  ${hariLagi>0?`<div class="card mb" style="background:var(--lemon);border-color:transparent"><div class="inline"><span style="font-size:1.3rem">🌼</span><div><b>Semester genap dimulai ${U.tglPanjang('2027-01-04')}</b><div class="muted" style="font-size:.76rem">${hariLagi} hari lagi · masa persiapan perangkat ajar</div></div></div></div>`:''}

  <div class="grid g-2-1 mb">
    ${UI.card({title:'Agenda mengajar hari ini',ico:'🕐',sub:hari,actions:`<button class="btn sm ghost" data-go="planner">Lihat jadwal</button>`,
      body: lib.libur? UI.empty(lib.sebab+' — tidak ada KBM','🌴')
        : (jad.length? `<div class="list">${jad.map(j=>{
            const sudah=S.jurnal.some(x=>x.tanggal===t&&x.kelas===j.kelas&&x.mapel===j.mapel);
            return `<div class="row">
              <div class="r-ico" style="background:var(--${j.kelas==='6A'?'mint':'sky'})">${j.kelas}</div>
              <div class="r-main"><div class="r-t">${esc(j.mapel)}</div><div class="r-s">${esc(j.jam)} · ${esc(j.ruang||'')} · ${j.jp} JP</div></div>
              ${sudah?'<span class="chip mint">✓ terlaksana</span>':`<button class="btn sm soft" data-a="jurnal-cepat" data-id="${j.id}">Isi jurnal</button>`}
            </div>`;}).join('')}</div>` : UI.empty('Tidak ada jadwal hari ini','☕'))})}
    ${UI.card({title:'Prioritas pekerjaan',ico:'🎯',
      body: belum.length? `<div class="list">${U.sortBy(belum,x=>({Tinggi:0,Sedang:1,Rendah:2})[x.prio]+' '+x.due).slice(0,5).map(x=>`
        <div class="row"><span class="chip ${PRIO[x.prio]||'line'}">${esc(x.prio)}</span>
        <div class="r-main"><div class="r-t">${esc(x.teks)}</div><div class="r-s">${x.due?U.tglPendek(x.due):'tanpa tenggat'}</div></div></div>`).join('')}</div>`
        : UI.empty('Semua beres! 🎉')})}
  </div>

  <div class="grid g-2-1 mb">
    ${UI.card({title:'To-do list',ico:'📋',actions:`<div class="seg" data-seg="skala">
        <button data-v="Semua" aria-pressed="true">Semua</button><button data-v="Harian" aria-pressed="false">Harian</button><button data-v="Mingguan" aria-pressed="false">Mingguan</button></div>`,
      body:`<div id="todoList"></div>
        <form class="inline mt" id="todoForm"><input name="teks" placeholder="Tulis tugas baru…" style="flex:1"><input name="due" type="date" style="width:150px">
        ${UI.sel('prio',['Tinggi','Sedang','Rendah'],'Sedang','style="width:110px"')}
        ${UI.sel('skala',['Harian','Mingguan'],'Harian','style="width:120px"')}
        <button class="btn sm">Tambah</button></form>`})}
    ${UI.card({title:'Deadline administrasi',ico:'📌',actions:`<button class="iconly" data-a="dl-add" title="Tambah">＋</button>`,
      body:`<div class="list">${dl.length?dl.map(d=>{const sisa=U.selisihHari(t,d.tanggal);
        return `<div class="row"><div class="r-ico" style="background:var(--${sisa<0?'pink':sisa<=7?'peach':'mint'})">${sisa<0?'⚠️':'📄'}</div>
        <div class="r-main"><div class="r-t">${esc(d.judul)}</div><div class="r-s">${U.tglPendek(d.tanggal)} · ${esc(d.jenis)} · ${sisa<0?`telat ${-sisa} hari`:`${sisa} hari lagi`}</div></div>
        <button class="iconly" data-a="dl-done" data-id="${d.id}" title="Tandai selesai">✓</button></div>`;}).join(''):UI.empty('Tidak ada deadline')}</div>`})}
  </div>

  <div class="grid g-1-2 mb">
    ${UI.card({title:'Kalender akademik',ico:'🗓️',sub:'Semester genap',actions:`<button class="btn sm ghost" data-go="kurikulum">Lengkap</button>`,
      body:`<div id="miniCal"></div><div id="calDay" class="mt-s"></div>`})}
    ${UI.card({title:'Pengingat rapat & kegiatan sekolah',ico:'🔔',actions:`<button class="iconly" data-a="rapat-add" title="Tambah">＋</button>`,
      body:`<div class="list">${U.sortBy(S.rapat,r=>r.tanggal).map(r=>`
        <div class="row"><div class="r-ico" style="background:var(--lav)">📅</div>
        <div class="r-main"><div class="r-t">${esc(r.judul)}</div><div class="r-s">${U.tglPanjang(r.tanggal)} · ${esc(r.jam)} · ${esc(r.tempat)}</div></div>
        <button class="iconly" data-a="rapat-del" data-id="${r.id}">🗑</button></div>`).join('')||UI.empty('Belum ada agenda')}</div>`})}
  </div>

  ${UI.card({title:'Catatan cepat',ico:'📝',actions:`<button class="btn sm soft" data-a="note-add">+ Catatan</button>`,
    body:`<div class="notes" id="noteWrap"></div>`})}
  `;

  /* --- interaksi --- */
  let fSkala='Semua';
  const drawTodos=()=>{
    const list=S.todos.filter(x=>fSkala==='Semua'||x.skala===fSkala);
    const box=el.querySelector('#todoList');
    box.innerHTML = list.length? `<div class="list">${U.sortBy(list,x=>(x.selesai?'1':'0')+(x.due||'9')).map(x=>`
      <div class="row ${x.selesai?'done':''}">
        <input type="checkbox" class="cbx" data-a="todo-tog" data-id="${x.id}" ${x.selesai?'checked':''} aria-label="Tandai selesai">
        <div class="r-main"><div class="r-t">${esc(x.teks)}</div><div class="r-s">${x.due?U.tglPendek(x.due):'tanpa tenggat'} · ${esc(x.skala)}</div></div>
        <span class="chip ${PRIO[x.prio]||'line'}">${esc(x.prio)}</span>
        <button class="iconly" data-a="todo-del" data-id="${x.id}">🗑</button></div>`).join('')}</div>`
      : UI.empty('Belum ada tugas','🫧');
    bind(box);
  };
  const drawNotes=()=>{
    const w=el.querySelector('#noteWrap');
    w.innerHTML = S.notes.length? S.notes.map(n=>`<div class="note" style="background:var(--${n.warna||'lemon'})">
      <button class="iconly n-x" data-a="note-del" data-id="${n.id}">✕</button>
      <div>${esc(n.teks)}</div><div class="n-time">${esc((n.waktu||'').replace('T',' · '))}</div></div>`).join('')
      : UI.empty('Belum ada catatan','🗒️');
    bind(w);
  };
  /* mini kalender */
  let calMonth = (t>=window.KALDIK.periode[0]&&t<=window.KALDIK.periode[1])? t.slice(0,7) : '2027-01';
  let calSel=null;
  const drawCal=()=>{
    const [y,m]=calMonth.split('-').map(Number);
    const first=new Date(y,m-1,1), start=first.getDay(), days=new Date(y,m,0).getDate();
    const bi=U.bulanInfo(calMonth);
    let cells='';
    for(let i=0;i<start;i++) cells+=`<span class="d out"></span>`;
    for(let d=1;d<=days;d++){
      const iso=`${y}-${String(m).padStart(2,'0')}-${String(d).padStart(2,'0')}`;
      const ag=U.agendaPada(iso), dow=new Date(y,m-1,d).getDay();
      const pips=[...new Set(ag.map(a=>a.jenis))].slice(0,3).map(j=>`<i class="pip pip-${j}"></i>`).join('');
      cells+=`<button class="d ${dow===0||dow===6?'wknd':''} ${iso===t?'today':''} ${iso===calSel?'sel':''}" data-a="cal-day" data-d="${iso}">${d}${pips?`<span class="pips">${pips}</span>`:''}</button>`;
    }
    el.querySelector('#miniCal').innerHTML=`
      <div class="inline mb" style="justify-content:space-between">
        <button class="iconly" data-a="cal-prev">‹</button>
        <b style="font-size:.86rem">${esc((U.bulanInfo(calMonth)||{}).nama||calMonth)}</b>
        <button class="iconly" data-a="cal-next">›</button></div>
      ${bi?`<div class="inline mb" style="gap:6px"><span class="chip mint">HE ${bi.he} hari</span><span class="chip sky">ME ${bi.me} minggu</span></div>`:''}
      <div class="cal">${['M','S','S','R','K','J','S'].map(x=>`<span class="cal-h">${x}</span>`).join('')}${cells}</div>
      <div class="legend"><span><span class="sw" style="background:var(--c5)"></span>Libur</span><span><span class="sw" style="background:var(--c4)"></span>Asesmen</span><span><span class="sw" style="background:var(--c2)"></span>Kegiatan</span><span><span class="sw" style="background:var(--c3)"></span>Penting</span></div>`;
    const day=calSel||t;
    const ag=U.agendaPada(day);
    el.querySelector('#calDay').innerHTML=`<div class="row"><div class="r-main"><div class="r-t">${U.tglPanjang(day)}</div>
      <div class="r-s">${ag.length?ag.map(a=>esc(a.judul)).join(' · '):'Tidak ada agenda khusus'}</div></div></div>`;
    bind(el.querySelector('#miniCal'));
  };

  function bind(scope){
    scope.querySelectorAll('[data-a]').forEach(b=>{
      if(b._b) return; b._b=1;
      const a=b.dataset.a, id=b.dataset.id;
      if(a==='todo-tog') b.onchange=()=>{ const x=S.todos.find(x=>x.id===id); x.selesai=b.checked; Store.save('todos'); drawTodos(); };
      if(a==='todo-del') b.onclick=()=>{ S.todos=S.todos.filter(x=>x.id!==id); Store.save('todos'); drawTodos(); UI.toast('Tugas dihapus'); };
      if(a==='note-del') b.onclick=()=>{ S.notes=S.notes.filter(x=>x.id!==id); Store.save('notes'); drawNotes(); };
      if(a==='cal-prev') b.onclick=()=>{ calMonth=shift(calMonth,-1); calSel=null; drawCal(); };
      if(a==='cal-next') b.onclick=()=>{ calMonth=shift(calMonth,1); calSel=null; drawCal(); };
      if(a==='cal-day') b.onclick=()=>{ calSel=b.dataset.d; drawCal(); };
    });
    UI.bindTips(scope);
  }
  const shift=(k,n)=>{ let [y,m]=k.split('-').map(Number); m+=n; if(m<1){m=12;y--;} if(m>12){m=1;y++;} return `${y}-${String(m).padStart(2,'0')}`; };

  el.querySelectorAll('[data-seg="skala"] button').forEach(b=>b.onclick=()=>{
    el.querySelectorAll('[data-seg="skala"] button').forEach(x=>x.setAttribute('aria-pressed','false'));
    b.setAttribute('aria-pressed','true'); fSkala=b.dataset.v; drawTodos();
  });
  el.querySelector('#todoForm').onsubmit=e=>{
    e.preventDefault(); const v=UI.val(e.target); if(!v.teks) return;
    S.todos.unshift({id:U.uid('t'),teks:v.teks,due:v.due||'',prio:v.prio,skala:v.skala,selesai:false});
    Store.save('todos'); e.target.reset(); drawTodos(); UI.toast('Tugas ditambahkan ✨');
  };
  el.querySelectorAll('[data-a="todo-add"]').forEach(b=>b.onclick=()=>el.querySelector('#todoForm [name=teks]').focus());
  el.querySelectorAll('[data-a="note-add"]').forEach(b=>b.onclick=()=>{
    UI.modal({title:'Catatan cepat',body:`${UI.f('Isi catatan',UI.ta('teks','',4))}
      <div class="fld mt-s"><label>Warna</label><div class="swatch-row">${['lemon','mint','pink','peach','lav','sky'].map((c,i)=>
        `<button type="button" class="swatch" style="background:var(--${c})" data-c="${c}" aria-pressed="${i===0}"></button>`).join('')}</div>
      <input type="hidden" name="warna" value="lemon"></div>`,
      onOk:f=>{ const v=UI.val(f); if(!v.teks) return false;
        S.notes.unshift({id:U.uid('n'),teks:v.teks,warna:v.warna,waktu:new Date().toISOString().slice(0,16)});
        Store.save('notes'); drawNotes(); UI.toast('Catatan disimpan'); }});
    document.querySelectorAll('.swatch').forEach(s=>s.onclick=()=>{
      document.querySelectorAll('.swatch').forEach(x=>x.setAttribute('aria-pressed','false'));
      s.setAttribute('aria-pressed','true'); document.querySelector('[name=warna]').value=s.dataset.c; });
  });
  el.querySelectorAll('[data-a="dl-add"]').forEach(b=>b.onclick=()=>UI.modal({title:'Deadline administrasi',
    body:`<div class="form-grid">${UI.f('Judul',UI.inp('judul',''))}${UI.f('Tanggal',UI.inp('tanggal','', 'date'))}
      ${UI.f('Jenis',UI.sel('jenis',['Perangkat','Kurikulum','Asesmen','Supervisi','Laporan','Lainnya'],'Perangkat'))}
      ${UI.f('Status',UI.sel('status',['Belum','Proses','Selesai'],'Belum'))}</div>`,
    onOk:f=>{const v=UI.val(f); if(!v.judul)return false; S.deadlines.push(Object.assign({id:U.uid('d')},v)); Store.save('deadlines'); App.refresh();}}));
  el.querySelectorAll('[data-a="dl-done"]').forEach(b=>b.onclick=()=>{
    const d=S.deadlines.find(x=>x.id===b.dataset.id); d.status='Selesai'; Store.save('deadlines'); App.refresh(); UI.toast('Mantap, selesai! ✅'); });
  el.querySelectorAll('[data-a="rapat-add"]').forEach(b=>b.onclick=()=>UI.modal({title:'Rapat / kegiatan',
    body:`<div class="form-grid">${UI.f('Judul',UI.inp('judul',''))}${UI.f('Tanggal',UI.inp('tanggal','','date'))}
      ${UI.f('Jam',UI.inp('jam','13.00'))}${UI.f('Tempat',UI.inp('tempat','Ruang Guru'))}</div>`,
    onOk:f=>{const v=UI.val(f); if(!v.judul)return false; S.rapat.push(Object.assign({id:U.uid('r')},v)); Store.save('rapat'); App.refresh();}}));
  el.querySelectorAll('[data-a="rapat-del"]').forEach(b=>b.onclick=()=>{
    S.rapat=S.rapat.filter(x=>x.id!==b.dataset.id); Store.save('rapat'); App.refresh(); });
  el.querySelectorAll('[data-a="jurnal-cepat"]').forEach(b=>b.onclick=()=>{
    const j=S.jadwal.find(x=>x.id===b.dataset.id); Views.jurnalModal(j,TODAY()); });

  drawTodos(); drawNotes(); drawCal(); bind(el);
}};

/* modal jurnal dipakai beberapa modul */
V.jurnalModal=function(j,tgl){
  const hadirDefault=S.murid.filter(m=>m.kelas===j.kelas).length;
  UI.modal({title:'Jurnal mengajar',
    body:`<div class="form-grid">
      ${UI.f('Tanggal',UI.inp('tanggal',tgl,'date'))}
      ${UI.f('Kelas',UI.sel('kelas',S.kelasList,j.kelas))}
      ${UI.f('Mata pelajaran',UI.sel('mapel',S.mapel,j.mapel))}
      ${UI.f('Jumlah hadir',UI.inp('hadir',hadirDefault,'number'))}
      <div class="full">${UI.f('Materi / tujuan pembelajaran',UI.inp('materi',''))}</div>
      <div class="full">${UI.f('Catatan kejadian / refleksi',UI.ta('catatan','',3))}</div>
    </div>`,
    onOk:f=>{ const v=UI.val(f); if(!v.materi) return false;
      S.jurnal.unshift(Object.assign({id:U.uid('jn')},v)); Store.save('jurnal'); App.refresh(); UI.toast('Jurnal tersimpan 📓'); }});
};

/* =================== 02. TEACHING PLANNER =================== */
V.planner={ title:'Teaching Planner', sub:'Semua kebutuhan persiapan pembelajaran', ico:'🗂️',
render(el,state){
  const T=state.tab||'tp';
  el.innerHTML=tabs('pl',[{k:'tp',t:'Bank CP & TP'},{k:'atp',t:'Penyusunan ATP'},{k:'rpm',t:'Generator Modul / RPM'},
    {k:'jadwal',t:'Jadwal & Jurnal'},{k:'ide',t:'Bank Ide Kegiatan'},{k:'lkpd',t:'Bank LKPD & Soal'},
    {k:'dif',t:'Rencana Diferensiasi'},{k:'integrasi',t:'STEM · PjBL · CT · Deep Learning'},{k:'ref',t:'Referensi'}],T)+`<div id="plBody"></div>`;
  const B=el.querySelector('#plBody');
  onTabs(el,k=>App.go('planner',{tab:k}));

  if(T==='tp'){
    B.innerHTML=UI.card({title:'Bank Capaian & Tujuan Pembelajaran',ico:'🎯',sub:'Fase C · Kelas 6',
      actions:`<button class="btn sm" data-a="tp-add">+ Tujuan</button>`,
      body:`<div class="filters">${UI.sel('fm',['Semua mapel',...S.mapel],'Semua mapel','id="fm"')}
        <input id="fq" type="search" placeholder="Cari tujuan…" style="max-width:220px"></div><div id="tpTbl"></div>`});
    const draw=()=>{
      const fm=B.querySelector('#fm').value, q=B.querySelector('#fq').value.toLowerCase();
      const rows=S.tp.filter(x=>(fm==='Semua mapel'||x.mapel===fm)&&(!q||(x.tujuan+x.kode).toLowerCase().includes(q)))
        .map(x=>({cells:[`<b>${esc(x.kode)}</b>`,esc(x.mapel),esc(x.tujuan),`<span class="chip lav">${esc(x.dimensi)}</span>`,x.jp,
          `<button class="iconly" data-a="tp-ed" data-id="${x.id}">✏️</button><button class="iconly" data-a="tp-del" data-id="${x.id}">🗑</button>`]}));
      B.querySelector('#tpTbl').innerHTML=UI.table({cols:[{t:'Kode'},{t:'Mapel'},{t:'Tujuan Pembelajaran'},{t:'Dimensi Profil Lulusan'},{t:'JP',cls:'num'},{t:''}],rows});
      hook(B);
    };
    B.querySelector('#fm').onchange=draw; B.querySelector('#fq').oninput=draw; draw();
    B.querySelector('[data-a="tp-add"]').onclick=()=>tpForm();
  }

  if(T==='atp'){
    const mp=state.mapel||S.mapel[0];
    const list=S.tp.filter(x=>x.mapel===mp);   // urutan array = urutan ATP yang disimpan
    const totalJP=list.reduce((a,x)=>a+Number(x.jp||0),0);
    const meTotal=window.KALDIK.bulan.reduce((a,b)=>a+b.me,0);
    B.innerHTML=`<div class="filters">${UI.sel('mp',S.mapel,mp,'id="mp"')}
      <span class="chip mint">Total ${totalJP} JP</span><span class="chip sky">${meTotal} minggu efektif semester genap</span></div>`+
      UI.card({title:'Alur Tujuan Pembelajaran — '+mp,ico:'🧭',sub:'urutkan dengan tombol ↑ ↓',
      body:UI.table({cols:[{t:'Urutan',cls:'num'},{t:'Kode'},{t:'Tujuan'},{t:'JP',cls:'num'},{t:'Perkiraan waktu'},{t:''}],
        rows:list.map((x,i)=>{ let acc=0; list.slice(0,i).forEach(y=>acc+=Number(y.jp||0));
          const mingguMulai=Math.floor(acc/4)+1, mingguSelesai=Math.ceil((acc+Number(x.jp||0))/4);
          return {cells:[i+1,`<b>${esc(x.kode)}</b>`,esc(x.tujuan),x.jp,`Minggu ${mingguMulai}–${mingguSelesai}`,
            `<button class="iconly" data-a="up" data-id="${x.id}" title="Naikkan urutan"${i===0?' disabled':''}>↑</button><button class="iconly" data-a="dn" data-id="${x.id}" title="Turunkan urutan"${i===list.length-1?' disabled':''}>↓</button>`]};})})})
      +UI.card({cls:'mt',title:'Catatan penyusunan',ico:'💡',body:`<p style="font-size:.82rem" class="muted">Perkiraan waktu dihitung dari ${totalJP} JP dibagi rata-rata 4 JP per minggu untuk mata pelajaran ini. Sesuaikan dengan hari efektif tiap bulan di modul Kurikulum.</p>`});
    B.querySelector('#mp').onchange=e=>App.go('planner',{tab:'atp',mapel:e.target.value});
    B.querySelectorAll('[data-a="up"],[data-a="dn"]').forEach(b=>b.onclick=()=>{
      const dir=b.dataset.a==='up'?-1:1;
      // tukar hanya dengan tetangga pada mata pelajaran yang sama
      const posisi=S.tp.map((x,i)=>x.mapel===mp?i:-1).filter(i=>i>=0);
      const ke=posisi.findIndex(i=>S.tp[i].id===b.dataset.id)+dir;
      if(ke<0||ke>=posisi.length) return;
      const a=posisi[ke-dir], c=posisi[ke];
      [S.tp[a],S.tp[c]]=[S.tp[c],S.tp[a]];
      Store.save('tp'); App.go('planner',{tab:'atp',mapel:mp}); UI.toast('Urutan diperbarui');
    });
  }

  if(T==='rpm'){
    B.innerHTML=`<div class="grid g-1-2">
      ${UI.card({title:'Susun RPM baru',ico:'✍️',body:`<form id="rpmF" class="stack">
        ${UI.f('Mata pelajaran',UI.sel('mapel',S.mapel,S.mapel[0]))}
        ${UI.f('Kelas',UI.sel('kelas',S.kelasList,'6A'))}
        ${UI.f('Topik / materi',UI.inp('topik',''))}
        ${UI.f('Alokasi (JP)',UI.inp('jp','4','number'))}
        ${UI.f('Dimensi Profil Lulusan',UI.sel('dimensi',['Penalaran Kritis','Kreativitas','Kolaborasi','Komunikasi','Kemandirian','Kewargaan','Keimanan & Ketakwaan','Kesehatan'],'Penalaran Kritis'))}
        ${UI.f('Praktik pedagogis',UI.sel('praktik',['Pembelajaran Berbasis Proyek (PjBL)','Pembelajaran Berbasis Masalah','Inkuiri Terbimbing','Pembelajaran Kooperatif','Diskusi & Debat','Demonstrasi'],'Inkuiri Terbimbing'))}
        ${UI.f('Asesmen',UI.inp('asesmen','Observasi + lembar kerja + refleksi 3-2-1'))}
        <div class="inline"><button class="btn" type="submit">Buat kerangka RPM</button>
        <button class="btn ghost" type="button" data-a="rpm-ai">✨ Lengkapi dengan AI</button></div>`})}
      ${UI.card({title:'Hasil',ico:'📄',actions:`<button class="btn sm ghost" data-a="rpm-copy">Salin</button>`,body:`<div id="rpmOut">${UI.empty('Isi formulir di kiri, lalu tekan “Buat kerangka RPM”.','🪄')}</div>`})}
    </div>`+UI.card({cls:'mt',title:'RPM tersimpan',ico:'📚',body:`<div id="rpmList"></div>`});
    const drawList=()=>{
      B.querySelector('#rpmList').innerHTML=UI.table({cols:[{t:'Topik'},{t:'Mapel'},{t:'Kelas'},{t:'JP',cls:'num'},{t:'Dimensi'},{t:''}],
        empty:'Belum ada RPM tersimpan',
        rows:S.rpm.map(r=>({cells:[esc(r.topik),esc(r.mapel),esc(r.kelas),r.jp,`<span class="chip lav">${esc(r.dimensi)}</span>`,
          `<button class="iconly" data-a="rpm-lihat" data-id="${r.id}">👁</button><button class="iconly" data-a="rpm-del" data-id="${r.id}">🗑</button>`]}))});
      B.querySelectorAll('[data-a="rpm-lihat"]').forEach(b=>b.onclick=()=>{
        const r=S.rpm.find(x=>x.id===b.dataset.id); B.querySelector('#rpmOut').innerHTML=`<pre style="white-space:pre-wrap;font:inherit;font-size:.8rem">${esc(r.isi)}</pre>`; });
      B.querySelectorAll('[data-a="rpm-del"]').forEach(b=>b.onclick=()=>{ S.rpm=S.rpm.filter(x=>x.id!==b.dataset.id); Store.save('rpm'); drawList(); });
    };
    const kerangka=v=>`RENCANA PEMBELAJARAN MENDALAM (RPM)
Satuan Pendidikan : ${S.profil.sekolah}
Mata Pelajaran    : ${v.mapel}      Kelas/Fase : ${v.kelas} / C
Topik             : ${v.topik}      Alokasi    : ${v.jp} JP

A. DIMENSI PROFIL LULUSAN
   ${v.dimensi}

B. TUJUAN PEMBELAJARAN
   Murid mampu ${v.topik.toLowerCase()} melalui ${v.praktik.toLowerCase()}.

C. PRAKTIK PEDAGOGIS
   ${v.praktik}

D. KERANGKA PENGALAMAN BELAJAR
   1) MEMAHAMI  (± ${Math.max(1,Math.round(v.jp*0.3))} JP)
      - Pemantik: pertanyaan/benda nyata yang dekat dengan murid.
      - Murid menggali informasi dan menuliskan apa yang sudah diketahui.
   2) MENGAPLIKASI (± ${Math.max(1,Math.round(v.jp*0.5))} JP)
      - Murid bekerja dalam kelompok untuk menyelesaikan tugas nyata.
      - Guru berkeliling memberi umpan balik spesifik.
   3) MEREFLEKSI (± ${Math.max(1,Math.round(v.jp*0.2))} JP)
      - Refleksi 3-2-1 dan berbagi hasil antar kelompok.

E. ASESMEN
   Formatif : ${v.asesmen}
   Sumatif  : tugas unjuk kerja / tes akhir topik (bobot akhir 70% sumatif + 30% formatif)

F. DIFERENSIASI
   Mahir       : tugas tambahan yang menuntut analisis/penciptaan.
   Cakap       : tugas inti dengan pendampingan berkala.
   Berkembang  : contoh terbimbing, kalimat rumpang, kelompok heterogen.

G. MEDIA & SUMBER
   (isi sesuai ketersediaan di kelas)`;
    B.querySelector('#rpmF').onsubmit=e=>{ e.preventDefault(); const v=UI.val(e.target);
      if(!v.topik){ UI.toast('Isi topiknya dulu ya'); return; }
      const isi=kerangka(v);
      B.querySelector('#rpmOut').innerHTML=`<pre style="white-space:pre-wrap;font:inherit;font-size:.8rem">${esc(isi)}</pre>
        <button class="btn sm mt" data-a="rpm-save">💾 Simpan RPM ini</button>`;
      B.querySelector('[data-a="rpm-save"]').onclick=()=>{
        S.rpm.unshift(Object.assign({id:U.uid('rpm'),isi},v)); Store.save('rpm'); drawList(); UI.toast('RPM tersimpan'); };
    };
    B.querySelector('[data-a="rpm-copy"]').onclick=()=>{ const p=B.querySelector('#rpmOut pre'); if(p) UI.copy(p.textContent,'RPM disalin'); };
    B.querySelector('[data-a="rpm-ai"]').onclick=()=>{ const v=UI.val(B.querySelector('#rpmF'));
      App.go('ai',{preset:'rpm',isi:v}); };
    drawList();
  }

  if(T==='jadwal'){
    const H=['Senin','Selasa','Rabu','Kamis','Jumat'];
    B.innerHTML=UI.card({title:'Jadwal mengajar mingguan',ico:'🕐',actions:`<button class="btn sm" data-a="j-add">+ Sesi</button>`,
      body:`<div class="grid g3" style="gap:10px">${H.map(h=>`<div class="card" style="box-shadow:none;background:var(--surface-2)">
        <div class="card-h"><h3>${h}</h3></div>
        <div class="list">${S.jadwal.filter(j=>j.hari===h).map(j=>`<div class="row" style="background:var(--surface)">
          <div class="r-ico" style="background:var(--${j.kelas==='6A'?'mint':'sky'})">${esc(j.kelas)}</div>
          <div class="r-main"><div class="r-t">${esc(j.mapel)}</div><div class="r-s">${esc(j.jam)} · ${j.jp} JP</div></div>
          <button class="iconly" data-a="j-del" data-id="${j.id}">🗑</button></div>`).join('')||`<p class="muted" style="font-size:.76rem">—</p>`}</div></div>`).join('')}</div>`})
      +UI.card({cls:'mt',title:'Jurnal mengajar',ico:'📓',actions:`<button class="btn sm ghost" data-a="jn-add">+ Jurnal</button>`,
        body:UI.table({cols:[{t:'Tanggal'},{t:'Kelas'},{t:'Mapel'},{t:'Materi'},{t:'Hadir',cls:'num'},{t:'Catatan'},{t:''}],
          empty:'Belum ada jurnal — isi dari Beranda atau tombol di atas',
          rows:U.sortBy(S.jurnal,x=>x.tanggal).reverse().map(x=>({cells:[U.tglPendek(x.tanggal),esc(x.kelas),esc(x.mapel),esc(x.materi),x.hadir,esc(x.catatan||'–'),
            `<button class="iconly" data-a="jn-del" data-id="${x.id}">🗑</button>`]}))})});
    B.querySelector('[data-a="j-add"]').onclick=()=>UI.modal({title:'Sesi mengajar',
      body:`<div class="form-grid">${UI.f('Hari',UI.sel('hari',H,'Senin'))}${UI.f('Jam',UI.inp('jam','07.30–08.40'))}
        ${UI.f('Kelas',UI.sel('kelas',S.kelasList,'6A'))}${UI.f('Mapel',UI.sel('mapel',S.mapel,S.mapel[0]))}
        ${UI.f('JP',UI.inp('jp','2','number'))}${UI.f('Ruang',UI.inp('ruang','R. 6A'))}</div>`,
      onOk:f=>{ S.jadwal.push(Object.assign({id:U.uid('j')},UI.val(f))); Store.save('jadwal'); App.refresh(); }});
    B.querySelectorAll('[data-a="j-del"]').forEach(b=>b.onclick=()=>{ S.jadwal=S.jadwal.filter(x=>x.id!==b.dataset.id); Store.save('jadwal'); App.refresh(); });
    B.querySelector('[data-a="jn-add"]').onclick=()=>V.jurnalModal(S.jadwal[0]||{kelas:'6A',mapel:S.mapel[0]},TODAY());
    B.querySelectorAll('[data-a="jn-del"]').forEach(b=>b.onclick=()=>{ S.jurnal=S.jurnal.filter(x=>x.id!==b.dataset.id); Store.save('jurnal'); App.refresh(); });
  }

  if(T==='ide'){
    B.innerHTML=UI.card({title:'Bank ide kegiatan pembelajaran',ico:'💡',actions:`<button class="btn sm" data-a="ide-add">+ Ide</button>`,
      body:`<div class="filters">${UI.sel('fm',['Semua','Semua mapel'].slice(0,1).concat(S.mapel),'Semua','id="fi"')}</div>
      <div class="grid g3" id="ideWrap"></div>`});
    const draw=()=>{ const f=B.querySelector('#fi').value;
      B.querySelector('#ideWrap').innerHTML=S.ide.filter(x=>f==='Semua'||x.mapel===f||x.mapel==='Semua').map(x=>`
        <div class="card" style="box-shadow:none;background:var(--surface-2)">
          <div class="card-h"><h3>${esc(x.judul)}</h3><button class="iconly" data-a="ide-del" data-id="${x.id}">🗑</button></div>
          <div class="pill-row mb"><span class="chip sky">${esc(x.mapel)}</span><span class="chip lav">${esc(x.model)}</span></div>
          <p style="font-size:.79rem">${esc(x.isi)}</p></div>`).join('')||UI.empty('Belum ada ide');
      B.querySelectorAll('[data-a="ide-del"]').forEach(b=>b.onclick=()=>{ S.ide=S.ide.filter(x=>x.id!==b.dataset.id); Store.save('ide'); draw(); });
    };
    B.querySelector('#fi').onchange=draw; draw();
    B.querySelector('[data-a="ide-add"]').onclick=()=>UI.modal({title:'Ide kegiatan',
      body:`<div class="form-grid">${UI.f('Judul',UI.inp('judul',''))}${UI.f('Mapel',UI.sel('mapel',['Semua',...S.mapel],'Semua'))}
        ${UI.f('Model',UI.sel('model',['Deep Learning','PjBL','STEM','Computational Thinking','Inkuiri','Kooperatif'],'Deep Learning'))}
        <div class="full">${UI.f('Deskripsi',UI.ta('isi','',3))}</div></div>`,
      onOk:f=>{ const v=UI.val(f); if(!v.judul) return false; S.ide.unshift(Object.assign({id:U.uid('ide')},v)); Store.save('ide'); draw(); }});
  }

  if(T==='lkpd'){
    B.innerHTML=UI.card({title:'Bank LKPD & Soal',ico:'📝',sub:'terhubung dengan Perpustakaan dan Bank Soal',
      actions:`<button class="btn sm ghost" data-go="pustaka">Buka perpustakaan</button><button class="btn sm ghost" data-go="asesmen">Buka bank soal</button>`,
      body:`<div class="grid g2">
        ${UI.card({cls:'',title:'LKPD & perangkat',ico:'📄',body:UI.table({mini:true,cols:[{t:'Judul'},{t:'Jenis'},{t:'Mapel'}],
          rows:S.pustaka.filter(p=>['LKPD','Modul Ajar','PPT','Template Administrasi'].includes(p.jenis)).map(p=>({cells:[esc(p.judul),`<span class="chip peach">${esc(p.jenis)}</span>`,esc(p.mapel)]}))})})}
        ${UI.card({cls:'',title:'Soal terbaru',ico:'❓',body:UI.table({mini:true,cols:[{t:'Butir'},{t:'Mapel'},{t:'Level'}],
          rows:S.soal.slice(0,8).map(s=>({cells:[esc(s.butir.slice(0,70))+(s.butir.length>70?'…':''),esc(s.mapel),`<span class="chip lav">${esc(s.level)}</span>`]}))})})}
      </div>`});
  }

  if(T==='dif'){
    B.innerHTML=UI.card({title:'Rencana diferensiasi',ico:'🧩',actions:`<button class="btn sm" data-a="dif-add">+ Rencana</button>`,
      body:UI.table({cols:[{t:'Topik'},{t:'Mapel'},{t:'Konten'},{t:'Proses'},{t:'Produk'},{t:''}],
        empty:'Belum ada rencana diferensiasi',
        rows:S.diferensiasi.map(d=>({cells:[esc(d.topik),esc(d.mapel),esc(d.konten),esc(d.proses),esc(d.produk),
          `<button class="iconly" data-a="dif-del" data-id="${d.id}">🗑</button>`]}))})})
      +UI.card({cls:'mt',title:'Peta kesiapan murid (otomatis dari pemetaan kemampuan awal)',ico:'🗺️',
        body:`<div class="grid g3">${S.mapel.map(mp=>{
          const c={Mahir:0,Cakap:0,Berkembang:0};
          S.murid.forEach(m=>{ const l=(m.awal||{})[mp]; if(c[l]!==undefined) c[l]++; });
          return `<div><h3 class="mb">${esc(mp)}</h3>${UI.donut({data:[{label:'Mahir',value:c.Mahir},{label:'Cakap',value:c.Cakap},{label:'Berkembang',value:c.Berkembang}],unit:' murid',centerSub:'murid'})}</div>`;
        }).join('')}</div>`});
    B.querySelector('[data-a="dif-add"]').onclick=()=>UI.modal({title:'Rencana diferensiasi',wide:true,
      body:`<div class="form-grid">${UI.f('Topik',UI.inp('topik',''))}${UI.f('Mapel',UI.sel('mapel',S.mapel,S.mapel[0]))}
        <div class="full">${UI.f('Diferensiasi KONTEN',UI.ta('konten','',2))}</div>
        <div class="full">${UI.f('Diferensiasi PROSES',UI.ta('proses','',2))}</div>
        <div class="full">${UI.f('Diferensiasi PRODUK',UI.ta('produk','',2))}</div></div>`,
      onOk:f=>{ const v=UI.val(f); if(!v.topik) return false; S.diferensiasi.unshift(Object.assign({id:U.uid('df')},v)); Store.save('diferensiasi'); App.refresh(); }});
    B.querySelectorAll('[data-a="dif-del"]').forEach(b=>b.onclick=()=>{ S.diferensiasi=S.diferensiasi.filter(x=>x.id!==b.dataset.id); Store.save('diferensiasi'); App.refresh(); });
  }

  if(T==='integrasi'){
    const kerangkaList=[
      {n:'STEM',e:'🔬',d:'Padukan sains, teknologi, rekayasa, dan matematika dalam satu masalah nyata.',ciri:['Ada masalah autentik','Murid merancang & menguji','Ada batasan (bahan/waktu/biaya)','Ada perbaikan setelah uji coba']},
      {n:'PjBL',e:'🚀',d:'Proyek berdurasi beberapa pertemuan dengan produk akhir yang dipamerkan.',ciri:['Pertanyaan pemandu','Suara & pilihan murid','Kritik & revisi','Produk dipublikasikan']},
      {n:'Computational Thinking',e:'🧠',d:'Melatih dekomposisi, pengenalan pola, abstraksi, dan algoritma — bisa tanpa komputer.',ciri:['Dekomposisi masalah','Cari pola','Abstraksi','Susun algoritma']},
      {n:'Deep Learning',e:'🌊',d:'Belajar bermakna, berkesadaran, dan menggembirakan melalui memahami–mengaplikasi–merefleksi.',ciri:['Berkesadaran (mindful)','Bermakna (meaningful)','Menggembirakan (joyful)','Refleksi eksplisit']}
    ];
    B.innerHTML=`<div class="grid g2">${kerangkaList.map(k=>`
      <div class="card"><div class="card-h"><div class="r-ico" style="background:var(--lemon)">${k.e}</div><h2>${k.n}</h2></div>
      <p style="font-size:.82rem" class="mb">${esc(k.d)}</p>
      <div class="list">${k.ciri.map(c=>`<div class="row" style="padding:6px 10px"><span>✓</span><div class="r-main"><div class="r-t" style="font-weight:600">${esc(c)}</div></div></div>`).join('')}</div>
      <div class="mt-s"><b style="font-size:.78rem">Ide siap pakai:</b><ul style="font-size:.78rem;margin:6px 0 0 18px;padding:0">${S.ide.filter(i=>i.model===k.n).map(i=>`<li>${esc(i.judul)}</li>`).join('')||'<li class="muted">belum ada</li>'}</ul></div>
      </div>`).join('')}</div>`;
  }

  if(T==='ref'){
    B.innerHTML=UI.card({title:'Referensi & sumber belajar',ico:'🔖',actions:`<button class="btn sm" data-a="ref-add">+ Sumber</button>`,
      body:UI.table({cols:[{t:'Judul'},{t:'Jenis'},{t:'Mapel'},{t:'Tautan'},{t:''}],
        empty:'Belum ada referensi',
        rows:S.pustaka.filter(p=>['Artikel/Jurnal','Video','Referensi'].includes(p.jenis)).map(p=>({cells:[esc(p.judul),`<span class="chip sky">${esc(p.jenis)}</span>`,esc(p.mapel),
          p.tautan&&p.tautan.startsWith('https://')?`<a href="${esc(p.tautan)}" target="_blank" rel="noopener">buka</a>`:'<span class="muted">—</span>',
          `<button class="iconly" data-a="ref-del" data-id="${p.id}">🗑</button>`]}))})});
    B.querySelector('[data-a="ref-add"]').onclick=()=>UI.modal({title:'Referensi baru',
      body:`<div class="form-grid">${UI.f('Judul',UI.inp('judul',''))}${UI.f('Jenis',UI.sel('jenis',['Artikel/Jurnal','Video','Referensi'],'Artikel/Jurnal'))}
        ${UI.f('Mapel',UI.sel('mapel',['Semua',...S.mapel],'Semua'))}${UI.f('Tautan (https://)',UI.inp('tautan',''))}</div>`,
      onOk:f=>{ const v=UI.val(f); if(!v.judul) return false;
        S.pustaka.unshift(Object.assign({id:U.uid('p'),fase:'—',kelas:'—',topik:'Referensi',tag:'',dibuat:TODAY()},v)); Store.save('pustaka'); App.refresh(); }});
    B.querySelectorAll('[data-a="ref-del"]').forEach(b=>b.onclick=()=>{ S.pustaka=S.pustaka.filter(x=>x.id!==b.dataset.id); Store.save('pustaka'); App.refresh(); });
  }

  function tpForm(x){
    UI.modal({title:x?'Ubah tujuan':'Tujuan pembelajaran baru',
      body:`<div class="form-grid">${UI.f('Kode',UI.inp('kode',x?x.kode:''))}${UI.f('Mapel',UI.sel('mapel',S.mapel,x?x.mapel:S.mapel[0]))}
        <div class="full">${UI.f('Tujuan pembelajaran',UI.ta('tujuan',x?x.tujuan:'',2))}</div>
        ${UI.f('Dimensi',UI.sel('dimensi',['Penalaran Kritis','Kreativitas','Kolaborasi','Komunikasi','Kemandirian','Kewargaan','Keimanan & Ketakwaan','Kesehatan'],x?x.dimensi:'Penalaran Kritis'))}
        ${UI.f('JP',UI.inp('jp',x?x.jp:'4','number'))}</div>`,
      onOk:f=>{ const v=UI.val(f); if(!v.tujuan) return false;
        if(x) Object.assign(x,v); else S.tp.push(Object.assign({id:U.uid('tp'),fase:'C',kelas:'6',status:'Aktif'},v));
        Store.save('tp'); App.refresh(); }});
  }
  function hook(scope){
    scope.querySelectorAll('[data-a="tp-ed"]').forEach(b=>b.onclick=()=>tpForm(S.tp.find(x=>x.id===b.dataset.id)));
    scope.querySelectorAll('[data-a="tp-del"]').forEach(b=>b.onclick=()=>UI.confirm('Hapus tujuan pembelajaran ini?',()=>{
      S.tp=S.tp.filter(x=>x.id!==b.dataset.id); Store.save('tp'); App.refresh(); }));
  }
}};

window.Views=Object.assign(window.Views||{},V);
})();

/* ====== Modul 03–05 ====== */
(function(){
const esc=U.esc, V={};
const TODAY=()=>U.iso(new Date());
function tabs(id,items,active){
  return `<div class="tabs" role="tablist" data-tabs="${id}">${items.map(t=>
    `<button role="tab" aria-selected="${t.k===active}" data-tab="${t.k}">${esc(t.t)}</button>`).join('')}</div>`;
}
const STAT={H:'Hadir',S:'Sakit',I:'Izin',A:'Alpa'};

/* =================== 03. CLASSROOM MANAGER =================== */
V.kelas={ title:'Classroom Manager', sub:'Mengelola aktivitas kelas dan perkembangan murid', ico:'🧒',
render(el,state){
  const T=state.tab||'murid', K=state.kelas||'6A';
  el.innerHTML=tabs('cm',[{k:'murid',t:'Database Murid'},{k:'presensi',t:'Presensi'},{k:'perilaku',t:'Perilaku & Karakter'},
    {k:'kembang',t:'Perkembangan Individu'},{k:'awal',t:'Pemetaan Kemampuan Awal'},{k:'kelompok',t:'Kelompok Belajar'},
    {k:'ortu',t:'Komunikasi Orang Tua'},{k:'dok',t:'Dokumentasi Kelas'}],T)+`<div id="cmBody"></div>`;
  el.querySelectorAll('[data-tabs] [data-tab]').forEach(b=>b.onclick=()=>App.go('kelas',{tab:b.dataset.tab,kelas:K}));
  const B=el.querySelector('#cmBody');
  const kelasSeg=()=>`<div class="seg" id="kseg">${S.kelasList.map(k=>`<button data-k="${k}" aria-pressed="${k===K}">${k}</button>`).join('')}</div>`;
  const hookSeg=()=>{ const s=B.querySelector('#kseg'); if(s) s.querySelectorAll('button').forEach(b=>b.onclick=()=>App.go('kelas',{tab:T,kelas:b.dataset.k})); };
  const muridKelas=()=>S.murid.filter(m=>m.kelas===K);

  if(T==='murid'){
    B.innerHTML=UI.card({title:'Database murid',ico:'👧',actions:`${kelasSeg()}<button class="btn sm" data-a="m-add">+ Murid</button>`,
      body:`<div class="filters"><input id="q" type="search" placeholder="Cari nama / NIS…" style="max-width:240px">
        <span class="chip mint" id="cnt"></span></div><div id="tbl"></div>`});
    const draw=()=>{ const q=(B.querySelector('#q').value||'').toLowerCase();
      const list=muridKelas().filter(m=>!q||(m.nama+m.nis).toLowerCase().includes(q));
      B.querySelector('#cnt').textContent=`${muridKelas().length} murid di ${K}`;
      B.querySelector('#tbl').innerHTML=UI.table({cols:[{t:'No',cls:'num'},{t:'NIS'},{t:'Nama'},{t:'L/P'},{t:'Gaya belajar'},{t:'Wali / kontak'},{t:''}],
        rows:list.map((m,i)=>({cells:[i+1,esc(m.nis),`<b>${esc(m.nama)}</b>`,esc(m.jk),`<span class="chip sky">${esc(m.gaya)}</span>`,
          esc([m.wali,m.hp].filter(Boolean).join(' · ')||'–'),
          `<button class="iconly" data-a="m-ed" data-id="${m.id}">✏️</button><button class="iconly" data-a="m-del" data-id="${m.id}">🗑</button>`]}))});
      B.querySelectorAll('[data-a="m-ed"]').forEach(b=>b.onclick=()=>form(S.murid.find(x=>x.id===b.dataset.id)));
      B.querySelectorAll('[data-a="m-del"]').forEach(b=>b.onclick=()=>UI.confirm('Hapus data murid ini?',()=>{
        S.murid=S.murid.filter(x=>x.id!==b.dataset.id); Store.save('murid'); App.refresh(); }));
    };
    const form=m=>UI.modal({title:m?'Ubah data murid':'Murid baru',
      body:`<div class="form-grid">${UI.f('Nama',UI.inp('nama',m?m.nama:''))}${UI.f('NIS',UI.inp('nis',m?m.nis:''))}
        ${UI.f('Kelas',UI.sel('kelas',S.kelasList,m?m.kelas:K))}${UI.f('L/P',UI.sel('jk',['L','P'],m?m.jk:'L'))}
        ${UI.f('Gaya belajar',UI.sel('gaya',['Visual','Auditori','Kinestetik'],m?m.gaya:'Visual'))}
        ${UI.f('Nama wali',UI.inp('wali',m?m.wali:''))}${UI.f('Kontak wali',UI.inp('hp',m?m.hp:''))}
        <div class="full">${UI.f('Catatan',UI.ta('catatan',m?m.catatan:'',2))}</div></div>`,
      onOk:f=>{ const v=UI.val(f); if(!v.nama) return false;
        if(m) Object.assign(m,v); else S.murid.push(Object.assign({id:U.uid('m'),awal:{}},v));
        Store.save('murid'); App.refresh(); }});
    B.querySelector('#q').oninput=draw; B.querySelector('[data-a="m-add"]').onclick=()=>form(); draw(); hookSeg();
  }

  if(T==='presensi'){
    const tgl=state.tgl||TODAY();
    const P=S.presensi[tgl]&&S.presensi[tgl][K]||{};
    const rk=U.rekapPresensi(K);
    B.innerHTML=`<div class="grid g4 mb">
      ${UI.tile({tone:'mint',ico:'🙋',lab:'Hadir (kumulatif)',num:rk.H,sub:rk.persen!=null?rk.persen+'% kehadiran':'belum ada data'})}
      ${UI.tile({tone:'peach',ico:'🤒',lab:'Sakit',num:rk.S})}
      ${UI.tile({tone:'sky',ico:'📄',lab:'Izin',num:rk.I})}
      ${UI.tile({tone:'pink',ico:'❗',lab:'Alpa',num:rk.A})}</div>`+
      UI.card({title:'Presensi harian',ico:'✅',actions:`${kelasSeg()}`,
        body:`<div class="filters"><input type="date" id="tg" value="${tgl}" style="max-width:170px">
          <button class="btn sm ghost" data-a="all-h">Tandai semua hadir</button>
          <span class="chip lemon" id="libInfo"></span></div>
          <div id="pwrap"></div><div class="mt inline"><button class="btn" data-a="p-save">Simpan presensi</button></div>`});
    const lib=U.libur(tgl);
    B.querySelector('#libInfo').textContent = lib.libur? lib.sebab : U.tglPanjang(tgl);
    const draw=()=>{
      B.querySelector('#pwrap').innerHTML=UI.table({cols:[{t:'No',cls:'num'},{t:'Nama'},{t:'Status'},{t:'Keterangan'}],
        rows:muridKelas().map((m,i)=>({cells:[i+1,esc(m.nama),
          `<div class="seg" data-m="${m.id}">${Object.keys(STAT).map(s=>`<button type="button" data-s="${s}" aria-pressed="${(P[m.id]||'H')===s}">${s}</button>`).join('')}</div>`,
          `<span class="muted" style="font-size:.74rem">${esc(STAT[P[m.id]||'H'])}</span>`]}))});
      B.querySelectorAll('[data-m]').forEach(g=>g.querySelectorAll('button').forEach(b=>b.onclick=()=>{
        g.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed','false'));
        b.setAttribute('aria-pressed','true'); P[g.dataset.m]=b.dataset.s;
        g.closest('tr').lastElementChild.querySelector('span').textContent=STAT[b.dataset.s];
      }));
    };
    draw();
    B.querySelector('#tg').onchange=e=>App.go('kelas',{tab:'presensi',kelas:K,tgl:e.target.value});
    B.querySelector('[data-a="all-h"]').onclick=()=>{ muridKelas().forEach(m=>P[m.id]='H'); draw(); };
    B.querySelector('[data-a="p-save"]').onclick=()=>{
      muridKelas().forEach(m=>{ if(!P[m.id]) P[m.id]='H'; });
      S.presensi[tgl]=S.presensi[tgl]||{}; S.presensi[tgl][K]=P; Store.save('presensi');
      UI.toast('Presensi '+U.tglPendek(tgl)+' tersimpan ✅'); App.refresh();
    };
    hookSeg();
  }

  if(T==='perilaku'){
    B.innerHTML=UI.card({title:'Catatan perilaku & karakter',ico:'🌟',actions:`${kelasSeg()}<button class="btn sm" data-a="pl-add">+ Catatan</button>`,
      body:`<div class="grid g2 mb">
        ${UI.card({cls:'',title:'Apresiasi terbanyak',ico:'💚',body:ranking('positif')})}
        ${UI.card({cls:'',title:'Perlu perhatian',ico:'🫶',body:ranking('perhatian')})}
      </div><div id="pltbl"></div>`});
    function ranking(jenis){
      const c={}; S.perilaku.filter(p=>p.jenis===jenis).forEach(p=>c[p.muridId]=(c[p.muridId]||0)+1);
      const data=Object.entries(c).map(([id,v])=>({label:(S.murid.find(m=>m.id===id)||{}).nama||'–',value:v}))
        .sort((a,b)=>b.value-a.value).slice(0,5);
      return data.length?UI.hbars({data,unit:'×',color:jenis==='positif'?'var(--c2)':'var(--c5)'}):UI.empty('Belum ada catatan');
    }
    B.querySelector('#pltbl').innerHTML=UI.card({title:'Riwayat catatan',ico:'📜',
      body:UI.table({cols:[{t:'Tanggal'},{t:'Murid'},{t:'Jenis'},{t:'Dimensi'},{t:'Catatan'},{t:''}],
        empty:'Belum ada catatan perilaku',
        rows:U.sortBy(S.perilaku,p=>p.tanggal).reverse().map(p=>({cells:[U.tglPendek(p.tanggal),
          esc((S.murid.find(m=>m.id===p.muridId)||{}).nama||'–'),
          `<span class="chip ${p.jenis==='positif'?'mint':'pink'}">${p.jenis==='positif'?'Apresiasi':'Perhatian'}</span>`,
          esc(p.dimensi||'–'),esc(p.catatan),
          `<button class="iconly" data-a="pl-del" data-id="${p.id}">🗑</button>`]}))})});
    B.querySelector('[data-a="pl-add"]').onclick=()=>UI.modal({title:'Catatan perilaku',
      body:`<div class="form-grid">${UI.f('Murid',UI.sel('muridId',muridKelas().map(m=>({v:m.id,t:m.nama})),''))}
        ${UI.f('Tanggal',UI.inp('tanggal',TODAY(),'date'))}
        ${UI.f('Jenis',UI.sel('jenis',[{v:'positif',t:'Apresiasi'},{v:'perhatian',t:'Perlu perhatian'}],'positif'))}
        ${UI.f('Dimensi',UI.sel('dimensi',['Keimanan & Ketakwaan','Kemandirian','Kolaborasi','Komunikasi','Penalaran Kritis','Kreativitas','Kewargaan','Kesehatan'],'Kemandirian'))}
        <div class="full">${UI.f('Catatan',UI.ta('catatan','',2))}</div></div>`,
      onOk:f=>{ const v=UI.val(f); if(!v.catatan) return false; S.perilaku.unshift(Object.assign({id:U.uid('pl')},v)); Store.save('perilaku'); App.refresh(); }});
    B.querySelectorAll('[data-a="pl-del"]').forEach(b=>b.onclick=()=>{ S.perilaku=S.perilaku.filter(x=>x.id!==b.dataset.id); Store.save('perilaku'); App.refresh(); });
    hookSeg();
  }

  if(T==='kembang'){
    const mid=state.murid||(muridKelas()[0]||{}).id;
    const m=S.murid.find(x=>x.id===mid)||muridKelas()[0];
    B.innerHTML=`<div class="filters">${kelasSeg()}
      ${UI.sel('mid',muridKelas().map(x=>({v:x.id,t:x.nama})),mid,'id="msel" style="max-width:260px"')}</div>`+
      (m?`<div class="grid g-1-2">
        ${UI.card({title:m.nama,ico:'🧒',sub:m.kelas,body:`
          <div class="list">
            <div class="row"><div class="r-main"><div class="r-s">NIS</div><div class="r-t">${esc(m.nis)}</div></div></div>
            <div class="row"><div class="r-main"><div class="r-s">Gaya belajar</div><div class="r-t">${esc(m.gaya)}</div></div></div>
            <div class="row"><div class="r-main"><div class="r-s">Kehadiran</div><div class="r-t">${hadirMurid(m.id)}</div></div></div>
          </div>
          <div class="mt-s"><b style="font-size:.78rem">Kemampuan awal</b>
          <div class="pill-row mt-s">${S.mapel.map(mp=>`<span class="chip lav">${esc(mp.split(' ')[0])}: ${esc((m.awal||{})[mp]||'–')}</span>`).join('')}</div></div>
          <div class="mt-s"><b style="font-size:.78rem">Nilai akhir (70:30)</b>
          <div class="pill-row mt-s">${S.mapel.map(mp=>{const n=U.nilaiAkhir(m.id,mp);const p=U.predikat(n,S.kktp[mp]||70);
            return `<span class="chip ${p.c}">${esc(mp.split(' ')[0])}: ${n==null?'–':U.nf(n,1)}</span>`;}).join('')}</div></div>`})}
        ${UI.card({title:'Catatan perkembangan',ico:'📈',actions:`<button class="btn sm" data-a="pk-add">+ Catatan</button>`,
          body:UI.table({cols:[{t:'Tanggal'},{t:'Aspek'},{t:'Catatan'},{t:''}],empty:'Belum ada catatan perkembangan',
            rows:S.perkembangan.filter(p=>p.muridId===m.id).map(p=>({cells:[U.tglPendek(p.tanggal),`<span class="chip sky">${esc(p.aspek)}</span>`,esc(p.catatan),
              `<button class="iconly" data-a="pk-del" data-id="${p.id}">🗑</button>`]}))})})}
      </div>`:UI.empty('Belum ada murid di kelas ini'));
    function hadirMurid(id){ let h=0,t=0; Object.values(S.presensi).forEach(d=>{const k=d[K];if(k&&k[id]!==undefined){t++;if(k[id]==='H')h++;}});
      return t? `${h}/${t} pertemuan (${Math.round(h/t*100)}%)`:'belum ada data'; }
    const ms=B.querySelector('#msel'); if(ms) ms.onchange=e=>App.go('kelas',{tab:'kembang',kelas:K,murid:e.target.value});
    const add=B.querySelector('[data-a="pk-add"]'); if(add) add.onclick=()=>UI.modal({title:'Catatan perkembangan',
      body:`<div class="form-grid">${UI.f('Tanggal',UI.inp('tanggal',TODAY(),'date'))}
        ${UI.f('Aspek',UI.sel('aspek',['Akademik','Sosial','Emosional','Kemandirian','Literasi','Numerasi'],'Akademik'))}
        <div class="full">${UI.f('Catatan',UI.ta('catatan','',3))}</div></div>`,
      onOk:f=>{ const v=UI.val(f); if(!v.catatan) return false; S.perkembangan.unshift(Object.assign({id:U.uid('pk'),muridId:m.id},v)); Store.save('perkembangan'); App.refresh(); }});
    B.querySelectorAll('[data-a="pk-del"]').forEach(b=>b.onclick=()=>{ S.perkembangan=S.perkembangan.filter(x=>x.id!==b.dataset.id); Store.save('perkembangan'); App.refresh(); });
    hookSeg();
  }

  if(T==='awal'){
    B.innerHTML=UI.card({title:'Pemetaan kemampuan awal',ico:'🗺️',sub:'ubah langsung di tabel',actions:kelasSeg(),
      body:`<div id="awtbl"></div>`});
    B.querySelector('#awtbl').innerHTML=UI.table({cols:[{t:'No',cls:'num'},{t:'Nama'},...S.mapel.map(m=>({t:m}))],
      rows:muridKelas().map((m,i)=>({cells:[i+1,esc(m.nama),...S.mapel.map(mp=>
        UI.sel('x',['Mahir','Cakap','Berkembang'],(m.awal||{})[mp]||'Cakap',`data-m="${m.id}" data-mp="${esc(mp)}"`))]}))});
    B.querySelectorAll('select[data-m]').forEach(s=>s.onchange=()=>{
      const m=S.murid.find(x=>x.id===s.dataset.m); m.awal=m.awal||{}; m.awal[s.dataset.mp]=s.value; Store.save('murid'); UI.toast('Tersimpan'); });
    hookSeg();
  }

  if(T==='kelompok'){
    B.innerHTML=UI.card({title:'Kelompok belajar fleksibel',ico:'👥',actions:`${kelasSeg()}
      <button class="btn sm ghost" data-a="gen-level">Bentuk per kesiapan</button><button class="btn sm" data-a="gen-mix">Bentuk heterogen</button>`,
      body:`<div class="filters">${UI.sel('mp',S.mapel,state.mapel||S.mapel[0],'id="gmp"')}
        <label class="inline" style="font-size:.78rem">Jumlah kelompok <input id="gn" type="number" value="5" min="2" max="10" style="width:70px"></label></div>
      <div id="gwrap"></div>`});
    const draw=()=>{ const gs=S.kelompok.filter(g=>g.kelas===K);
      B.querySelector('#gwrap').innerHTML= gs.length? `<div class="grid g3">${gs.map(g=>`
        <div class="card" style="box-shadow:none;background:var(--surface-2)">
          <div class="card-h"><h3>${esc(g.nama)}</h3><button class="iconly" data-a="g-del" data-id="${g.id}">🗑</button></div>
          <div class="pill-row mb"><span class="chip lav">${esc(g.fokus||'-')}</span></div>
          <ol style="font-size:.78rem;margin:0 0 0 18px;padding:0">${g.anggota.map(id=>`<li>${esc((S.murid.find(m=>m.id===id)||{}).nama||'–')}</li>`).join('')}</ol>
        </div>`).join('')}</div>`:UI.empty('Belum ada kelompok — gunakan tombol di atas','👫');
      B.querySelectorAll('[data-a="g-del"]').forEach(b=>b.onclick=()=>{ S.kelompok=S.kelompok.filter(x=>x.id!==b.dataset.id); Store.save('kelompok'); draw(); });
    };
    const bentuk=mode=>{
      const mp=B.querySelector('#gmp').value, n=Math.max(2,Math.min(10,Number(B.querySelector('#gn').value)||5));
      const ms=muridKelas();
      S.kelompok=S.kelompok.filter(g=>g.kelas!==K);
      if(mode==='level'){
        const by={Mahir:[],Cakap:[],Berkembang:[]};
        ms.forEach(m=>{ const l=(m.awal||{})[mp]||'Cakap'; (by[l]||by.Cakap).push(m.id); });
        Object.entries(by).forEach(([lv,ids])=>{ if(!ids.length) return;
          const per=Math.ceil(ids.length/Math.max(1,Math.round(n/3)));
          for(let i=0;i<ids.length;i+=per) S.kelompok.push({id:U.uid('g'),kelas:K,nama:`${lv} ${Math.floor(i/per)+1}`,fokus:mp+' · '+lv,anggota:ids.slice(i,i+per)});
        });
      }else{
        const order=['Mahir','Cakap','Berkembang'].flatMap(l=>ms.filter(m=>((m.awal||{})[mp]||'Cakap')===l).map(m=>m.id));
        const groups=Array.from({length:n},()=>[]);
        order.forEach((id,i)=>groups[i%n].push(id));
        groups.forEach((g,i)=>{ if(g.length) S.kelompok.push({id:U.uid('g'),kelas:K,nama:'Kelompok '+(i+1),fokus:mp+' · heterogen',anggota:g}); });
      }
      Store.save('kelompok'); draw(); UI.toast('Kelompok dibentuk 👥');
    };
    B.querySelector('[data-a="gen-level"]').onclick=()=>bentuk('level');
    B.querySelector('[data-a="gen-mix"]').onclick=()=>bentuk('mix');
    draw(); hookSeg();
  }

  if(T==='ortu'){
    B.innerHTML=UI.card({title:'Catatan komunikasi dengan orang tua',ico:'💬',actions:`${kelasSeg()}<button class="btn sm" data-a="ko-add">+ Komunikasi</button>`,
      body:UI.table({cols:[{t:'Tanggal'},{t:'Murid'},{t:'Kanal'},{t:'Topik'},{t:'Ringkasan'},{t:'Tindak lanjut'},{t:''}],
        empty:'Belum ada catatan komunikasi',
        rows:U.sortBy(S.komunikasi,x=>x.tanggal).reverse().map(x=>({cells:[U.tglPendek(x.tanggal),
          esc((S.murid.find(m=>m.id===x.muridId)||{}).nama||'–'),`<span class="chip sky">${esc(x.kanal)}</span>`,esc(x.topik),esc(x.ringkasan),esc(x.tindak||'–'),
          `<button class="iconly" data-a="ko-del" data-id="${x.id}">🗑</button>`]}))})});
    B.querySelector('[data-a="ko-add"]').onclick=()=>UI.modal({title:'Komunikasi orang tua',
      body:`<div class="form-grid">${UI.f('Murid',UI.sel('muridId',muridKelas().map(m=>({v:m.id,t:m.nama})),''))}
        ${UI.f('Tanggal',UI.inp('tanggal',TODAY(),'date'))}
        ${UI.f('Kanal',UI.sel('kanal',['WhatsApp','Tatap muka','Telepon','Buku penghubung','Kunjungan rumah'],'WhatsApp'))}
        ${UI.f('Topik',UI.inp('topik',''))}
        <div class="full">${UI.f('Ringkasan',UI.ta('ringkasan','',2))}</div>
        <div class="full">${UI.f('Tindak lanjut',UI.inp('tindak',''))}</div></div>`,
      onOk:f=>{ const v=UI.val(f); if(!v.topik) return false; S.komunikasi.unshift(Object.assign({id:U.uid('ko')},v)); Store.save('komunikasi'); App.refresh(); }});
    B.querySelectorAll('[data-a="ko-del"]').forEach(b=>b.onclick=()=>{ S.komunikasi=S.komunikasi.filter(x=>x.id!==b.dataset.id); Store.save('komunikasi'); App.refresh(); });
    hookSeg();
  }

  if(T==='dok'){
    B.innerHTML=UI.card({title:'Dokumentasi kegiatan kelas',ico:'📸',actions:`<button class="btn sm" data-a="dk-add">+ Dokumentasi</button>`,
      body:`<div class="grid g3">${S.dokumentasi.map(d=>`<div class="card" style="box-shadow:none;background:var(--surface-2)">
        <div class="card-h"><h3>${esc(d.judul)}</h3><button class="iconly" data-a="dk-del" data-id="${d.id}">🗑</button></div>
        <div class="pill-row mb"><span class="chip peach">${U.tglPendek(d.tanggal)}</span><span class="chip sky">${esc(d.kelas)}</span></div>
        <p style="font-size:.79rem">${esc(d.deskripsi)}</p>
        ${d.tautan&&d.tautan.startsWith('https://')?`<p class="mt-s"><a href="${esc(d.tautan)}" target="_blank" rel="noopener">Buka album foto ↗</a></p>`:''}
      </div>`).join('')||UI.empty('Belum ada dokumentasi','📷')}</div>`});
    B.querySelector('[data-a="dk-add"]').onclick=()=>UI.modal({title:'Dokumentasi kegiatan',
      body:`<div class="form-grid">${UI.f('Judul',UI.inp('judul',''))}${UI.f('Tanggal',UI.inp('tanggal',TODAY(),'date'))}
        ${UI.f('Kelas',UI.sel('kelas',S.kelasList,K))}${UI.f('Tautan album (https://)',UI.inp('tautan',''))}
        <div class="full">${UI.f('Deskripsi',UI.ta('deskripsi','',3))}</div></div>`,
      onOk:f=>{ const v=UI.val(f); if(!v.judul) return false; S.dokumentasi.unshift(Object.assign({id:U.uid('dk')},v)); Store.save('dokumentasi'); App.refresh(); }});
    B.querySelectorAll('[data-a="dk-del"]').forEach(b=>b.onclick=()=>{ S.dokumentasi=S.dokumentasi.filter(x=>x.id!==b.dataset.id); Store.save('dokumentasi'); App.refresh(); });
  }
}};

/* =================== 04. ASSESSMENT CENTER =================== */
V.asesmen={ title:'Assessment Center', sub:'Mengelola penilaian dari awal sampai tindak lanjut', ico:'📊',
render(el,state){
  const T=state.tab||'nilai', K=state.kelas||'6A', MP=state.mapel||S.mapel[0];
  el.innerHTML=tabs('as',[{k:'nilai',t:'Input Nilai'},{k:'analisis',t:'Analisis Hasil'},{k:'kktp',t:'Rekap KKTP'},
    {k:'grafik',t:'Perkembangan Murid'},{k:'bank',t:'Bank Soal'},{k:'kisi',t:'Kisi-kisi'},{k:'butir',t:'Analisis Soal'},
    {k:'rp',t:'Remedial & Pengayaan'},{k:'lapor',t:'Laporan Hasil Belajar'}],T)+`<div id="asBody"></div>`;
  el.querySelectorAll('[data-tabs] [data-tab]').forEach(b=>b.onclick=()=>App.go('asesmen',{tab:b.dataset.tab,kelas:K,mapel:MP}));
  const B=el.querySelector('#asBody');
  const ms=()=>S.murid.filter(m=>m.kelas===K);
  const kktp=()=>Number(S.kktp[MP]||70);
  const pick=()=>`<div class="filters">${UI.sel('k',S.kelasList,K,'id="fk"')}${UI.sel('m',S.mapel,MP,'id="fm"')}</div>`;
  const hookPick=()=>{ const a=B.querySelector('#fk'),b2=B.querySelector('#fm');
    if(a) a.onchange=()=>App.go('asesmen',{tab:T,kelas:a.value,mapel:b2?b2.value:MP});
    if(b2) b2.onchange=()=>App.go('asesmen',{tab:T,kelas:a?a.value:K,mapel:b2.value}); };

  if(T==='nilai'){
    const judul=[...new Set(S.nilai.filter(n=>n.mapel===MP).map(n=>n.jenis+'|'+n.judul))];
    B.innerHTML=pick()+UI.card({title:`Input nilai — ${MP} ${K}`,ico:'✏️',
      actions:`<button class="btn sm" data-a="n-new">+ Asesmen baru</button>`,
      body:`<p class="muted mb" style="font-size:.76rem">Nilai akhir dihitung otomatis: <b>70% rata-rata sumatif + 30% rata-rata formatif</b> (aturan sekolah). KKTP ${MP}: <b>${kktp()}</b>.</p>
        <div id="ntbl"></div>`});
    const draw=()=>{
      const cols=[{t:'No',cls:'num'},{t:'Nama'},...judul.map(j=>({t:j.split('|')[1]+' ('+j.split('|')[0][0]+')',cls:'num'})),{t:'Akhir',cls:'num'},{t:'Predikat'}];
      B.querySelector('#ntbl').innerHTML=UI.table({cols,
        empty:'Belum ada asesmen — tekan “+ Asesmen baru”',
        rows: judul.length? ms().map((m,i)=>{
          const cells=[i+1,esc(m.nama)];
          judul.forEach(j=>{ const [jen,jud]=j.split('|');
            const rec=S.nilai.find(n=>n.muridId===m.id&&n.mapel===MP&&n.jenis===jen&&n.judul===jud);
            cells.push(`<input type="number" min="0" max="100" value="${rec?rec.skor:''}" data-m="${m.id}" data-j="${esc(jen)}" data-t="${esc(jud)}" style="width:66px;text-align:right">`);
          });
          const na=U.nilaiAkhir(m.id,MP), p=U.predikat(na,kktp());
          cells.push(`<b>${na==null?'–':U.nf(na,1)}</b>`); cells.push(`<span class="chip ${p.c}">${p.t}</span>`);
          return {cells};
        }):[]});
      B.querySelectorAll('#ntbl input').forEach(inp=>inp.onchange=()=>{
        const v=inp.value===''?null:Math.max(0,Math.min(100,Number(inp.value)));
        const i=S.nilai.findIndex(n=>n.muridId===inp.dataset.m&&n.mapel===MP&&n.jenis===inp.dataset.j&&n.judul===inp.dataset.t);
        if(v==null){ if(i>=0) S.nilai.splice(i,1); }
        else if(i>=0) S.nilai[i].skor=v;
        else S.nilai.push({id:U.uid('nl'),muridId:inp.dataset.m,mapel:MP,jenis:inp.dataset.j,judul:inp.dataset.t,skor:v,tanggal:TODAY()});
        Store.save('nilai'); draw();
      });
    };
    draw();
    B.querySelector('[data-a="n-new"]').onclick=()=>UI.modal({title:'Asesmen baru',
      body:`<div class="form-grid">${UI.f('Nama asesmen',UI.inp('judul',''))}
        ${UI.f('Jenis',UI.sel('jenis',['Formatif','Sumatif'],'Formatif'))}</div>`,
      onOk:f=>{ const v=UI.val(f); if(!v.judul) return false;
        judul.push(v.jenis+'|'+v.judul); draw(); UI.toast('Kolom asesmen ditambahkan'); }});
    hookPick();
  }

  if(T==='analisis'){
    const na=ms().map(m=>({m,n:U.nilaiAkhir(m.id,MP)})).filter(x=>x.n!=null);
    const avg=na.length?na.reduce((a,x)=>a+x.n,0)/na.length:null;
    const tuntas=na.filter(x=>x.n>=kktp()).length;
    const sorted=U.sortBy(na,x=>-x.n);
    const dist={ 'Mahir':0,'Cakap':0,'Berkembang':0,'Perlu Bimbingan':0 };
    na.forEach(x=>dist[U.predikat(x.n,kktp()).t]++);
    B.innerHTML=pick()+`<div class="grid g4 mb">
      ${UI.tile({tone:'mint',ico:'📈',lab:'Rata-rata kelas',num:avg==null?'–':U.nf(avg,1),sub:MP+' · '+K})}
      ${UI.tile({tone:'sky',ico:'🎯',lab:'Tuntas (≥ KKTP)',num:na.length?`${tuntas}/${na.length}`:'–',sub:na.length?Math.round(tuntas/na.length*100)+'%':''})}
      ${UI.tile({tone:'peach',ico:'⬆️',lab:'Tertinggi',num:sorted[0]?U.nf(sorted[0].n,1):'–',sub:sorted[0]?sorted[0].m.nama.split(' ')[0]:''})}
      ${UI.tile({tone:'pink',ico:'⬇️',lab:'Terendah',num:sorted.length?U.nf(sorted[sorted.length-1].n,1):'–',sub:sorted.length?sorted[sorted.length-1].m.nama.split(' ')[0]:''})}
    </div>
    <div class="grid g-2-1">
      ${UI.card({title:'Sebaran nilai akhir',ico:'📊',body:UI.bars({height:150,data:na.length?[
        {label:'<60',value:na.filter(x=>x.n<60).length},{label:'60–69',value:na.filter(x=>x.n>=60&&x.n<70).length},
        {label:'70–79',value:na.filter(x=>x.n>=70&&x.n<80).length},{label:'80–89',value:na.filter(x=>x.n>=80&&x.n<90).length},
        {label:'90–100',value:na.filter(x=>x.n>=90).length}]:[],unit:' murid',color:'var(--c1)'})
        +`<p class="muted mt-s" style="font-size:.73rem">Jumlah murid per rentang nilai akhir.</p>`})}
      ${UI.card({title:'Predikat',ico:'🏅',body:UI.donut({data:Object.entries(dist).map(([k2,v])=>({label:k2,value:v})),unit:' murid',centerSub:'murid'})})}
    </div>`+UI.card({cls:'mt',title:'Peringkat & tindak lanjut',ico:'📋',
      body:UI.table({cols:[{t:'#',cls:'num'},{t:'Nama'},{t:'Nilai akhir',cls:'num'},{t:'Predikat'},{t:'Tindak lanjut'}],empty:'Belum ada nilai',
        rows:sorted.map((x,i)=>({cells:[i+1,esc(x.m.nama),U.nf(x.n,1),`<span class="chip ${U.predikat(x.n,kktp()).c}">${U.predikat(x.n,kktp()).t}</span>`,
          x.n<kktp()?'<span class="chip pink">Remedial</span>':'<span class="chip mint">Pengayaan</span>']}))})});
    hookPick();
  }

  if(T==='kktp'){
    B.innerHTML=UI.card({title:'Rekap KKTP',ico:'🎯',sub:'kriteria ketercapaian tujuan pembelajaran',
      body:`<div class="grid g3 mb">${S.mapel.map(mp=>`<div class="fld"><label>${esc(mp)}</label>
        <input type="number" min="0" max="100" value="${S.kktp[mp]||70}" data-kk="${esc(mp)}"></div>`).join('')}</div>
        <div id="kktbl"></div>`});
    const draw=()=>{
      B.querySelector('#kktbl').innerHTML=UI.table({cols:[{t:'Kelas'},...S.mapel.map(m=>({t:m,cls:'num'})),{t:'Tuntas',cls:'num'}],
        rows:S.kelasList.map(k=>{
          const arr=S.murid.filter(m=>m.kelas===k);
          const cells=[`<b>${k}</b>`]; let tuntas=0,n=0;
          S.mapel.forEach(mp=>{
            const vals=arr.map(m=>U.nilaiAkhir(m.id,mp)).filter(v=>v!=null);
            const t=vals.filter(v=>v>=(S.kktp[mp]||70)).length; tuntas+=t; n+=vals.length;
            cells.push(vals.length?`${U.nf(vals.reduce((a,b2)=>a+b2,0)/vals.length,1)} <span class="muted">(${t}/${vals.length})</span>`:'–');
          });
          cells.push(n?Math.round(tuntas/n*100)+'%':'–');
          return {cells};
        })});
    };
    draw();
    B.querySelectorAll('[data-kk]').forEach(i=>i.onchange=()=>{ S.kktp[i.dataset.kk]=Number(i.value)||70; Store.save('kktp'); draw(); UI.toast('KKTP diperbarui'); });
  }

  if(T==='grafik'){
    const mid=state.murid||(ms()[0]||{}).id;
    const m=S.murid.find(x=>x.id===mid)||ms()[0];
    const labels=[...new Set(S.nilai.filter(n=>n.mapel===MP).map(n=>n.judul))];
    B.innerHTML=pick().replace('</div>',`${UI.sel('mu',ms().map(x=>({v:x.id,t:x.nama})),mid,'id="fmu" style="max-width:240px"')}</div>`)+
      UI.card({title:`Perkembangan ${m?m.nama:'–'} — ${MP}`,ico:'📉',
        body: labels.length&&m? UI.line({labels,max:100,min:0,unit:'',series:[
            {name:m.nama,values:labels.map(j=>{const r=S.nilai.find(n=>n.muridId===m.id&&n.mapel===MP&&n.judul===j);return r?Number(r.skor):null;})},
            {name:'Rata-rata kelas',values:labels.map(j=>{const v=S.nilai.filter(n=>n.mapel===MP&&n.judul===j&&ms().some(x=>x.id===n.muridId)).map(n=>Number(n.skor));
              return v.length?Math.round(v.reduce((a,b2)=>a+b2,0)/v.length*10)/10:null;})}
          ]}) : UI.empty('Belum ada nilai untuk digambar','📈')});
    const f=B.querySelector('#fmu'); if(f) f.onchange=()=>App.go('asesmen',{tab:'grafik',kelas:K,mapel:MP,murid:f.value});
    hookPick();
  }

  if(T==='bank'){
    B.innerHTML=UI.card({title:'Bank soal',ico:'❓',actions:`<button class="btn sm" data-a="s-add">+ Soal</button>`,
      body:`<div class="filters">${UI.sel('m',['Semua',...S.mapel],'Semua','id="sm"')}
        ${UI.sel('l',['Semua','C1','C2','C3','C4','C5','C6'],'Semua','id="sl"')}
        ${UI.sel('b',['Semua','Pilihan Ganda','Isian','Uraian','Menjodohkan','Benar-Salah'],'Semua','id="sb"')}
        <input id="sq" type="search" placeholder="Cari butir…" style="max-width:200px"></div><div id="sTbl"></div>`});
    const draw=()=>{
      const m=B.querySelector('#sm').value,l=B.querySelector('#sl').value,bt=B.querySelector('#sb').value,q=B.querySelector('#sq').value.toLowerCase();
      const rows=S.soal.filter(s=>(m==='Semua'||s.mapel===m)&&(l==='Semua'||s.level===l)&&(bt==='Semua'||s.bentuk===bt)&&(!q||s.butir.toLowerCase().includes(q)))
        .map(s=>({cells:[esc(s.butir),esc(s.mapel),`<span class="chip lav">${esc(s.level)}</span>`,`<span class="chip peach">${esc(s.bentuk)}</span>`,esc(s.topik),s.skor,
          `<button class="iconly" data-a="s-del" data-id="${s.id}">🗑</button>`]}));
      B.querySelector('#sTbl').innerHTML=UI.table({cols:[{t:'Butir soal'},{t:'Mapel'},{t:'Level'},{t:'Bentuk'},{t:'Topik'},{t:'Skor',cls:'num'},{t:''}],rows});
      B.querySelectorAll('[data-a="s-del"]').forEach(b=>b.onclick=()=>{ S.soal=S.soal.filter(x=>x.id!==b.dataset.id); Store.save('soal'); draw(); });
    };
    ['#sm','#sl','#sb'].forEach(s=>B.querySelector(s).onchange=draw); B.querySelector('#sq').oninput=draw; draw();
    B.querySelector('[data-a="s-add"]').onclick=()=>UI.modal({title:'Soal baru',wide:true,
      body:`<div class="form-grid">${UI.f('Mapel',UI.sel('mapel',S.mapel,S.mapel[0]))}${UI.f('Topik',UI.inp('topik',''))}
        ${UI.f('Level kognitif',UI.sel('level',['C1','C2','C3','C4','C5','C6'],'C3'))}
        ${UI.f('Bentuk',UI.sel('bentuk',['Pilihan Ganda','Isian','Uraian','Menjodohkan','Benar-Salah'],'Pilihan Ganda'))}
        ${UI.f('Skor',UI.inp('skor','1','number'))}
        <div class="full">${UI.f('Butir soal',UI.ta('butir','',3))}</div>
        <div class="full">${UI.f('Kunci / rubrik',UI.ta('kunci','',2))}</div></div>`,
      onOk:f=>{ const v=UI.val(f); if(!v.butir) return false; S.soal.unshift(Object.assign({id:U.uid('s'),kelas:'6'},v)); Store.save('soal'); draw(); }});
  }

  if(T==='kisi'){
    const sel=state.sel||[];
    B.innerHTML=UI.card({title:'Kisi-kisi asesmen',ico:'🧾',sub:'centang soal untuk menyusun kisi-kisi',
      actions:`<button class="btn sm ghost" data-a="k-copy">Salin kisi-kisi</button>`,
      body:`<div class="filters">${UI.sel('m',S.mapel,MP,'id="km"')}</div><div id="kTbl"></div><div id="kOut" class="mt"></div>`});
    const draw=()=>{
      const m=B.querySelector('#km').value;
      const list=S.soal.filter(s=>s.mapel===m);
      B.querySelector('#kTbl').innerHTML=UI.table({cols:[{t:''},{t:'No',cls:'num'},{t:'Tujuan / topik'},{t:'Indikator (butir)'},{t:'Level'},{t:'Bentuk'},{t:'Skor',cls:'num'}],
        rows:list.map((s,i)=>({cells:[`<input type="checkbox" class="cbx" data-s="${s.id}">`,i+1,esc(s.topik),esc(s.butir.slice(0,80))+(s.butir.length>80?'…':''),
          esc(s.level),esc(s.bentuk),s.skor]}))});
      B.querySelectorAll('[data-s]').forEach(c=>c.onchange=hitung);
      hitung();
    };
    const hitung=()=>{
      const ids=[...B.querySelectorAll('[data-s]:checked')].map(c=>c.dataset.s);
      const list=S.soal.filter(s=>ids.includes(s.id));
      const tot=list.reduce((a,s)=>a+Number(s.skor||0),0);
      const byLvl={}; list.forEach(s=>byLvl[s.level]=(byLvl[s.level]||0)+1);
      B.querySelector('#kOut').innerHTML= list.length? `<div class="grid g2">
        ${UI.card({title:'Ringkasan kisi-kisi',ico:'📐',body:`<div class="list">
          <div class="row"><div class="r-main"><div class="r-s">Jumlah butir</div><div class="r-t">${list.length} butir</div></div></div>
          <div class="row"><div class="r-main"><div class="r-s">Total skor</div><div class="r-t">${tot}</div></div></div>
          <div class="row"><div class="r-main"><div class="r-s">Komposisi level</div><div class="r-t">${Object.entries(byLvl).map(([k2,v])=>k2+': '+v).join(' · ')}</div></div></div>
        </div>`})}
        ${UI.card({title:'Sebaran level kognitif',ico:'📊',body:UI.bars({data:['C1','C2','C3','C4','C5','C6'].map(l=>({label:l,value:byLvl[l]||0})),unit:' butir',color:'var(--c4)',height:130})})}
      </div>` : UI.empty('Centang soal di atas untuk membuat kisi-kisi');
    };
    B.querySelector('#km').onchange=draw; draw();
    B.querySelector('[data-a="k-copy"]').onclick=()=>{
      const ids=[...B.querySelectorAll('[data-s]:checked')].map(c=>c.dataset.s);
      const list=S.soal.filter(s=>ids.includes(s.id));
      if(!list.length) return UI.toast('Centang soalnya dulu ya');
      const txt='KISI-KISI ASESMEN\n'+list.map((s,i)=>`${i+1}. [${s.level}][${s.bentuk}] ${s.topik} — ${s.butir} (skor ${s.skor})`).join('\n');
      UI.copy(txt,'Kisi-kisi disalin');
    };
  }

  if(T==='butir'){
    B.innerHTML=UI.card({title:'Analisis butir soal',ico:'🔍',sub:'masukkan jumlah murid yang menjawab benar',
      actions:`<button class="btn sm" data-a="ab-add">+ Butir</button>`,
      body:`<p class="muted mb" style="font-size:.76rem">Tingkat kesukaran = benar ÷ peserta. Daya beda = (benar kelompok atas − benar kelompok bawah) ÷ jumlah tiap kelompok.</p><div id="abTbl"></div>`});
    const draw=()=>{
      B.querySelector('#abTbl').innerHTML=UI.table({cols:[{t:'Butir'},{t:'Peserta',cls:'num'},{t:'Benar',cls:'num'},{t:'Atas benar',cls:'num'},{t:'Bawah benar',cls:'num'},{t:'TK'},{t:'DB'},{t:'Keputusan'},{t:''}],
        empty:'Belum ada analisis butir',
        rows:S.analisisSoal.map(a=>{
          const tk=a.peserta?a.benar/a.peserta:0;
          const half=Math.max(1,Math.round(a.peserta/2));
          const db=(a.atas-a.bawah)/half;
          const tkT=tk<0.3?'Sukar':tk>0.7?'Mudah':'Sedang';
          const dbT=db<0.2?'Lemah':db<0.4?'Cukup':'Baik';
          const kep=(tkT==='Sedang'&&dbT!=='Lemah')?'<span class="chip mint">Dipakai</span>':(dbT==='Lemah'?'<span class="chip pink">Revisi</span>':'<span class="chip peach">Tinjau</span>');
          return {cells:[esc(a.butir),a.peserta,a.benar,a.atas,a.bawah,`${U.nf(tk,2)} <span class="muted">${tkT}</span>`,`${U.nf(db,2)} <span class="muted">${dbT}</span>`,kep,
            `<button class="iconly" data-a="ab-del" data-id="${a.id}">🗑</button>`]};
        })});
      B.querySelectorAll('[data-a="ab-del"]').forEach(b=>b.onclick=()=>{ S.analisisSoal=S.analisisSoal.filter(x=>x.id!==b.dataset.id); Store.save('analisisSoal'); draw(); });
    };
    draw();
    B.querySelector('[data-a="ab-add"]').onclick=()=>UI.modal({title:'Analisis butir',
      body:`<div class="form-grid"><div class="full">${UI.f('Butir / nomor soal',UI.inp('butir',''))}</div>
        ${UI.f('Jumlah peserta',UI.inp('peserta','30','number'))}${UI.f('Jumlah menjawab benar',UI.inp('benar','20','number'))}
        ${UI.f('Benar — kelompok atas',UI.inp('atas','13','number'))}${UI.f('Benar — kelompok bawah',UI.inp('bawah','7','number'))}</div>`,
      onOk:f=>{ const v=UI.val(f); if(!v.butir) return false;
        S.analisisSoal.unshift({id:U.uid('ab'),butir:v.butir,peserta:+v.peserta,benar:+v.benar,atas:+v.atas,bawah:+v.bawah});
        Store.save('analisisSoal'); draw(); }});
  }

  if(T==='rp'){
    const na=ms().map(m=>({m,n:U.nilaiAkhir(m.id,MP)})).filter(x=>x.n!=null);
    const rem=na.filter(x=>x.n<kktp()), png=na.filter(x=>x.n>=kktp()+15);
    B.innerHTML=pick()+`<div class="grid g2">
      ${UI.card({title:'Program remedial',ico:'🫶',sub:`${rem.length} murid`,body: rem.length?`
        <div class="list">${rem.map(x=>`<div class="row"><div class="r-ico" style="background:var(--pink)">${U.nf(x.n,0)}</div>
          <div class="r-main"><div class="r-t">${esc(x.m.nama)}</div><div class="r-s">selisih ${U.nf(kktp()-x.n,1)} poin dari KKTP</div></div></div>`).join('')}</div>
        <div class="ai-note mt">Saran: pembelajaran ulang pada tujuan yang belum tuntas, tutor sebaya, lalu asesmen ulang terbatas pada indikator yang gagal.</div>`
        : UI.empty('Semua murid sudah tuntas 🎉')})}
      ${UI.card({title:'Program pengayaan',ico:'🚀',sub:`${png.length} murid`,body: png.length?`
        <div class="list">${png.map(x=>`<div class="row"><div class="r-ico" style="background:var(--mint)">${U.nf(x.n,0)}</div>
          <div class="r-main"><div class="r-t">${esc(x.m.nama)}</div><div class="r-s">nilai akhir ${U.nf(x.n,1)}</div></div></div>`).join('')}</div>
        <div class="ai-note mt">Saran: proyek mandiri, menjadi tutor sebaya, atau tugas penciptaan (C6) dengan rubrik terpisah.</div>`
        : UI.empty('Belum ada murid di kategori pengayaan')})}
    </div>`;
    hookPick();
  }

  if(T==='lapor'){
    B.innerHTML=pick()+UI.card({title:'Generator laporan hasil belajar',ico:'📜',
      actions:`<button class="btn sm ghost" data-a="lp-copy">Salin semua</button><button class="btn sm" data-a="lp-gen">Buat deskripsi</button>`,
      body:`<p class="muted mb" style="font-size:.76rem">Deskripsi disusun dari nilai akhir, kemampuan awal, dan catatan perkembangan. Periksa dan sesuaikan sebelum dipindahkan ke aplikasi rapor sekolah.</p><div id="lpOut">${UI.empty('Tekan “Buat deskripsi”','🪄')}</div>`});
    B.querySelector('[data-a="lp-gen"]').onclick=()=>{
      const out=ms().map(m=>{
        const n=U.nilaiAkhir(m.id,MP); const p=U.predikat(n,kktp());
        const catat=S.perkembangan.filter(x=>x.muridId===m.id).slice(0,1).map(x=>x.catatan)[0];
        const d = n==null ? `${m.nama}: belum ada data nilai untuk ${MP}.`
          : `${m.nama} menunjukkan capaian ${p.t.toLowerCase()} pada ${MP} dengan nilai ${U.nf(n,0)}. `+
            (n>=kktp()? `Ananda sudah mampu mencapai tujuan pembelajaran yang ditetapkan`+(catat?`, terlihat dari ${catat.toLowerCase()}`:'')+`. Perlu terus dikuatkan pada tugas yang menuntut analisis lebih dalam.`
                      : `Ananda masih memerlukan pendampingan pada beberapa tujuan pembelajaran. Dengan latihan terbimbing dan dukungan di rumah, capaian ananda diyakini akan meningkat.`);
        return d;
      });
      B.querySelector('#lpOut').innerHTML=`<div class="stack">${out.map(t=>`<div class="row"><div class="r-main"><p style="font-size:.8rem">${esc(t)}</p></div></div>`).join('')}</div>`;
      B.querySelector('#lpOut').dataset.txt=out.join('\n\n');
    };
    B.querySelector('[data-a="lp-copy"]').onclick=()=>{
      const t=B.querySelector('#lpOut').dataset.txt; if(!t) return UI.toast('Buat deskripsinya dulu');
      UI.copy(t,'Semua deskripsi disalin'); };
    hookPick();
  }
}};

/* =================== 05. CURRICULUM CONTROL CENTER =================== */
V.kurikulum={ title:'Curriculum Control Center', sub:'Koordinasi kurikulum sekolah', ico:'🧭',
render(el,state){
  const T=state.tab||'kaldik';
  el.innerHTML=tabs('kc',[{k:'kaldik',t:'Kalender Pendidikan'},{k:'prota',t:'Prota & Promes'},{k:'peta',t:'Pemetaan CP–TP–ATP'},
    {k:'perangkat',t:'Monitoring Perangkat Ajar'},{k:'jurnal',t:'Monitoring Jurnal'},{k:'pembelajaran',t:'Monitoring Pembelajaran'},
    {k:'asesmen',t:'Monitoring Asesmen'},{k:'supervisi',t:'Supervisi Akademik'},{k:'rekap',t:'Rekap Keterlaksanaan'},{k:'eval',t:'Evaluasi & Tindak Lanjut'}],T)+`<div id="kcBody"></div>`;
  el.querySelectorAll('[data-tabs] [data-tab]').forEach(b=>b.onclick=()=>App.go('kurikulum',{tab:b.dataset.tab}));
  const B=el.querySelector('#kcBody');
  const avg=(g,f)=>Math.round(g.reduce((a,x)=>a+f(x),0)/Math.max(1,g.length));

  if(T==='kaldik'){
    const KB=window.KALDIK;
    B.innerHTML=`<div class="grid g4 mb">
      ${UI.tile({tone:'mint',ico:'📅',lab:'Hari efektif semester',num:KB.bulan.reduce((a,b)=>a+b.he,0),sub:'Januari–Juni 2027'})}
      ${UI.tile({tone:'sky',ico:'🗓️',lab:'Minggu efektif',num:KB.bulan.reduce((a,b)=>a+b.me,0),sub:'libur mingguan: Sabtu & Minggu'})}
      ${UI.tile({tone:'pink',ico:'🌴',lab:'Agenda libur',num:KB.agenda.filter(a=>a.jenis==='libur').length,sub:'termasuk libur panjang'})}
      ${UI.tile({tone:'lav',ico:'📝',lab:'Agenda asesmen',num:KB.agenda.filter(a=>a.jenis==='asesmen').length,sub:'SAJ, SAT, TKA, ujian praktik'})}
    </div>
    ${UI.card({title:'Hari & minggu efektif per bulan',ico:'📊',body:
      UI.bars({data:KB.bulan.map(b=>({label:b.nama.split(' ')[0].slice(0,3),value:b.he,tip:`${b.nama}: ${b.he} hari efektif, ${b.me} minggu efektif`})),unit:' hari',color:'var(--c2)',height:150})
      +`<p class="muted mt-s" style="font-size:.73rem">Hari efektif (HE) tiap bulan menurut kalender akademik sekolah.</p>`})}
    <div class="grid g2 mt">${KB.bulan.map(b=>`
      ${UI.card({title:b.nama,ico:'📆',sub:`HE ${b.he} · ME ${b.me}`,body:`<div class="list">${
        U.sortBy(KB.agenda.filter(a=>a.mulai.slice(0,7)===b.kode),a=>a.mulai).map(a=>`
          <div class="row"><div class="r-ico" style="background:var(--${a.jenis==='libur'?'pink':a.jenis==='asesmen'?'lav':a.jenis==='kegiatan'?'mint':'peach'})">${a.jenis==='libur'?'🌴':a.jenis==='asesmen'?'📝':a.jenis==='kegiatan'?'🎈':'⭐'}</div>
          <div class="r-main"><div class="r-t">${esc(a.judul)}</div><div class="r-s">${a.mulai===a.selesai?U.tglPanjang(a.mulai):U.tglPendek(a.mulai)+' – '+U.tglPanjang(a.selesai)}</div></div></div>`).join('')
        ||`<p class="muted" style="font-size:.76rem">Tidak ada agenda khusus</p>`}</div>`})}`).join('')}</div>`;
  }

  if(T==='prota'){
    const meTotal=window.KALDIK.bulan.reduce((a,b)=>a+b.me,0);
    B.innerHTML=UI.card({title:'Program Semester (Promes) — semester genap',ico:'📋',
      body:`<p class="muted mb" style="font-size:.76rem">Alokasi JP dihitung dari Bank TP. Minggu efektif semester genap: <b>${meTotal} minggu</b>.</p>`+
        UI.table({cols:[{t:'Mapel'},{t:'Jumlah TP',cls:'num'},{t:'Total JP',cls:'num'},{t:'JP / minggu',cls:'num'},{t:'Sebaran bulan'}],
          rows:S.mapel.map(mp=>{
            const list=S.tp.filter(t=>t.mapel===mp); const jp=list.reduce((a,x)=>a+Number(x.jp||0),0);
            return {cells:[`<b>${esc(mp)}</b>`,list.length,jp,U.nf(jp/meTotal,1),
              window.KALDIK.bulan.map(b=>`<span class="chip line">${b.nama.slice(0,3)} ${Math.round(jp*b.me/meTotal)} JP</span>`).join(' ')]};
          })})})
      +UI.card({cls:'mt',title:'Program Tahunan (Prota) — ringkas',ico:'🗂️',
        body:UI.table({cols:[{t:'Semester'},{t:'Minggu efektif',cls:'num'},{t:'Fokus'}],
          rows:[{cells:['Ganjil (1)','–','Dasar tiap mapel, asesmen diagnostik awal tahun']},
                {cells:['Genap (2)',meTotal,'Pendalaman, SAJ/SAT kelas 6, ujian praktik, pelaporan']}]})});
  }

  if(T==='peta'){
    B.innerHTML=UI.card({title:'Pemetaan CP – TP – ATP',ico:'🗺️',sub:'Fase C · Kelas 6',
      body:UI.table({cols:[{t:'Mapel'},{t:'Kode TP'},{t:'Tujuan Pembelajaran'},{t:'Dimensi'},{t:'JP',cls:'num'},{t:'Urutan ATP',cls:'num'},{t:'Status'}],
        rows:S.mapel.flatMap(mp=>S.tp.filter(t=>t.mapel===mp).map((t,i)=>({cells:[i===0?`<b>${esc(mp)}</b>`:'',esc(t.kode),esc(t.tujuan),
          `<span class="chip lav">${esc(t.dimensi)}</span>`,t.jp,i+1,`<span class="chip mint">${esc(t.status||'Aktif')}</span>`]})))})});
  }

  const monitor=(key,label,ico)=>{
    const data=S.guru.map(g=>({label:g.nama,value:g.perangkat[key]||0,sub:g.mapel}));
    const rata=avg(S.guru,g=>g.perangkat[key]||0);
    return `<div class="grid g4 mb">
      ${UI.tile({tone:'mint',ico:ico,lab:'Rata-rata keterlaksanaan',num:rata+'%',sub:label})}
      ${UI.tile({tone:'sky',ico:'✅',lab:'Sudah ≥ 90%',num:S.guru.filter(g=>(g.perangkat[key]||0)>=90).length,sub:'guru'})}
      ${UI.tile({tone:'peach',ico:'⏳',lab:'60–89%',num:S.guru.filter(g=>{const v=g.perangkat[key]||0;return v>=60&&v<90;}).length,sub:'guru'})}
      ${UI.tile({tone:'pink',ico:'❗',lab:'< 60%',num:S.guru.filter(g=>(g.perangkat[key]||0)<60).length,sub:'perlu pendampingan'})}
    </div>`+UI.card({title:label,ico:ico,sub:'geser nilai untuk memperbarui',
      body:`<div class="stack">${S.guru.map(g=>`<div>
        <div class="kpi-line"><span>${esc(g.nama)} <span class="muted">· ${esc(g.mapel)}</span></span><span>${g.perangkat[key]||0}%</span></div>
        <input type="range" min="0" max="100" step="5" value="${g.perangkat[key]||0}" data-g="${g.id}" data-k="${key}" style="width:100%">
      </div>`).join('')}</div>`});
  };
  const hookRange=()=>B.querySelectorAll('input[type=range][data-g]').forEach(r=>r.onchange=()=>{
    const g=S.guru.find(x=>x.id===r.dataset.g); g.perangkat[r.dataset.k]=Number(r.value); Store.save('guru'); App.refresh(); });

  if(T==='perangkat'){ B.innerHTML=monitor('rpm','Monitoring perangkat ajar (RPM / modul)','📘'); hookRange(); }
  if(T==='jurnal'){ B.innerHTML=monitor('jurnal','Monitoring jurnal mengajar','📓'); hookRange(); }
  if(T==='pembelajaran'){ B.innerHTML=monitor('atp','Monitoring pelaksanaan pembelajaran (ATP)','🏫'); hookRange(); }
  if(T==='asesmen'){ B.innerHTML=monitor('asesmen','Monitoring pelaksanaan asesmen','📝'); hookRange(); }

  if(T==='supervisi'){
    B.innerHTML=UI.card({title:'Jadwal supervisi akademik',ico:'🔎',actions:`<button class="btn sm" data-a="sv-add">+ Jadwal</button>`,
      body:UI.table({cols:[{t:'Tanggal'},{t:'Guru'},{t:'Fokus'},{t:'Status'},{t:'Catatan'},{t:''}],empty:'Belum ada jadwal supervisi',
        rows:U.sortBy(S.supervisi,x=>x.tanggal).map(x=>({cells:[U.tglPanjang(x.tanggal),
          esc((S.guru.find(g=>g.id===x.guruId)||{}).nama||'–'),esc(x.fokus),
          UI.sel('st',['Terjadwal','Selesai','Ditunda'],x.status,`data-sv="${x.id}"`),esc(x.catatan||'–'),
          `<button class="iconly" data-a="sv-del" data-id="${x.id}">🗑</button>`]}))})});
    B.querySelector('[data-a="sv-add"]').onclick=()=>UI.modal({title:'Jadwal supervisi',
      body:`<div class="form-grid">${UI.f('Guru',UI.sel('guruId',S.guru.map(g=>({v:g.id,t:g.nama})),''))}
        ${UI.f('Tanggal',UI.inp('tanggal',TODAY(),'date'))}${UI.f('Fokus',UI.inp('fokus','Pengelolaan kelas'))}
        ${UI.f('Status',UI.sel('status',['Terjadwal','Selesai','Ditunda'],'Terjadwal'))}
        <div class="full">${UI.f('Catatan',UI.ta('catatan','',2))}</div></div>`,
      onOk:f=>{ S.supervisi.push(Object.assign({id:U.uid('sv')},UI.val(f))); Store.save('supervisi'); App.refresh(); }});
    B.querySelectorAll('[data-sv]').forEach(s=>s.onchange=()=>{ S.supervisi.find(x=>x.id===s.dataset.sv).status=s.value; Store.save('supervisi'); UI.toast('Status diperbarui'); });
    B.querySelectorAll('[data-a="sv-del"]').forEach(b=>b.onclick=()=>{ S.supervisi=S.supervisi.filter(x=>x.id!==b.dataset.id); Store.save('supervisi'); App.refresh(); });
  }

  if(T==='rekap'){
    const k=['rpm','atp','jurnal','asesmen'], nm={rpm:'Perangkat ajar',atp:'Pelaksanaan',jurnal:'Jurnal',asesmen:'Asesmen'};
    const total=Math.round(k.reduce((a,x)=>a+avg(S.guru,g=>g.perangkat[x]||0),0)/k.length);
    B.innerHTML=`<div class="grid g-1-2 mb">
      ${UI.card({title:'Keterlaksanaan kurikulum',ico:'🎯',body:UI.donut({data:[{label:'Terlaksana',value:total},{label:'Belum',value:100-total}],unit:'%',center:total+'%',centerSub:'terlaksana'})})}
      ${UI.card({title:'Per komponen',ico:'📊',body:UI.hbars({max:100,unit:'%',data:k.map((x,i)=>({label:nm[x],value:avg(S.guru,g=>g.perangkat[x]||0),color:UI.SER[i]}))})})}
    </div>`+UI.card({title:'Rekap per guru',ico:'👩‍🏫',
      body:UI.table({cols:[{t:'Guru'},{t:'Kelas/Mapel'},...k.map(x=>({t:nm[x],cls:'num'})),{t:'Rata-rata',cls:'num'},{t:'Catatan'}],
        rows:S.guru.map(g=>{ const r=Math.round(k.reduce((a,x)=>a+(g.perangkat[x]||0),0)/k.length);
          return {cells:[`<b>${esc(g.nama)}</b>`,esc(g.mapel),...k.map(x=>(g.perangkat[x]||0)+'%'),r+'%',
            r>=90?'<span class="chip mint">Sangat baik</span>':r>=75?'<span class="chip sky">Baik</span>':r>=60?'<span class="chip peach">Perlu didampingi</span>':'<span class="chip pink">Prioritas</span>']};
        })})});
  }

  if(T==='eval'){
    const k=['rpm','atp','jurnal','asesmen'];
    const lemah=S.guru.filter(g=>k.reduce((a,x)=>a+(g.perangkat[x]||0),0)/4<70);
    B.innerHTML=UI.card({title:'Temuan otomatis',ico:'🔔',body:`<div class="list">
      ${lemah.length?lemah.map(g=>`<div class="row"><div class="r-ico" style="background:var(--pink)">❗</div>
        <div class="r-main"><div class="r-t">${esc(g.nama)} perlu pendampingan</div>
        <div class="r-s">Rata-rata keterlaksanaan ${Math.round(k.reduce((a,x)=>a+(g.perangkat[x]||0),0)/4)}% · usulkan supervisi & pendampingan sejawat</div></div></div>`).join('')
        :UI.empty('Tidak ada temuan — semua guru di atas 70% 🎉')}
    </div>`})
    +UI.card({cls:'mt',title:'Evaluasi & tindak lanjut',ico:'🧾',actions:`<button class="btn sm" data-a="ev-add">+ Catatan evaluasi</button>`,
      body:UI.table({cols:[{t:'Tanggal'},{t:'Temuan'},{t:'Akar masalah'},{t:'Tindak lanjut'},{t:'Penanggung jawab'},{t:'Status'},{t:''}],
        empty:'Belum ada catatan evaluasi',
        rows:S.evaluasiKur.map(x=>({cells:[U.tglPendek(x.tanggal),esc(x.temuan),esc(x.akar),esc(x.tindak),esc(x.pj),
          `<span class="chip ${x.status==='Selesai'?'mint':x.status==='Proses'?'peach':'line'}">${esc(x.status)}</span>`,
          `<button class="iconly" data-a="ev-del" data-id="${x.id}">🗑</button>`]}))})});
    B.querySelector('[data-a="ev-add"]').onclick=()=>UI.modal({title:'Evaluasi kurikulum',wide:true,
      body:`<div class="form-grid">${UI.f('Tanggal',UI.inp('tanggal',TODAY(),'date'))}${UI.f('Penanggung jawab',UI.inp('pj','Koordinator Kurikulum'))}
        <div class="full">${UI.f('Temuan',UI.ta('temuan','',2))}</div>
        <div class="full">${UI.f('Akar masalah',UI.ta('akar','',2))}</div>
        <div class="full">${UI.f('Tindak lanjut',UI.ta('tindak','',2))}</div>
        ${UI.f('Status',UI.sel('status',['Belum','Proses','Selesai'],'Belum'))}</div>`,
      onOk:f=>{ const v=UI.val(f); if(!v.temuan) return false; S.evaluasiKur.unshift(Object.assign({id:U.uid('ev')},v)); Store.save('evaluasiKur'); App.refresh(); }});
    B.querySelectorAll('[data-a="ev-del"]').forEach(b=>b.onclick=()=>{ S.evaluasiKur=S.evaluasiKur.filter(x=>x.id!==b.dataset.id); Store.save('evaluasiKur'); App.refresh(); });
  }
}};

window.Views=Object.assign(window.Views||{},V);
})();
