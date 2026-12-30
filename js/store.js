/* ====== Penyimpanan: localStorage (cepat, luring) + sinkron ke akun Claude ====== */
(function(){
const LS='ruangguru.v1';
const KEYS=['profil','murid','jadwal','tp','ide','soal','guru','pustaka','prompts','todos','deadlines','rapat','notes',
  'supervisi','program','komunitas','praktikBaik','refleksi','observasi','rtl','perilaku','perkembangan','komunikasi',
  'dokumentasi','kelompok','presensi','nilai','jurnal','diferensiasi','rpm','analisisSoal','kktp','rapor','periodeLalu','evaluasiKur'];

function clone(o){ return JSON.parse(JSON.stringify(o)); }
const S = clone(window.SEED);
S.mapel = window.SEED.mapel; S.kelasList = window.SEED.kelasList;
let stamps = {};               // key -> ms terakhir diubah
let db = null, dbReady=false;
const pending = new Set();
let timer = null;

/* --- localStorage --- */
function readLS(){
  try{
    const raw = localStorage.getItem(LS); if(!raw) return;
    const o = JSON.parse(raw);
    if(o && o.data){ KEYS.forEach(k=>{ if(o.data[k]!==undefined) S[k]=o.data[k]; }); stamps = o.stamps||{}; }
  }catch(e){ /* penyimpanan tidak tersedia */ }
}
function writeLS(){
  try{
    const data={}; KEYS.forEach(k=>data[k]=S[k]);
    localStorage.setItem(LS, JSON.stringify({data,stamps}));
  }catch(e){}
}

/* --- sinkron ke db (lintas perangkat) --- */
async function connect(){
  try{ db = await (window.claude && window.claude.use ? window.claude.use('db') : null); }catch(e){ db=null; }
  if(!db) return;
  dbReady = true;
  let changed = false;
  for(const k of KEYS){
    try{
      const snap = await db.doc('state/'+k).get();
      if(snap && snap.exists){
        const d = snap.data()||{};
        if(d.v!==undefined && (d.ts||0) > (stamps[k]||0)){
          S[k] = JSON.parse(d.v); stamps[k] = d.ts; changed = true;
        }
      }
    }catch(e){}
  }
  if(changed){ writeLS(); window.dispatchEvent(new CustomEvent('store:remote')); }
  // kirim yang lokalnya lebih baru
  for(const k of KEYS){ if((stamps[k]||0)>0) push(k); }
}
async function push(k){
  if(!dbReady||!db) return;
  try{ await db.doc('state/'+k).set({ v: JSON.stringify(S[k]), ts: stamps[k]||Date.now() }); }catch(e){}
}
function flush(){
  timer=null; writeLS();
  const ks=[...pending]; pending.clear();
  ks.forEach(push);
}

/* --- API --- */
const Store = {
  S,
  keys:KEYS,
  init(){
    readLS();
    // sambungan awan menyusul; halaman tetap jalan tanpanya
    setTimeout(()=>{ connect(); }, 50);
  },
  save(...keys){
    const now=Date.now();
    (keys.length?keys:KEYS).forEach(k=>{ stamps[k]=now; pending.add(k); });
    if(timer) clearTimeout(timer);
    timer = setTimeout(flush, 500);
    writeLS();
  },
  exportJSON(){
    const data={}; KEYS.forEach(k=>data[k]=S[k]);
    return JSON.stringify({app:'Ruang Guru', versi:1, diekspor:new Date().toISOString(), data}, null, 2);
  },
  importJSON(text){
    const o=JSON.parse(text);
    const d=o.data||o;
    let n=0; KEYS.forEach(k=>{ if(d[k]!==undefined){ S[k]=d[k]; n++; } });
    if(!n) throw new Error('Berkas tidak dikenali');
    Store.save(); return n;
  },
  reset(){
    const fresh=clone(window.SEED);
    KEYS.forEach(k=>{ if(fresh[k]!==undefined) S[k]=fresh[k]; });
    Store.save();
  },
  get synced(){ return dbReady; }
};
window.Store=Store; window.S=S;
})();

/* ====== Util umum ====== */
(function(){
const HARI=['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
const BLN=['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
let _id=0;
const U={
  HARI,BLN,
  uid(p){ _id++; return (p||'x')+Date.now().toString(36)+_id.toString(36); },
  iso(d){ d=d||new Date(); const z=new Date(d.getTime()-d.getTimezoneOffset()*6e4); return z.toISOString().slice(0,10); },
  parse(s){ const [y,m,d]=String(s).split('-').map(Number); return new Date(y,(m||1)-1,d||1); },
  hari(s){ return HARI[U.parse(s).getDay()]; },
  tglPanjang(s){ const d=U.parse(s); return `${HARI[d.getDay()]}, ${d.getDate()} ${BLN[d.getMonth()]} ${d.getFullYear()}`; },
  tglPendek(s){ const d=U.parse(s); return `${d.getDate()} ${BLN[d.getMonth()].slice(0,3)}`; },
  selisihHari(a,b){ return Math.round((U.parse(b)-U.parse(a))/864e5); },
  esc(s){ return String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); },
  singkat(mp){ return String(mp).replace(/^Bahasa Indonesia$/,'B. Indo').replace(/^Bahasa Inggris$/,'B. Ing'); },
  nf(n,d){ if(n==null||isNaN(n)) return '–'; return Number(n).toLocaleString('id-ID',{maximumFractionDigits:d==null?1:d}); },
  clamp(n,a,b){ return Math.max(a,Math.min(b,n)); },
  sortBy(arr,f){ return [...arr].sort((a,b)=>{const x=f(a),y=f(b);return x<y?-1:x>y?1:0;}); },
  /* --- kalender akademik --- */
  agendaPada(tgl){
    return (window.KALDIK.agenda||[]).filter(a=> tgl>=a.mulai && tgl<=(a.selesai||a.mulai));
  },
  agendaBulan(kode){ // 'YYYY-MM'
    return (window.KALDIK.agenda||[]).filter(a=> a.mulai.slice(0,7)===kode || (a.selesai||'').slice(0,7)===kode
      || (a.mulai<kode+'-01' && (a.selesai||a.mulai)>kode+'-31'));
  },
  libur(tgl){
    const d=U.parse(tgl).getDay();
    if(d===0||d===6) return {libur:true,sebab:'Libur mingguan'};
    const a=U.agendaPada(tgl).find(x=>x.jenis==='libur');
    return a?{libur:true,sebab:a.judul}:{libur:false};
  },
  bulanInfo(kode){ return (window.KALDIK.bulan||[]).find(b=>b.kode===kode); },
  /* --- nilai --- */
  nilaiAkhir(muridId,mapel){
    const ns=(window.S.nilai||[]).filter(n=>n.muridId===muridId&&n.mapel===mapel);
    const f=ns.filter(n=>n.jenis==='Formatif'), s=ns.filter(n=>n.jenis==='Sumatif');
    const avg=a=>a.length? a.reduce((t,n)=>t+Number(n.skor||0),0)/a.length : null;
    const af=avg(f), as=avg(s);
    if(af==null&&as==null) return null;
    if(af==null) return as; if(as==null) return af;
    return as*0.7 + af*0.3;            // aturan sekolah: sumatif 70% + formatif 30%
  },
  predikat(n,kktp){
    if(n==null) return {t:'–',c:'line'};
    if(n>=kktp+15) return {t:'Mahir',c:'mint'};
    if(n>=kktp) return {t:'Cakap',c:'sky'};
    if(n>=kktp-10) return {t:'Berkembang',c:'peach'};
    return {t:'Perlu Bimbingan',c:'pink'};
  },
  rekapPresensi(kelas,dari,sampai){
    const P=window.S.presensi||{}; const out={H:0,S:0,I:0,A:0,total:0};
    Object.keys(P).forEach(tgl=>{
      if(dari&&tgl<dari) return; if(sampai&&tgl>sampai) return;
      const k=P[tgl]&&P[tgl][kelas]; if(!k) return;
      Object.values(k).forEach(v=>{ if(out[v]!==undefined){out[v]++; out.total++;} });
    });
    out.persen = out.total? Math.round(out.H/out.total*1000)/10 : null;
    return out;
  }
};
window.U=U;
})();
