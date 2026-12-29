

/* ---------------- qPCR arayüzü ---------------- */
function renderQpcr(){
  var el=anaTarget(); if(!el) return;
  var h='<div style="padding:0 14px">';
  h+='<div class="btnrow"><button class="btn sm ghost" onclick="qpSample()">'+T('Örnek veri')+
     '</button><button class="btn sm ghost" onclick="showLearn(\'qpcr-ddct\')">'+T('Nasıl çalışır?')+'</button></div>';
  h+='<textarea class="inp" id="qpRaw" rows="4" placeholder="'+
     esc(T('Cihazın Ct tablosunu buraya yapıştırın. Sample / Target / Ct sütunları olsun; CSV, TSV ya da sekmeyle ayrılmış olabilir.'))+
     '" oninput="QP.raw=this.value">'+esc(QP.raw)+'</textarea>';
  h+='<div class="btnrow"><button class="btn sm" onclick="qpLoad()">'+T('Tabloyu oku')+'</button>'+
     '<input type="file" class="inp" id="qpFile" accept=".csv,.tsv,.txt" onchange="qpFileLoad(this)"></div>';
  if(QP.err) h+='<div class="err">'+esc(QP.err)+'</div>';

  if(QP.rows.length){
    var g=qpGroup(QP.rows), ss=qpSamples(g), ts=qpTargets(g);
    h+='<div class="imgmeta">'+QP.rows.length+' '+T('kuyu')+' · '+ss.length+' '+T('örnek')+
       ' · '+ts.length+' '+T('hedef')+(QP.sample?' <i class="tag warn">'+T('örnek veri')+'</i>':'')+'</div>';

    h+='<label class="fl">'+T('Referans (housekeeping) gen')+'</label><div class="chips">';
    ts.forEach(function(t){
      h+='<button class="chip'+(QP.ref.indexOf(t)>=0?' on':'')+'" onclick="qpTogRef(\''+
         esc(t).replace(/'/g,"\\'")+'\')">'+esc(t)+'</button>';
    });
    h+='</div>';

    h+='<label class="fl">'+T('Kalibratör örnek (kat değişimi buna göre)')+'</label>';
    h+='<select class="inp sm" onchange="QP.cal=this.value;qpRun();showQp()">'+
       '<option value="">'+T('— seçin —')+'</option>'+
       ss.map(function(s){
         return '<option value="'+esc(s)+'"'+(QP.cal===s?' selected':'')+'>'+esc(s)+
                (isNTC(s)?' ('+T('NTC gibi görünüyor')+')':'')+'</option>';
       }).join('')+'</select>';

    h+='<label class="sw"><input type="checkbox"'+(QP.useEff?' checked':'')+
       ' onchange="QP.useEff=this.checked;qpRun();renderQpcr()"> '+
       T('Primer verimini hesaba kat (Pfaffl)')+'</label>';
    if(QP.useEff){
      h+='<div class="note sm">'+T('Her hedef için standart eğriden hesapladığınız verimi girin (2 = %100). Boş bırakılan 2 sayılır.')+'</div>';
      ts.forEach(function(t){
        h+='<div class="row2"><label class="fl">'+esc(t)+'</label>'+
           '<input class="inp sm" type="number" step="0.01" min="1" max="2.5" value="'+
           (QP.eff[t]||'')+'" oninput="QP.eff[\''+esc(t).replace(/'/g,"\\'")+
           '\']=this.value;qpRun();showQp()"></div>';
      });
    }
    h+='<canvas id="qpCan" style="width:100%;border-radius:10px;margin-top:10px"></canvas>';
  }
  h+='<div id="qpOut" class="calcout"></div></div>';
  el.innerHTML=h;
  if(QP.rows.length){ qpRun(); showQp(); }
}
function qpTogRef(t){
  var i=QP.ref.indexOf(t);
  if(i>=0) QP.ref.splice(i,1); else QP.ref.push(t);
  qpRun(); renderQpcr();
}
function qpLoad(){
  try{
    var r=qpParse(QP.raw);
    QP.rows=r.rows; QP.wells=r.wells; QP.err=''; QP.sample=false;
    QP.ref=[]; QP.cal='';
    /* yaygın referans genleri otomatik işaretle */
    var ts=qpTargets(qpGroup(QP.rows));
    ts.forEach(function(t){
      if(/^(gapdh|actb|b2m|hprt1?|rpl13a|tbp|ppia|18s|rn18s|ubc|sdha|ywhaz|pgk1)$/i.test(t.trim()))
        QP.ref.push(t);
    });
    var ss=qpSamples(qpGroup(QP.rows)).filter(function(s){ return !isNTC(s); });
    if(ss.length) QP.cal=ss[0];
  }catch(e){ QP.err=e.message; QP.rows=[]; }
  renderQpcr();
}
function qpFileLoad(inp){
  var f=inp&&inp.files&&inp.files[0]; if(!f) return;
  var r=new FileReader();
  r.onload=function(){ QP.raw=String(r.result); qpLoad(); };
  r.onerror=function(){ QP.err=T('Dosya okunamadı'); renderQpcr(); };
  r.readAsText(f);
}

function showQp(){
  var el=$('qpOut'); if(!el) return;
  if(!QP.res){ el.innerHTML=QP.err?'':'<div class="note sm">'+T('Referans gen ve kalibratör seçin.')+'</div>'; qpChart(); return; }
  var R=QP.res,h='';
  if(!R.rows.length) h+='<div class="note warn">'+T('Hesaplanacak hedef kalmadı — tüm genleri referans seçmiş olabilirsiniz.')+'</div>';
  R.targets.forEach(function(t){
    var rs=R.rows.filter(function(x){ return x.t===t; });
    if(!rs.length) return;
    h+='<div class="lanerow" style="margin-top:8px"><b>'+esc(t)+'</b><span>'+T('kat değişimi')+'</span></div>';
    rs.forEach(function(x){
      if(x.fold==null){
        h+='<div class="lanerow"><span>'+esc(trunc(x.s,18))+'</span><span class="tag warn">'+
           T('çoğalma yok')+'</span></div>';
        return;
      }
      h+='<div class="lanerow"><span>'+esc(trunc(x.s,18))+
         (x.s===QP.cal?' <i class="tag">'+T('kalibratör')+'</i>':'')+'</span>'+
         '<span>'+num(x.fold,3)+(x.n>1?' <small>('+num(x.lo,2)+'–'+num(x.hi,2)+')</small>':'')+'</span></div>';
    });
  });
  if(R.warn.length){
    h+='<div class="lanerow" style="margin-top:10px"><b>'+T('Uyarılar')+'</b></div>';
    R.warn.slice(0,12).forEach(function(w){ h+='<div class="note warn sm">'+esc(w)+'</div>'; });
    if(R.warn.length>12) h+='<div class="note sm">+'+(R.warn.length-12)+' '+T('uyarı daha')+'</div>';
  }
  h+='<button class="btn sm ghost" onclick="qpToNote()">'+T('Deftere yaz')+'</button>';
  el.innerHTML=h;
  qpChart();
}

/* log2 ekseninde kat değişimi çubukları + hata çubuğu */
function qpChart(){
  var c=$('qpCan'); if(!c) return;
  var R=QP.res;
  var dpr=Math.min(window.devicePixelRatio||1,2.5);
  var cssW=c.clientWidth||340;
  var rows=R?R.rows.filter(function(x){ return x.fold!=null; }):[];
  var cssH=rows.length?Math.max(150,Math.min(360,52+rows.length*26)):120;
  c.width=Math.round(cssW*dpr); c.height=Math.round(cssH*dpr); c.style.height=cssH+'px';
  var x=c.getContext('2d');
  x.setTransform(dpr,0,0,dpr,0,0);
  x.clearRect(0,0,cssW,cssH);
  if(!rows.length){
    x.fillStyle='#8b93a3'; x.font='12px -apple-system,system-ui,sans-serif';
    x.textAlign='center'; x.fillText(T('Grafik için önce seçimleri tamamlayın'),cssW/2,cssH/2);
    return;
  }
  var L=92,Rm=12,Tm=10,Bm=26,w=cssW-L-Rm,h=cssH-Tm-Bm;
  /* log2 ölçek, simetrik */
  var mx=1;
  rows.forEach(function(r){ mx=Math.max(mx,Math.abs(Math.log(r.hi||r.fold)/Math.LN2),
                                          Math.abs(Math.log(r.lo||r.fold)/Math.LN2)); });
  mx=Math.max(1,Math.ceil(mx));
  var px=function(v){ return L+((Math.log(v)/Math.LN2)+mx)/(2*mx)*w; };
  /* ızgara */
  x.font='9px -apple-system,system-ui,sans-serif'; x.textAlign='center';
  for(var k=-mx;k<=mx;k++){
    var gx=px(Math.pow(2,k));
    x.strokeStyle=(k===0?'#4a5160':'#232833'); x.lineWidth=k===0?1.4:1;
    x.beginPath(); x.moveTo(gx,Tm); x.lineTo(gx,Tm+h); x.stroke();
    x.fillStyle='#8b93a3';
    x.fillText(k===0?'1':(k>0?Math.pow(2,k)+'':'1/'+Math.pow(2,-k)),gx,Tm+h+14);
  }
  var bh=Math.min(16,h/rows.length-6);
  rows.forEach(function(r,i){
    var cy=Tm+(i+0.5)*(h/rows.length);
    var x0=px(1), x1=px(r.fold);
    x.fillStyle=r.fold>=1?'rgba(126,231,135,.55)':'rgba(255,138,128,.55)';
    x.fillRect(Math.min(x0,x1),cy-bh/2,Math.abs(x1-x0),bh);
    if(r.n>1&&r.lo&&r.hi){
      x.strokeStyle='#cdd5e0'; x.lineWidth=1.2;
      x.beginPath();
      x.moveTo(px(r.lo),cy); x.lineTo(px(r.hi),cy);
      x.moveTo(px(r.lo),cy-4); x.lineTo(px(r.lo),cy+4);
      x.moveTo(px(r.hi),cy-4); x.lineTo(px(r.hi),cy+4);
      x.stroke();
    }
    x.fillStyle='#cdd5e0'; x.textAlign='right'; x.font='10px -apple-system,system-ui,sans-serif';
    x.fillText(trunc(r.s+' · '+r.t,16),L-6,cy+3.5);
    x.textAlign='center'; x.font='9px -apple-system,system-ui,sans-serif';
  });
}

function qpToNote(){
  if(!QP.res) return;
  var R=QP.res,L=[];
  L.push(T('Referans')+': '+QP.ref.join(', ')+' · '+T('Kalibratör')+': '+QP.cal+
         ' · '+(QP.useEff?T('Pfaffl (verim düzeltmeli)'):T('ΔΔCt (verim 2 kabul edildi)')));
  if(QP.sample) L.push('⚠ '+T('ÖRNEK VERİ — uygulamanın ürettiği sentetik tablo, gerçek ölçüm değil.'));
  L.push('');
  R.targets.forEach(function(t){
    L.push('## '+t);
    R.rows.filter(function(x){ return x.t===t; }).forEach(function(x){
      if(x.fold==null){ L.push('- '+x.s+': '+T('çoğalma yok')); return; }
      L.push('- '+x.s+': '+num(x.fold,3)+'×'+(x.n>1?'  ('+num(x.lo,2)+'–'+num(x.hi,2)+')':'')+
             '  ΔΔCt '+num(x.ddct,3)+'  n='+x.n);
    });
    L.push('');
  });
  if(R.warn.length){ L.push('## '+T('Uyarılar')); R.warn.forEach(function(w){ L.push('- '+w); }); }
  var note={id:uid(), at:Date.now(), kind:'qpcr',
            title:'qPCR · '+QP.ref.join('/')+' → '+trunc(QP.cal,12), body:L.join('\n')};
  var c=$('qpCan');
  try{ if(c) note.img=c.toDataURL('image/jpeg',0.85); }catch(e){}
  Store.put('notes',note).then(function(){ toast(T('Deftere yazıldı')); repaintNotes(); },
    function(){ toast(T('Kaydedilemedi — yer dolmuş olabilir')); });
}

/* örnek tablo: 3 örnek × 2 hedef + GAPDH, 3 teknik tekrar, bir NTC */
function qpSample(){
  var r=rng(777),g=gaussOf(r),L=['Well,Sample Name,Target Name,Ct'];
  var plan=[['Kontrol','GAPDH',18.4],['Kontrol','IL6',24.9],['Kontrol','TNF',26.1],
            ['siRNA-1','GAPDH',18.6],['siRNA-1','IL6',27.8],['siRNA-1','TNF',26.3],
            ['siRNA-2','GAPDH',18.5],['siRNA-2','IL6',29.1],['siRNA-2','TNF',26.0],
            ['NTC','GAPDH',null],['NTC','IL6',null],['NTC','TNF',null]];
  var w=1;
  plan.forEach(function(p){
    for(var k=0;k<3;k++){
      var v=p[2]==null?'Undetermined':(p[2]+g()*0.12).toFixed(2);
      L.push('A'+(w++)+','+p[0]+','+p[1]+','+v);
    }
  });
  QP.raw=L.join('\n');
  qpLoad();
  QP.sample=true;
  renderQpcr();
}

/* ==================================================================
   KOMPANZASYON MATRİSİ — tek-boyalı kontrol dosyalarından
   Her kontrol tüpünde o boyanın negatif ve pozitif popülasyonu ayrılır;
   katsayı = (pozitif ortanca − negatif ortanca)_j / (aynısı)_i
   ================================================================== */
var CMP={files:[], unst:null, M:null, names:[], err:'', busy:0};

/* bir kanalı iki popülasyona böl: logicle konumlarında Otsu */
function cmpSplit(col,par){
  var s=mkScale('logicle',par,150),n=col.length;
  var pos=new Float64Array(n),i;
  for(i=0;i<n;i++) pos[i]=s.pos(col[i]);
  /* otsu ham diziyi alır: (dizi, uzunluk, alt, üst) → eşiği aynı birimde döner */
  var th=otsu(pos,n,0,1);
  var neg=[],po=[];
  for(i=0;i<n;i++) (pos[i]>th?po:neg).push(i);
  return {th:th, neg:neg, pos:po};
}
function medianOf(col,idx){
  if(!idx.length) return null;
  var v=new Float64Array(idx.length);
  for(var i=0;i<idx.length;i++) v[i]=col[idx[i]];
  Array.prototype.sort.call(v,function(a,b){return a-b;});
  var m=v.length>>1;
  return v.length%2?v[m]:(v[m-1]+v[m])/2;
}
/* bir tek-boyalı dosyadan satır çıkar */
/* dayanıklı yayılım: medyan mutlak sapma */
function madOf(col,idx,med){
  if(idx.length<10) return 0;
  var v=new Float64Array(idx.length),i;
  for(i=0;i<idx.length;i++) v[i]=Math.abs(col[idx[i]]-med);
  Array.prototype.sort.call(v,function(a,b){return a-b;});
  return v[v.length>>1]*1.4826;
}
function cmpRow(D,pi,chans,unst){
  var sp=cmpSplit(D.cols[pi],D.pars[pi]);
  if(sp.pos.length<50) return {err:T('Pozitif popülasyon çok küçük')};
  /* Otsu gürültüyü de ikiye böler; ayrımın gerçek olduğunu doğrula.
     Pozitif ortanca, negatifin yayılımının 5 katı kadar yukarıda olmalı. */
  if(sp.neg.length>=50){
    var mNeg=medianOf(D.cols[pi],sp.neg), mPos=medianOf(D.cols[pi],sp.pos);
    var sdNeg=madOf(D.cols[pi],sp.neg,mNeg);
    if(!(mPos-mNeg>5*sdNeg&&sdNeg>0))
      return {err:T('Bu tüpte gerçek bir pozitif popülasyon yok')};
  }
  var useNeg=sp.neg.length>=50;
  var row=[],i;
  var base=function(ci){
    if(useNeg) return medianOf(D.cols[ci],sp.neg);
    if(unst&&unst.map[chans[ci]]!=null) return unst.map[chans[ci]];
    return 0;
  };
  var di=medianOf(D.cols[pi],sp.pos)-base(pi);
  if(!(di>0)) return {err:T('Pozitif ile negatif arasında fark yok')};
  for(i=0;i<chans.length;i++){
    var ci=D.pars.findIndex(function(p){ return p.n===chans[i]; });
    if(ci<0){ row.push(i===pi?1:0); continue; }
    row.push(ci===pi?1:(medianOf(D.cols[ci],sp.pos)-base(ci))/di);
  }
  return {row:row, nPos:sp.pos.length, nNeg:sp.neg.length, useNeg:useNeg,
          spread:di};
}
/* en çok ayrışan kanalı birincil kabul et */
function cmpGuess(D){
  var best=-1,bi=-1;
  D.pars.forEach(function(p,i){
    if(/^(FSC|SSC|TIME)/i.test(p.n)) return;
    var sp=cmpSplit(D.cols[i],p);
    if(sp.pos.length<50||sp.neg.length<50) return;
    var d=medianOf(D.cols[i],sp.pos)-medianOf(D.cols[i],sp.neg);
    var sc=d>0?d*Math.min(sp.pos.length,sp.neg.length):0;
    if(sc>best){ best=sc; bi=i; }
  });
  if(bi<0) D.pars.forEach(function(p,i){ if(bi<0&&!/^(FSC|SSC|TIME)/i.test(p.n)) bi=i; });
  return bi;
}
/* matrisi kur */
function cmpBuild(){
  CMP.err='';
  var fl=CMP.files.filter(function(f){ return f.D&&f.pi>=0; });
  if(fl.length<2){ CMP.M=null; CMP.err=T('En az iki tek-boyalı kontrol gerekir.'); return; }
  var names=fl.map(function(f){ return f.D.pars[f.pi].n; });
  var dup=names.filter(function(v,i){ return names.indexOf(v)!==i; });
  if(dup.length){ CMP.M=null; CMP.err=T('Aynı kanal iki kez birincil seçilmiş: ')+dup[0]; return; }

  var unst=null;
  if(CMP.unst&&CMP.unst.D){
    unst={map:{}};
    CMP.unst.D.pars.forEach(function(p,i){
      var all=[]; for(var k=0;k<CMP.unst.D.n;k++) all.push(k);
      unst.map[p.n]=medianOf(CMP.unst.D.cols[i],all);
    });
  }
  var M=[],info=[];
  for(var i=0;i<fl.length;i++){
    var r=cmpRow(fl[i].D,fl[i].pi,names,unst);
    if(r.err){ CMP.M=null; CMP.err=fl[i].name+': '+r.err; return; }
    M.push(r.row); info.push(r);
  }
  CMP.M=M; CMP.names=names; CMP.info=info;
}
/* kurulan matrisi açık dosyaya uygula */
function cmpApply(){
  if(!CMP.M||!FLOW.D){ toast(T('Önce bir veri dosyası açın')); return; }
  var idx=CMP.names.map(function(n){
    return FLOW.D.pars.findIndex(function(p){ return p.n===n; });
  });
  if(idx.indexOf(-1)>=0){
    toast(T('Kanal adları veri dosyasıyla uyuşmuyor'));
    return;
  }
  FLOW.D.spill={names:CMP.names.slice(), M:CMP.M.map(function(r){return r.slice();}),
                idx:idx, n:CMP.names.length, built:true};
  if(fcsCompensate(FLOW.D)){
    FLOW.comp=true; gateEvalAll(); renderAna();
    toast(T('Kompanzasyon uygulandı'));
  } else toast(T('Spillover matrisi tersine çevrilemedi'));
}

/* ---------------- kompanzasyon kurma arayüzü ---------------- */
function showComp(){
  var h='<div class="note sm">'+T('Her boya için yalnız o boyayı taşıyan bir tüp çekin. Her dosyada o kanalın hem negatif hem pozitif hücresi olsun — katsayı ikisinin farkından çıkıyor.')+'</div>';
  h+='<input type="file" class="inp" multiple accept=".fcs,.lmd" onchange="cmpAdd(this,0)">';
  h+='<div class="note sm">'+T('İsteğe bağlı: boyasız kontrol. Bir tüpte negatif popülasyon yoksa taban olarak kullanılır.')+'</div>';
  h+='<input type="file" class="inp" accept=".fcs,.lmd" onchange="cmpAdd(this,1)">';
  if(CMP.busy) h+='<div class="note">'+T('okunuyor…')+'</div>';
  if(CMP.unst) h+='<div class="lanerow"><span>'+T('boyasız')+': '+esc(trunc(CMP.unst.name,20))+
    '</span><button class="btn xs ghost" onclick="CMP.unst=null;cmpBuild();reComp()">×</button></div>';

  CMP.files.forEach(function(f,i){
    h+='<div class="lanerow"><span>'+esc(trunc(f.name,16))+'</span>';
    if(f.D){
      h+='<select class="inp sm" style="max-width:140px" onchange="CMP.files['+i+
         '].pi=+this.value;cmpBuild();reComp()">'+
         f.D.pars.map(function(p,k){
           return '<option value="'+k+'"'+(f.pi===k?' selected':'')+'>'+esc(p.n)+'</option>';
         }).join('')+'</select>';
    } else h+='<span class="tag bad">'+esc(f.err||'?')+'</span>';
    h+='<button class="btn xs ghost" onclick="cmpDel('+i+')">×</button></div>';
  });

  if(CMP.err) h+='<div class="err">'+esc(CMP.err)+'</div>';
  if(CMP.M){
    h+='<div class="lanerow" style="margin-top:10px"><b>'+T('Spillover matrisi')+'</b>'+
       '<span>'+T('satır = veren kanal')+'</span></div>';
    h+='<div class="scrollx"><table class="mx"><tr><th></th>'+
       CMP.names.map(function(n){ return '<th>'+esc(trunc(n,7))+'</th>'; }).join('')+'</tr>';
    CMP.M.forEach(function(r,i){
      h+='<tr><th>'+esc(trunc(CMP.names[i],7))+'</th>'+
         r.map(function(v,j){
           var pc=v*100;
           var cls=i===j?'d':(pc>=50?'hi':(pc>=10?'md':''));
           return '<td class="'+cls+'">'+(i===j?'—':pc.toFixed(1)+'%')+'</td>';
         }).join('')+'</tr>';
    });
    h+='</table></div>';
    CMP.info.forEach(function(r,i){
      if(!r.useNeg) h+='<div class="note warn sm">'+esc(CMP.names[i])+': '+
        T('bu tüpte negatif popülasyon yok, boyasız kontrol taban alındı')+'</div>';
      if(r.nPos<500) h+='<div class="note warn sm">'+esc(CMP.names[i])+': '+
        T('pozitif olay az')+' ('+r.nPos+') — '+T('katsayı oynak olur')+'</div>';
    });
    var mx=0;
    CMP.M.forEach(function(r,i){ r.forEach(function(v,j){ if(i!==j&&v>mx) mx=v; }); });
    if(mx>0.9) h+='<div class="note warn sm">'+T('Bir kanal diğerine %90\'dan fazla taşıyor. Bu genelde yanlış birincil kanal seçimi ya da aynı boyanın iki tüpte bulunması demektir.')+'</div>';
    h+='<button class="btn sm" onclick="cmpApply()">'+T('Açık dosyaya uygula')+'</button>';
  }
  h+='<button class="btn sm ghost" onclick="showLearn(\'flow-comp\')">'+T('Kompanzasyon nedir?')+'</button>';
  openSheet('<h2>'+T('Kompanzasyon matrisi kur')+'</h2>'+h);
}
function reComp(){ if($('sheetbody')) showComp(); }
function cmpAdd(inp,isUnst){
  var fs=inp&&inp.files; if(!fs||!fs.length) return;
  var left=fs.length;
  CMP.busy+=left; reComp();
  Array.prototype.forEach.call(fs,function(f){
    var r=new FileReader();
    r.onload=function(){
      var rec={name:f.name,D:null,err:'',pi:-1};
      try{ rec.D=fcsParse(r.result); rec.pi=cmpGuess(rec.D); }
      catch(e){ rec.err=e.message; }
      if(isUnst) CMP.unst=rec; else CMP.files.push(rec);
      CMP.busy--; if(!--left||CMP.busy<=0){ CMP.busy=Math.max(0,CMP.busy); cmpBuild(); }
      reComp();
    };
    r.onerror=function(){ CMP.busy--; left--; reComp(); };
    r.readAsArrayBuffer(f);
  });
  inp.value='';
}
function cmpDel(i){ CMP.files.splice(i,1); cmpBuild(); reComp(); }

/* örnek: üç tek-boyalı tüp + boyasız üret */
function cmpSampleFiles(){
  var chans=[['FITC-A','GFP'],['PE-A','mCherry'],['APC-A','AF647']];
  var spill=[[1,0.18,0.02],[0,1,0.11],[0.01,0.03,1]];
  CMP.files=[]; CMP.unst=null; CMP.err='';
  for(var k=0;k<3;k++) CMP.files.push(cmpMakeTube(k,chans,spill));
  CMP.unst=cmpMakeTube(-1,chans,spill);
  CMP.files.forEach(function(f){ f.pi=cmpGuess(f.D); });
  cmpBuild(); reComp();
}
function cmpMakeTube(k,chans,spill){
  var N=20000,r=rng(5000+k*17),g=gaussOf(r);
  var cols=[new Float32Array(N),new Float32Array(N)];
  chans.forEach(function(){ cols.push(new Float32Array(N)); });
  var tru=[];
  for(var i=0;i<N;i++){
    cols[0][i]=70000+g()*11000; cols[1][i]=45000+g()*10000;
    var t=[0,0,0];
    if(k>=0&&r()<0.45) t[k]=Math.exp(Math.log(9000)+g()*0.4);
    tru.push(t);
  }
  for(i=0;i<N;i++) for(var j=0;j<3;j++){
    var v=g()*110+40;
    for(var m=0;m<3;m++) v+=tru[i][m]*spill[m][j];
    cols[2+j][i]=v;
  }
  var pars=[['FSC-A',''],['SSC-A','']].concat(chans);
  var kv={'$MODE':'L','$DATATYPE':'F','$BYTEORD':'1,2,3,4','$PAR':String(pars.length),'$TOT':String(N)};
  pars.forEach(function(p,q){
    kv['$P'+(q+1)+'B']='32'; kv['$P'+(q+1)+'R']='262144'; kv['$P'+(q+1)+'E']='0,0';
    kv['$P'+(q+1)+'N']=p[0]; if(p[1]) kv['$P'+(q+1)+'S']=p[1];
  });
  var tA=58,s='/';
  for(var key in kv) s+=key+'/'+kv[key]+'/';
  var tB=tA+s.length-1,dA=tB+1,dB=dA+N*pars.length*4-1;
  var buf=new ArrayBuffer(dB+1),u=new Uint8Array(buf),dv=new DataView(buf);
  var put=function(x,o){ for(var q=0;q<x.length;q++) u[o+q]=x.charCodeAt(q); };
  var f8=function(v){ v=String(v); while(v.length<8) v=' '+v; return v; };
  put('FCS3.1  ',0);
  put(f8(tA),10); put(f8(tB),18); put(f8(dA),26); put(f8(dB),34); put(f8(0),42); put(f8(0),50);
  put(s,tA);
  var o=dA;
  for(i=0;i<N;i++) for(j=0;j<pars.length;j++){ dv.setFloat32(o,cols[j][i],true); o+=4; }
  return {name:(k<0?'ornek_boyasiz.fcs':'ornek_tek_'+chans[k][0]+'.fcs'),
          D:fcsParse(buf), err:'', pi:-1};
}

/* ==================================================================
   MOI / viral titre
   Titre (TU/mL) = (transdüksiyon anındaki hücre × pozitif oran) / hacim(mL)
   Pozitif oran yalnız doğrusal bölgede (<%20) güvenilir: üstünde bir
   hücreye birden çok partikül düşer ve TU sayısı eksik çıkar.
   ================================================================== */
function gvs(id){ var e=$(id); return e?e.value:''; }
function numLoose(v,def){
  if(v==null) return def;
  var s=String(v).trim().replace(/\s/g,'').replace(',','.')
         .replace(/[xX×]10\^?/,'e').replace('^','e');
  var n=parseFloat(s);
  return isFinite(n)?n:def;
}
function renderMoi(){
  if(CALC.moiMode==null) CALC.moiMode='titre';
  var h='<div class="seg sm" style="margin:12px 0">'+
    [['titre',T('titre hesapla')],['vol',T('hacim hesapla')]].map(function(x){
      return '<button class="'+(CALC.moiMode===x[0]?'on':'')+'" onclick="CALC.moiMode=\''+x[0]+
        '\';renderCalc()">'+x[1]+'</button>';}).join('')+'</div>';
  if(CALC.moiMode==='titre'){
    h+='<div class="note">'+T('Seyreltme serisinden pozitifliği %20\'nin altında olan bir kuyuyu kullanın.')+'</div>';
    h+='<div class="row2"><div><label class="fl">'+T('Hücre sayısı (transdüksiyon anı)')+'</label>'+
       '<input class="inp" id="moiCells" value="'+esc(CALC.moiCells||'1e5')+'" oninput="calcMoi()"></div>'+
       '<div><label class="fl">'+T('Pozitif oran')+' %</label>'+
       '<input class="inp" id="moiPct" type="number" step="0.1" value="'+esc(CALC.moiPct||'8')+'" oninput="calcMoi()"></div></div>';
    h+='<div class="row2"><div><label class="fl">'+T('Virüs hacmi')+' µL</label>'+
       '<input class="inp" id="moiVol" type="number" step="0.1" value="'+esc(CALC.moiVol||'10')+'" oninput="calcMoi()"></div>'+
       '<div><label class="fl">'+T('Kontrolde arka plan')+' %</label>'+
       '<input class="inp" id="moiBg" type="number" step="0.1" value="'+esc(CALC.moiBg||'0')+'" oninput="calcMoi()"></div></div>';
  } else {
    h+='<div class="row2"><div><label class="fl">'+T('Titre')+' TU/mL</label>'+
       '<input class="inp" id="moiTitre" value="'+esc(CALC.moiTitre||'1e7')+'" oninput="calcMoi()"></div>'+
       '<div><label class="fl">'+T('Hedef MOI')+'</label>'+
       '<input class="inp" id="moiTarget" type="number" step="0.1" value="'+esc(CALC.moiTarget||'1')+'" oninput="calcMoi()"></div></div>';
    h+='<div><label class="fl">'+T('Transdükte edilecek hücre')+'</label>'+
       '<input class="inp" id="moiN" value="'+esc(CALC.moiN||'2e5')+'" oninput="calcMoi()"></div>';
  }
  h+='<div id="moiout" class="calcout"></div>';
  return h;
}
function calcMoi(){
  var o=$('moiout'); if(!o) return;
  var h='',w=[];
  if(CALC.moiMode!=='vol'){
    CALC.moiCells=gvs('moiCells'); CALC.moiPct=gvs('moiPct');
    CALC.moiVol=gvs('moiVol'); CALC.moiBg=gvs('moiBg');
    var cells=numLoose(CALC.moiCells,0), pct=numLoose(CALC.moiPct,0),
        vol=numLoose(CALC.moiVol,0), bg=numLoose(CALC.moiBg,0);
    var net=pct-bg;
    if(!(cells>0&&vol>0)){ o.innerHTML=''; return; }
    if(net<=0){
      o.innerHTML='<div class="note warn">'+T('Arka plan çıkarılınca pozitiflik sıfır ya da altına iniyor.')+'</div>';
      return;
    }
    var tu=cells*(net/100), titre=tu/(vol/1000);
    h+=kvr(T('Arka plan çıkarılmış pozitiflik'),'%'+num(net,3));
    h+=kvr(T('Transdüke hücre (TU)'),num(tu,3));
    h+=kvr(T('Titre'),num(titre,3)+' TU/mL',1);
    h+=kvr(T('Bu kuyudaki MOI'),num(tu/cells,3));
    if(pct>20) w.push(T('Pozitiflik %20 üstünde: bir hücreye birden çok partikül düşer ve titre olduğundan düşük çıkar. Daha seyreltik bir kuyu kullanın.'));
    if(net<1) w.push(T('Pozitiflik %1 altında: sayım hatası büyük, titre oynak olur.'));
    if(vol<1) w.push(T('1 µL altındaki hacimlerde pipetleme hatası doğrudan titreye yansır.'));
    if(bg>2) w.push(T('Arka plan %2 üstünde: virüssüz kontrolde bu kadar sinyal olmamalı, otofloresan ya da kapı eşiği şüpheli.'));
  } else {
    CALC.moiTitre=gvs('moiTitre'); CALC.moiTarget=gvs('moiTarget'); CALC.moiN=gvs('moiN');
    var ti=numLoose(CALC.moiTitre,0), mo=numLoose(CALC.moiTarget,0), n=numLoose(CALC.moiN,0);
    if(!(ti>0&&mo>0&&n>0)){ o.innerHTML=''; return; }
    var need=mo*n, mL=need/ti, uL=mL*1000;
    h+=kvr(T('Gereken TU'),num(need,3));
    h+=kvr(T('Virüs hacmi'),uL<1000?num(uL,3)+' µL':num(mL,3)+' mL',1);
    if(uL>500) w.push(T('Hacim büyük: besiyerinin önemli kısmı virüs stoğu olur. Derişikleştirmeyi ya da MOI\'yi düşürmeyi düşünün.'));
    if(mo>10) w.push(T('MOI 10 üstünde hücre hatlarında bile toksisite görülür; VSV-G zarfı yüksek dozda zarar verir.'));
    if(uL<0.5) w.push(T('Hacim 0,5 µL altında: önce ara seyreltme yapın.'));
  }
  o.innerHTML=h+w.map(function(x){ return '<div class="note warn sm">'+esc(x)+'</div>'; }).join('');
}

/* ==================================================================
   PLAKA HARİTASI — 96 / 384 kuyu
   Asıl işi: cihaz çıktısındaki kuyu adlarını örnek adına çevirmek.
   ================================================================== */
var PLATE={fmt:96, w:{}, sel:{}, name:'', id:null};
function plRows(){ return PLATE.fmt===384?16:8; }
function plCols(){ return PLATE.fmt===384?24:12; }
function plName(r,c){ return String.fromCharCode(65+r)+(c+1); }
/* A1, a01, A:1 gibi yazımları tek biçime indir */
function plNorm(s){
  var m=String(s||'').trim().toUpperCase().match(/^([A-P])\s*:?\s*0*(\d{1,2})$/);
  if(!m) return null;
  var c=parseInt(m[2],10);
  if(!(c>=1&&c<=24)) return null;        /* A0 ve A25 kuyu değil */
  return m[1]+c;
}
/* örnek adından kararlı renk */
function plHue(s){
  var h=0; s=String(s);
  for(var i=0;i<s.length;i++) h=(h*31+s.charCodeAt(i))>>>0;
  /* altın açı: birbirine yakın özetleri uzak renklere dağıtır,
     yoksa siRNA-1 ile siRNA-2 aynı tonu alıyor */
  return (h%360*137)%360;
}
/* kuyuya sığan kısaltma: sondaki rakam ayırt edici olduğu için korunur */
function plShort(v,n){
  v=String(v);
  if(v.length<=n) return v;
  var last=v[v.length-1];
  if(n>=2&&/[0-9]/.test(last)) return v.slice(0,n-1)+last;
  return v.slice(0,n);
}
function plAssigned(){
  var o=[],seen={};
  for(var k in PLATE.w){ var v=PLATE.w[k]; if(v&&!seen[v]){ seen[v]=1; o.push(v); } }
  return o.sort();
}
function plSelCount(){ var n=0; for(var k in PLATE.sel) if(PLATE.sel[k]) n++; return n; }
function plClearSel(){ PLATE.sel={}; }

function plToggle(id){ PLATE.sel[id]=!PLATE.sel[id]; renderPlate(); }
function plRow(r){
  var all=true,c;
  for(c=0;c<plCols();c++) if(!PLATE.sel[plName(r,c)]) { all=false; break; }
  for(c=0;c<plCols();c++) PLATE.sel[plName(r,c)]=!all;
  renderPlate();
}
function plCol(c){
  var all=true,r;
  for(r=0;r<plRows();r++) if(!PLATE.sel[plName(r,c)]) { all=false; break; }
  for(r=0;r<plRows();r++) PLATE.sel[plName(r,c)]=!all;
  renderPlate();
}
function plAssign(){
  var v=($('plName')?$('plName').value:'').trim();
  var n=plSelCount();
  if(!n){ toast(T('Önce kuyu seçin')); return; }
  for(var k in PLATE.sel) if(PLATE.sel[k]){ if(v) PLATE.w[k]=v; else delete PLATE.w[k]; }
  plClearSel();
  renderPlate();
  toast(v?(n+' '+T('kuyuya atandı')):(n+' '+T('kuyu boşaltıldı')));
}
function plFill(dir){
  /* seçili kuyulardaki adı satır ya da sütun boyunca yineler */
  var n=plSelCount();
  if(!n){ toast(T('Önce kuyu seçin')); return; }
  var R=plRows(),C=plCols(),r,c;
  if(dir==='right'){
    for(r=0;r<R;r++){
      var cur=null;
      for(c=0;c<C;c++){
        var id=plName(r,c);
        if(PLATE.sel[id]){ if(PLATE.w[id]) cur=PLATE.w[id]; else if(cur) PLATE.w[id]=cur; }
      }
    }
  } else {
    for(c=0;c<C;c++){
      var cur2=null;
      for(r=0;r<R;r++){
        var id2=plName(r,c);
        if(PLATE.sel[id2]){ if(PLATE.w[id2]) cur2=PLATE.w[id2]; else if(cur2) PLATE.w[id2]=cur2; }
      }
    }
  }
  plClearSel(); renderPlate();
}
function plReset(){
  if(!confirm(T('Plakadaki tüm atamalar silinsin mi?'))) return;
  PLATE.w={}; plClearSel(); renderPlate();
}

/* ---- qPCR tablosuna uygula ---- */
function plToQpcr(){
  if(!QP.rows.length){ toast(T('Önce qPCR tablosunu okuyun')); return; }
  var any=(QP.wells||[]).some(function(w){ return w!=null&&String(w).trim(); });
  if(!any){ toast(T('qPCR tablosunda kuyu sütunu yok')); return; }
  var hit=0,miss=0;
  QP.rows.forEach(function(r,i){
    var w=plNorm(QP.wells[i]);
    if(w&&PLATE.w[w]){ r.s=PLATE.w[w]; hit++; } else miss++;
  });
  if(!hit){ toast(T('Hiçbir kuyu eşleşmedi')); return; }
  QP.ref=[]; QP.cal='';
  var ts=qpTargets(qpGroup(QP.rows));
  ts.forEach(function(t){
    if(/^(gapdh|actb|b2m|hprt1?|rpl13a|tbp|ppia|18s|rn18s|ubc|sdha|ywhaz|pgk1)$/i.test(t.trim()))
      QP.ref.push(t);
  });
  var ss=qpSamples(qpGroup(QP.rows)).filter(function(s){ return !isNTC(s); });
  if(ss.length) QP.cal=ss[0];
  toast(hit+' '+T('kuyu eşleşti')+(miss?', '+miss+' '+T('eşleşmedi'):''));
  ANA='qpcr'; renderAna();
}

/* ---- kaydet / yükle ---- */
function plSave(){
  var nm=($('plTitle')?$('plTitle').value:'').trim()||T('adsız plaka');
  var rec={id:PLATE.id||uid(), at:Date.now(), kind:'plate', title:nm,
           fmt:PLATE.fmt, w:JSON.parse(JSON.stringify(PLATE.w))};
  PLATE.id=rec.id; PLATE.name=nm;
  Store.put('plates',rec).then(function(){ toast(T('Plaka kaydedildi')); renderPlate(); },
    function(){ toast(T('Kaydedilemedi')); });
}
function plLoadList(){
  Store.all('plates').then(function(all){
    all.sort(function(a,b){ return b.at-a.at; });
    var h=all.length?'':'<div class="note">'+T('Kayıtlı plaka yok.')+'</div>';
    all.forEach(function(p){
      h+='<div class="lanerow"><span>'+esc(p.title)+' <small>'+p.fmt+' '+T('kuyu')+' · '+
         dateStr(p.at)+'</small></span>'+
         '<button class="btn xs" onclick="plLoad(\''+p.id+'\')">'+T('aç')+'</button>'+
         '<button class="btn xs ghost" onclick="plDel(\''+p.id+'\')">×</button></div>';
    });
    openSheet('<h2>'+T('Kayıtlı plakalar')+'</h2>'+h);
  });
}
function plLoad(id){
  Store.get('plates',id).then(function(p){
    if(!p) return;
    PLATE.fmt=p.fmt; PLATE.w=p.w||{}; PLATE.id=p.id; PLATE.name=p.title;
    plClearSel(); closeSheet(); renderPlate();
  });
}
function plDel(id){
  Store.del('plates',id).then(function(){ plLoadList(); });
}

/* ---------------- plaka arayüzü ---------------- */
function renderPlate(){
  var el=anaTarget(); if(!el) return;
  var R=plRows(),C=plCols(),r,c;
  var h='<div style="padding:0 14px">';
  h+='<div class="row2"><div><label class="fl">'+T('Plaka adı')+'</label>'+
     '<input class="inp sm" id="plTitle" value="'+esc(PLATE.name)+'"></div>'+
     '<div><label class="fl">'+T('Biçim')+'</label>'+
     '<div class="seg xs">'+[96,384].map(function(f){
       return '<button class="'+(PLATE.fmt===f?'on':'')+'" onclick="plSetFmt('+f+')">'+f+'</button>';
     }).join('')+'</div></div></div>';

  /* ızgara */
  var cw=PLATE.fmt===384?15:26;
  h+='<div class="scrollx" style="margin-top:8px"><table class="plate" style="--cw:'+cw+'px">';
  h+='<tr><th></th>';
  for(c=0;c<C;c++) h+='<th class="ch" onclick="plCol('+c+')">'+(c+1)+'</th>';
  h+='</tr>';
  for(r=0;r<R;r++){
    h+='<tr><th class="rh" onclick="plRow('+r+')">'+String.fromCharCode(65+r)+'</th>';
    for(c=0;c<C;c++){
      var id=plName(r,c), v=PLATE.w[id], sel=PLATE.sel[id];
      var st=v?('background:hsl('+plHue(v)+',52%,30%);color:#eef'):'';
      h+='<td class="'+(sel?'sel':'')+'" style="'+st+'" onclick="plToggle(\''+id+'\')" '+
         'title="'+esc(id+(v?' · '+v:''))+'">'+(v?esc(plShort(v,PLATE.fmt===384?1:3)):'')+'</td>';
    }
    h+='</tr>';
  }
  h+='</table></div>';

  var n=plSelCount();
  h+='<div class="imgmeta">'+n+' '+T('kuyu seçili')+' · '+
     Object.keys(PLATE.w).length+' '+T('kuyu atanmış')+' · '+
     plAssigned().length+' '+T('örnek')+'</div>';

  h+='<div class="row2"><div><label class="fl">'+T('Örnek adı')+'</label>'+
     '<input class="inp" id="plName" placeholder="'+esc(T('boş bırakıp Ata = temizle'))+
     '" onkeydown="if(event.key===\'Enter\')plAssign()"></div>'+
     '<div><label class="fl">&nbsp;</label>'+
     '<button class="btn" onclick="plAssign()">'+T('Ata')+'</button></div></div>';

  h+='<div class="btnrow"><button class="btn sm ghost" onclick="plFill(\'right\')">'+T('sağa yay')+
     '</button><button class="btn sm ghost" onclick="plFill(\'down\')">'+T('aşağı yay')+
     '</button><button class="btn sm ghost" onclick="plClearSel();renderPlate()">'+T('seçimi bırak')+'</button></div>';

  if(plAssigned().length){
    h+='<div class="chips" style="margin-top:8px">'+plAssigned().map(function(s){
      return '<span class="chip" style="background:hsl('+plHue(s)+',52%,26%);border-color:transparent">'+
             esc(s)+'</span>';
    }).join('')+'</div>';
  }

  h+='<div class="btnrow"><button class="btn sm" onclick="plSave()">'+T('Kaydet')+
     '</button><button class="btn sm ghost" onclick="plLoadList()">'+T('Kayıtlılar')+
     '</button><button class="btn sm ghost" onclick="plReset()">'+T('Temizle')+'</button></div>';
  h+='<button class="btn sm" onclick="plToQpcr()">'+T('qPCR tablosundaki kuyulara uygula')+'</button>';
  h+='<div class="note sm">'+T('Cihaz çıktısında Well sütunu varsa örnek adlarını bu haritadan doldurur.')+'</div>';
  h+='<button class="btn sm ghost" onclick="plSampleMap()">'+T('Örnek harita')+'</button>';
  h+='</div>';
  el.innerHTML=h;
}
function plSetFmt(f){
  if(f===PLATE.fmt) return;
  if(Object.keys(PLATE.w).length&&!confirm(T('Biçim değişince atamalar silinir. Devam?'))) return;
  PLATE.fmt=f; PLATE.w={}; plClearSel(); renderPlate();
}
function plSampleMap(){
  PLATE.fmt=96; PLATE.w={}; plClearSel();
  PLATE.name=T('örnek plaka');
  var names=['Kontrol','siRNA-1','siRNA-2','NTC'];
  var targets=3;
  /* her örnek bir satır bloğu: 3 hedef × 3 teknik tekrar */
  names.forEach(function(nm,i){
    for(var t=0;t<targets;t++) for(var k=0;k<3;k++)
      PLATE.w[plName(i,t*3+k)]=nm;
  });
  renderPlate();
}

/* ==================================================================
   SANGER — .ab1 okuyucu ve indel ayrıştırması
   Yöntem: Brinkman ve ark. 2014, Nucleic Acids Res 42:e168 (TIDE)
   Düzenlenmiş kromatogram, kontrol kromatogramının kaydırılmış
   kopyalarının negatif olmayan ağırlıklı toplamı olarak çözülür.
   ================================================================== */

/* ---- ABIF (Applied Biosystems) dosya biçimi, big-endian ---- */
function abifParse(buf){
  var dv=new DataView(buf),u=new Uint8Array(buf);
  var sig=String.fromCharCode(u[0],u[1],u[2],u[3]);
  if(sig!=='ABIF') throw new Error(T('Bu bir .ab1 dosyası değil.'));
  /* kök dizin girdisi 26. bayttan başlar */
  var nEnt=dv.getInt32(18,false), dOff=dv.getInt32(26,false);
  if(!(nEnt>0&&dOff>0&&dOff<buf.byteLength)) throw new Error(T('.ab1 dizini okunamadı.'));
  var tags={};
  for(var i=0;i<nEnt;i++){
    var o=dOff+i*28;
    if(o+28>buf.byteLength) break;
    var name=String.fromCharCode(u[o],u[o+1],u[o+2],u[o+3]);
    var num=dv.getInt32(o+4,false);
    var et=dv.getInt16(o+8,false);
    var es=dv.getInt16(o+10,false);
    var ne=dv.getInt32(o+12,false);
    var ds=dv.getInt32(o+16,false);
    var off=ds<=4?(o+20):dv.getInt32(o+20,false);
    tags[name+num]={et:et,es:es,ne:ne,ds:ds,off:off};
  }
  var rd=function(k){
    var t=tags[k]; if(!t) return null;
    var out=[],j;
    if(t.et===2||t.et===18||t.et===19){            /* karakter dizisi */
      var s='',start=t.off,n=t.ne;
      if(t.et===18){ start=t.off+1; n=u[t.off]; }  /* pString: ilk bayt uzunluk */
      if(t.et===19) n=Math.max(0,t.ne-1);          /* cString: sondaki NUL */
      for(j=0;j<n;j++) s+=String.fromCharCode(u[start+j]);
      return s;
    }
    if(t.et===4){ for(j=0;j<t.ne;j++) out.push(dv.getInt16(t.off+j*2,false)); return out; }
    if(t.et===3){ for(j=0;j<t.ne;j++) out.push(dv.getUint16(t.off+j*2,false)); return out; }
    if(t.et===5){ for(j=0;j<t.ne;j++) out.push(dv.getInt32(t.off+j*4,false)); return out; }
    if(t.et===1){ for(j=0;j<t.ne;j++) out.push(u[t.off+j]); return out; }
    return null;
  };

  var order=(rd('FWO_1')||'GATC').replace(/[^GATC]/g,'');
  if(order.length!==4) order='GATC';
  var ch={};
  for(var k=0;k<4;k++){
    var d=rd('DATA'+(9+k));
    if(!d) throw new Error(T('.ab1 dosyasında izlerin işlenmiş hali (DATA9-12) yok.'));
    ch[order[k]]=d;
  }
  var seq=rd('PBAS2')||rd('PBAS1');
  var loc=rd('PLOC2')||rd('PLOC1');
  if(!seq||!loc) throw new Error(T('.ab1 dosyasında baz çağrıları ya da tepe konumları yok.'));
  seq=seq.toUpperCase().replace(/[^ACGTN]/g,'N');
  var n=Math.min(seq.length,loc.length);
  return {seq:seq.slice(0,n), loc:loc.slice(0,n), ch:ch, order:order,
          qual:rd('PCON2')||rd('PCON1')||null, name:rd('SMPL1')||''};
}

/* her çağrılan baz konumunda dört kanalın normalize genliği */
function abifAmp(A){
  var B='ACGT',n=A.seq.length,out=[],i,b;
  for(i=0;i<n;i++){
    var p=A.loc[i],v=[0,0,0,0],s=0;
    for(b=0;b<4;b++){
      var arr=A.ch[B[b]];
      var x=(arr&&p>=0&&p<arr.length)?Math.max(0,arr[p]):0;
      v[b]=x; s+=x;
    }
    if(s>0) for(b=0;b<4;b++) v[b]/=s;
    out.push({v:v,sum:s});
  }
  return out;
}

/* ---- guide'ı bul, kesim yerini çıkar ---- */
function revComp(s){
  var m={A:'T',C:'G',G:'C',T:'A',N:'N'};
  return s.split('').reverse().map(function(c){ return m[c]||'N'; }).join('');
}
function findGuide(seq,guide){
  var g=guide.toUpperCase().replace(/[^ACGT]/g,'');
  if(g.length<15) return null;
  var i=seq.indexOf(g);
  if(i>=0) return {at:i, strand:1, cut:i+g.length-3};
  var rc=revComp(g);
  i=seq.indexOf(rc);
  if(i>=0) return {at:i, strand:-1, cut:i+3};
  return null;
}

/* ---- iki izi hizala: kesim öncesinde en iyi örtüşmeyi veren kayma ---- */
function sgAlign(cAmp,eAmp,cCut,span,maxShift){
  var best=0,bestSc=-1;
  for(var d=-maxShift;d<=maxShift;d++){
    var sc=0,n=0;
    for(var i=cCut-span;i<cCut-5;i++){
      var j=i+d;
      if(i<0||j<0||i>=cAmp.length||j>=eAmp.length) continue;
      for(var b=0;b<4;b++) sc+=cAmp[i].v[b]*eAmp[j].v[b];
      n++;
    }
    if(n<20) continue;
    sc/=n;
    if(sc>bestSc){ bestSc=sc; best=d; }
  }
  return {shift:best, score:bestSc};
}

/* ---- negatif olmayan en küçük kareler (koordinat inişi) ---- */
function nnls(A,y,iter){
  var m=A.length,p=A[0].length,w=new Float64Array(p),i,j,k;
  var col2=new Float64Array(p);
  for(j=0;j<p;j++){ var s=0; for(i=0;i<m;i++) s+=A[i][j]*A[i][j]; col2[j]=s||1e-12; }
  var r=new Float64Array(m);
  for(i=0;i<m;i++) r[i]=y[i];
  for(k=0;k<(iter||200);k++){
    var moved=0;
    for(j=0;j<p;j++){
      var g=0;
      for(i=0;i<m;i++) g+=A[i][j]*r[i];
      var nw=w[j]+g/col2[j];
      if(nw<0) nw=0;
      var d=nw-w[j];
      if(Math.abs(d)>1e-10){
        for(i=0;i<m;i++) r[i]-=A[i][j]*d;
        w[j]=nw; moved=1;
      }
    }
    if(!moved) break;
  }
  var ssr=0,sst=0,my=0;
  for(i=0;i<m;i++) my+=y[i];
  my/=m;
  for(i=0;i<m;i++){ ssr+=r[i]*r[i]; sst+=(y[i]-my)*(y[i]-my); }
  return {w:w, r2:sst>0?1-ssr/sst:0};
}

/* ---- asıl ayrıştırma ---- */
function sgDecompose(ctrl,edit,guide,opt){
  opt=opt||{};
  var maxIndel=opt.maxIndel||10;
  var winStart=opt.winStart||10;    /* kesimden kaç baz sonra başlasın */
  var winLen=opt.winLen||70;
  var qcSpan=opt.qcSpan||60;

  var g=findGuide(ctrl.seq,guide);
  if(!g) throw new Error(T('Guide dizisi kontrol kromatogramında bulunamadı. Diziyi ya da yönünü kontrol edin.'));
  var cAmp=abifAmp(ctrl), eAmp=abifAmp(edit);
  var al=sgAlign(cAmp,eAmp,g.cut,qcSpan,20);
  if(al.score<0.5) throw new Error(T('İki kromatogram hizalanamadı. Aynı bölgeyi ve aynı primeri kullandığınızdan emin olun.'));

  var i0=g.cut+winStart, i1=Math.min(g.cut+winStart+winLen, ctrl.seq.length-maxIndel-2);
  if(i1-i0<25) throw new Error(T('Kesim sonrası dizi ayrıştırma için çok kısa. Daha uzun okuma ya da daha önce bağlanan bir primer gerekir.'));

  /* tasarım matrisi: her (konum, baz) bir denklem, her indel boyu bir bilinmeyen */
  var ks=[],k;
  for(k=-maxIndel;k<=maxIndel;k++) ks.push(k);
  var A=[],y=[],i,b;
  for(i=i0;i<i1;i++){
    var je=i+al.shift;
    if(je<0||je>=eAmp.length) continue;
    for(b=0;b<4;b++){
      var row=[];
      for(k=0;k<ks.length;k++){
        var ic=i-ks[k];
        row.push((ic>=0&&ic<cAmp.length)?cAmp[ic].v[b]:0);
      }
      A.push(row); y.push(eAmp[je].v[b]);
    }
  }
  if(A.length<60) throw new Error(T('Ayrıştırma için yeterli veri yok.'));
  var sol=nnls(A,y,300);

  var tot=0;
  for(k=0;k<ks.length;k++) tot+=sol.w[k];
  var spec=ks.map(function(kk,idx){
    return {k:kk, pct:tot>0?sol.w[idx]/tot*100:0};
  });
  var unmod=spec.find(function(x){ return x.k===0; });
  var eff=100-(unmod?unmod.pct:0);

  /* kesim öncesi kalite: orada indel 0 baskın olmalı */
  var A2=[],y2=[];
  for(i=Math.max(maxIndel+1,g.cut-qcSpan);i<g.cut-5;i++){
    var je2=i+al.shift;
    if(je2<0||je2>=eAmp.length) continue;
    for(b=0;b<4;b++){
      var row2=[];
      for(k=0;k<ks.length;k++){
        var ic2=i-ks[k];
        row2.push((ic2>=0&&ic2<cAmp.length)?cAmp[ic2].v[b]:0);
      }
      A2.push(row2); y2.push(eAmp[je2].v[b]);
    }
  }
  var pre=null;
  if(A2.length>=60){
    var s2=nnls(A2,y2,300),t2=0;
    for(k=0;k<ks.length;k++) t2+=s2.w[k];
    var u2=t2>0?s2.w[ks.indexOf(0)]/t2*100:0;
    pre={unmod:u2, r2:s2.r2};
  }

  return {guide:g, shift:al.shift, alignScore:al.score,
          spec:spec, eff:eff, r2:sol.r2, pre:pre,
          win:[i0,i1], nEq:A.length, maxIndel:maxIndel,
          cSeq:ctrl.seq, cAmp:cAmp, eAmp:eAmp};
}

/* ---------------- Sanger arayüzü ---------------- */
var SG={ctrl:null, edit:null, guide:'', res:null, err:'', busy:0,
        maxIndel:10, winStart:10, sample:false};

function renderSanger(){
  var el=anaTarget(); if(!el) return;
  var h='<div style="padding:0 14px">';
  h+='<div class="btnrow"><button class="btn sm ghost" onclick="sgSample()">'+T('Örnek veri')+
     '</button><button class="btn sm ghost" onclick="showLearn(\'sanger-tide\')">'+T('Nasıl çalışır?')+'</button></div>';
  h+='<div class="note sm">'+T('Aynı primerle okunmuş iki .ab1 gerekir: düzenlenmemiş kontrol ve düzenlenmiş örnek.')+'</div>';
  h+='<label class="fl">'+T('Kontrol (.ab1)')+'</label>'+
     '<input type="file" class="inp" accept=".ab1,.abi,.fsa" onchange="sgLoad(this,0)">';
  if(SG.ctrl) h+='<div class="imgmeta">'+esc(trunc(SG.ctrl.fname,24))+' · '+SG.ctrl.A.seq.length+' '+T('baz')+'</div>';
  h+='<label class="fl">'+T('Düzenlenmiş (.ab1)')+'</label>'+
     '<input type="file" class="inp" accept=".ab1,.abi,.fsa" onchange="sgLoad(this,1)">';
  if(SG.edit) h+='<div class="imgmeta">'+esc(trunc(SG.edit.fname,24))+' · '+SG.edit.A.seq.length+' '+T('baz')+
    (SG.sample?' <i class="tag warn">'+T('örnek veri')+'</i>':'')+'</div>';
  h+='<label class="fl">'+T('Guide dizisi (PAM\'siz, 20 nt)')+'</label>'+
     '<input class="inp" id="sgGuide" value="'+esc(SG.guide)+'" placeholder="GACCCCTCCACCCCGCCTCC" '+
     'oninput="SG.guide=this.value.toUpperCase();" onchange="sgRun()">';
  h+='<button class="btn" onclick="sgRun()">'+T('Ayrıştır')+'</button>';
  if(SG.busy) h+='<div class="note">'+T('okunuyor…')+'</div>';
  if(SG.err) h+='<div class="err">'+esc(SG.err)+'</div>';
  h+='<canvas id="sgCan" style="width:100%;border-radius:10px;margin-top:10px"></canvas>';
  h+='<div id="sgOut" class="calcout"></div></div>';
  el.innerHTML=h;
  if(SG.res){ sgChart(); showSg(); }
}
function sgLoad(inp,which){
  var f=inp&&inp.files&&inp.files[0]; if(!f) return;
  SG.busy++; SG.err=''; renderSanger();
  var r=new FileReader();
  r.onload=function(){
    try{
      var A=abifParse(r.result);
      var rec={fname:f.name, A:A};
      if(which) SG.edit=rec; else SG.ctrl=rec;
      SG.sample=false;
    }catch(e){ SG.err=f.name+': '+e.message; }
    SG.busy--; sgRun();
  };
  r.onerror=function(){ SG.busy--; SG.err=T('Dosya okunamadı'); renderSanger(); };
  r.readAsArrayBuffer(f);
}
function sgRun(){
  if(!SG.ctrl||!SG.edit||!SG.guide){ SG.res=null; renderSanger(); return; }
  try{
    SG.res=sgDecompose(SG.ctrl.A,SG.edit.A,SG.guide,
                       {maxIndel:SG.maxIndel, winStart:SG.winStart});
    SG.err='';
  }catch(e){ SG.res=null; SG.err=e.message; }
  renderSanger();
}
function showSg(){
  var el=$('sgOut'); if(!el||!SG.res) return;
  var R=SG.res,h='';
  h+='<div class="lanerow"><b>'+T('Düzenleme verimi')+'</b><span><b>%'+R.eff.toFixed(1)+'</b></span></div>';
  h+='<div class="lanerow"><span>R²</span><span>'+R.r2.toFixed(3)+'</span></div>';
  h+='<div class="lanerow"><span>'+T('Guide bulundu')+'</span><span>'+
     (R.guide.strand>0?T('ileri iplik'):T('geri iplik'))+' · '+T('kesim')+' '+R.guide.cut+'</span></div>';
  if(R.pre) h+='<div class="lanerow"><span>'+T('Kesim öncesi değişmemiş')+'</span><span>%'+
     R.pre.unmod.toFixed(1)+'</span></div>';

  var sig=R.spec.filter(function(x){ return x.pct>=1; })
                .sort(function(a,b){ return b.pct-a.pct; });
  h+='<div class="lanerow" style="margin-top:8px"><b>'+T('İndel dağılımı')+'</b><span>%1 '+T('üstü')+'</span></div>';
  sig.forEach(function(x){
    h+='<div class="lanerow"><span>'+(x.k===0?T('değişmemiş'):(x.k>0?'+'+x.k:String(x.k))+' nt')+
       '</span><span>%'+x.pct.toFixed(1)+'</span></div>';
  });

  var w=[];
  if(R.r2<0.9) w.push(T('R² 0,90 altında: ayrıştırma iyi oturmamış. Okuma kalitesi düşük olabilir ya da gerçek indeller aralığın dışında kalıyor olabilir.'));
  if(R.pre&&R.pre.unmod<95) w.push(T('Kesim öncesinde de sinyal karışık (%')+R.pre.unmod.toFixed(0)+
    T('). Bu bölge temiz olmalı; primer ya da hizalama sorunu olabilir.'));
  var edge=R.spec.filter(function(x){ return Math.abs(x.k)===R.maxIndel&&x.pct>2; });
  if(edge.length) w.push(T('Aralığın ucunda sinyal var: gerçek indeller ±')+R.maxIndel+
    T(' sınırından büyük olabilir. Aralığı genişletin.'));
  if(R.eff<5) w.push(T('Düzenleme verimi düşük. Kesim öncesi sinyal temizse sonuç gerçek, değilse ayrıştırma güvenilmez.'));
  w.forEach(function(x){ h+='<div class="note warn sm">'+esc(x)+'</div>'; });

  h+='<div class="row2"><div><label class="fl">'+T('En büyük indel')+'</label>'+
     '<input class="inp sm" type="number" min="3" max="30" value="'+SG.maxIndel+
     '" onchange="SG.maxIndel=+this.value||10;sgRun()"></div>'+
     '<div><label class="fl">'+T('Pencere başlangıcı')+'</label>'+
     '<input class="inp sm" type="number" min="0" max="40" value="'+SG.winStart+
     '" onchange="SG.winStart=+this.value||10;sgRun()"></div></div>';
  h+='<button class="btn sm ghost" onclick="sgToNote()">'+T('Deftere yaz')+'</button>';
  el.innerHTML=h;
}
function sgChart(){
  var c=$('sgCan'); if(!c||!SG.res) return;
  var R=SG.res,dpr=Math.min(window.devicePixelRatio||1,2.5);
  var cssW=c.clientWidth||340,cssH=190;
  c.width=Math.round(cssW*dpr); c.height=Math.round(cssH*dpr); c.style.height=cssH+'px';
  var x=c.getContext('2d');
  x.setTransform(dpr,0,0,dpr,0,0);
  x.clearRect(0,0,cssW,cssH);
  var L=30,Rm=8,Tm=10,Bm=28,w=cssW-L-Rm,h=cssH-Tm-Bm;
  var mx=0; R.spec.forEach(function(s){ if(s.pct>mx) mx=s.pct; });
  mx=Math.max(10,Math.ceil(mx/10)*10);
  x.strokeStyle='#232833'; x.lineWidth=1;
  for(var p=0;p<=mx;p+=mx/4){
    var gy=Tm+h-(p/mx)*h;
    x.beginPath(); x.moveTo(L,gy); x.lineTo(L+w,gy); x.stroke();
    x.fillStyle='#8b93a3'; x.font='9px -apple-system,system-ui,sans-serif'; x.textAlign='right';
    x.fillText(p.toFixed(0),L-4,gy+3);
  }
  var n=R.spec.length, bw=w/n;
  R.spec.forEach(function(s,i){
    var bx=L+i*bw, bh=(s.pct/mx)*h;
    x.fillStyle=s.k===0?'rgba(126,231,135,.75)':'rgba(110,170,240,.75)';
    x.fillRect(bx+bw*0.15,Tm+h-bh,bw*0.7,bh);
    if(s.k%5===0||s.pct>=5){
      x.fillStyle='#8b93a3'; x.textAlign='center'; x.font='8.5px -apple-system,system-ui,sans-serif';
      x.fillText(String(s.k),bx+bw/2,Tm+h+11);
    }
  });
  x.fillStyle='#aeb6c6'; x.textAlign='center'; x.font='10px -apple-system,system-ui,sans-serif';
  x.fillText(T('indel boyu (nt)'),L+w/2,cssH-4);
}
function sgToNote(){
  if(!SG.res) return;
  var R=SG.res,L=[];
  L.push(T('Kontrol')+': '+(SG.ctrl?SG.ctrl.fname:'—')+' · '+T('Düzenlenmiş')+': '+(SG.edit?SG.edit.fname:'—'));
  L.push(T('Guide')+': '+SG.guide+' ('+(R.guide.strand>0?T('ileri iplik'):T('geri iplik'))+')');
  if(SG.sample) L.push('⚠ '+T('ÖRNEK VERİ — uygulamanın ürettiği sentetik kromatogram, gerçek ölçüm değil.'));
  L.push('');
  L.push(T('Düzenleme verimi')+': %'+R.eff.toFixed(1)+'   R² '+R.r2.toFixed(3));
  if(R.pre) L.push(T('Kesim öncesi değişmemiş')+': %'+R.pre.unmod.toFixed(1));
  L.push('');
  L.push('## '+T('İndel dağılımı'));
  R.spec.filter(function(s){ return s.pct>=1; })
        .sort(function(a,b){ return b.pct-a.pct; })
        .forEach(function(s){
    L.push('- '+(s.k===0?T('değişmemiş'):(s.k>0?'+'+s.k:String(s.k))+' nt')+': %'+s.pct.toFixed(1));
  });
  var note={id:uid(), at:Date.now(), kind:'sanger',
            title:'Sanger · %'+R.eff.toFixed(0)+' · '+trunc(SG.guide,10), body:L.join('\n')};
  var c=$('sgCan');
  try{ if(c) note.img=c.toDataURL('image/jpeg',0.85); }catch(e){}
  Store.put('notes',note).then(function(){ toast(T('Deftere yazıldı')); repaintNotes(); },
    function(){ toast(T('Kaydedilemedi')); });
}

/* ==================================================================
   Sentetik .ab1 üreteci — örnek veri ve testler için.
   Gerçek ABIF baytı üretip kendi ayrıştırıcımızdan geçiriyoruz.
   ================================================================== */
function abifWrite(seq,loc,ch,order){
  var B=order||'GATC', n=seq.length, nT=ch[B[0]].length;
  var ents=[];
  var push=function(name,num,et,es,ne,bytes){ ents.push({name:name,num:num,et:et,es:es,ne:ne,b:bytes}); };
  /* izler */
  for(var k=0;k<4;k++){
    var arr=ch[B[k]], ab=new Uint8Array(arr.length*2), dvx=new DataView(ab.buffer);
    for(var i=0;i<arr.length;i++) dvx.setInt16(i*2,Math.max(-32768,Math.min(32767,Math.round(arr[i]))),false);
    push('DATA',9+k,4,2,arr.length,ab);
  }
  var fw=new Uint8Array(4);
  for(i=0;i<4;i++) fw[i]=B.charCodeAt(i);
  push('FWO_',1,2,1,4,fw);
  var pb=new Uint8Array(n);
  for(i=0;i<n;i++) pb[i]=seq.charCodeAt(i);
  push('PBAS',2,2,1,n,pb);
  var pl=new Uint8Array(n*2), dvl=new DataView(pl.buffer);
  for(i=0;i<n;i++) dvl.setInt16(i*2,loc[i],false);
  push('PLOC',2,4,2,n,pl);

  var hdr=128, off=hdr, offs=[];
  ents.forEach(function(e){
    if(e.b.length<=4){ offs.push(null); }
    else { offs.push(off); off+=e.b.length; if(off%2) off++; }
  });
  var dirOff=off, total=dirOff+ents.length*28;
  var buf=new ArrayBuffer(total), u=new Uint8Array(buf), dv=new DataView(buf);
  var putS=function(s,o){ for(var j=0;j<s.length;j++) u[o+j]=s.charCodeAt(j); };
  putS('ABIF',0); dv.setInt16(4,101,false);
  putS('tdir',6); dv.setInt32(10,1,false);
  dv.setInt16(14,1023,false); dv.setInt16(16,28,false);
  dv.setInt32(18,ents.length,false); dv.setInt32(22,ents.length*28,false);
  dv.setInt32(26,dirOff,false); dv.setInt32(30,0,false);
  ents.forEach(function(e,idx){
    var o=dirOff+idx*28;
    putS(e.name,o); dv.setInt32(o+4,e.num,false);
    dv.setInt16(o+8,e.et,false); dv.setInt16(o+10,e.es,false);
    dv.setInt32(o+12,e.ne,false); dv.setInt32(o+16,e.b.length,false);
    if(offs[idx]==null){ for(var j=0;j<e.b.length;j++) u[o+20+j]=e.b[j]; dv.setInt32(o+24,0,false); }
    else { dv.setInt32(o+20,offs[idx],false); dv.setInt32(o+24,0,false); u.set(e.b,offs[idx]); }
  });
  return buf;
}
/* karışımdan kromatogram kur: comps = [{seq, w}] */
function sgMakeTrace(comps,opt){
  opt=opt||{};
  var sp=opt.spacing||12, st=opt.start||40, sg=opt.sigma||3.2;
  var noise=opt.noise==null?0.012:opt.noise, r=opt.rng||rng(99), g=gaussOf(r);
  var n=Math.min.apply(null,comps.map(function(c){ return c.seq.length; }));
  var B='ACGT', amp=[],i,b,j;
  for(i=0;i<n;i++){
    var v=[0,0,0,0];
    comps.forEach(function(c){
      var k=B.indexOf(c.seq[i]);
      if(k>=0) v[k]+=c.w;
    });
    amp.push(v);
  }
  var nT=st+n*sp+st, ch={},loc=[],seq='';
  for(b=0;b<4;b++) ch[B[b]]=new Float64Array(nT);
  for(i=0;i<n;i++){
    var p=st+i*sp;
    loc.push(p);
    var best=0,bi=0;
    for(b=0;b<4;b++) if(amp[i][b]>best){ best=amp[i][b]; bi=b; }
    seq+=best>0?B[bi]:'N';
    for(b=0;b<4;b++){
      if(amp[i][b]<=0) continue;
      var a=amp[i][b]*1400;
      for(j=Math.max(0,p-sp);j<Math.min(nT,p+sp);j++){
        var d=(j-p)/sg;
        ch[B[b]][j]+=a*Math.exp(-0.5*d*d);
      }
    }
  }
  for(b=0;b<4;b++) for(j=0;j<nT;j++){
    ch[B[b]][j]+=Math.abs(g())*noise*1400+20;
  }
  /* ABIF kanal sırası GATC */
  var oc={G:ch.G,A:ch.A,T:ch.T,C:ch.C};
  return {buf:abifWrite(seq,loc,oc,'GATC'), seq:seq, n:n};
}
/* rastgele ama tekrarlanabilir dizi */
function sgRandSeq(n,seed){
  var r=rng(seed||4242),B='ACGT',s='';
  for(var i=0;i<n;i++) s+=B[(r()*4)|0];
  return s;
}
/* kontrol + verilen indel dağılımına sahip düzenlenmiş çift üret */
function sgMakePair(opt){
  opt=opt||{};
  var L=opt.len||400, guide=opt.guide, cutAt=opt.cutAt||160;
  var ctrl=sgRandSeq(L,opt.seed||4242);
  /* guide'ı kesim yerine göre yerleştir: kesim protospacer'ın 17. bazından sonra */
  if(!guide){
    var gs=cutAt-17;
    guide=ctrl.slice(gs,gs+20);
  }
  var spec=opt.spec||[{k:0,w:0.45},{k:-1,w:0.3},{k:1,w:0.15},{k:-5,w:0.1}];
  var comps=spec.map(function(s){
    var out=ctrl.slice(0,cutAt);
    for(var i=cutAt;i<L;i++){
      var ic=i-s.k;
      out+=(ic>=0&&ic<L)?ctrl[ic]:'A';
    }
    return {seq:out, w:s.w};
  });
  var c=sgMakeTrace([{seq:ctrl,w:1}],{rng:rng(11),noise:opt.noise});
  var e=sgMakeTrace(comps,{rng:rng(22),noise:opt.noise});
  return {ctrl:c, edit:e, guide:guide, spec:spec, cutAt:cutAt, ctrlSeq:ctrl};
}
function sgSample(){
  var pr=sgMakePair({});
  SG.ctrl={fname:'ornek_kontrol.ab1', A:abifParse(pr.ctrl.buf)};
  SG.edit={fname:'ornek_duzenlenmis.ab1', A:abifParse(pr.edit.buf)};
  SG.guide=pr.guide; SG.sample=true; SG.err='';
  sgRun();
  SG.sample=true;
  renderSanger();
}

/* ==================================================================
   ANALİZ sekmesi — flow / qPCR (sonra Sanger)
   Alt modüller #anaBody'ye yazar; #anaBody yoksa (doğrudan çağrı,
   testler) #p-flow'a düşerler.
   ================================================================== */
var ANATABS=[['flow','Flow'],['qpcr','qPCR'],['plate','Plaka'],['sanger','Sanger']];
var ANA='flow';
function anaTarget(){ return $('anaBody')||$('p-flow'); }
function renderAna(){
  var el=$('p-flow'); if(!el) return;
  el.innerHTML='<div class="seg sm" style="margin:0 14px 2px">'+
    ANATABS.map(function(t){
      return '<button class="'+(ANA===t[0]?'on':'')+'" onclick="setAna(\''+t[0]+'\')">'+
             T(t[1])+'</button>';
    }).join('')+'</div><div id="anaBody"></div>';
  if(ANA==='flow') renderFlow();
  else if(ANA==='plate') renderPlate();
  else if(ANA==='sanger') renderSanger();
  else renderQpcr();
}
function setAna(t){
  ANA=t;
  try{ localStorage.setItem('tezgah:ana',t); }catch(e){}
  renderAna();
}

/* ==================================================================
   ÖRNEK VERİ — modülleri denemek için üretilmiş, gerçek ölçüm değil.
   Tekrarlanabilir üreteç (mulberry32); sabit tohum, hep aynı dosya.
   ================================================================== */
var SAMPLE={img:'', flow:false};

function rng(seed){
  var a=seed>>>0;
  return function(){
    a=(a+0x6D2B79F5)|0;
    var t=Math.imul(a^(a>>>15),1|a);
    t=(t+Math.imul(t^(t>>>7),61|t))^t;
    return ((t^(t>>>14))>>>0)/4294967296;
  };
}
function gaussOf(r){
  return function(){ var u=0,v=0;
    while(!u)u=r(); while(!v)v=r();
    return Math.sqrt(-2*Math.log(u))*Math.cos(2*Math.PI*v); };
}
function sampleSet(t,name){
  imgSet({w:t.w,h:t.h,gray:t.gray,max:65535,bits:16,sat:0,linear:true});
  IMG.name=name; IMG.sample=true;      /* imgSet sıfırlar, sonra işaretle */
}