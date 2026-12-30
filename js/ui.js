/* ====== Komponen tampilan ====== */
(function(){
const esc=U.esc;
const SER=['var(--c1)','var(--c2)','var(--c3)','var(--c4)','var(--c5)','var(--c6)'];

/* --- tooltip bersama --- */
let tip;
function tipEl(){ if(!tip){ tip=document.createElement('div'); tip.style.cssText='position:fixed;z-index:200;pointer-events:none;background:var(--ink);color:var(--bg);padding:6px 10px;border-radius:10px;font-size:.73rem;font-weight:700;box-shadow:var(--sh);display:none;max-width:220px'; document.body.appendChild(tip);} return tip; }
function showTip(e,html){ const t=tipEl(); t.innerHTML=html; t.style.display='block';
  const r=t.getBoundingClientRect(); let x=e.clientX+12, y=e.clientY-r.height-10;
  if(x+r.width>innerWidth-8) x=innerWidth-r.width-8; if(y<8) y=e.clientY+16;
  t.style.left=x+'px'; t.style.top=y+'px'; }
function hideTip(){ if(tip) tip.style.display='none'; }
document.addEventListener('scroll',hideTip,true);

function bindTips(root){
  root.querySelectorAll('[data-tip]').forEach(el=>{
    el.addEventListener('mousemove',e=>showTip(e,el.getAttribute('data-tip')));
    el.addEventListener('mouseleave',hideTip);
    el.addEventListener('focus',e=>{const r=el.getBoundingClientRect();showTip({clientX:r.left+r.width/2,clientY:r.top},el.getAttribute('data-tip'));});
    el.addEventListener('blur',hideTip);
  });
}

const UI={
  SER, bindTips, hideTip,
  card(o){ // {title, sub, body, actions, cls}
    return `<section class="card ${o.cls||''}">${(o.title||o.actions)?`<div class="card-h">
      ${o.ico?`<div class="r-ico" style="background:var(--surface-3)">${o.ico}</div>`:''}
      <h2>${esc(o.title||'')}${o.sub?` <span class="sub">· ${esc(o.sub)}</span>`:''}</h2>
      ${o.actions||''}</div>`:''}${o.body||''}</section>`;
  },
  tile(o){
    return `<div class="tile t-${o.tone||'mint'}">
      <div class="t-ico">${o.ico||'✨'}</div>
      <div class="t-lab">${esc(o.lab)}</div>
      <div class="t-num">${esc(String(o.num))}</div>
      ${o.sub?`<div class="t-sub">${esc(o.sub)}</div>`:''}</div>`;
  },
  empty(msg,emo){ return `<div class="empty"><span class="e-emo">${emo||'🌼'}</span>${esc(msg)}</div>`; },
  prog(pct,color){ const p=U.clamp(Math.round(pct||0),0,100); return `<div class="prog"><i style="width:${p}%;background:${color||'var(--c2)'}"></i></div>`; },

  /* Batang vertikal — satu seri, label langsung di sumbu, tooltip per batang */
  bars(o){ // {data:[{label,value,tip}], color, unit, height}
    const d=o.data||[]; if(!d.length) return UI.empty('Belum ada data');
    const peak=Math.max(...d.map(x=>Number(x.value)||0));
    if(peak<=0) return UI.empty(o.emptyMsg||'Belum ada data untuk digambar','📊');
    const H=o.height||132;
    return `<div class="bars" style="height:${H}px">${d.map((x,i)=>{
      const h=(x.value||0)<=0?0:Math.max(4,Math.round((x.value||0)/peak*(H-44)));
      const c=x.color||o.color||SER[0];
      return `<div class="bar-col"><div class="bar-val">${x.value?U.nf(x.value):''}</div><div class="bar" tabindex="0" data-tip="${esc(x.tip||(x.label+': '+U.nf(x.value)+(o.unit||'')))}" style="height:${h}px;background:${c}"></div><div class="bar-lab">${esc(x.label)}</div></div>`;
    }).join('')}</div>`;
  },

  /* Batang horizontal berlabel — bagus untuk daftar panjang */
  hbars(o){ // {data:[{label,value,sub}], max, unit, color}
    const d=o.data||[]; if(!d.length) return UI.empty('Belum ada data');
    const max=o.max||Math.max(1,...d.map(x=>x.value||0));
    return `<div class="stack">${d.map((x,i)=>`
      <div>
        <div class="kpi-line"><span>${esc(x.label)}</span><span>${U.nf(x.value)}${o.unit||''}${x.sub?` · ${esc(x.sub)}`:''}</span></div>
        <div class="prog" data-tip="${esc(x.label+': '+U.nf(x.value)+(o.unit||''))}"><i style="width:${U.clamp((x.value||0)/max*100,0,100)}%;background:${x.color||o.color||SER[1]}"></i></div>
      </div>`).join('')}</div>`;
  },

  /* Donat — proporsi, legenda dengan nilai langsung */
  donut(o){ // {data:[{label,value}], unit, center}
    const d=(o.data||[]).filter(x=>x.value>0); if(!d.length) return UI.empty('Belum ada data');
    const tot=d.reduce((t,x)=>t+x.value,0); const R=52,C=2*Math.PI*R; let off=0;
    const arcs=d.map((x,i)=>{
      const frac=x.value/tot, len=Math.max(0,C*frac-3);
      const s=`<circle r="${R}" cx="70" cy="70" fill="none" stroke="${x.color||SER[i%6]}" stroke-width="20"
        stroke-dasharray="${len} ${C-len}" stroke-dashoffset="${-off}" transform="rotate(-90 70 70)"
        data-tip="${esc(x.label+': '+U.nf(x.value)+(o.unit||'')+' ('+Math.round(frac*100)+'%)')}"></circle>`;
      off+=C*frac; return s;
    }).join('');
    return `<div class="inline" style="gap:16px;align-items:center">
      <svg viewBox="0 0 140 140" width="132" height="132" role="img" aria-label="Diagram proporsi">
        <circle r="${R}" cx="70" cy="70" fill="none" stroke="var(--surface-3)" stroke-width="20"></circle>${arcs}
        <text x="70" y="66" text-anchor="middle" font-size="19" font-weight="700" fill="var(--ink)" font-family="Quicksand,sans-serif">${esc(o.center||U.nf(tot,0))}</text>
        <text x="70" y="83" text-anchor="middle" font-size="9" fill="var(--muted)" font-family="Nunito,sans-serif">${esc(o.centerSub||'total')}</text>
      </svg>
      <div class="stack" style="gap:6px;flex:1;min-width:0">${d.map((x,i)=>`
        <div class="inline" style="justify-content:space-between;gap:8px;font-size:.76rem">
          <span style="min-width:0"><span class="sw" style="background:${x.color||SER[i%6]};width:10px;height:10px;border-radius:3px;display:inline-block;margin-right:6px"></span>${esc(x.label)}</span>
          <span class="b nowrap">${U.nf(x.value)}${o.unit||''}</span></div>`).join('')}</div></div>`;
  },

  /* Garis — perkembangan dari waktu ke waktu, satu sumbu */
  line(o){ // {labels:[], series:[{name,values:[]}], unit, max, min}
    const L=o.labels||[], S2=o.series||[];
    if(!L.length||!S2.length) return UI.empty('Belum ada data');
    const all=S2.flatMap(s=>s.values.filter(v=>v!=null));
    if(!all.length) return UI.empty('Belum ada data');
    const max=o.max!=null?o.max:Math.ceil(Math.max(...all)/10)*10||10;
    const min=o.min!=null?o.min:Math.min(0,Math.floor(Math.min(...all)/10)*10);
    const W=520,H=190,pl=34,pr=12,pt=12,pb=26;
    const X=i=>pl+(W-pl-pr)*(L.length<2?0.5:i/(L.length-1));
    const Y=v=>pt+(H-pt-pb)*(1-(v-min)/(max-min||1));
    const grid=[0,.25,.5,.75,1].map(f=>{const v=min+(max-min)*f;return `<line x1="${pl}" x2="${W-pr}" y1="${Y(v)}" y2="${Y(v)}" stroke="var(--grid)" stroke-width="1"/><text x="${pl-6}" y="${Y(v)+3}" text-anchor="end" font-size="9" fill="var(--muted)">${U.nf(v,0)}</text>`;}).join('');
    const paths=S2.map((s,si)=>{
      const pts=s.values.map((v,i)=>v==null?null:[X(i),Y(v)]).filter(Boolean);
      const dd=pts.map((p,i)=>(i?'L':'M')+p[0].toFixed(1)+' '+p[1].toFixed(1)).join(' ');
      const dots=s.values.map((v,i)=>v==null?'':`<circle cx="${X(i)}" cy="${Y(v)}" r="4" fill="${SER[si%6]}" stroke="var(--chart-surface)" stroke-width="2" data-tip="${esc(s.name+' · '+L[i]+': '+U.nf(v)+(o.unit||''))}"/>`).join('');
      return `<path d="${dd}" fill="none" stroke="${SER[si%6]}" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>${dots}`;
    }).join('');
    const xl=L.map((l,i)=>`<text x="${X(i)}" y="${H-7}" text-anchor="middle" font-size="9" fill="var(--muted)">${esc(l)}</text>`).join('');
    const leg=S2.length>1?`<div class="legend">${S2.map((s,i)=>`<span><span class="sw" style="background:${SER[i%6]}"></span>${esc(s.name)}</span>`).join('')}</div>`:'';
    return `<svg viewBox="0 0 ${W} ${H}" width="100%" role="img" aria-label="Grafik garis">${grid}${paths}${xl}</svg>${leg}`;
  },

  table(o){ // {cols:[{t,cls}], rows:[[..]], empty}
    if(!o.rows||!o.rows.length) return UI.empty(o.empty||'Belum ada data');
    return `<div class="tbl-wrap ${o.cls||''}"><table${o.mini?' class="mini-tbl"':''}>
      <thead><tr>${o.cols.map(c=>`<th class="${c.cls||''}">${esc(c.t)}</th>`).join('')}</tr></thead>
      <tbody>${o.rows.map(r=>`<tr${r.attr||''}>${r.cells.map((c,i)=>`<td class="${(o.cols[i]&&o.cols[i].cls)||''}">${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  },

  toast(msg){
    const r=document.getElementById('toastRoot'); const d=document.createElement('div');
    d.className='toast'; d.textContent=msg; r.appendChild(d);
    setTimeout(()=>{d.style.opacity='0';d.style.transition='opacity .3s';setTimeout(()=>d.remove(),320);},2200);
  },

  modal(o){ // {title, body, okText, wide, onOk(formEl) -> false untuk batal tutup}
    const root=document.getElementById('modalRoot');
    root.innerHTML=`<div class="modal-bg" role="dialog" aria-modal="true" aria-label="${esc(o.title||'Dialog')}">
      <form class="modal ${o.wide?'wide':''}" id="mForm">
        <div class="modal-h"><h2>${esc(o.title||'')}</h2><button type="button" class="iconly" data-x>✕</button></div>
        <div id="mBody">${o.body||''}</div>
        <div class="modal-f">
          <button type="button" class="btn ghost" data-x>${esc(o.cancelText||'Batal')}</button>
          ${o.okText===null?'':`<button type="submit" class="btn">${esc(o.okText||'Simpan')}</button>`}
        </div>
      </form></div>`;
    const bg=root.firstElementChild, form=root.querySelector('#mForm');
    const close=()=>{ root.innerHTML=''; document.removeEventListener('keydown',key); };
    const key=e=>{ if(e.key==='Escape') close(); };
    document.addEventListener('keydown',key);
    root.querySelectorAll('[data-x]').forEach(b=>b.onclick=close);
    bg.addEventListener('mousedown',e=>{ if(e.target===bg) close(); });
    form.onsubmit=e=>{ e.preventDefault(); if(o.onOk && o.onOk(form)===false) return; close(); };
    bindTips(root);
    const first=form.querySelector('input,select,textarea'); if(first) setTimeout(()=>first.focus(),30);
    return {close, form};
  },

  confirm(msg,onYes,okText){
    UI.modal({title:'Konfirmasi', body:`<p style="font-size:.86rem">${esc(msg)}</p>`, okText:okText||'Ya, lanjutkan', onOk:()=>{onYes&&onYes();}});
  },

  /* input bantu */
  f(label,inner){ return `<div class="fld"><label>${esc(label)}</label>${inner}</div>`; },
  sel(name,opts,val,extra){ return `<select name="${name}" ${extra||''}>${opts.map(o=>{const v=typeof o==='object'?o.v:o,t=typeof o==='object'?o.t:o;return `<option value="${esc(v)}"${String(v)===String(val)?' selected':''}>${esc(t)}</option>`;}).join('')}</select>`; },
  inp(name,val,type,extra){ return `<input name="${name}" type="${type||'text'}" value="${esc(val==null?'':val)}" ${extra||''}>`; },
  ta(name,val,rows){ return `<textarea name="${name}" rows="${rows||3}">${esc(val==null?'':val)}</textarea>`; },
  val(form){ const o={}; new FormData(form).forEach((v,k)=>{ o[k]=typeof v==='string'?v.trim():v; }); return o; },
  copy(text,msg){
    try{ navigator.clipboard.writeText(text).then(()=>UI.toast(msg||'Disalin ✨'),()=>UI.toast('Gagal menyalin')); }
    catch(e){ UI.toast('Gagal menyalin'); }
  }
};
window.UI=UI;
})();
