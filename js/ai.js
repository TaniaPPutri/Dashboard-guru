/* ====== Modul 10 — AI Teaching Assistant ====== */
(function(){
const esc=U.esc;
let sample=null, tried=false, busy=false, ctl=null;
let riwayat=[];

async function getSample(){
  if(tried) return sample;
  tried=true;
  try{ sample = await (window.claude&&window.claude.use? window.claude.use('sample') : null); }catch(e){ sample=null; }
  return sample;
}

const PRESET={
  rpm:{ t:'Generator Modul Ajar / RPM', e:'📘',
    f:[['mapel','Mata pelajaran','select','mapel'],['kelas','Kelas','select','kelas'],['topik','Topik','text'],['jp','Alokasi JP','number','4']],
    p:v=>`Buatkan Rencana Pembelajaran Mendalam (RPM) untuk kelas ${v.kelas} mata pelajaran ${v.mapel}, topik "${v.topik}", alokasi ${v.jp} JP, di SD Islam Terpadu.
Susun dengan kerangka: (1) Dimensi Profil Lulusan yang disasar, (2) Tujuan pembelajaran, (3) Praktik pedagogis, (4) Tahap MEMAHAMI–MENGAPLIKASI–MEREFLEKSI dengan langkah konkret dan perkiraan waktu, (5) Asesmen formatif & sumatif (nilai akhir sekolah = 70% sumatif + 30% formatif), (6) Diferensiasi untuk murid mahir/cakap/berkembang, (7) Media & sumber sederhana.
Bahasa Indonesia, praktis, langsung bisa dipakai guru, maksimal satu halaman.` },
  soal:{ t:'Generator Soal HOTS', e:'❓',
    f:[['mapel','Mata pelajaran','select','mapel'],['topik','Topik','text'],['jumlah','Jumlah soal','number','5'],['bentuk','Bentuk','selectv','Pilihan Ganda|Uraian|Campuran']],
    p:v=>`Buat ${v.jumlah} soal HOTS (level C4–C6) bentuk ${v.bentuk} untuk kelas 6 SD, mata pelajaran ${v.mapel}, topik "${v.topik}".
Gunakan stimulus kontekstual yang dekat dengan keseharian anak Indonesia. Untuk tiap soal sertakan: butir soal, level kognitif, kunci jawaban, dan rubrik penskoran singkat. Hindari soal hafalan.` },
  lkpd:{ t:'Generator LKPD', e:'📄',
    f:[['mapel','Mata pelajaran','select','mapel'],['topik','Topik','text'],['model','Model','selectv','Inkuiri|PjBL|STEM|Computational Thinking|Diskusi']],
    p:v=>`Buat LKPD satu lembar untuk kelas 6 SD, mata pelajaran ${v.mapel}, topik "${v.topik}", dengan pendekatan ${v.model}.
Struktur: judul, tujuan, alat & bahan, langkah kegiatan (maksimal 5 langkah), tabel pengamatan/isian, 3 pertanyaan pemandu yang bertingkat, dan kotak refleksi. Bahasa ramah anak, kalimat pendek.` },
  rubrik:{ t:'Generator Rubrik', e:'📐',
    f:[['tugas','Tugas yang dinilai','text'],['kriteria','Jumlah kriteria','number','4']],
    p:v=>`Buat rubrik penilaian 4 level (Mahir, Cakap, Berkembang, Awal) dengan ${v.kriteria} kriteria untuk tugas "${v.tugas}" di kelas 6 SD.
Deskriptor harus konkret dan bisa diamati guru. Sertakan tabel konversi skor ke nilai 0–100 dan catatan singkat cara memakainya.` },
  analisis:{ t:'Analisis Hasil Asesmen', e:'🔎',
    f:[['mapel','Mata pelajaran','select','mapel'],['kelas','Kelas','select','kelas']],
    p:v=>{
      const ms=S.murid.filter(m=>m.kelas===v.kelas);
      const data=ms.map(m=>({n:m.nama,v:U.nilaiAkhir(m.id,v.mapel)})).filter(x=>x.v!=null);
      const kk=S.kktp[v.mapel]||70;
      if(!data.length) return `Saya belum punya data nilai untuk ${v.mapel} kelas ${v.kelas}. Jelaskan secara umum cara menganalisis hasil asesmen kelas 6 SD dan tindak lanjutnya.`;
      const ring=data.map(x=>`${x.n}: ${Math.round(x.v)}`).join('; ');
      return `Berikut nilai akhir ${v.mapel} kelas ${v.kelas} (KKTP ${kk}): ${ring}.
Buat analisis singkat untuk guru: (1) gambaran umum capaian, (2) kelompok yang perlu remedial dan yang siap pengayaan, (3) dugaan penyebab, (4) 3 tindak lanjut pembelajaran yang konkret untuk minggu depan. Jangan menyebut nilai satu per satu, cukup pola dan nama yang perlu perhatian.`; } },
  diferensiasi:{ t:'Ide Pembelajaran Diferensiasi', e:'🧩',
    f:[['mapel','Mata pelajaran','select','mapel'],['topik','Topik','text']],
    p:v=>`Berikan rencana diferensiasi konten, proses, dan produk untuk topik "${v.topik}" mata pelajaran ${v.mapel} kelas 6 SD, untuk tiga kelompok kesiapan (mahir, cakap, berkembang).
Sertakan satu contoh tugas berbeda untuk tiap kelompok dan cara guru mengelola ketiganya dalam satu jam pelajaran dengan 30 murid.` },
  laporan:{ t:'Penyusun Laporan Kegiatan', e:'📝',
    f:[['kegiatan','Nama kegiatan','text'],['tanggal','Tanggal','date'],['catatan','Catatan pelaksanaan','textarea']],
    p:v=>`Susun laporan kegiatan sekolah dengan struktur: latar belakang, tujuan, pelaksanaan, hasil, kendala, dan rekomendasi tindak lanjut.
Nama kegiatan: ${v.kegiatan}. Tanggal: ${v.tanggal}. Catatan pelaksanaan dari panitia: ${v.catatan||'(belum ada catatan)'}.
Gaya bahasa formal sekolah, ringkas, siap diserahkan ke kepala sekolah.` },
  kurikulum:{ t:'Asisten Evaluasi Kurikulum', e:'🧭',
    f:[],
    p:()=>{
      const k=['rpm','atp','jurnal','asesmen'], nm={rpm:'perangkat ajar',atp:'pelaksanaan pembelajaran',jurnal:'jurnal mengajar',asesmen:'asesmen'};
      const ring=k.map(x=>`${nm[x]}: ${Math.round(S.guru.reduce((a,g)=>a+(g.perangkat[x]||0),0)/S.guru.length)}%`).join('; ');
      const lemah=S.guru.filter(g=>k.reduce((a,x)=>a+(g.perangkat[x]||0),0)/4<70).length;
      return `Data keterlaksanaan kurikulum di SD kami (${S.guru.length} guru): ${ring}. Ada ${lemah} guru dengan rata-rata di bawah 70%.
Buat analisis keterlaksanaan kurikulum semester ini untuk koordinator kurikulum: 3 temuan utama, dugaan akar masalah, dan 3 rekomendasi tindak lanjut yang realistis untuk sekolah dasar. Jangan menyebut nama guru.`; } },
  program:{ t:'Asisten Penyusun Program Kerja', e:'🎪',
    f:[['fokus','Fokus program','text'],['periode','Periode','selectv','Semester genap 2026/2027|Satu tahun pelajaran']],
    p:v=>`Susun kerangka program kerja koordinator kurikulum dengan fokus "${v.fokus}" untuk ${v.periode} di SD Islam Terpadu.
Tampilkan dalam bentuk tabel: nama kegiatan, tujuan, sasaran, waktu, penanggung jawab, indikator keberhasilan. Maksimal 8 kegiatan, realistis untuk sekolah kecil.` }
};

window.Views=Object.assign(window.Views||{},{ ai:{
  title:'AI Teaching Assistant', sub:'Asisten untuk mempercepat pekerjaan rutin', ico:'✨',
  render(el,state){
    const cur=state.preset||'rpm';
    const P=PRESET[cur];
    el.innerHTML=`
    <div class="ai-note mb">⚠️ Hasil AI tetap perlu diperiksa dan disesuaikan oleh guru. Jangan masukkan data pribadi murid yang sensitif.</div>
    <div class="tabs" role="tablist">${Object.entries(PRESET).map(([k,v])=>
      `<button role="tab" aria-selected="${k===cur}" data-p="${k}">${v.e} ${esc(v.t)}</button>`).join('')}</div>
    <div class="grid g-1-2">
      ${UI.card({title:P.t,ico:P.e,body:`<form id="aiF" class="stack">
        ${P.f.map(([n,l,t,x])=>{
          if(t==='select'&&x==='mapel') return UI.f(l,UI.sel(n,S.mapel,S.mapel[0]));
          if(t==='select'&&x==='kelas') return UI.f(l,UI.sel(n,S.kelasList,'6A'));
          if(t==='selectv') return UI.f(l,UI.sel(n,String(x).split('|'),String(x).split('|')[0]));
          if(t==='textarea') return UI.f(l,UI.ta(n,'',3));
          if(t==='number') return UI.f(l,UI.inp(n,x||'1','number'));
          if(t==='date') return UI.f(l,UI.inp(n,U.iso(new Date()),'date'));
          return UI.f(l,UI.inp(n,''));
        }).join('')}
        <div class="inline"><button class="btn" type="submit">✨ Buatkan</button>
          <button class="btn ghost" type="button" data-a="lihat">Lihat prompt</button>
          <button class="btn ghost" type="button" data-a="stop" hidden>Hentikan</button></div>
        <p class="muted" style="font-size:.72rem">Jawaban dibuat oleh Claude di dalam halaman ini. Jika tidak tersedia, prompt bisa disalin dan ditempel ke Claude.</p>
      </form>`})}
      ${UI.card({title:'Hasil',ico:'📄',actions:`<button class="btn sm ghost" data-a="copy">Salin</button><button class="btn sm ghost" data-a="simpan">Simpan ke perpustakaan</button>`,
        body:`<div id="aiOut" class="ai-chat">${UI.empty('Isi formulir di sebelah kiri, lalu tekan “Buatkan”.','🪄')}</div>`})}
    </div>
    ${UI.card({cls:'mt',title:'Riwayat permintaan',ico:'🕘',body:`<div id="aiHist"></div>`})}`;

    el.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>App.go('ai',{preset:b.dataset.p}));
    const out=el.querySelector('#aiOut'), form=el.querySelector('#aiF');
    const stopBtn=el.querySelector('[data-a="stop"]');

    const buildPrompt=()=>{
      const v=UI.val(form);
      if(state.prompt) return state.prompt;
      if(state.isi) Object.assign(v,state.isi);
      return P.p(v);
    };
    const drawHist=()=>{
      el.querySelector('#aiHist').innerHTML = riwayat.length? `<div class="list">${riwayat.map((r,i)=>`
        <div class="row"><div class="r-ico" style="background:var(--lav)">${esc(r.e)}</div>
        <div class="r-main"><div class="r-t">${esc(r.judul)}</div><div class="r-s">${esc(r.waktu)}</div></div>
        <button class="btn sm soft" data-h="${i}">Tampilkan</button></div>`).join('')}</div>`
        : UI.empty('Belum ada permintaan di sesi ini','🕘');
      el.querySelectorAll('[data-h]').forEach(b=>b.onclick=()=>{
        const r=riwayat[Number(b.dataset.h)];
        out.innerHTML=`<div class="msg ai">${esc(r.hasil)}</div>`; out.dataset.txt=r.hasil; });
    };

    el.querySelector('[data-a="lihat"]').onclick=()=>{
      const p=buildPrompt();
      UI.modal({title:'Prompt yang akan dikirim',wide:true,okText:null,cancelText:'Tutup',
        body:`<pre style="white-space:pre-wrap;font:inherit;font-size:.8rem;background:var(--surface-2);padding:12px;border-radius:14px">${esc(p)}</pre>
          <button type="button" class="btn sm mt" id="cpP">Salin prompt</button>`});
      setTimeout(()=>{ const b=document.getElementById('cpP'); if(b) b.onclick=()=>UI.copy(p,'Prompt disalin ✨'); },30);
    };
    el.querySelector('[data-a="copy"]').onclick=()=>{ const t=out.dataset.txt; if(!t) return UI.toast('Belum ada hasil'); UI.copy(t,'Hasil disalin'); };
    el.querySelector('[data-a="simpan"]').onclick=()=>{
      const t=out.dataset.txt; if(!t) return UI.toast('Belum ada hasil');
      const v=UI.val(form);
      S.pustaka.unshift({id:U.uid('p'),judul:(P.t+' — '+(v.topik||v.tugas||v.kegiatan||v.fokus||U.iso(new Date()))).slice(0,80),
        jenis: cur==='rpm'?'Modul Ajar':cur==='lkpd'?'LKPD':cur==='soal'?'Bank Soal':'Template Administrasi',
        mapel:v.mapel||'Semua',fase:'C',kelas:'6',topik:v.topik||'-',tautan:'',tag:'dibuat dengan AI',dibuat:U.iso(new Date()),isi:t});
      Store.save('pustaka'); UI.toast('Tersimpan di perpustakaan 📚');
    };

    form.onsubmit=async e=>{
      e.preventDefault(); if(busy) return;
      const p=buildPrompt();
      out.innerHTML=`<div class="msg me">${esc(P.t)}</div><div class="msg ai" id="aiMsg">Menyiapkan…</div>`;
      const msg=el.querySelector('#aiMsg');
      const s=await getSample();
      if(!s){
        out.innerHTML=`<div class="msg ai">Asisten AI dalam halaman belum bisa dipakai di tampilan ini.<br><br>Prompt siap pakai sudah saya susun — salin lalu tempel ke Claude:</div>
          <pre style="white-space:pre-wrap;font:inherit;font-size:.78rem;background:var(--surface-2);padding:12px;border-radius:14px">${esc(p)}</pre>
          <button class="btn sm" id="cpF">Salin prompt</button>`;
        const b=el.querySelector('#cpF'); if(b) b.onclick=()=>UI.copy(p,'Prompt disalin ✨');
        return;
      }
      busy=true; stopBtn.hidden=false; ctl=new AbortController();
      try{
        const res=await s(p,{ modelTier:'default', signal:ctl.signal, cache:false,
          onText:({text})=>{ msg.textContent = text || 'Sedang berpikir…'; } });
        const txt=(res&&res.text)||msg.textContent||'';
        msg.textContent=txt; out.dataset.txt=txt;
        riwayat.unshift({e:P.e,judul:P.t,waktu:new Date().toLocaleString('id-ID'),hasil:txt}); drawHist();
      }catch(err){
        const code=err&&err.code;
        msg.textContent = code==='rate_limited' ? 'Batas penggunaan AI tercapai. Coba lagi beberapa saat lagi.'
          : code==='not_granted' ? 'Asisten AI belum diizinkan di tampilan ini. Gunakan tombol “Lihat prompt” lalu tempel ke Claude.'
          : 'Gagal memuat jawaban. Coba lagi, atau salin prompt-nya lewat tombol “Lihat prompt”.';
      } finally { busy=false; stopBtn.hidden=true; ctl=null; }
    };
    stopBtn.onclick=()=>{ if(ctl) ctl.abort(); busy=false; stopBtn.hidden=true; };

    if(state.prompt){
      out.innerHTML=`<div class="msg ai">Prompt dari perpustakaan sudah dimuat. Tekan “Buatkan” untuk menjalankannya.</div>`;
    }
    drawHist();
  }
}});
})();
