/* ====== Modul 06–09 ====== */
(function(){
const esc=U.esc, V={};
const TODAY=()=>U.iso(new Date());
function tabs(id,items,active){
  return `<div class="tabs" role="tablist" data-tabs="${id}">${items.map(t=>
    `<button role="tab" aria-selected="${t.k===active}" data-tab="${t.k}">${esc(t.t)}</button>`).join('')}</div>`;
}
const KOMP=['Pedagogik','Profesional','Kepribadian','Sosial','Literasi Digital'];

/* =================== 06. TEACHER DEVELOPMENT =================== */
V.pengembangan={ title:'Teacher Development', sub:'Mengembangkan kompetensi guru', ico:'🌱',
render(el,state){
  const T=state.tab||'kompetensi';
  el.innerHTML=tabs('td',[{k:'kompetensi',t:'Database Kompetensi'},{k:'kebutuhan',t:'Kebutuhan Pelatihan'},{k:'komunitas',t:'Kalender Komunitas Belajar'},
    {k:'materi',t:'Materi IHT & Workshop'},{k:'praktik',t:'Dokumentasi Praktik Baik'},{k:'refleksi',t:'Refleksi Guru'},
    {k:'observasi',t:'Hasil Observasi Kelas'},{k:'rtl',t:'Rencana Tindak Lanjut'},{k:'porto',t:'Portofolio Profesional'}],T)+`<div id="tdBody"></div>`;
  el.querySelectorAll('[data-tabs] [data-tab]').forEach(b=>b.onclick=()=>App.go('pengembangan',{tab:b.dataset.tab}));
  const B=el.querySelector('#tdBody');
  const rataK=g=>Math.round(KOMP.reduce((a,k)=>a+(g.kompetensi[k]||0),0)/KOMP.length);

  if(T==='kompetensi'){
    const ada=S.guru.length>0;
    const sel=state.guru||(ada?S.guru[0].id:'');
    const g=S.guru.find(x=>x.id===sel)||S.guru[0]||null;
    const rata=k=>ada?Math.round(S.guru.reduce((a,x)=>a+(x.kompetensi[k]||0),0)/S.guru.length):0;
    B.innerHTML=`<div class="grid g4 mb">
      ${UI.tile({tone:'mint',ico:'👩‍🏫',lab:'Jumlah guru',num:S.guru.length})}
      ${UI.tile({tone:'sky',ico:'📊',lab:'Rata-rata kompetensi',num:ada?Math.round(S.guru.reduce((a,x)=>a+rataK(x),0)/S.guru.length)+'%':'–'})}
      ${UI.tile({tone:'peach',ico:'🎯',lab:'Perlu penguatan',num:S.guru.filter(x=>rataK(x)<70).length,sub:'rata-rata < 70%'})}
      ${UI.tile({tone:'lav',ico:'🏆',lab:'Kompetensi terendah',num:ada?KOMP.map(k=>({k,v:rata(k)})).sort((a,b)=>a.v-b.v)[0].k:'–',sub:'se-sekolah'})}
    </div>
    <div class="grid g-1-2">
      ${UI.card({title:'Daftar guru',ico:'🔎',
        actions:`<button class="btn sm" data-a="g-add">+ Guru</button>`,
        body: ada? `<div class="list scroll-y">${S.guru.map(x=>`
        <button class="row" style="cursor:pointer;text-align:left;width:100%;border-color:${g&&x.id===g.id?'var(--accent)':'var(--line)'}" data-a="g-sel" data-id="${x.id}">
          <div class="r-ico" style="background:var(--${rataK(x)>=85?'mint':rataK(x)>=70?'sky':'pink'})">${rataK(x)}</div>
          <div class="r-main"><div class="r-t">${esc(x.nama)}</div><div class="r-s">${esc(x.mapel)}${x.kelas?' · '+esc(x.kelas):''}</div></div></button>`).join('')}</div>`
        : UI.empty('Belum ada guru — tekan “+ Guru” untuk menambahkan','👩‍🏫')})}
      ${ g? UI.card({title:g.nama,ico:'📈',
        actions:`<button class="btn sm ghost" data-a="g-ed">✏️ Ubah data</button><button class="iconly" data-a="g-del" title="Hapus guru">🗑</button>`,
        body:`<p class="muted mb" style="font-size:.74rem">${esc(g.mapel)}${g.kelas?' · '+esc(g.kelas):''}</p>
          <div class="stack">${KOMP.map((k,i)=>`<div>
          <div class="kpi-line"><span>${esc(k)}</span><span>${g.kompetensi[k]||0}%</span></div>
          ${UI.prog(g.kompetensi[k]||0,UI.SER[i])}
          <input type="range" min="0" max="100" step="5" value="${g.kompetensi[k]||0}" data-k="${esc(k)}" data-g="${g.id}" style="width:100%;margin-top:4px">
        </div>`).join('')}</div>`}) : '' }
    </div>`;
    B.querySelectorAll('[data-a="g-sel"]').forEach(b=>b.onclick=()=>App.go('pengembangan',{tab:'kompetensi',guru:b.dataset.id}));
    B.querySelectorAll('input[type=range][data-k]').forEach(r=>r.onchange=()=>{
      const gg=S.guru.find(x=>x.id===r.dataset.g); gg.kompetensi[r.dataset.k]=Number(r.value); Store.save('guru'); App.refresh(); });
    const formGuru=x=>UI.modal({title:x?'Ubah data guru':'Guru baru',
      body:`<div class="form-grid">
        ${UI.f('Nama guru',UI.inp('nama',x?x.nama:''))}
        ${UI.f('Mata pelajaran / tugas',UI.inp('mapel',x?x.mapel:''))}
        <div class="full">${UI.f('Kelas yang diampu',UI.inp('kelas',x?x.kelas:''))}</div></div>
        <p class="muted mt-s" style="font-size:.73rem">Nilai kompetensi dan keterlaksanaan perangkat diatur lewat penggeser, di sini dan di modul Curriculum Control.</p>`,
      onOk:f=>{ const v=UI.val(f); if(!v.nama) return false;
        if(x){ Object.assign(x,v); Store.save('guru'); App.go('pengembangan',{tab:'kompetensi',guru:x.id}); }
        else { const baru={id:U.uid('g'),nama:v.nama,mapel:v.mapel,kelas:v.kelas,
            perangkat:{rpm:0,atp:0,jurnal:0,asesmen:0},
            kompetensi:KOMP.reduce((o,k)=>(o[k]=70,o),{})};
          S.guru.push(baru); Store.save('guru'); App.go('pengembangan',{tab:'kompetensi',guru:baru.id});
          UI.toast('Guru ditambahkan ✨'); } }});
    const add=B.querySelector('[data-a="g-add"]'); if(add) add.onclick=()=>formGuru();
    const ed=B.querySelector('[data-a="g-ed"]'); if(ed) ed.onclick=()=>formGuru(g);
    const del=B.querySelector('[data-a="g-del"]'); if(del) del.onclick=()=>UI.confirm(
      `Hapus ${g.nama} dari daftar guru? Catatan supervisi, observasi, refleksi, praktik baik, dan RTL atas namanya tetap tersimpan, tetapi namanya akan tampil sebagai “–”.`,
      ()=>{ S.guru=S.guru.filter(x=>x.id!==g.id); Store.save('guru'); App.go('pengembangan',{tab:'kompetensi'}); UI.toast('Guru dihapus'); },'Ya, hapus');
  }

  if(T==='kebutuhan'){
    const peta=KOMP.map((k,i)=>({label:k,value:Math.round(S.guru.reduce((a,x)=>a+(x.kompetensi[k]||0),0)/S.guru.length),color:UI.SER[i]}));
    const butuh=[];
    S.guru.forEach(g=>KOMP.forEach(k=>{ if((g.kompetensi[k]||0)<70) butuh.push({guru:g.nama,komp:k,nilai:g.kompetensi[k]||0}); }));
    B.innerHTML=`<div class="grid g-1-2 mb">
      ${UI.card({title:'Rata-rata kompetensi se-sekolah',ico:'📊',body:UI.hbars({data:peta,max:100,unit:'%'})})}
      ${UI.card({title:'Usulan prioritas pelatihan',ico:'🎓',body:(()=>{
        const c={}; butuh.forEach(b=>c[b.komp]=(c[b.komp]||0)+1);
        const list=Object.entries(c).sort((a,b)=>b[1]-a[1]);
        return list.length?`<div class="list">${list.map(([k,v],i)=>`<div class="row">
          <div class="r-ico" style="background:var(--${i===0?'pink':'peach'})">${i+1}</div>
          <div class="r-main"><div class="r-t">${esc(k)}</div><div class="r-s">${v} guru di bawah 70% · usulkan IHT / komunitas belajar</div></div></div>`).join('')}</div>`
          :UI.empty('Semua kompetensi di atas 70% 🎉');})()})}
    </div>`+UI.card({title:'Rincian kebutuhan per guru',ico:'📋',
      body:UI.table({cols:[{t:'Guru'},{t:'Kompetensi'},{t:'Nilai',cls:'num'},{t:'Usulan'}],empty:'Tidak ada kebutuhan mendesak',
        rows:U.sortBy(butuh,b=>b.nilai).map(b=>({cells:[esc(b.guru),esc(b.komp),b.nilai+'%',
          b.nilai<60?'<span class="chip pink">Pendampingan intensif</span>':'<span class="chip peach">IHT / komunitas belajar</span>']}))})});
  }

  if(T==='komunitas'||T==='materi'){
    const jenisFilter = T==='komunitas'? ['Komunitas Belajar'] : ['IHT','Workshop','Seminar','Pelatihan'];
    const judul = T==='komunitas'? 'Kalender komunitas belajar' : 'Materi IHT & workshop';
    const list=S.komunitas.filter(x=>jenisFilter.includes(x.jenis));
    B.innerHTML=UI.card({title:judul,ico:T==='komunitas'?'🗣️':'🎓',actions:`<button class="btn sm" data-a="kb-add">+ Kegiatan</button>`,
      body:`<div class="list">${list.length?U.sortBy(list,x=>x.tanggal).map(x=>`
        <div class="row"><div class="r-ico" style="background:var(--lav)">${T==='komunitas'?'🗣️':'🎓'}</div>
        <div class="r-main"><div class="r-t">${esc(x.judul)}</div><div class="r-s">${U.tglPanjang(x.tanggal)} · ${esc(x.jam)} · ${esc(x.pemateri)}</div>
        ${x.materi?`<div class="r-s">Materi: ${esc(x.materi)}</div>`:''}</div>
        <span class="chip sky">${esc(x.jenis)}</span>
        <button class="iconly" data-a="kb-del" data-id="${x.id}">🗑</button></div>`).join(''):UI.empty('Belum ada kegiatan')}</div>`});
    B.querySelector('[data-a="kb-add"]').onclick=()=>UI.modal({title:'Kegiatan pengembangan',
      body:`<div class="form-grid">${UI.f('Judul',UI.inp('judul',''))}
        ${UI.f('Jenis',UI.sel('jenis',['Komunitas Belajar','IHT','Workshop','Seminar','Pelatihan'],jenisFilter[0]))}
        ${UI.f('Tanggal',UI.inp('tanggal',TODAY(),'date'))}${UI.f('Jam',UI.inp('jam','13.00'))}
        ${UI.f('Pemateri',UI.inp('pemateri',''))}
        <div class="full">${UI.f('Ringkasan materi',UI.ta('materi','',2))}</div></div>`,
      onOk:f=>{ const v=UI.val(f); if(!v.judul) return false; S.komunitas.push(Object.assign({id:U.uid('kb')},v)); Store.save('komunitas'); App.refresh(); }});
    B.querySelectorAll('[data-a="kb-del"]').forEach(b=>b.onclick=()=>{ S.komunitas=S.komunitas.filter(x=>x.id!==b.dataset.id); Store.save('komunitas'); App.refresh(); });
  }

  if(T==='praktik'){
    B.innerHTML=UI.card({title:'Dokumentasi praktik baik',ico:'✨',actions:`<button class="btn sm" data-a="pb-add">+ Praktik baik</button>`,
      body:`<div class="grid g2">${S.praktikBaik.map(p=>`<div class="card" style="box-shadow:none;background:var(--surface-2)">
        <div class="card-h"><h3>${esc(p.judul)}</h3><button class="iconly" data-a="pb-del" data-id="${p.id}">🗑</button></div>
        <div class="pill-row mb"><span class="chip mint">${esc((S.guru.find(g=>g.id===p.guruId)||{}).nama||'–')}</span><span class="chip line">${U.tglPendek(p.tanggal)}</span></div>
        <p style="font-size:.8rem">${esc(p.ringkas)}</p></div>`).join('')||UI.empty('Belum ada dokumentasi praktik baik','🌟')}</div>`});
    B.querySelector('[data-a="pb-add"]').onclick=()=>UI.modal({title:'Praktik baik',
      body:`<div class="form-grid">${UI.f('Judul',UI.inp('judul',''))}${UI.f('Guru',UI.sel('guruId',S.guru.map(g=>({v:g.id,t:g.nama})),''))}
        ${UI.f('Tanggal',UI.inp('tanggal',TODAY(),'date'))}
        <div class="full">${UI.f('Ringkasan praktik',UI.ta('ringkas','',3))}</div></div>`,
      onOk:f=>{ const v=UI.val(f); if(!v.judul) return false; S.praktikBaik.unshift(Object.assign({id:U.uid('pb')},v)); Store.save('praktikBaik'); App.refresh(); }});
    B.querySelectorAll('[data-a="pb-del"]').forEach(b=>b.onclick=()=>{ S.praktikBaik=S.praktikBaik.filter(x=>x.id!==b.dataset.id); Store.save('praktikBaik'); App.refresh(); });
  }

  if(T==='refleksi'){
    B.innerHTML=UI.card({title:'Refleksi guru',ico:'🪞',sub:'What? So what? Now what?',actions:`<button class="btn sm" data-a="rf-add">+ Refleksi</button>`,
      body:UI.table({cols:[{t:'Tanggal'},{t:'Guru'},{t:'Yang terjadi'},{t:'Maknanya'},{t:'Rencana berikutnya'},{t:''}],
        empty:'Belum ada refleksi',
        rows:U.sortBy(S.refleksi,x=>x.tanggal).reverse().map(x=>({cells:[U.tglPendek(x.tanggal),
          esc((S.guru.find(g=>g.id===x.guruId)||{}).nama||'–'),esc(x.what),esc(x.sowhat),esc(x.nowwhat),
          `<button class="iconly" data-a="rf-del" data-id="${x.id}">🗑</button>`]}))})});
    B.querySelector('[data-a="rf-add"]').onclick=()=>UI.modal({title:'Refleksi',wide:true,
      body:`<div class="form-grid">${UI.f('Guru',UI.sel('guruId',S.guru.map(g=>({v:g.id,t:g.nama})),''))}${UI.f('Tanggal',UI.inp('tanggal',TODAY(),'date'))}
        <div class="full">${UI.f('What? — apa yang terjadi di kelas',UI.ta('what','',2))}</div>
        <div class="full">${UI.f('So what? — apa maknanya',UI.ta('sowhat','',2))}</div>
        <div class="full">${UI.f('Now what? — apa yang akan dilakukan',UI.ta('nowwhat','',2))}</div></div>`,
      onOk:f=>{ const v=UI.val(f); if(!v.what) return false; S.refleksi.unshift(Object.assign({id:U.uid('rf')},v)); Store.save('refleksi'); App.refresh(); }});
    B.querySelectorAll('[data-a="rf-del"]').forEach(b=>b.onclick=()=>{ S.refleksi=S.refleksi.filter(x=>x.id!==b.dataset.id); Store.save('refleksi'); App.refresh(); });
  }

  if(T==='observasi'){
    B.innerHTML=UI.card({title:'Hasil observasi kelas',ico:'👁️',actions:`<button class="btn sm" data-a="ob-add">+ Observasi</button>`,
      body:UI.table({cols:[{t:'Tanggal'},{t:'Guru'},{t:'Fokus'},{t:'Skor',cls:'num'},{t:'Kekuatan'},{t:'Yang dikuatkan'},{t:''}],
        empty:'Belum ada hasil observasi',
        rows:U.sortBy(S.observasi,x=>x.tanggal).reverse().map(x=>({cells:[U.tglPendek(x.tanggal),
          esc((S.guru.find(g=>g.id===x.guruId)||{}).nama||'–'),esc(x.fokus),
          `<span class="chip ${x.skor>=85?'mint':x.skor>=70?'sky':'peach'}">${x.skor}</span>`,esc(x.kuat),esc(x.lemah),
          `<button class="iconly" data-a="ob-del" data-id="${x.id}">🗑</button>`]}))})});
    B.querySelector('[data-a="ob-add"]').onclick=()=>UI.modal({title:'Hasil observasi kelas',wide:true,
      body:`<div class="form-grid">${UI.f('Guru',UI.sel('guruId',S.guru.map(g=>({v:g.id,t:g.nama})),''))}${UI.f('Tanggal',UI.inp('tanggal',TODAY(),'date'))}
        ${UI.f('Fokus observasi',UI.inp('fokus','Pengelolaan kelas'))}${UI.f('Skor (0–100)',UI.inp('skor','80','number'))}
        <div class="full">${UI.f('Kekuatan yang terlihat',UI.ta('kuat','',2))}</div>
        <div class="full">${UI.f('Yang perlu dikuatkan',UI.ta('lemah','',2))}</div></div>`,
      onOk:f=>{ const v=UI.val(f); v.skor=+v.skor; S.observasi.unshift(Object.assign({id:U.uid('ob')},v)); Store.save('observasi'); App.refresh(); }});
    B.querySelectorAll('[data-a="ob-del"]').forEach(b=>b.onclick=()=>{ S.observasi=S.observasi.filter(x=>x.id!==b.dataset.id); Store.save('observasi'); App.refresh(); });
  }

  if(T==='rtl'){
    B.innerHTML=UI.card({title:'Rencana tindak lanjut pengembangan guru',ico:'🧗',actions:`<button class="btn sm" data-a="rt-add">+ RTL</button>`,
      body:UI.table({cols:[{t:'Guru'},{t:'Sasaran'},{t:'Bentuk'},{t:'Target waktu'},{t:'Status'},{t:''}],empty:'Belum ada RTL',
        rows:S.rtl.map(x=>({cells:[esc((S.guru.find(g=>g.id===x.guruId)||{}).nama||'–'),esc(x.sasaran),esc(x.bentuk),U.tglPendek(x.target),
          UI.sel('st',['Belum','Proses','Selesai'],x.status,`data-rt="${x.id}"`),
          `<button class="iconly" data-a="rt-del" data-id="${x.id}">🗑</button>`]}))})});
    B.querySelector('[data-a="rt-add"]').onclick=()=>UI.modal({title:'Rencana tindak lanjut',
      body:`<div class="form-grid">${UI.f('Guru',UI.sel('guruId',S.guru.map(g=>({v:g.id,t:g.nama})),''))}
        ${UI.f('Sasaran kompetensi',UI.sel('sasaran',KOMP,'Pedagogik'))}
        ${UI.f('Bentuk',UI.sel('bentuk',['Pendampingan sejawat','IHT','Observasi lanjutan','Pelatihan daring','Coaching'],'Pendampingan sejawat'))}
        ${UI.f('Target waktu',UI.inp('target',TODAY(),'date'))}
        ${UI.f('Status',UI.sel('status',['Belum','Proses','Selesai'],'Belum'))}</div>`,
      onOk:f=>{ S.rtl.push(Object.assign({id:U.uid('rt')},UI.val(f))); Store.save('rtl'); App.refresh(); }});
    B.querySelectorAll('[data-rt]').forEach(s=>s.onchange=()=>{ S.rtl.find(x=>x.id===s.dataset.rt).status=s.value; Store.save('rtl'); UI.toast('Diperbarui'); });
    B.querySelectorAll('[data-a="rt-del"]').forEach(b=>b.onclick=()=>{ S.rtl=S.rtl.filter(x=>x.id!==b.dataset.id); Store.save('rtl'); App.refresh(); });
  }

  if(T==='porto'){
    const sel=state.guru||S.guru[0].id, g=S.guru.find(x=>x.id===sel)||S.guru[0];
    B.innerHTML=`<div class="filters">${UI.sel('g',S.guru.map(x=>({v:x.id,t:x.nama})),sel,'id="pg" style="max-width:250px"')}</div>
    <div class="grid g2">
      ${UI.card({title:'Profil singkat',ico:'🪪',body:`<div class="list">
        <div class="row"><div class="r-main"><div class="r-s">Nama</div><div class="r-t">${esc(g.nama)}</div></div></div>
        <div class="row"><div class="r-main"><div class="r-s">Tugas</div><div class="r-t">${esc(g.mapel)} · ${esc(g.kelas)}</div></div></div>
        <div class="row"><div class="r-main"><div class="r-s">Rata-rata kompetensi</div><div class="r-t">${rataK(g)}%</div></div></div>
        <div class="row"><div class="r-main"><div class="r-s">Keterlaksanaan perangkat</div><div class="r-t">${Math.round((g.perangkat.rpm+g.perangkat.atp+g.perangkat.jurnal+g.perangkat.asesmen)/4)}%</div></div></div>
      </div>`})}
      ${UI.card({title:'Profil kompetensi',ico:'📊',body:UI.hbars({max:100,unit:'%',data:KOMP.map((k,i)=>({label:k,value:g.kompetensi[k]||0,color:UI.SER[i]}))})})}
      ${UI.card({title:'Praktik baik',ico:'✨',body:`<div class="list">${S.praktikBaik.filter(p=>p.guruId===g.id).map(p=>`
        <div class="row"><div class="r-main"><div class="r-t">${esc(p.judul)}</div><div class="r-s">${U.tglPendek(p.tanggal)}</div></div></div>`).join('')||UI.empty('Belum ada')}</div>`})}
      ${UI.card({title:'Observasi & RTL',ico:'📝',body:`<div class="list">${
        S.observasi.filter(o=>o.guruId===g.id).map(o=>`<div class="row"><span class="chip sky">${o.skor}</span><div class="r-main"><div class="r-t">${esc(o.fokus)}</div><div class="r-s">${U.tglPendek(o.tanggal)}</div></div></div>`).join('')+
        S.rtl.filter(r=>r.guruId===g.id).map(r=>`<div class="row"><span class="chip lav">RTL</span><div class="r-main"><div class="r-t">${esc(r.sasaran)} — ${esc(r.bentuk)}</div><div class="r-s">${esc(r.status)}</div></div></div>`).join('')
        ||UI.empty('Belum ada')}</div>`})}
    </div>`;
    B.querySelector('#pg').onchange=e=>App.go('pengembangan',{tab:'porto',guru:e.target.value});
  }
}};

/* =================== 07. TEACHING RESOURCE LIBRARY =================== */
V.pustaka={ title:'Teaching Resource Library', sub:'Gudang seluruh sumber daya mengajar', ico:'📚',
render(el,state){
  const JENIS=['Modul Ajar','LKPD','PPT','Video','Media Manipulatif','Permainan Edukatif','Bank Soal','Artikel/Jurnal','Template Administrasi','Prompt AI'];
  const T=state.tab||'koleksi';
  el.innerHTML=tabs('rl',[{k:'koleksi',t:'Koleksi Sumber Belajar'},{k:'prompt',t:'Koleksi Prompt AI'}],T)+`<div id="rlBody"></div>`;
  el.querySelectorAll('[data-tabs] [data-tab]').forEach(b=>b.onclick=()=>App.go('pustaka',{tab:b.dataset.tab}));
  const B=el.querySelector('#rlBody');

  if(T==='koleksi'){
    B.innerHTML=UI.card({title:'Perpustakaan digital',ico:'📚',actions:`<button class="btn sm" data-a="p-add">+ Sumber</button>`,
      body:`<div class="filters">
        ${UI.sel('j',['Semua jenis',...JENIS],'Semua jenis','id="fj"')}
        ${UI.sel('m',['Semua mapel','Semua',...S.mapel],'Semua mapel','id="fm"')}
        ${UI.sel('k',['Semua kelas','1','2','3','4','5','6','—'],'Semua kelas','id="fk"')}
        ${UI.sel('f',['Semua fase','A','B','C','—'],'Semua fase','id="ff"')}
        <input id="fq" type="search" placeholder="Cari judul / topik / tag…" style="max-width:220px">
        <span class="chip mint" id="cnt"></span></div>
      <div class="grid g3" id="pw"></div>`});
    const ICO={'Modul Ajar':'📘','LKPD':'📄','PPT':'📊','Video':'🎬','Media Manipulatif':'🧩','Permainan Edukatif':'🎲','Bank Soal':'❓','Artikel/Jurnal':'📰','Template Administrasi':'🗂️','Prompt AI':'✨'};
    const draw=()=>{
      const j=B.querySelector('#fj').value,m=B.querySelector('#fm').value,k=B.querySelector('#fk').value,f=B.querySelector('#ff').value,q=B.querySelector('#fq').value.toLowerCase();
      const list=S.pustaka.filter(p=>
        (j==='Semua jenis'||p.jenis===j)&&(m==='Semua mapel'||p.mapel===m)&&
        (k==='Semua kelas'||String(p.kelas)===k)&&(f==='Semua fase'||p.fase===f)&&
        (!q||(p.judul+' '+p.topik+' '+(p.tag||'')).toLowerCase().includes(q)));
      B.querySelector('#cnt').textContent=`${list.length} dari ${S.pustaka.length} sumber`;
      B.querySelector('#pw').innerHTML=list.map(p=>`<div class="card" style="box-shadow:none;background:var(--surface-2)">
        <div class="card-h"><div class="r-ico" style="background:var(--peach)">${ICO[p.jenis]||'📎'}</div>
          <h3 style="flex:1">${esc(p.judul)}</h3><button class="iconly" data-a="p-del" data-id="${p.id}">🗑</button></div>
        <div class="pill-row mb"><span class="chip sky">${esc(p.jenis)}</span><span class="chip lav">${esc(p.mapel)}</span>
          ${p.kelas&&p.kelas!=='—'?`<span class="chip mint">Kelas ${esc(p.kelas)}</span>`:''}${p.fase&&p.fase!=='—'?`<span class="chip lemon">Fase ${esc(p.fase)}</span>`:''}</div>
        <p style="font-size:.76rem" class="muted">${esc(p.topik)}${p.tag?' · '+esc(p.tag):''}</p>
        ${p.tautan&&p.tautan.startsWith('https://')?`<p class="mt-s"><a href="${esc(p.tautan)}" target="_blank" rel="noopener">Buka ↗</a></p>`:''}
      </div>`).join('')||UI.empty('Tidak ada yang cocok dengan filter','🔍');
      B.querySelectorAll('[data-a="p-del"]').forEach(b=>b.onclick=()=>{ S.pustaka=S.pustaka.filter(x=>x.id!==b.dataset.id); Store.save('pustaka'); draw(); });
    };
    ['#fj','#fm','#fk','#ff'].forEach(s=>B.querySelector(s).onchange=draw); B.querySelector('#fq').oninput=draw; draw();
    B.querySelector('[data-a="p-add"]').onclick=()=>UI.modal({title:'Sumber belajar baru',wide:true,
      body:`<div class="form-grid">${UI.f('Judul',UI.inp('judul',''))}${UI.f('Jenis',UI.sel('jenis',JENIS,'Modul Ajar'))}
        ${UI.f('Mapel',UI.sel('mapel',['Semua',...S.mapel],'Semua'))}${UI.f('Fase',UI.sel('fase',['A','B','C','—'],'C'))}
        ${UI.f('Kelas',UI.sel('kelas',['1','2','3','4','5','6','—'],'6'))}${UI.f('Topik',UI.inp('topik',''))}
        ${UI.f('Tautan (https://)',UI.inp('tautan',''))}${UI.f('Tag (pisahkan koma)',UI.inp('tag',''))}</div>`,
      onOk:f=>{ const v=UI.val(f); if(!v.judul) return false; S.pustaka.unshift(Object.assign({id:U.uid('p'),dibuat:TODAY()},v)); Store.save('pustaka'); draw(); UI.toast('Tersimpan di perpustakaan 📚'); }});
  }

  if(T==='prompt'){
    B.innerHTML=UI.card({title:'Koleksi prompt AI pendidikan',ico:'✨',actions:`<button class="btn sm" data-a="pr-add">+ Prompt</button>`,
      body:`<p class="muted mb" style="font-size:.76rem">Ganti bagian dalam kurung kurawal, lalu salin ke Asisten AI. Hasil AI tetap perlu diperiksa dan disesuaikan.</p>
      <div class="grid g2">${S.prompts.map(p=>`<div class="card" style="box-shadow:none;background:var(--surface-2)">
        <div class="card-h"><h3 style="flex:1">${esc(p.judul)}</h3><span class="chip lav">${esc(p.kategori)}</span>
          <button class="iconly" data-a="pr-del" data-id="${p.id}">🗑</button></div>
        <p style="font-size:.76rem;white-space:pre-wrap">${esc(p.isi)}</p>
        <div class="inline mt-s"><button class="btn sm soft" data-a="pr-copy" data-id="${p.id}">Salin</button>
        <button class="btn sm ghost" data-a="pr-ai" data-id="${p.id}">Pakai di Asisten AI</button></div></div>`).join('')}</div>`});
    B.querySelectorAll('[data-a="pr-copy"]').forEach(b=>b.onclick=()=>UI.copy(S.prompts.find(x=>x.id===b.dataset.id).isi,'Prompt disalin ✨'));
    B.querySelectorAll('[data-a="pr-ai"]').forEach(b=>b.onclick=()=>App.go('ai',{prompt:S.prompts.find(x=>x.id===b.dataset.id).isi}));
    B.querySelectorAll('[data-a="pr-del"]').forEach(b=>b.onclick=()=>{ S.prompts=S.prompts.filter(x=>x.id!==b.dataset.id); Store.save('prompts'); App.refresh(); });
    B.querySelector('[data-a="pr-add"]').onclick=()=>UI.modal({title:'Prompt baru',wide:true,
      body:`<div class="form-grid">${UI.f('Judul',UI.inp('judul',''))}
        ${UI.f('Kategori',UI.sel('kategori',['Perencanaan','Perangkat','Asesmen','Pelaporan','Kurikulum','Manajemen'],'Perencanaan'))}
        <div class="full">${UI.f('Isi prompt',UI.ta('isi','',5))}</div></div>`,
      onOk:f=>{ const v=UI.val(f); if(!v.isi) return false; S.prompts.unshift(Object.assign({id:U.uid('pr')},v)); Store.save('prompts'); App.refresh(); }});
  }
}};

/* =================== 08. SCHOOL ANALYTICS =================== */
V.analitik={ title:'School Analytics', sub:'Mengubah data menjadi bahan keputusan', ico:'📈',
render(el,state){
  const T=state.tab||'ringkas';
  el.innerHTML=tabs('an',[{k:'ringkas',t:'Ringkasan'},{k:'tp',t:'Ketercapaian TP'},{k:'belajar',t:'Hasil Belajar'},
    {k:'hadir',t:'Kehadiran'},{k:'kualitas',t:'Kualitas Pembelajaran'},{k:'banding',t:'Perbandingan Periode'},
    {k:'rapor',t:'Rapor Pendidikan'},{k:'rekom',t:'Rekomendasi Program'}],T)+`<div id="anBody"></div>`;
  el.querySelectorAll('[data-tabs] [data-tab]').forEach(b=>b.onclick=()=>App.go('analitik',{tab:b.dataset.tab}));
  const B=el.querySelector('#anBody');
  const rataMapel=mp=>{ const v=S.murid.map(m=>U.nilaiAkhir(m.id,mp)).filter(x=>x!=null);
    return v.length? v.reduce((a,b2)=>a+b2,0)/v.length : null; };
  const hadirAll=()=>{ let h=0,t=0; Object.values(S.presensi).forEach(d=>Object.values(d).forEach(k=>Object.values(k).forEach(v=>{t++;if(v==='H')h++;})));
    return t?Math.round(h/t*1000)/10:null; };

  if(T==='ringkas'){
    const ka=['rpm','atp','jurnal','asesmen'];
    const keter=Math.round(ka.reduce((a,x)=>a+S.guru.reduce((b2,g)=>b2+(g.perangkat[x]||0),0)/S.guru.length,0)/ka.length);
    B.innerHTML=`<div class="grid g4 mb">
      ${UI.tile({tone:'mint',ico:'🧒',lab:'Jumlah murid',num:S.murid.length,sub:S.kelasList.join(' · ')})}
      ${UI.tile({tone:'sky',ico:'📊',lab:'Rata-rata nilai',num:(()=>{const v=S.mapel.map(rataMapel).filter(x=>x!=null);return v.length?U.nf(v.reduce((a,b2)=>a+b2,0)/v.length,1):'–';})(),sub:'semua mapel'})}
      ${UI.tile({tone:'peach',ico:'🙋',lab:'Kehadiran',num:hadirAll()==null?'–':hadirAll()+'%',sub:'kumulatif'})}
      ${UI.tile({tone:'lav',ico:'✅',lab:'Keterlaksanaan kurikulum',num:keter+'%',sub:'rata-rata 4 komponen'})}
    </div>
    <div class="grid g2">
      ${UI.card({title:'Rata-rata nilai per mata pelajaran',ico:'📚',body:UI.bars({height:150,unit:'',
        emptyMsg:'Belum ada nilai — isi di Assessment Center',
        data:S.mapel.map((mp,i)=>({label:U.singkat(mp),value:Math.round((rataMapel(mp)||0)*10)/10,color:UI.SER[i],tip:`${mp}: ${rataMapel(mp)==null?'belum ada data':U.nf(rataMapel(mp),1)}`}))})
        +`<p class="muted mt-s" style="font-size:.73rem">Nilai akhir rata-rata seluruh murid (70% sumatif + 30% formatif).</p>`})}
      ${UI.card({title:'Keterlaksanaan per komponen',ico:'🧭',body:UI.hbars({max:100,unit:'%',
        data:[['rpm','Perangkat ajar'],['atp','Pelaksanaan'],['jurnal','Jurnal'],['asesmen','Asesmen']].map(([k,l],i)=>
          ({label:l,value:Math.round(S.guru.reduce((a,g)=>a+(g.perangkat[k]||0),0)/S.guru.length),color:UI.SER[i]}))})})}
    </div>`;
  }

  if(T==='tp'){
    const data=S.tp.map(t=>{
      const rel=S.nilai.filter(n=>n.mapel===t.mapel);
      const kk=S.kktp[t.mapel]||70;
      const v=rel.length? Math.round(rel.filter(n=>Number(n.skor)>=kk).length/rel.length*100) : 0;
      return {label:t.kode,value:v,sub:t.mapel};
    });
    B.innerHTML=UI.card({title:'Rekap ketercapaian tujuan pembelajaran',ico:'🎯',
      body:`<p class="muted mb" style="font-size:.76rem">Persentase hasil asesmen yang mencapai KKTP pada mata pelajaran tujuan tersebut. Isi nilai di Assessment Center agar angka ini hidup.</p>`
        +UI.hbars({data,max:100,unit:'%'})})
      +UI.card({cls:'mt',title:'Daftar tujuan pembelajaran',ico:'📋',
        body:UI.table({cols:[{t:'Kode'},{t:'Mapel'},{t:'Tujuan'},{t:'Ketercapaian',cls:'num'},{t:'Status'}],
          rows:S.tp.map((t,i)=>({cells:[esc(t.kode),esc(t.mapel),esc(t.tujuan),data[i].value+'%',
            data[i].value>=75?'<span class="chip mint">Tercapai</span>':data[i].value>=50?'<span class="chip peach">Sebagian</span>':'<span class="chip pink">Perlu perbaikan</span>']}))})});
  }

  if(T==='belajar'){
    const all=S.murid.flatMap(m=>S.mapel.map(mp=>({mp,kelas:m.kelas,n:U.nilaiAkhir(m.id,mp)}))).filter(x=>x.n!=null);
    B.innerHTML=`<div class="grid g2">
      ${UI.card({title:'Rata-rata per kelas',ico:'🏫',body:UI.bars({height:150,
        data:S.kelasList.map((k,i)=>{const v=all.filter(x=>x.kelas===k).map(x=>x.n);
          return {label:k,value:v.length?Math.round(v.reduce((a,b2)=>a+b2,0)/v.length*10)/10:0,color:UI.SER[i]};})})})}
      ${UI.card({title:'Sebaran predikat se-sekolah',ico:'🏅',body:(()=>{
        const d={'Mahir':0,'Cakap':0,'Berkembang':0,'Perlu Bimbingan':0};
        all.forEach(x=>d[U.predikat(x.n,S.kktp[x.mp]||70).t]++);
        return UI.donut({data:Object.entries(d).map(([k,v])=>({label:k,value:v})),unit:' nilai',centerSub:'penilaian'});})()})}
    </div>`+UI.card({cls:'mt',title:'Matriks kelas × mata pelajaran',ico:'🔢',
      body:UI.table({cols:[{t:'Kelas'},...S.mapel.map(m=>({t:m,cls:'num'})),{t:'Rata-rata',cls:'num'}],
        rows:S.kelasList.map(k=>{ const cells=[`<b>${k}</b>`]; const acc=[];
          S.mapel.forEach(mp=>{ const v=S.murid.filter(m=>m.kelas===k).map(m=>U.nilaiAkhir(m.id,mp)).filter(x=>x!=null);
            const r=v.length?v.reduce((a,b2)=>a+b2,0)/v.length:null; if(r!=null) acc.push(r);
            cells.push(r==null?'–':U.nf(r,1)); });
          cells.push(acc.length?U.nf(acc.reduce((a,b2)=>a+b2,0)/acc.length,1):'–'); return {cells}; })})});
  }

  if(T==='hadir'){
    const bulan=window.KALDIK.bulan;
    const series=S.kelasList.map(k=>({name:k,values:bulan.map(b=>{
      let h=0,t=0; Object.keys(S.presensi).forEach(tg=>{ if(tg.slice(0,7)!==b.kode) return;
        const kk=S.presensi[tg][k]; if(!kk) return; Object.values(kk).forEach(v=>{t++;if(v==='H')h++;}); });
      return t?Math.round(h/t*1000)/10:null; })}));
    const punya=series.some(s=>s.values.some(v=>v!=null));
    B.innerHTML=`<div class="grid g4 mb">
      ${S.kelasList.map((k,i)=>{const r=U.rekapPresensi(k);
        return UI.tile({tone:i?'sky':'mint',ico:'🙋',lab:'Kehadiran '+k,num:r.persen==null?'–':r.persen+'%',sub:`${r.H} hadir · ${r.S+r.I+r.A} tidak`});}).join('')}
      ${UI.tile({tone:'peach',ico:'🤒',lab:'Sakit + Izin',num:S.kelasList.reduce((a,k)=>{const r=U.rekapPresensi(k);return a+r.S+r.I;},0)})}
      ${UI.tile({tone:'pink',ico:'❗',lab:'Alpa',num:S.kelasList.reduce((a,k)=>a+U.rekapPresensi(k).A,0)})}
    </div>`+UI.card({title:'Tren kehadiran per bulan',ico:'📉',
      body: punya? UI.line({labels:bulan.map(b=>b.nama.slice(0,3)),series,unit:'%',min:0,max:100})
        : UI.empty('Belum ada data presensi — isi di Classroom Manager › Presensi','🗓️')});
  }

  if(T==='kualitas'){
    const ka=[['rpm','Perangkat ajar'],['atp','Pelaksanaan pembelajaran'],['jurnal','Jurnal mengajar'],['asesmen','Pelaksanaan asesmen']];
    const obs=S.observasi.length? Math.round(S.observasi.reduce((a,o)=>a+o.skor,0)/S.observasi.length) : null;
    B.innerHTML=`<div class="grid g-2-1">
      ${UI.card({title:'Indikator kualitas pembelajaran',ico:'⭐',body:UI.hbars({max:100,unit:'%',
        data:ka.map(([k,l],i)=>({label:l,value:Math.round(S.guru.reduce((a,g)=>a+(g.perangkat[k]||0),0)/S.guru.length),color:UI.SER[i]}))})})}
      ${UI.card({title:'Rata-rata observasi kelas',ico:'👁️',body: obs==null? UI.empty('Belum ada observasi')
        : UI.donut({data:[{label:'Skor',value:obs},{label:'Sisa',value:100-obs}],center:obs,centerSub:'skor rata-rata',unit:''})})}
    </div>`+UI.card({cls:'mt',title:'Catatan kualitas per guru',ico:'📋',
      body:UI.table({cols:[{t:'Guru'},{t:'Observasi terakhir'},{t:'Skor',cls:'num'},{t:'Yang perlu dikuatkan'}],empty:'Belum ada observasi',
        rows:S.guru.map(g=>{ const o=U.sortBy(S.observasi.filter(x=>x.guruId===g.id),x=>x.tanggal).pop();
          return o?{cells:[esc(g.nama),U.tglPendek(o.tanggal),o.skor,esc(o.lemah)]}:null; }).filter(Boolean)})});
  }

  if(T==='banding'){
    const lalu=S.periodeLalu;
    const rows=S.mapel.map(mp=>{ const kini=rataMapel(mp); const dulu=lalu.rata[mp];
      const d=kini==null?null:kini-dulu;
      return {cells:[`<b>${esc(mp)}</b>`,U.nf(dulu,1),kini==null?'–':U.nf(kini,1),
        d==null?'–':`<span class="chip ${d>=0?'mint':'pink'}">${d>=0?'▲':'▼'} ${U.nf(Math.abs(d),1)}</span>`]}; });
    const hd=hadirAll();
    B.innerHTML=UI.card({title:`Perbandingan ${lalu.label} → Semester 2`,ico:'🔄',
      body:UI.table({cols:[{t:'Mata pelajaran'},{t:lalu.label,cls:'num'},{t:'Semester 2',cls:'num'},{t:'Selisih'}],rows})})
      +UI.card({cls:'mt',title:'Kehadiran',ico:'🙋',body:UI.hbars({max:100,unit:'%',
        data:[{label:lalu.label,value:lalu.hadir,color:'var(--c6)'},{label:'Semester 2',value:hd==null?0:hd,color:'var(--c2)'}]})
        +(hd==null?`<p class="muted mt-s" style="font-size:.73rem">Isi presensi untuk melihat perbandingan.</p>`:'')});
  }

  if(T==='rapor'){
    const R=S.rapor;
    const nm={literasi:'Kemampuan Literasi',numerasi:'Kemampuan Numerasi',karakter:'Karakter',iklimKeamanan:'Iklim Keamanan Sekolah',iklimInklusivitas:'Iklim Inklusivitas'};
    B.innerHTML=UI.card({title:'Analisis Rapor Pendidikan',ico:'🏫',sub:'skala 0–3',
      body:`<p class="muted mb" style="font-size:.76rem">Masukkan capaian dan target tiap indikator. Warna menandai indikator yang masih di bawah target.</p>
      <div id="rpTbl"></div>`})
      +UI.card({cls:'mt',title:'Capaian vs target',ico:'📊',body:`<div id="rpChart"></div>`});
    const draw=()=>{
      B.querySelector('#rpTbl').innerHTML=UI.table({cols:[{t:'Indikator'},{t:'Capaian',cls:'num'},{t:'Target',cls:'num'},{t:'Selisih',cls:'num'},{t:'Status'}],
        rows:Object.keys(nm).map(k=>({cells:[esc(nm[k]),
          `<input type="number" step="0.01" min="0" max="3" value="${R[k].nilai}" data-r="${k}" data-f="nilai" style="width:80px;text-align:right">`,
          `<input type="number" step="0.01" min="0" max="3" value="${R[k].target}" data-r="${k}" data-f="target" style="width:80px;text-align:right">`,
          U.nf(R[k].nilai-R[k].target,2),
          R[k].nilai>=R[k].target?'<span class="chip mint">Tercapai</span>':'<span class="chip peach">Di bawah target</span>']}))});
      B.querySelector('#rpChart').innerHTML=UI.hbars({max:3,unit:'',
        data:Object.keys(nm).map(k=>({label:nm[k],value:R[k].nilai,sub:'target '+R[k].target,color:R[k].nilai>=R[k].target?'var(--c2)':'var(--c3)'}))})
        +`<div class="legend"><span><span class="sw" style="background:var(--c2)"></span>Mencapai target</span><span><span class="sw" style="background:var(--c3)"></span>Di bawah target</span></div>`;
      B.querySelectorAll('[data-r]').forEach(i=>i.onchange=()=>{ R[i.dataset.r][i.dataset.f]=Number(i.value)||0; Store.save('rapor'); draw(); });
    };
    draw();
  }

  if(T==='rekom'){
    const rek=[];
    S.mapel.forEach(mp=>{ const r=rataMapel(mp); const kk=S.kktp[mp]||70;
      if(r!=null&&r<kk) rek.push({p:'Tinggi',t:`Rata-rata ${mp} (${U.nf(r,1)}) di bawah KKTP ${kk}`,a:'Program remedial terjadwal + penguatan tujuan pembelajaran yang belum tuntas.'}); });
    const hd=hadirAll(); if(hd!=null&&hd<95) rek.push({p:'Sedang',t:`Kehadiran ${hd}% di bawah 95%`,a:'Komunikasi rutin dengan orang tua dan pencatatan alasan ketidakhadiran.'});
    Object.entries(S.rapor).forEach(([k,v])=>{ if(v.nilai<v.target) rek.push({p:'Sedang',t:`Indikator rapor "${k}" ${v.nilai} < target ${v.target}`,a:'Masukkan ke program kerja semester dan tentukan penanggung jawab.'}); });
    const ka=['rpm','atp','jurnal','asesmen'];
    S.guru.forEach(g=>{ const r=ka.reduce((a,x)=>a+(g.perangkat[x]||0),0)/4;
      if(r<70) rek.push({p:'Tinggi',t:`${g.nama}: keterlaksanaan ${Math.round(r)}%`,a:'Pendampingan sejawat + supervisi terjadwal bulan ini.'}); });
    B.innerHTML=UI.card({title:'Rekomendasi program perbaikan',ico:'💡',sub:'disusun otomatis dari data yang ada',
      body: rek.length? `<div class="list">${U.sortBy(rek,r=>r.p==='Tinggi'?0:1).map(r=>`
        <div class="row"><span class="chip ${r.p==='Tinggi'?'pink':'peach'}">${r.p}</span>
        <div class="r-main"><div class="r-t">${esc(r.t)}</div><div class="r-s">${esc(r.a)}</div></div>
        <button class="btn sm soft" data-a="to-prog" data-t="${esc(r.a)}">Jadikan program</button></div>`).join('')}</div>`
        : UI.empty('Belum ada rekomendasi — isi nilai, presensi, dan monitoring dulu ya','🌈')});
    B.querySelectorAll('[data-a="to-prog"]').forEach(b=>b.onclick=()=>{
      S.program.push({id:U.uid('pg'),nama:b.dataset.t.slice(0,70),tanggal:TODAY(),selesaiTgl:TODAY(),pj:'',panitia:'',status:'Belum',progres:0,rundown:[],evaluasi:''});
      Store.save('program'); UI.toast('Ditambahkan ke Manajemen Program ✅'); });
  }
}};

/* =================== 09. SCHOOL PROGRAM MANAGER =================== */
V.program={ title:'School Program Manager', sub:'Mengelola kegiatan akademik dan program sekolah', ico:'🎪',
render(el,state){
  const T=state.tab||'daftar';
  el.innerHTML=tabs('pm',[{k:'daftar',t:'Program Tahunan'},{k:'timeline',t:'Timeline Kegiatan'},{k:'rundown',t:'Rundown & Panitia'},
    {k:'monitor',t:'Monitoring Progres'},{k:'laporan',t:'Dokumentasi & Laporan'}],T)+`<div id="pmBody"></div>`;
  el.querySelectorAll('[data-tabs] [data-tab]').forEach(b=>b.onclick=()=>App.go('program',{tab:b.dataset.tab}));
  const B=el.querySelector('#pmBody');
  const form=p=>UI.modal({title:p?'Ubah program':'Program baru',wide:true,
    body:`<div class="form-grid">${UI.f('Nama kegiatan',UI.inp('nama',p?p.nama:''))}
      ${UI.f('Penanggung jawab',UI.inp('pj',p?p.pj:''))}
      ${UI.f('Tanggal mulai',UI.inp('tanggal',p?p.tanggal:TODAY(),'date'))}
      ${UI.f('Tanggal selesai',UI.inp('selesaiTgl',p?p.selesaiTgl:TODAY(),'date'))}
      <div class="full">${UI.f('Panitia (pisahkan koma)',UI.inp('panitia',p?p.panitia:''))}</div>
      ${UI.f('Status',UI.sel('status',['Belum','Proses','Selesai','Ditunda'],p?p.status:'Belum'))}
      ${UI.f('Progres (%)',UI.inp('progres',p?p.progres:0,'number'))}</div>`,
    onOk:f=>{ const v=UI.val(f); if(!v.nama) return false; v.progres=Number(v.progres)||0;
      if(p) Object.assign(p,v); else S.program.push(Object.assign({id:U.uid('pg'),rundown:[],evaluasi:''},v));
      Store.save('program'); App.refresh(); }});

  if(T==='daftar'){
    const dariKaldik=window.KALDIK.agenda.filter(a=>a.jenis!=='libur'&&!S.program.some(p=>p.nama===a.judul));
    B.innerHTML=`<div class="grid g4 mb">
      ${UI.tile({tone:'mint',ico:'🎪',lab:'Total program',num:S.program.length})}
      ${UI.tile({tone:'sky',ico:'⚙️',lab:'Sedang berjalan',num:S.program.filter(p=>p.status==='Proses').length})}
      ${UI.tile({tone:'peach',ico:'🕓',lab:'Belum mulai',num:S.program.filter(p=>p.status==='Belum').length})}
      ${UI.tile({tone:'lav',ico:'✅',lab:'Selesai',num:S.program.filter(p=>p.status==='Selesai').length})}
    </div>`+UI.card({title:'Program tahunan sekolah',ico:'📅',actions:`<button class="btn sm" data-a="pg-add">+ Program</button>`,
      body:UI.table({cols:[{t:'Kegiatan'},{t:'Tanggal'},{t:'Penanggung jawab'},{t:'Panitia'},{t:'Status'},{t:'Progres'},{t:''}],
        rows:U.sortBy(S.program,p=>p.tanggal).map(p=>({cells:[`<b>${esc(p.nama)}</b>`,
          p.tanggal===p.selesaiTgl?U.tglPendek(p.tanggal):U.tglPendek(p.tanggal)+' – '+U.tglPendek(p.selesaiTgl),
          esc(p.pj||'–'),esc(p.panitia||'–'),
          `<span class="chip ${p.status==='Selesai'?'mint':p.status==='Proses'?'peach':p.status==='Ditunda'?'pink':'line'}">${esc(p.status)}</span>`,
          `<div style="min-width:90px">${UI.prog(p.progres)}<span class="muted" style="font-size:.7rem">${p.progres}%</span></div>`,
          `<button class="iconly" data-a="pg-ed" data-id="${p.id}">✏️</button><button class="iconly" data-a="pg-del" data-id="${p.id}">🗑</button>`]}))})})
      +(dariKaldik.length?UI.card({cls:'mt',title:'Dari kalender akademik — belum jadi program',ico:'🗓️',
        body:`<div class="list">${dariKaldik.map(a=>`<div class="row">
          <div class="r-ico" style="background:var(--lemon)">📌</div>
          <div class="r-main"><div class="r-t">${esc(a.judul)}</div><div class="r-s">${U.tglPanjang(a.mulai)}</div></div>
          <button class="btn sm soft" data-a="imp" data-j="${esc(a.judul)}" data-m="${a.mulai}" data-s="${a.selesai}">Tambahkan</button></div>`).join('')}</div>`}):'');
    B.querySelector('[data-a="pg-add"]').onclick=()=>form();
    B.querySelectorAll('[data-a="pg-ed"]').forEach(b=>b.onclick=()=>form(S.program.find(x=>x.id===b.dataset.id)));
    B.querySelectorAll('[data-a="pg-del"]').forEach(b=>b.onclick=()=>UI.confirm('Hapus program ini?',()=>{
      S.program=S.program.filter(x=>x.id!==b.dataset.id); Store.save('program'); App.refresh(); }));
    B.querySelectorAll('[data-a="imp"]').forEach(b=>b.onclick=()=>{
      S.program.push({id:U.uid('pg'),nama:b.dataset.j,tanggal:b.dataset.m,selesaiTgl:b.dataset.s,pj:'',panitia:'',status:'Belum',progres:0,rundown:[],evaluasi:''});
      Store.save('program'); App.refresh(); UI.toast('Program ditambahkan'); });
  }

  if(T==='timeline'){
    const bulan=window.KALDIK.bulan;
    const i0=0, iN=bulan.length-1;
    const pos=d=>{ const k=d.slice(0,7); let i=bulan.findIndex(b=>b.kode===k); if(i<0) i = d<bulan[0].kode? i0 : iN;
      const day=Number(d.slice(8,10))||1; return (i+day/31)/bulan.length*100; };
    B.innerHTML=UI.card({title:'Timeline kegiatan — Januari s.d. Juni 2027',ico:'📊',
      body:`<div style="display:grid;grid-template-columns:repeat(6,1fr);gap:0;border-bottom:1px solid var(--line);padding-bottom:4px;margin-bottom:10px">
        ${bulan.map(b=>`<div style="font-size:.7rem;font-weight:700;color:var(--muted);text-align:center">${esc(b.nama.split(' ')[0].slice(0,3))}</div>`).join('')}</div>
      <div class="stack">${U.sortBy(S.program,p=>p.tanggal).map((p,i)=>{
        const a=U.clamp(pos(p.tanggal),0,100), b2=U.clamp(pos(p.selesaiTgl||p.tanggal),0,100);
        const w=Math.max(2,b2-a);
        return `<div>
          <div class="kpi-line"><span>${esc(p.nama)}</span><span>${U.tglPendek(p.tanggal)}${p.selesaiTgl!==p.tanggal?' – '+U.tglPendek(p.selesaiTgl):''}</span></div>
          <div style="position:relative;height:16px;background:var(--surface-3);border-radius:999px">
            <div data-tip="${esc(p.nama+' · '+p.status+' · '+p.progres+'%')}" style="position:absolute;left:${a}%;width:${w}%;top:2px;height:12px;border-radius:999px;background:${UI.SER[i%6]}"></div>
          </div></div>`;}).join('')||UI.empty('Belum ada program')}</div>`});
    UI.bindTips(B);
  }

  if(T==='rundown'){
    const sel=state.pg||(S.program[0]||{}).id;
    const p=S.program.find(x=>x.id===sel)||S.program[0];
    B.innerHTML=`<div class="filters">${UI.sel('p',S.program.map(x=>({v:x.id,t:x.nama})),sel,'id="ps" style="max-width:320px"')}</div>`+
      (p?`<div class="grid g2">
        ${UI.card({title:'Panitia & penanggung jawab',ico:'👥',actions:`<button class="btn sm ghost" data-a="pn-ed">Ubah</button>`,
          body:`<div class="list"><div class="row"><div class="r-main"><div class="r-s">Penanggung jawab</div><div class="r-t">${esc(p.pj||'belum ditentukan')}</div></div></div></div>
          <div class="pill-row mt-s">${(p.panitia||'').split(',').filter(x=>x.trim()).map(x=>`<span class="chip sky">${esc(x.trim())}</span>`).join('')||'<span class="muted" style="font-size:.76rem">Belum ada panitia</span>'}</div>`})}
        ${UI.card({title:'Rundown kegiatan',ico:'⏱️',actions:`<button class="btn sm" data-a="rd-add">+ Baris</button>`,
          body:UI.table({mini:true,cols:[{t:'Jam'},{t:'Acara'},{t:''}],empty:'Belum ada rundown',
            rows:(p.rundown||[]).map((r,i)=>({cells:[esc(r.jam),esc(r.acara),`<button class="iconly" data-a="rd-del" data-i="${i}">🗑</button>`]}))})})}
      </div>`:UI.empty('Belum ada program'));
    const ps=B.querySelector('#ps'); if(ps) ps.onchange=()=>App.go('program',{tab:'rundown',pg:ps.value});
    const ed=B.querySelector('[data-a="pn-ed"]'); if(ed) ed.onclick=()=>UI.modal({title:'Panitia',
      body:`<div class="form-grid">${UI.f('Penanggung jawab',UI.inp('pj',p.pj))}<div class="full">${UI.f('Panitia (pisahkan koma)',UI.inp('panitia',p.panitia))}</div></div>`,
      onOk:f=>{ Object.assign(p,UI.val(f)); Store.save('program'); App.refresh(); }});
    const ra=B.querySelector('[data-a="rd-add"]'); if(ra) ra.onclick=()=>UI.modal({title:'Baris rundown',
      body:`<div class="form-grid">${UI.f('Jam',UI.inp('jam','07.00'))}<div class="full">${UI.f('Acara',UI.inp('acara',''))}</div></div>`,
      onOk:f=>{ const v=UI.val(f); if(!v.acara) return false; p.rundown=p.rundown||[]; p.rundown.push(v);
        p.rundown.sort((a,b2)=>a.jam.localeCompare(b2.jam)); Store.save('program'); App.refresh(); }});
    B.querySelectorAll('[data-a="rd-del"]').forEach(b=>b.onclick=()=>{ p.rundown.splice(Number(b.dataset.i),1); Store.save('program'); App.refresh(); });
  }

  if(T==='monitor'){
    B.innerHTML=UI.card({title:'Monitoring progres program',ico:'📶',
      body:`<div class="stack">${S.program.map(p=>`<div>
        <div class="kpi-line"><span><b>${esc(p.nama)}</b> <span class="muted">· ${esc(p.pj||'tanpa PJ')}</span></span><span>${p.progres}% · ${esc(p.status)}</span></div>
        ${UI.prog(p.progres,p.status==='Selesai'?'var(--c2)':p.status==='Ditunda'?'var(--c5)':'var(--c3)')}
        <input type="range" min="0" max="100" step="5" value="${p.progres}" data-pg="${p.id}" style="width:100%;margin-top:4px">
      </div>`).join('')||UI.empty('Belum ada program')}</div>`});
    B.querySelectorAll('[data-pg]').forEach(r=>r.onchange=()=>{
      const p=S.program.find(x=>x.id===r.dataset.pg); p.progres=Number(r.value);
      if(p.progres===100) p.status='Selesai'; else if(p.progres>0&&p.status==='Belum') p.status='Proses';
      Store.save('program'); App.refresh(); });
  }

  if(T==='laporan'){
    const sel=state.pg||(S.program[0]||{}).id;
    const p=S.program.find(x=>x.id===sel)||S.program[0];
    B.innerHTML=`<div class="filters">${UI.sel('p',S.program.map(x=>({v:x.id,t:x.nama})),sel,'id="ls" style="max-width:320px"')}</div>`+
      (p?`<div class="grid g2">
        ${UI.card({title:'Evaluasi kegiatan',ico:'🧾',actions:`<button class="btn sm ghost" data-a="ev-ed">Ubah</button>`,
          body:`<p style="font-size:.82rem;white-space:pre-wrap">${esc(p.evaluasi||'Belum ada catatan evaluasi.')}</p>`})}
        ${UI.card({title:'Laporan kegiatan',ico:'📄',actions:`<button class="btn sm" data-a="lp-gen">Susun laporan</button><button class="btn sm ghost" data-a="lp-copy">Salin</button>`,
          body:`<div id="lpBox">${UI.empty('Tekan “Susun laporan”','📝')}</div>`})}
      </div>`:UI.empty('Belum ada program'));
    const ls=B.querySelector('#ls'); if(ls) ls.onchange=()=>App.go('program',{tab:'laporan',pg:ls.value});
    const ev=B.querySelector('[data-a="ev-ed"]'); if(ev) ev.onclick=()=>UI.modal({title:'Evaluasi kegiatan',
      body:UI.f('Catatan evaluasi',UI.ta('evaluasi',p.evaluasi,5)),
      onOk:f=>{ p.evaluasi=UI.val(f).evaluasi; Store.save('program'); App.refresh(); }});
    const gen=B.querySelector('[data-a="lp-gen"]'); if(gen) gen.onclick=()=>{
      const txt=`LAPORAN KEGIATAN
Nama kegiatan     : ${p.nama}
Waktu pelaksanaan : ${U.tglPanjang(p.tanggal)}${p.selesaiTgl!==p.tanggal?' s.d. '+U.tglPanjang(p.selesaiTgl):''}
Penanggung jawab  : ${p.pj||'-'}
Panitia           : ${p.panitia||'-'}
Status            : ${p.status} (${p.progres}%)

A. LATAR BELAKANG
   Kegiatan ini merupakan bagian dari program sekolah ${S.profil.sekolah} tahun pelajaran ${window.KALDIK.tahunPelajaran}.

B. TUJUAN
   (isi tujuan kegiatan)

C. PELAKSANAAN
${(p.rundown||[]).length? (p.rundown||[]).map(r=>`   ${r.jam}  ${r.acara}`).join('\n') : '   (belum ada rundown)'}

D. HASIL
   (isi hasil kegiatan)

E. KENDALA & EVALUASI
   ${p.evaluasi||'(belum ada catatan evaluasi)'}

F. REKOMENDASI TINDAK LANJUT
   (isi rekomendasi)`;
      const box=B.querySelector('#lpBox'); box.innerHTML=`<pre style="white-space:pre-wrap;font:inherit;font-size:.78rem">${esc(txt)}</pre>`; box.dataset.txt=txt; };
    const cp=B.querySelector('[data-a="lp-copy"]'); if(cp) cp.onclick=()=>{
      const t=B.querySelector('#lpBox').dataset.txt; if(!t) return UI.toast('Susun laporannya dulu'); UI.copy(t,'Laporan disalin'); };
  }
}};

window.Views=Object.assign(window.Views||{},V);
})();
