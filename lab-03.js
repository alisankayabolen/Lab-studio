
function calcTx(){
  var a=gv('txv'), n=gv('txn')||1, o=$('txout'); if(!o)return;
  if(!a){ o.innerHTML=''; return; }
  /* 6 kuyu (9,6 cm²) temel alınıp alana göre ölçeklenir */
  var k=a/9.6, x=function(v){ return v*k*n; };
  function fmt(v,u){ return (v<1?v.toFixed(2):v<10?v.toFixed(1):Math.round(v))+' '+u; }
  var h='<h3 class="sub">Lipofectamine 3000</h3>';
  h+=kvr('DNA',fmt(x(2.5),'µg'),1);
  h+=kvr('P3000',fmt(x(5),'µL')+' ('+T('2 µL/µg DNA')+')');
  h+=kvr('Lipofectamine 3000',fmt(x(3.75),'µL'));
  h+=kvr('Opti-MEM',fmt(x(125),'µL')+' × 2 '+T('tüp'));
  h+='<h3 class="sub">PEI (25 kDa, '+T('lineer')+')</h3>';
  h+=kvr('DNA',fmt(x(2.5),'µg'),1);
  h+=kvr('PEI (1 mg/mL)',fmt(x(2.5*3),'µL')+' — 3:1 (w/w)');
  h+=kvr(T('Serumsuz besiyeri'),fmt(x(100),'µL'));
  h+='<h3 class="sub">'+T('Kalsiyum fosfat')+'</h3>';
  h+=kvr('DNA',fmt(x(5),'µg'),1);
  h+=kvr(T('DNA + CaCl₂ hacmi'),fmt(x(100),'µL'));
  h+=kvr('2 M CaCl₂',fmt(x(12.5),'µL')+' · '+T('karışımda')+' 250 mM, '+T('son')+' 125 mM');
  h+=kvr('2× HBS',fmt(x(100),'µL')+' · '+T('damla damla, hava kabarcıklı'));
  h+='<div class="note sm">'+T('Alan oranına göre 6 kuyudan ölçeklendi. Lipofectamine ve PEI oranları üreticinin genel önerisidir; hücre hattına göre 1:2–1:4 aralığında optimize edin.')+'</div>';
  o.innerHTML=h;
}
var BUFS=[
 ['50× TAE',1000,[['Tris baz','242 g'],['Asetik asit (buz)','57,1 mL'],['0,5 M EDTA pH 8,0','100 mL']],'1× = 40 mM Tris, 20 mM asetat, 1 mM EDTA'],
 ['10× TBE',1000,[['Tris baz','108 g'],['Borik asit','55 g'],['0,5 M EDTA pH 8,0','40 mL']],'1× = 89 mM Tris-borat, 2 mM EDTA'],
 ['10× PBS',1000,[['NaCl','80 g'],['KCl','2 g'],['Na₂HPO₄','14,4 g'],['KH₂PO₄','2,4 g']],'1× pH 7,4'],
 ['10× TBS',1000,[['Tris baz','24,2 g'],['NaCl','80 g']],'pH 7,6\'ya HCl ile ayarlayın'],
 ['RIPA',100,[['1 M Tris pH 8,0','5 mL'],['5 M NaCl','3 mL'],['NP-40','1 mL'],['Na-deoksikolat','0,5 g'],['10% SDS','1 mL']],'Kullanmadan önce proteaz inhibitörü ekleyin'],
 ['4× Laemmli',10,[['1 M Tris pH 6,8','2,4 mL'],['SDS','0,8 g'],['Gliserol','4 mL'],['0,1% bromfenol mavisi','0,4 mL'],['β-merkaptoetanol','0,4 mL']],'Kullanırken 1×\'e seyreltin, 95 °C 5 dk'],
 ['10× SDS-PAGE yürütme',1000,[['Tris baz','30,3 g'],['Glisin','144 g'],['SDS','10 g']],'pH ayarlamayın'],
 ['10× transfer (yaş)',1000,[['Tris baz','30,3 g'],['Glisin','144 g']],'1×: 100 mL 10× + 200 mL metanol + 700 mL su'],
 ['SOC',100,[['Tripton','2 g'],['Maya özütü','0,5 g'],['NaCl','0,05 g'],['1 M MgCl₂','1 mL'],['1 M MgSO₄','1 mL'],['1 M glukoz','2 mL']],'Mg ve glukozu otoklavdan sonra ekleyin']
];
function calcBuf(){
  var v=gv('bv'), o=$('bout'); if(!o)return;
  if(!v){ o.innerHTML=''; return; }
  var h='';
  BUFS.forEach(function(b){
    var k=v/b[1];
    h+='<h3 class="sub">'+T(b[0])+' <span style="font-weight:400;color:var(--fg3)">— '+num(v)+' mL</span></h3>';
    b[2].forEach(function(r){
      h+=kvr(T(r[0]),scaleAmt(r[1],k));
    });
    if(b[3]) h+='<div class="note sm">'+T(b[3])+'</div>';
  });
  o.innerHTML=h+'<div class="note sm">'+T('Hepsi suyla tamamlanır. Reçeteler standart laboratuvar tarifleridir.')+'</div>';
}
/* "242 g" → ölçeklenmiş, birimi korur */
function scaleAmt(s,k){
  var m=String(s).match(/^([\d.,]+)\s*(.*)$/);
  if(!m) return s;
  var v=parseFloat(m[1].replace(',','.'))*k, u=m[2];
  var out=v>=100?Math.round(v):v>=10?v.toFixed(1):v>=1?v.toFixed(2):v.toFixed(3);
  return String(+out).replace('.',LANG==='en'?'.':',')+(u?' '+u:'');
}

/* ==================================================================
   DEFTER
   Yazılı kayıt ve fotoğraf. Patent ya da denetim geçerliliği olan
   bir ELN değil — bunu açıkça söylüyoruz.
   ================================================================== */
var NOTES=[], NQ='';
function loadNotes(){
  return Store.all('notes').then(function(a){
    NOTES=a.sort(function(x,y){return (y.at||0)-(x.at||0);});
  });
}
function renderNotes(){
  var el=$('p-note'); if(!el) return;
  if(!el._painted){ el.innerHTML=notesHTML(); el._painted=1; }   /* anında bir şey görünsün */
  loadNotes().then(function(){ el.innerHTML=notesHTML(); bindNoteSearch(); });
}
function bindNoteSearch(){
  var qe=$('nq');
  if(qe) qe.addEventListener('input',function(){ NQ=this.value;
    var el=$('p-note'); if(el){ el.innerHTML=notesHTML(); bindNoteSearch(); }
    var e2=$('nq'); if(e2){ e2.focus(); e2.setSelectionRange(e2.value.length,e2.value.length); } });
}
function notesHTML(){
  {
    var q=NQ.toLowerCase().trim();
    var ns=NOTES.filter(function(n){
      return !q||((n.title||'')+' '+(n.body||'')).toLowerCase().indexOf(q)>=0; });
    var h='<div style="padding:10px 14px 0"><input class="inp" id="nq" value="'+esc(NQ)+
      '" placeholder="'+T('defterde ara')+'" style="font-family:inherit;font-size:13px"></div>';
    h+='<div style="padding:0 14px"><button class="btn" onclick="newNote()">'+
       T('Yeni kayıt')+'</button></div>';
    h+='<div class="list" style="padding-top:12px">';
    if(!ns.length) h+='<div class="empty">'+(q?T('Eşleşen kayıt yok.')
      :T('Defter boş. Bir protokolü çalıştırdığınızda da buraya kayıt düşer.'))+'</div>';
    ns.forEach(function(n){
      h+='<div class="row" onclick="showNote(\''+n.id+'\')"><div class="main">'+
         '<div class="nm">'+esc(n.title||T('başlıksız'))+(n.img?' 📷':'')+'</div>'+
         '<div class="meta">'+esc(trunc(String(n.body||'').replace(/\n+/g,' ').trim(),60))+'</div></div>'+
         '<div class="rt">'+dateStr(n.at)+'</div></div>';
    });
    h+='</div>';
    h+='<div class="note" style="padding:0 16px 30px">'+
       T('Bu bir kişisel tezgâh defteri; patent ya da denetim için geçerli bir elektronik defter (ELN) değil. Kurumunuzun defteri yerine geçmez.')+'</div>';
    return h;
  }
}
var NE=null;
function newNote(){ NE={id:uid(), at:Date.now(), title:'', body:'', kind:'note'};
                    navTo('editNote',[]); editNote(); }
function showNote(id){
  var n=null;
  for(var i=0;i<NOTES.length;i++) if(NOTES[i].id===id) n=NOTES[i];
  if(!n){ sheetError(T('Kayıt bulunamadı.')); return; }
  NE=JSON.parse(JSON.stringify(n));
  navTo('editNote',[]); editNote();
}
function editNote(){
  if(!NE){ sheetError(T('Kayıt yok.')); return; }
  var h='<h2>'+(NE.title?esc(NE.title):T('Defter kaydı'))+'</h2>';
  h+='<div class="note" style="margin-top:2px">'+new Date(NE.at).toLocaleString(LANG==='en'?'en-GB':'tr-TR')+
     (NE.kind==='run'?' · '+T('protokol çalıştırması'):'')+'</div>';
  h+='<label class="fl">'+T('Başlık')+'</label>'+
     '<input class="inp" id="neT" style="font-family:inherit;font-size:14px" value="'+esc(NE.title||'')+'">';
  h+='<label class="fl">'+T('Metin')+'</label>'+
     '<textarea class="inp" id="neB" style="height:180px;font-family:inherit">'+esc(NE.body||'')+'</textarea>';
  h+='<label class="fl">'+T('Fotoğraf')+'</label>'+
     '<input type="file" class="inp" id="neImg" accept="image/*" onchange="noteImg(this)">';
  if(NE.img) h+='<img src="'+NE.img+'" style="width:100%;border-radius:11px;margin-top:8px">'+
     '<button class="btn sec" onclick="delete NE.img;editNoteInPlace()">'+T('Fotoğrafı kaldır')+'</button>';
  h+='<button class="btn" onclick="saveNote()">'+T('Kaydet')+'</button>';
  if(!NE.isNew) h+='<button class="btn dng" onclick="delNote()">'+T('Sil')+'</button>';
  openSheet(h);
}
function editNoteInPlace(){
  noteRead(); editNote();
  if(NAVST.length&&NAVST[NAVST.length-1].f==='editNote') NAVST.pop();
}
function noteRead(){
  if(!NE) return;
  var t=$('neT'), b=$('neB');
  if(t) NE.title=t.value; if(b) NE.body=b.value;
}
/* fotoğrafı 1400 px uzun kenara indirip JPEG'e çevir — tarayıcı deposu dar */
function noteImg(inp){
  var f=inp&&inp.files&&inp.files[0]; if(!f) return;
  noteRead();
  var r=new FileReader();
  r.onload=function(){
    var im=new Image();
    im.onload=function(){
      var mx=1400, k=Math.min(1,mx/Math.max(im.width,im.height));
      var c=document.createElement('canvas');
      c.width=Math.round(im.width*k); c.height=Math.round(im.height*k);
      c.getContext('2d').drawImage(im,0,0,c.width,c.height);
      NE.img=c.toDataURL('image/jpeg',0.82);
      editNoteInPlace();
    };
    im.onerror=function(){ toast(T('Görüntü okunamadı')); };
    im.src=r.result;
  };
  r.readAsDataURL(f);
}
function saveNote(){
  noteRead();
  if(!NE.title&&!NE.body&&!NE.img){ toast(T('Boş kayıt kaydedilmez')); return; }
  delete NE.isNew;
  Store.put('notes',NE).then(function(){
    NE=null; navReset(); closeSheet(); repaintNotes(); toast(T('Kaydedildi'));
  },function(){ toast(T('Kaydedilemedi — yer dolmuş olabilir')); });
}
function delNote(){
  if(!NE) return;
  Store.del('notes',NE.id).then(function(){
    NE=null; navReset(); closeSheet(); repaintNotes(); toast(T('Silindi'));
  });
}

/* ==================================================================
   HENÜZ GELMEYENLER
   ================================================================== */
function soonPane(el,title,lines){
  if(!el) return;
  el.innerHTML='<div class="empty"><div style="font-size:15px;color:var(--fg2);margin-bottom:10px">'+
    esc(title)+'</div>'+lines.map(function(l){return '<div style="margin-bottom:6px">'+esc(l)+'</div>';})
    .join('')+'<div style="margin-top:16px;font-size:11.5px">'+T('Yapım aşamasında.')+'</div></div>';
}

function repaintNotes(){ var el=$('p-note'); if(el) el._painted=0; renderNotes(); }

/* ==================================================================
   GÖRÜNTÜ — ortak altyapı
   Telefon fotoğrafı gamma, HDR ve 8 bit JPEG'dir; nicel ölçüm için
   doğrusal değildir. Cihazın kendi TIFF'ini okuyabilelim diye basit
   bir TIFF çözücü var: 8/16 bit, sıkıştırmasız ve LZW.
   ================================================================== */
var IMG={mode:'colony', name:'', w:0, h:0, gray:null, max:255, bits:8,
         sat:0, linear:false, err:'', busy:false};

/* ---------- küçük TIFF çözücü ---------- */
function tiffDecode(buf){
  var d=new DataView(buf), le;
  var m=d.getUint16(0,false);
  if(m===0x4949) le=true; else if(m===0x4D4D) le=false; else return null;
  if(d.getUint16(2,le)!==42) return null;
  var ifd=d.getUint32(4,le), n=d.getUint16(ifd,le), t={};
  var SZ={1:1,2:1,3:2,4:4,5:8,6:1,7:1,8:2,9:4,10:8,11:4,12:8};
  for(var i=0;i<n;i++){
    var o=ifd+2+i*12, tag=d.getUint16(o,le), typ=d.getUint16(o+2,le), cnt=d.getUint32(o+4,le);
    var bytes=(SZ[typ]||1)*cnt, vo=bytes<=4?o+8:d.getUint32(o+8,le), v=[];
    for(var j=0;j<cnt&&j<4096;j++){
      var p=vo+j*(SZ[typ]||1);
      if(p+ (SZ[typ]||1) > buf.byteLength) break;
      v.push(typ===3?d.getUint16(p,le):typ===4?d.getUint32(p,le):
             typ===1||typ===6||typ===7?d.getUint8(p):
             typ===5?d.getUint32(p,le)/Math.max(1,d.getUint32(p+4,le)):d.getUint8(p));
    }
    t[tag]=v;
  }
  var W=t[256]&&t[256][0], H=t[257]&&t[257][0];
  var bps=(t[258]&&t[258][0])||8, comp=(t[259]&&t[259][0])||1;
  var photo=(t[262]&&t[262][0]);
  var spp=(t[277]&&t[277][0])||1;
  var offs=t[273]||[], cnts=t[279]||[], rps=(t[278]&&t[278][0])||H;
  if(!W||!H||!offs.length) return null;
  if(comp!==1&&comp!==5) return {err:'compression '+comp};
  if(bps!==8&&bps!==16) return {err:'bits '+bps};
  var raw;
  if(comp===1){
    raw=new Uint8Array(buf, offs[0], Math.min(buf.byteLength-offs[0], W*H*spp*(bps/8)));
    if(offs.length>1){                       /* çok şeritli */
      raw=new Uint8Array(W*H*spp*(bps/8)); var at=0;
      for(var s=0;s<offs.length;s++){
        var len=cnts[s]||(W*rps*spp*(bps/8));
        raw.set(new Uint8Array(buf,offs[s],Math.min(len,buf.byteLength-offs[s])),at); at+=len;
      }
    }
  } else {
    var parts=[], tot=0;
    for(var s2=0;s2<offs.length;s2++){
      var u=lzwDecode(new Uint8Array(buf,offs[s2],cnts[s2]));
      parts.push(u); tot+=u.length;
    }
    raw=new Uint8Array(tot); var k=0;
    parts.forEach(function(u){ raw.set(u,k); k+=u.length; });
  }
  /* gri tonlamaya indir */
  var N=W*H, g=new Float32Array(N), mx=bps===16?65535:255, pmax=0, satN=0;
  for(var q=0;q<N;q++){
    var val;
    if(bps===16){
      var b0=raw[(q*spp)*2], b1=raw[(q*spp)*2+1];
      val=le?(b0|(b1<<8)):((b0<<8)|b1);
    } else val=raw[q*spp];
    if(spp>=3&&bps===8) val=0.299*raw[q*spp]+0.587*raw[q*spp+1]+0.114*raw[q*spp+2];
    if(photo===0) val=mx-val;             /* WhiteIsZero */
    g[q]=val; if(val>pmax) pmax=val;
    if(val>=mx-1) satN++;
  }
  return {w:W,h:H,gray:g,max:mx,bits:bps,sat:satN/N,linear:true};
}
/* TIFF LZW (kod uzunluğu değişken, erken değişim) */
function lzwDecode(u8){
  var out=[], dict=[], i, bitLen=9, bitPos=0, prev=null;
  function reset(){ dict=[]; for(i=0;i<256;i++) dict[i]=[i]; dict[256]=null; dict[257]=null;
                    dict.length=258; bitLen=9; prev=null; }
  function read(){
    var v=0;
    for(var b=0;b<bitLen;b++){
      var byteI=bitPos>>3, bit=7-(bitPos&7);
      if(byteI>=u8.length) return 257;
      v=(v<<1)|((u8[byteI]>>bit)&1); bitPos++;
    }
    return v;
  }
  reset();
  for(;;){
    var code=read();
    if(code===257) break;
    if(code===256){ reset(); continue; }
    var entry;
    if(code<dict.length&&dict[code]) entry=dict[code];
    else if(prev) entry=prev.concat([prev[0]]);
    else break;
    for(i=0;i<entry.length;i++) out.push(entry[i]);
    if(prev) dict.push(prev.concat([entry[0]]));
    prev=entry;
    if(dict.length+1>=(1<<bitLen)&&bitLen<12) bitLen++;
  }
  return new Uint8Array(out);
}
/* ---------- görüntü yükleme ---------- */
function imgLoad(inp,then){
  var f=inp&&inp.files&&inp.files[0]; if(!f) return;
  IMG.err=''; IMG.busy=true; IMG.name=f.name; renderImg();
  var isTiff=/\.tiff?$/i.test(f.name)||f.type==='image/tiff';
  var r=new FileReader();
  r.onerror=function(){ IMG.busy=false; IMG.err=T('Dosya okunamadı'); renderImg(); };
  if(isTiff){
    r.onload=function(){
      var t;
      try{ t=tiffDecode(r.result); }catch(e){ t={err:e.message}; }
      IMG.busy=false;
      if(!t||t.err){
        IMG.err=T('Bu TIFF okunamadı')+(t&&t.err?' ('+t.err+')':'')+'. '+
                T('Sıkıştırmasız ya da LZW, 8/16 bit tek kanallı TIFF destekleniyor.');
        renderImg(); return;
      }
      imgSet(t); if(then) then();
    };
    r.readAsArrayBuffer(f);
  } else {
    r.onload=function(){
      var im=new Image();
      im.onload=function(){
        var mx=1600, k=Math.min(1,mx/Math.max(im.width,im.height));
        var w=Math.max(1,Math.round(im.width*k)), h=Math.max(1,Math.round(im.height*k));
        var c=document.createElement('canvas'); c.width=w; c.height=h;
        var cx=c.getContext('2d',{willReadFrequently:true});
        cx.drawImage(im,0,0,w,h);
        var id=cx.getImageData(0,0,w,h).data, N=w*h, g=new Float32Array(N), satN=0;
        for(var q=0;q<N;q++){
          var v=0.299*id[q*4]+0.587*id[q*4+1]+0.114*id[q*4+2];
          g[q]=v; if(v>=254) satN++;
        }
        IMG.busy=false;
        imgSet({w:w,h:h,gray:g,max:255,bits:8,sat:satN/N,linear:false});
        if(then) then();
      };
      im.onerror=function(){ IMG.busy=false; IMG.err=T('Görüntü çözülemedi'); renderImg(); };
      im.src=r.result;
    };
    r.readAsDataURL(f);
  }
}
function imgSet(t){
  IMG.w=t.w; IMG.h=t.h; IMG.gray=t.gray; IMG.max=t.max; IMG.bits=t.bits;
  IMG.sat=t.sat; IMG.linear=t.linear; IMG.sample=false;
  COL.res=null; GEL.res=null; FLU.res=null; GEL.box=null;
  renderImg();
}
/* ---------- ortak görüntü işleme ---------- */
/* kutu bulanıklaştırma — ayrık, O(N) */
function boxBlur(src,w,h,r){
  if(r<1) return src.slice ? src.slice() : new Float32Array(src);
  var tmp=new Float32Array(w*h), out=new Float32Array(w*h), x,y,i,acc,d=2*r+1;
  for(y=0;y<h;y++){
    acc=0;
    for(i=-r;i<=r;i++) acc+=src[y*w+Math.min(w-1,Math.max(0,i))];
    for(x=0;x<w;x++){
      tmp[y*w+x]=acc/d;
      acc-=src[y*w+Math.min(w-1,Math.max(0,x-r))];
      acc+=src[y*w+Math.min(w-1,Math.max(0,x+r+1))];
    }
  }
  for(x=0;x<w;x++){
    acc=0;
    for(i=-r;i<=r;i++) acc+=tmp[Math.min(h-1,Math.max(0,i))*w+x];
    for(y=0;y<h;y++){
      out[y*w+x]=acc/d;
      acc-=tmp[Math.min(h-1,Math.max(0,y-r))*w+x];
      acc+=tmp[Math.min(h-1,Math.max(0,y+r+1))*w+x];
    }
  }
  return out;
}
/* arka plan düzleştirme: geniş bulanıklığı çıkar (rolling-ball yaklaşımı) */
function flatten(g,w,h,r){
  var bg=boxBlur(g,w,h,r), out=new Float32Array(w*h);
  for(var i=0;i<w*h;i++) out[i]=g[i]-bg[i];
  return out;
}
/* Otsu eşiği — 256 kutuluk histogram üstünden */
function otsu(g,n,lo,hi){
  var H=new Float64Array(256), i, N=0;
  var span=Math.max(1e-9,hi-lo);
  for(i=0;i<n;i++){
    var b=Math.round((g[i]-lo)/span*255);
    if(b<0)b=0; if(b>255)b=255;
    H[b]++; N++;
  }
  var sum=0; for(i=0;i<256;i++) sum+=i*H[i];
  var sumB=0,wB=0,best=-1,t0=128,t1=128;
  for(i=0;i<256;i++){
    wB+=H[i]; if(!wB) continue;
    var wF=N-wB; if(!wF) break;
    sumB+=i*H[i];
    var mB=sumB/wB, mF=(sum-sumB)/wF, v=wB*wF*(mB-mF)*(mB-mF);
    /* eşit varyanslı bir plato olabilir; ortasını al, yoksa eşik
       arka plan tepesine yapışır ve gürültüyü içine katar */
    if(v>best){ best=v; t0=t1=i; }
    else if(v===best) t1=i;
  }
  return lo+((t0+t1)/2)/255*span;
}
/* bağlı bileşenler (4-komşu, yığınla) */
function components(mask,w,h,minA,maxA){
  var lab=new Int32Array(w*h), out=[], id=0, stack=new Int32Array(w*h);
  for(var s=0;s<w*h;s++){
    if(!mask[s]||lab[s]) continue;
    id++; var top=0, n=0, sx=0, sy=0, x0=1e9,y0=1e9,x1=-1,y1=-1;
    stack[top++]=s; lab[s]=id;
    while(top){
      var p=stack[--top], px=p%w, py=(p-px)/w;
      n++; sx+=px; sy+=py;
      if(px<x0)x0=px; if(px>x1)x1=px; if(py<y0)y0=py; if(py>y1)y1=py;
      if(px>0&&mask[p-1]&&!lab[p-1]){lab[p-1]=id;stack[top++]=p-1;}
      if(px<w-1&&mask[p+1]&&!lab[p+1]){lab[p+1]=id;stack[top++]=p+1;}
      if(py>0&&mask[p-w]&&!lab[p-w]){lab[p-w]=id;stack[top++]=p-w;}
      if(py<h-1&&mask[p+w]&&!lab[p+w]){lab[p+w]=id;stack[top++]=p+w;}
    }
    if(n<minA||(maxA&&n>maxA)) continue;
    var bw=x1-x0+1, bh=y1-y0+1;
    out.push({n:n, cx:sx/n, cy:sy/n, w:bw, h:bh,
              fill:n/Math.max(1,bw*bh), ar:Math.max(bw,bh)/Math.max(1,Math.min(bw,bh))});
  }
  return out;
}

/* ==================================================================
   GÖRÜNTÜ — arayüz ve koloni/hücre sayımı
   ================================================================== */
var COL={inv:true, bgR:40, thOff:0, minA:8, split:true, res:null, add:[], off:{}};
var IMGTABS=[['colony','koloni / hücre'],['gel','jel yoğunluğu'],['flu','floresan']];
function renderImg(){
  var el=$('p-img'); if(!el) return;
  var h='<div class="seg sm">'+IMGTABS.map(function(x){
      return '<button class="'+(IMG.mode===x[0]?'on':'')+'" onclick="IMG.mode=\''+x[0]+
        '\';renderImg()">'+T(x[1])+'</button>';}).join('')+'</div>';
  h+='<div style="padding:0 14px">';
  h+='<input type="file" class="inp" id="imFile" accept="image/*,.tif,.tiff" '+
     'onchange="imgLoad(this,'+(IMG.mode==='colony'?'runColony':IMG.mode==='gel'?'null':'runFlu')+')">';
  if(IMG.busy) h+='<div class="note">'+T('okunuyor…')+'</div>';
  if(IMG.err) h+='<div class="err">'+IMG.err+'</div>';
  h+='<div class="btnrow"><button class="btn sm ghost" onclick="sampleImg()">'+T('Örnek görüntü yükle')+
     '</button><button class="btn sm ghost" onclick="showLearn(LEARNSETS[IMG.mode][0])">'+T('Nasıl çalışır?')+'</button></div>';
  if(!IMG.gray){
    h+='<div class="note">'+T('Fotoğraf çekin ya da dosya seçin. Cihazınızın kendi TIFF dosyasını da okuyabilir — nicel ölçüm için onu tercih edin.')+'</div>';
    h+='<div class="note sm">'+T('Sekmeye uygun örnek görüntü üretilir: koloni plakası, agaroz jel ya da floresan + toplam kanal çifti. Denemek ve ayarları görmek için.')+'</div>';
    h+=imgWhyNote();
    h+='</div>';
    el.innerHTML=h; return;
  }
  h+='<div class="imgmeta">'+esc(trunc(IMG.name,26))+' · '+IMG.w+'×'+IMG.h+' · '+IMG.bits+' bit'+
     (IMG.linear?' <i class="tag ok">'+T('doğrusal')+'</i>'
                :' <i class="tag warn">'+T('doğrusal değil')+'</i>')+
     (IMG.sat>0.002?' <i class="tag bad">'+T('doygun')+' %'+(IMG.sat*100).toFixed(1)+'</i>':'')+
     (IMG.sample?' <i class="tag warn">'+T('örnek veri')+'</i>':'')+'</div>';
  h+='<canvas id="imCan" style="width:100%;border-radius:10px;margin-top:8px;touch-action:none"></canvas>';
  h+='<div id="imCtl"></div><div id="imOut" class="calcout"></div>';
  h+='</div>';
  el.innerHTML=h;
  drawImg();
  ctlFor(IMG.mode);
  if(IMG.mode==='colony'&&COL.res) showColony();
  if(IMG.mode==='gel'&&GEL.res) showGel();
  if(IMG.mode==='flu'&&FLU.res) showFlu();
}
function imgWhyNote(){
  return '<div class="note sm">'+
    T('Telefon fotoğrafına gamma, HDR ve otomatik pozlama uygulanır; piksel değeri ışık şiddetiyle doğrusal değildir. Sayım ve yüzde gibi oranlar buna dayanıklıdır, bant yoğunluğu değildir. Jel/blot nicelemesi için görüntüleme cihazının 16 bit TIFF\'ini okutun.')+'</div>';
}
/* ---------- çizim ---------- */
function drawImg(){
  var c=$('imCan'); if(!c||!IMG.gray) return;
  var w=IMG.w, h=IMG.h;
  c.width=w; c.height=h;
  var cx=c.getContext('2d'), id=cx.createImageData(w,h), d=id.data;
  var lo=1e18, hi=-1e18, i;
  for(i=0;i<w*h;i++){ var v=IMG.gray[i]; if(v<lo)lo=v; if(v>hi)hi=v; }
  var sp=Math.max(1e-9,hi-lo);
  for(i=0;i<w*h;i++){
    var g=Math.round((IMG.gray[i]-lo)/sp*255);
    d[i*4]=d[i*4+1]=d[i*4+2]=g; d[i*4+3]=255;
  }
  cx.putImageData(id,0,0);
  if(IMG.mode==='colony'&&COL.res) overlayColony(cx);
  if(IMG.mode==='gel') overlayGel(cx);
  if(IMG.mode==='flu'&&FLU.res) overlayFlu(cx);
  bindCanvas(c);
}
function canvasXY(c,ev){
  var r=c.getBoundingClientRect();
  var t=(ev.touches&&ev.touches[0])||ev;
  return {x:(t.clientX-r.left)/r.width*IMG.w, y:(t.clientY-r.top)/r.height*IMG.h};
}
function bindCanvas(c){
  if(c._bound) return; c._bound=1;
  c.addEventListener('pointerdown',function(e){
    e.preventDefault();
    var p=canvasXY(c,e);
    if(IMG.mode==='colony') colonyTap(p);
    else if(IMG.mode==='gel') gelDown(p,c);
  });
}
/* ---------- koloni sayımı ---------- */
function ctlFor(mode){
  var e=$('imCtl'); if(!e) return;
  if(mode==='colony'){
    e.innerHTML=
      '<div class="chips"><button class="chip'+(COL.inv?' on':'')+'" onclick="COL.inv=!COL.inv;runColony()">'+
      T('açık zemin, koyu koloni')+'</button>'+
      '<button class="chip'+(COL.split?' on':'')+'" onclick="COL.split=!COL.split;runColony()">'+
      T('birleşikleri böl')+'</button></div>'+
      sld('cBg',T('arka plan yarıçapı'),5,120,COL.bgR,'COL.bgR=+this.value;runColony()')+
      sld('cTh',T('eşik kaydırma'),-40,40,COL.thOff,'COL.thOff=+this.value;runColony()')+
      sld('cMin',T('en küçük boyut (piksel)'),2,300,COL.minA,'COL.minA=+this.value;runColony()')+
      '<div class="note sm">'+T('Görüntüye dokunarak koloni ekleyebilir, işaretliye dokunarak çıkarabilirsiniz.')+'</div>'+
      '<button class="btn sec" onclick="colonyReset()">'+T('Elle düzeltmeleri sıfırla')+'</button>'+
      '<button class="btn sec" onclick="colonyToNote()">'+T('Deftere kaydet')+'</button>';
  } else if(mode==='gel') ctlGel(e);
  else ctlFlu(e);
}
function sld(id,label,lo,hi,val,oni){
  return '<label class="fl">'+label+' <b id="'+id+'v">'+val+'</b></label>'+
    '<input type="range" class="sld" id="'+id+'" min="'+lo+'" max="'+hi+'" value="'+val+
    '" oninput="document.getElementById(\''+id+'v\').textContent=this.value;'+oni+'">';
}
function runColony(){
  if(!IMG.gray) return;
  var w=IMG.w,h=IMG.h,N=w*h;
  var g=IMG.gray;
  var f=flatten(g,w,h,Math.max(2,COL.bgR|0));
  var sig=new Float32Array(N);
  for(var i=0;i<N;i++) sig[i]=COL.inv?-f[i]:f[i];     /* koloniler hep pozitif olsun */
  var lo=1e18,hi=-1e18;
  for(i=0;i<N;i++){ if(sig[i]<lo)lo=sig[i]; if(sig[i]>hi)hi=sig[i]; }
  var th=otsu(sig,N,lo,hi)+COL.thOff/100*(hi-lo);
  var mask=new Uint8Array(N);
  for(i=0;i<N;i++) mask[i]=sig[i]>th?1:0;
  var comps=components(mask,w,h,Math.max(2,COL.minA|0),Math.round(N*0.25));
  /* birleşik kolonileri medyan alandan tahmin et */
  var est=comps.length, areas=comps.map(function(c){return c.n;}).sort(function(a,b){return a-b;});
  var med=areas.length?areas[Math.floor(areas.length/2)]:1;
  if(COL.split&&med>0){
    est=0;
    comps.forEach(function(c){
      c.k=(c.n>med*1.8)?Math.max(1,Math.round(c.n/med)):1;
      est+=c.k;
    });
  } else comps.forEach(function(c){ c.k=1; });
  COL.res={comps:comps, med:med, th:th, auto:est};
  drawImg(); showColony();
}
function colonyCount(){
  if(!COL.res) return 0;
  var n=0;
  COL.res.comps.forEach(function(c,i){ if(!COL.off[i]) n+=c.k; });
  return n+COL.add.length;
}
function overlayColony(cx){
  cx.lineWidth=Math.max(1.5,IMG.w/500);
  COL.res.comps.forEach(function(c,i){
    var r=Math.max(3,Math.sqrt(c.n/Math.PI));
    cx.strokeStyle=COL.off[i]?'rgba(255,120,120,.85)':'rgba(78,220,140,.95)';
    cx.beginPath(); cx.arc(c.cx,c.cy,r,0,6.2832); cx.stroke();
    if(c.k>1&&!COL.off[i]){
      cx.fillStyle='rgba(78,220,140,.95)';
      cx.font=Math.max(10,IMG.w/55)+'px sans-serif';
      cx.fillText('×'+c.k,c.cx+r+2,c.cy);
    }
  });
  cx.strokeStyle='rgba(120,180,255,.95)';
  COL.add.forEach(function(p){
    cx.beginPath(); cx.arc(p.x,p.y,Math.max(4,IMG.w/160),0,6.2832); cx.stroke();
    cx.beginPath(); cx.moveTo(p.x-6,p.y); cx.lineTo(p.x+6,p.y);
    cx.moveTo(p.x,p.y-6); cx.lineTo(p.x,p.y+6); cx.stroke();
  });
}
function colonyTap(p){
  if(!COL.res) return;
  var best=-1, bd=1e18;
  COL.res.comps.forEach(function(c,i){
    var d=(c.cx-p.x)*(c.cx-p.x)+(c.cy-p.y)*(c.cy-p.y);
    if(d<bd){ bd=d; best=i; }
  });
  var tol=Math.pow(Math.max(10,IMG.w/40),2);
  if(best>=0&&bd<tol){ if(COL.off[best]) delete COL.off[best]; else COL.off[best]=1; }
  else {
    var hit=-1;
    COL.add.forEach(function(q,i){
      if((q.x-p.x)*(q.x-p.x)+(q.y-p.y)*(q.y-p.y)<tol) hit=i; });
    if(hit>=0) COL.add.splice(hit,1); else COL.add.push(p);
  }
  drawImg(); showColony();
}
function colonyReset(){ COL.add=[]; COL.off={}; drawImg(); showColony(); }
function showColony(){
  var o=$('imOut'); if(!o||!COL.res) return;
  var n=colonyCount(), offN=Object.keys(COL.off).length;
  var h=kvr(T('Sayım'),'<b style="font-size:19px">'+num(n)+'</b>',0);
  h+=kvr(T('Otomatik bulunan'),num(COL.res.auto)+' · '+COL.res.comps.length+' '+T('bölge'));
  if(COL.add.length||offN) h+=kvr(T('Elle düzeltme'),'+'+COL.add.length+' / −'+offN);
  h+=kvr(T('Medyan koloni alanı'),num(Math.round(COL.res.med))+' '+T('piksel'));
  if(COL.res.comps.some(function(c){return c.k>1;}))
    h+='<div class="note sm">'+T('Medyandan 1,8 kat büyük bölgeler birleşik sayılıp alana bölündü; ×N etiketleri bunu gösterir.')+'</div>';
  o.innerHTML=h;
}
function colonyToNote(){
  if(!COL.res) return;
  var c=$('imCan');
  var note={id:uid(), at:Date.now(), kind:'img', title:T('Koloni sayımı')+' · '+trunc(IMG.name,20),
    body:T('Sayım')+': '+colonyCount()+'\n'+T('Otomatik')+': '+COL.res.auto+
         ', '+T('elle')+' +'+COL.add.length+' / −'+Object.keys(COL.off).length+
         '\n'+IMG.w+'×'+IMG.h+' · '+IMG.bits+' bit · '+(IMG.linear?T('doğrusal'):T('doğrusal değil'))+
         (IMG.sample?'\n⚠ '+T('ÖRNEK VERİ — uygulamanın ürettiği sentetik görüntü, gerçek ölçüm değil.'):'')};
  try{ note.img=c.toDataURL('image/jpeg',0.8); }catch(e){}
  Store.put('notes',note).then(function(){ toast(T('Deftere yazıldı')); repaintNotes(); },
    function(){ toast(T('Kaydedilemedi — yer dolmuş olabilir')); });
}

/* ==================================================================
   JEL / BLOT YOĞUNLUĞU
   Şeritleri bir kutuyla seçip N şeride bölüyoruz; her şeridin yürüme
   yönündeki profili çıkarılıp taban çizgisi çıkarılarak integre edilir.
   ================================================================== */
var GEL={box:null, drag:null, lanes:4, vert:true, inv:true, norm:0, bgR:25, res:null};
function ctlGel(e){
  e.innerHTML=
    '<div class="chips">'+
    '<button class="chip'+(GEL.vert?' on':'')+'" onclick="GEL.vert=!GEL.vert;runGel()">'+
    (GEL.vert?T('şeritler dikey'):T('şeritler yatay'))+'</button>'+
    '<button class="chip'+(GEL.inv?' on':'')+'" onclick="GEL.inv=!GEL.inv;runGel()">'+
    T('koyu bant, açık zemin')+'</button>'+
    '<button class="chip" onclick="GEL.box=null;GEL.res=null;drawImg();ctlFor(\'gel\');$(\'imOut\').innerHTML=\'\'">'+
    T('kutuyu sil')+'</button></div>'+
    sld('gL',T('şerit sayısı'),1,24,GEL.lanes,'GEL.lanes=+this.value;runGel()')+
    sld('gBg',T('taban çizgisi penceresi'),5,80,GEL.bgR,'GEL.bgR=+this.value;runGel()')+
    '<div class="note sm">'+(GEL.box?T('Şerit sayısını ayarlayın; kutu eşit aralıklarla bölünür.')
      :T('Bantların üzerine parmağınızla bir kutu çizin.'))+'</div>'+
    (GEL.res?'<button class="btn sec" onclick="gelToNote()">'+T('Deftere kaydet')+'</button>':'')+
    (IMG.linear?'':'<div class="note warn">'+
      T('Bu görüntü doğrusal değil (telefon fotoğrafı / 8 bit JPEG). Çıkan oranları yayımlamayın; cihazın 16 bit TIFF\'ini okutun.')+'</div>')+
    (IMG.sat>0.002?'<div class="note warn">'+T('Görüntünün bir kısmı doygun — doygun bantların yoğunluğu olduğundan düşük çıkar.')+'</div>':'');
}
function gelDown(p,c){
  GEL.drag={x0:p.x,y0:p.y,x1:p.x,y1:p.y};
  function mv(ev){ ev.preventDefault(); var q=canvasXY(c,ev);
    GEL.drag.x1=q.x; GEL.drag.y1=q.y; drawImg(); }
  function up(){
    window.removeEventListener('pointermove',mv);
    window.removeEventListener('pointerup',up);
    var d=GEL.drag; GEL.drag=null;
    if(!d) return;
    var box={x:Math.min(d.x0,d.x1), y:Math.min(d.y0,d.y1),
             w:Math.abs(d.x1-d.x0), h:Math.abs(d.y1-d.y0)};
    if(box.w<10||box.h<10){ drawImg(); return; }
    GEL.box=box; runGel(); ctlFor('gel');
  }
  window.addEventListener('pointermove',mv,{passive:false});
  window.addEventListener('pointerup',up);
}
function overlayGel(cx){
  var b=GEL.drag?{x:Math.min(GEL.drag.x0,GEL.drag.x1),y:Math.min(GEL.drag.y0,GEL.drag.y1),
                  w:Math.abs(GEL.drag.x1-GEL.drag.x0),h:Math.abs(GEL.drag.y1-GEL.drag.y0)}:GEL.box;
  if(!b) return;
  cx.lineWidth=Math.max(1.5,IMG.w/500);
  cx.strokeStyle='rgba(78,161,255,.95)';
  cx.strokeRect(b.x,b.y,b.w,b.h);
  if(GEL.drag) return;
  cx.strokeStyle='rgba(78,161,255,.5)';
  for(var i=1;i<GEL.lanes;i++){
    if(GEL.vert){ var x=b.x+b.w*i/GEL.lanes;
      cx.beginPath(); cx.moveTo(x,b.y); cx.lineTo(x,b.y+b.h); cx.stroke(); }
    else { var y=b.y+b.h*i/GEL.lanes;
      cx.beginPath(); cx.moveTo(b.x,y); cx.lineTo(b.x+b.w,y); cx.stroke(); }
  }
  if(GEL.res){
    cx.fillStyle='rgba(78,161,255,.95)';
    cx.font=Math.max(11,IMG.w/50)+'px sans-serif';
    GEL.res.lanes.forEach(function(L,i){
      var lx=GEL.vert?b.x+b.w*(i+0.5)/GEL.lanes:b.x-4;
      var ly=GEL.vert?b.y-4:b.y+b.h*(i+0.5)/GEL.lanes;
      cx.fillText(String(i+1),lx,ly);
    });
  }
}
function runGel(){
  if(!IMG.gray||!GEL.box){ return; }
  var b=GEL.box, w=IMG.w, h=IMG.h, g=IMG.gray;
  var x0=Math.max(0,Math.round(b.x)), y0=Math.max(0,Math.round(b.y));
  var x1=Math.min(w,Math.round(b.x+b.w)), y1=Math.min(h,Math.round(b.y+b.h));
  var n=Math.max(1,GEL.lanes|0), lanes=[];
  for(var i=0;i<n;i++){
    var lx0,lx1,ly0,ly1;
    if(GEL.vert){ lx0=Math.round(x0+(x1-x0)*i/n); lx1=Math.round(x0+(x1-x0)*(i+1)/n);
                  ly0=y0; ly1=y1; }
    else { ly0=Math.round(y0+(y1-y0)*i/n); ly1=Math.round(y0+(y1-y0)*(i+1)/n);
           lx0=x0; lx1=x1; }
    /* yürüme yönü boyunca ortalama profil */
    var len=GEL.vert?(ly1-ly0):(lx1-lx0), prof=new Float32Array(Math.max(1,len));
    for(var k=0;k<len;k++){
      var acc=0,c=0;
      if(GEL.vert){ for(var xx=lx0;xx<lx1;xx++){ acc+=g[(ly0+k)*w+xx]; c++; } }
      else { for(var yy=ly0;yy<ly1;yy++){ acc+=g[yy*w+(lx0+k)]; c++; } }
      prof[k]=c?acc/c:0;
    }
    if(GEL.inv) for(k=0;k<len;k++) prof[k]=IMG.max-prof[k];   /* bantlar pozitif olsun */
    /* taban çizgisi: kayan en küçük (gri açılım yaklaşımı) */
    var r=Math.max(2,GEL.bgR|0), base=new Float32Array(len);
    for(k=0;k<len;k++){
      var mn=1e18;
      for(var j=Math.max(0,k-r);j<=Math.min(len-1,k+r);j++) if(prof[j]<mn) mn=prof[j];
      base[k]=mn;
    }
    var sm=boxBlur1(base,r), area=0, peak=0, peakAt=0;
    var sig=new Float32Array(len);
    for(k=0;k<len;k++){
      sig[k]=Math.max(0,prof[k]-sm[k]);
      area+=sig[k];
      if(sig[k]>peak){ peak=sig[k]; peakAt=k; }
    }
    lanes.push({i:i, area:area, peak:peak, peakAt:peakAt, len:len, sig:sig});
  }
  var ref=lanes[Math.min(GEL.norm,lanes.length-1)];
  var base0=ref&&ref.area>0?ref.area:1;
  lanes.forEach(function(L){ L.rel=L.area/base0; });
  GEL.res={lanes:lanes};
  drawImg(); showGel();
}
function boxBlur1(a,r){
  var n=a.length, out=new Float32Array(n);
  for(var i=0;i<n;i++){
    var s=0,c=0;
    for(var j=Math.max(0,i-r);j<=Math.min(n-1,i+r);j++){ s+=a[j]; c++; }
    out[i]=s/c;
  }
  return out;
}
function showGel(){
  var o=$('imOut'); if(!o||!GEL.res) return;
  var L=GEL.res.lanes;
  var h='<label class="fl">'+T('Normalize edilecek şerit')+'</label>'+
    '<select class="inp" onchange="GEL.norm=+this.value;runGel()">'+
    L.map(function(x,i){return '<option value="'+i+'"'+(GEL.norm===i?' selected':'')+'>'+
      T('şerit')+' '+(i+1)+'</option>';}).join('')+'</select>';
  h+='<div class="gelprof">'+gelSpark(L)+'</div>';
  h+='<div class="sechead" style="padding-left:0">'+T('Göreli yoğunluk')+'</div>';
  var mx=Math.max.apply(null,L.map(function(x){return x.rel;}))||1;
  L.forEach(function(x,i){
    h+='<div class="lanerow"><span>'+T('şerit')+' '+(i+1)+'</span>'+
       '<i style="width:'+Math.max(2,Math.round(x.rel/mx*100))+'%"></i>'+
       '<b>'+(x.rel).toFixed(2)+'</b></div>';
  });
  h+='<div class="note sm">'+T('Değerler, taban çizgisi çıkarıldıktan sonra şerit profilinin integralidir ve seçtiğiniz şeride bölünmüştür. Yükleme kontrolünüze bölmeyi unutmayın.')+'</div>';
  o.innerHTML=h;
}
/* şerit profillerini küçük bir SVG'de üst üste çiz */
function gelSpark(L){
  var W=300,H=70, mx=0;
  L.forEach(function(x){ for(var i=0;i<x.len;i++) if(x.sig[i]>mx) mx=x.sig[i]; });
  if(!mx) mx=1;
  var cols=['#4ea1ff','#7ee787','#ffd54f','#ff8a80','#cbb6f0','#6fc3e8'];
  var s='<svg viewBox="0 0 '+W+' '+H+'" width="100%" height="70">';
  L.forEach(function(x,k){
    var p='';
    for(var i=0;i<x.len;i++){
      var px=i/(x.len-1||1)*W, py=H-x.sig[i]/mx*(H-4)-2;
      p+=(i?'L':'M')+px.toFixed(1)+' '+py.toFixed(1);
    }
    s+='<path d="'+p+'" fill="none" stroke="'+cols[k%cols.length]+'" stroke-width="1.2" opacity="0.9"/>';
  });
  return s+'</svg>';
}
function gelToNote(){
  if(!GEL.res) return;
  var c=$('imCan');
  var body=GEL.res.lanes.map(function(x,i){
    return T('şerit')+' '+(i+1)+': '+x.rel.toFixed(2); }).join('\n');
  var note={id:uid(), at:Date.now(), kind:'img',
    title:T('Jel yoğunluğu')+' · '+trunc(IMG.name,20),
    body:body+'\n\n'+(IMG.linear?T('doğrusal 16 bit kaynak')
         :T('UYARI: doğrusal olmayan kaynak, yayımlamayın'))+
         (IMG.sat>0.002?'\n'+T('doygunluk')+' %'+(IMG.sat*100).toFixed(1):'')};
  try{ note.img=c.toDataURL('image/jpeg',0.8); }catch(e){}
  Store.put('notes',note).then(function(){ toast(T('Deftere yazıldı')); repaintNotes(); },
    function(){ toast(T('Kaydedilemedi — yer dolmuş olabilir')); });
}

/* ==================================================================
   FLORESAN — pozitif alan, nesne sayısı ve toplam kanalla örtüşme
   Toplam kanal floresan (DAPI) ya da brightfield olabilir. Brightfield'da
   hücre zeminle aynı parlaklıkta olduğu için yoğunluk eşiği işe yaramaz;
   orada yerel varyans (doku/kenar) üstünden segmentliyoruz.
   ================================================================== */
var FLU={thOff:0, bgR:30, minA:12, res:null, total:null, view:'pos',
         tMode:'fluo', tTh:0, tMin:40};
function ctlFlu(e){
  var tot=FLU.total;
  var h=sld('fBg',T('arka plan yarıçapı'),5,120,FLU.bgR,'FLU.bgR=+this.value;runFlu()')+
    sld('fTh',T('eşik kaydırma'),-40,40,FLU.thOff,'FLU.thOff=+this.value;runFlu()')+
    sld('fMin',T('en küçük nesne (piksel)'),2,400,FLU.minA,'FLU.minA=+this.value;runFlu()');
  h+='<h3 class="sub">'+T('Toplam hücre kanalı')+'</h3>';
  h+='<div class="seg sm" style="margin:0 0 6px">'+
     [['fluo',T('floresan (DAPI)')],['bf',T('brightfield / faz')]].map(function(x){
       return '<button class="'+(FLU.tMode===x[0]?'on':'')+'" onclick="FLU.tMode=\''+x[0]+
       '\';retotal()">'+x[1]+'</button>';}).join('')+'</div>';
  h+='<div class="note sm">'+(FLU.tMode==='bf'
      ?T('Brightfield\'da hücreler zeminle aynı parlaklıkta olduğu için yerel varyansa (doku) bakılır. Seyrek hücrede sayım iyi çalışır; konfluent katmanda nesneler birleşir — o durumda nesne sayısı yerine kaplanan alana bakın.')
      :T('Çekirdek boyası en güvenilir toplam kanaldır.'))+'</div>';
  h+='<input type="file" class="inp" accept="image/*,.tif,.tiff" onchange="fluTotal(this)">';
  if(tot){
    h+=sld('tTh',T('toplam kanal eşiği'),-40,40,FLU.tTh,'FLU.tTh=+this.value;retotal()')+
       sld('tMin',T('en küçük hücre (piksel)'),4,800,FLU.tMin,'FLU.tMin=+this.value;retotal()');
    h+='<div class="chips"><button class="chip" onclick="FLU.total=null;FLU.view=\'pos\';runFlu()">'+
       T('toplam kanalı kaldır')+'</button></div>';
  }
  if(tot){
    h+='<h3 class="sub">'+T('Görünüm')+'</h3>';
    h+='<div class="seg sm" style="margin:0">'+
       [['pos',T('pozitif')],['tot',T('toplam')],['ov',T('üst üste')]].map(function(x){
         return '<button class="'+(FLU.view===x[0]?'on':'')+'" onclick="FLU.view=\''+x[0]+
         '\';drawImg()">'+x[1]+'</button>';}).join('')+'</div>';
  }
  if(FLU.res) h+='<button class="btn sec" onclick="fluToNote()">'+T('Deftere kaydet')+'</button>';
  e.innerHTML=h;
}
/* yerel varyans — brightfield'da hücreyi zeminden ayıran şey bu */
function localVar(g,w,h,r){
  var m=boxBlur(g,w,h,r), N=w*h, sq=new Float32Array(N), i;
  for(i=0;i<N;i++) sq[i]=g[i]*g[i];
  var m2=boxBlur(sq,w,h,r), out=new Float32Array(N);
  for(i=0;i<N;i++) out[i]=Math.max(0,m2[i]-m[i]*m[i]);
  return out;
}
function fluSegment(gray,w,h,bgR,thOff,minA,mode){
  var N=w*h, f, i;
  if(mode==='bf'){
    var v=localVar(gray,w,h,Math.max(2,Math.round(bgR/6)));
    for(i=0;i<N;i++) v[i]=Math.sqrt(v[i]);          /* standart sapma */
    f=flatten(v,w,h,Math.max(4,bgR|0));
    f=boxBlur(f,w,h,Math.max(1,Math.round(bgR/10)));/* delikleri kapat */
  } else {
    f=flatten(gray,w,h,Math.max(2,bgR|0));
  }
  var lo=1e18,hi=-1e18;
  for(i=0;i<N;i++){ if(f[i]<lo)lo=f[i]; if(f[i]>hi)hi=f[i]; }
  var th=otsu(f,N,lo,hi)+thOff/100*(hi-lo);
  var mask=new Uint8Array(N), pos=0;
  for(i=0;i<N;i++){ mask[i]=f[i]>th?1:0; if(mask[i]) pos++; }
  var comps=components(mask,w,h,Math.max(2,minA|0),0);
  return {mask:mask, pos:pos, comps:comps, n:comps.length, th:th};
}
function runFlu(){
  if(!IMG.gray) return;
  FLU.res=fluSegment(IMG.gray,IMG.w,IMG.h,FLU.bgR,FLU.thOff,FLU.minA,'fluo');
  fluOverlap();
  drawImg(); ctlFor('flu'); showFlu();
}
function retotal(){
  if(FLU.total&&FLU.total.gray){
    FLU.total.res=fluSegment(FLU.total.gray,FLU.total.w,FLU.total.h,
                             FLU.bgR,FLU.tTh,FLU.tMin,FLU.tMode);
  }
  fluOverlap(); drawImg(); ctlFor('flu'); showFlu();
}
/* pozitif nesnenin ağırlık merkezi toplam kanalda bir hücrenin içine düşüyor mu */
function fluOverlap(){
  FLU.ov=null;
  var t=FLU.total;
  if(!t||!t.res||!FLU.res) return;
  if(t.w!==IMG.w||t.h!==IMG.h) return;              /* boyut tutmuyorsa örtüşme hesaplama */
  var m=t.res.mask, inside=0;
  FLU.res.comps.forEach(function(c){
    var x=Math.round(c.cx), y=Math.round(c.cy);
    if(x>=0&&x<t.w&&y>=0&&y<t.h&&m[y*t.w+x]) inside++;
  });
  FLU.ov={inside:inside, orphan:FLU.res.comps.length-inside};
}
function fluTotal(inp){
  var keep={w:IMG.w,h:IMG.h,gray:IMG.gray,max:IMG.max,bits:IMG.bits,sat:IMG.sat,
            linear:IMG.linear,name:IMG.name};
  imgLoad(inp,function(){
    FLU.total={gray:IMG.gray, w:IMG.w, h:IMG.h, name:IMG.name, max:IMG.max};
    IMG.w=keep.w; IMG.h=keep.h; IMG.gray=keep.gray; IMG.max=keep.max;
    IMG.bits=keep.bits; IMG.sat=keep.sat; IMG.linear=keep.linear; IMG.name=keep.name;
    FLU.view='ov';
    retotal();
  });
}
function overlayFlu(cx){
  var t=FLU.total;
  /* toplam kanalı göstermek istiyorsak önce onun grisini bas */
  if((FLU.view==='tot')&&t&&t.gray){
    var id=cx.createImageData(t.w,t.h), d=id.data, lo=1e18,hi=-1e18,i;
    for(i=0;i<t.w*t.h;i++){ var v=t.gray[i]; if(v<lo)lo=v; if(v>hi)hi=v; }
    var sp=Math.max(1e-9,hi-lo);
    for(i=0;i<t.w*t.h;i++){
      var g=Math.round((t.gray[i]-lo)/sp*255);
      d[i*4]=d[i*4+1]=d[i*4+2]=g; d[i*4+3]=255;
    }
    cx.putImageData(id,0,0);
  }
  cx.lineWidth=Math.max(1.2,IMG.w/700);
  if((FLU.view==='tot'||FLU.view==='ov')&&t&&t.res){
    cx.strokeStyle='rgba(120,180,255,.75)';
    t.res.comps.forEach(function(c){
      var r=Math.max(2,Math.sqrt(c.n/Math.PI));
      cx.beginPath(); cx.arc(c.cx,c.cy,r,0,6.2832); cx.stroke();
    });
  }
  if(FLU.view!=='tot'&&FLU.res){
    FLU.res.comps.forEach(function(c){
      var ins=true;
      if(t&&t.res&&t.w===IMG.w&&t.h===IMG.h){
        var x=Math.round(c.cx), y=Math.round(c.cy);
        ins=!!(x>=0&&x<t.w&&y>=0&&y<t.h&&t.res.mask[y*t.w+x]);
      }
      cx.strokeStyle=ins?'rgba(126,231,135,.95)':'rgba(255,170,90,.95)';
      var r=Math.max(2,Math.sqrt(c.n/Math.PI));
      cx.beginPath(); cx.arc(c.cx,c.cy,r,0,6.2832); cx.stroke();
    });
  }
}
function showFlu(){
  var o=$('imOut'); if(!o||!FLU.res) return;
  var N=IMG.w*IMG.h, pct=FLU.res.pos/N*100, t=FLU.total;
  var h='<div class="sechead" style="padding-left:0">'+T('Pozitif kanal')+'</div>';
  h+=kvr(T('Pozitif alan'),'%'+pct.toFixed(2)+' · '+num(FLU.res.pos)+' '+T('piksel'));
  h+=kvr(T('Nesne sayısı'),num(FLU.res.n),1);
  if(t&&t.res){
    var tp=t.res.pos/(t.w*t.h)*100;
    h+='<div class="sechead" style="padding-left:0">'+T('Toplam kanal')+' · '+
       (FLU.tMode==='bf'?T('brightfield'):T('floresan'))+'</div>';
    h+=kvr(T('Kaplanan alan'),'%'+tp.toFixed(1)+(tp>60?' <i class="tag warn">'+T('konfluent')+'</i>':''));
    h+=kvr(T('Nesne sayısı'),num(t.res.n),1);
    h+=kvr(T('Medyan nesne alanı'),num(Math.round(medArea(t.res.comps)))+' '+T('piksel'));
    if(t.w!==IMG.w||t.h!==IMG.h){
      h+='<div class="note warn">'+T('İki görüntünün boyutu farklı')+' ('+IMG.w+'×'+IMG.h+
         ' / '+t.w+'×'+t.h+') — '+T('örtüşme hesaplanamadı. Aynı alandan aynı büyütmede çekin.')+'</div>';
    } else if(FLU.ov){
      h+='<div class="sechead" style="padding-left:0">'+T('Örtüşme')+'</div>';
      var ratio=t.res.n?FLU.res.n/t.res.n*100:0;
      h+=kvr(T('Pozitif hücre oranı'),'<b style="font-size:17px">%'+ratio.toFixed(1)+'</b> · '+
        num(FLU.res.n)+' / '+num(t.res.n),0);
      h+=kvr(T('Toplam kanalla örtüşen'),num(FLU.ov.inside)+' / '+num(FLU.res.n)+
        ' (%'+(FLU.res.n?FLU.ov.inside/FLU.res.n*100:0).toFixed(0)+')');
      if(FLU.ov.orphan)
        h+=kvr(T('Hücreye denk gelmeyen'),'<b class="'+(FLU.ov.orphan/Math.max(1,FLU.res.n)>0.2?'bad':'')+'">'+
          num(FLU.ov.orphan)+'</b>');
      if(FLU.ov.orphan/Math.max(1,FLU.res.n)>0.2)
        h+='<div class="note warn">'+T('Pozitif nesnelerin beşte birinden fazlası toplam kanalda hücreye denk gelmiyor. Ya eşik çok düşük (gürültü sayılıyor) ya da iki görüntü hizalı değil.')+'</div>';
      if(tp>60)
        h+='<div class="note warn">'+T('Toplam kanal konfluente yakın; nesneler birleştiği için hücre sayısı olduğundan az çıkar. Bu yoğunlukta oran yerine kaplanan alanı karşılaştırın.')+'</div>';
    }
    h+='<div class="note sm">'+T('Yeşil halka: toplam kanalda bir hücreye denk gelen pozitif nesne. Turuncu: denk gelmeyen. Mavi: toplam kanalın kendi nesneleri.')+'</div>';
  } else {
    h+='<div class="note sm">'+T('Toplam hücre kanalını da yüklerseniz pozitif hücre yüzdesi ve örtüşme hesaplanır.')+'</div>';
  }
  o.innerHTML=h;
}
function medArea(cs){
  if(!cs||!cs.length) return 0;
  var a=cs.map(function(c){return c.n;}).sort(function(x,y){return x-y;});
  return a[Math.floor(a.length/2)];
}
function fluToNote(){
  if(!FLU.res) return;
  var c=$('imCan'), N=IMG.w*IMG.h, t=FLU.total;
  var body=T('Pozitif alan')+': %'+(FLU.res.pos/N*100).toFixed(2)+
    '\n'+T('Nesne sayısı')+': '+FLU.res.n;
  if(t&&t.res){
    body+='\n'+T('Toplam kanal')+' ('+(FLU.tMode==='bf'?T('brightfield'):T('floresan'))+'): '+
      t.res.n+' '+T('nesne')+', '+T('kaplanan alan')+' %'+(t.res.pos/(t.w*t.h)*100).toFixed(1);
    if(FLU.ov) body+='\n'+T('Pozitif hücre oranı')+': %'+(t.res.n?FLU.res.n/t.res.n*100:0).toFixed(1)+
      '\n'+T('Örtüşen')+': '+FLU.ov.inside+'/'+FLU.res.n;
  }
  var note={id:uid(), at:Date.now(), kind:'img',
    title:T('Floresan')+' · '+trunc(IMG.name,20), body:body};
  try{ note.img=c.toDataURL('image/jpeg',0.8); }catch(e){}
  Store.put('notes',note).then(function(){ toast(T('Deftere yazıldı')); repaintNotes(); },
    function(){ toast(T('Kaydedilemedi — yer dolmuş olabilir')); });
}

/* ==================================================================
   FLOW — FCS 3.x okuyucu
   Referans: Data File Standard for Flow Cytometry, FCS 3.1 (ISAC, 2010)
   ================================================================== */
var FCS={};

function fcsAscii(buf,a,b){
  var u=new Uint8Array(buf,a,b-a),s='';
  for(var i=0;i<u.length;i++) s+=String.fromCharCode(u[i]);
  return s;
}
/* TEXT bölümü: ilk bayt ayraç. İkilenmiş ayraç = gerçek karakter. */
function fcsText(buf,a,b){
  var raw=fcsAscii(buf,a,b);
  if(!raw.length) return {};
  var d=raw[0], body=raw.slice(1);
  /* ayracı ikilenmişlerden ayır */
  var parts=[],cur='';
  for(var i=0;i<body.length;i++){
    if(body[i]===d){
      if(body[i+1]===d){ cur+=d; i++; }
      else { parts.push(cur); cur=''; }
    } else cur+=body[i];
  }
  if(cur.trim()) parts.push(cur);
  var kv={};
  for(var j=0;j+1<parts.length;j+=2){
    var k=parts[j].trim().toUpperCase();
    if(k) kv[k]=parts[j+1];
  }
  return kv;
}
function fcsNum(kv,k,def){ var v=parseFloat(kv[k]); return isFinite(v)?v:def; }

function fcsParse(buf){
  if(buf.byteLength<58) throw new Error(T('Dosya FCS olamayacak kadar kısa.'));
  var ver=fcsAscii(buf,0,6);
  if(ver.slice(0,3)!=='FCS') throw new Error(T('Bu bir FCS dosyası değil.'));
  if(ver!=='FCS3.0'&&ver!=='FCS3.1'&&ver!=='FCS2.0')
    throw new Error(T('Desteklenmeyen FCS sürümü: ')+ver);

  var off=function(i){ return parseInt(fcsAscii(buf,10+i*8,18+i*8).trim(),10)||0; };
  var tA=off(0), tB=off(1), dA=off(2), dB=off(3);
  var kv=fcsText(buf,tA,tB+1);

  /* 99.999.999'u aşan konumlar yalnız TEXT'te durur */
  if(!dA||!dB){ dA=fcsNum(kv,'$BEGINDATA',0); dB=fcsNum(kv,'$ENDDATA',0); }
  if(fcsNum(kv,'$BEGINDATA',0)>0&&dA===0) dA=fcsNum(kv,'$BEGINDATA',0);
  if(fcsNum(kv,'$ENDDATA',0)>0&&dB===0) dB=fcsNum(kv,'$ENDDATA',0);

  var mode=(kv['$MODE']||'L').trim().toUpperCase();
  if(mode!=='L') throw new Error(T('Yalnız liste modu (MODE=L) okunuyor; bu dosya: ')+mode);

  var nPar=fcsNum(kv,'$PAR',0)|0, nTot=fcsNum(kv,'$TOT',0)|0;
  if(!nPar) throw new Error(T('$PAR yok — kanal sayısı okunamadı.'));

  var dt=(kv['$DATATYPE']||'').trim().toUpperCase();
  if(dt==='A') throw new Error(T('ASCII veri (DATATYPE=A) okunmuyor.'));
  if(dt!=='I'&&dt!=='F'&&dt!=='D') throw new Error(T('Bilinmeyen DATATYPE: ')+dt);

  var bo=(kv['$BYTEORD']||'1,2,3,4').trim();
  var little=bo.charAt(0)==='1';

  /* kanal tanımları */
  var pars=[],bitsAll=0,warn=[];
  for(var p=1;p<=nPar;p++){
    var B=fcsNum(kv,'$P'+p+'B',0)|0;
    var R=fcsNum(kv,'$P'+p+'R',0);
    var E=(kv['$P'+p+'E']||'0,0').split(',');
    var f1=parseFloat(E[0])||0, f2=parseFloat(E[1])||0;
    var G=fcsNum(kv,'$P'+p+'G',1)||1;
    var N=(kv['$P'+p+'N']||('P'+p)).trim();
    var S=(kv['$P'+p+'S']||'').trim();
    if(dt==='F') B=32; if(dt==='D') B=64;
    if(!B) throw new Error('$P'+p+'B '+T('yok.'));
    pars.push({i:p-1,B:B,R:R,f1:f1,f2:f2,G:G,n:N,s:S,
               label:S&&S!==N?(N+' · '+S):N});
    bitsAll+=B;
  }
  if(bitsAll%8) throw new Error(T('Bayta oturmayan bit genişliği okunmuyor.'));
  var evBytes=bitsAll/8;

  if(!nTot){
    nTot=Math.floor((dB-dA+1)/evBytes);
    warn.push(T('$TOT yoktu; olay sayısı dosya boyundan hesaplandı.'));
  }
  var avail=Math.floor((dB-dA+1)/evBytes);
  if(avail<nTot){ warn.push(T('Veri bölümü $TOT için kısa; okunabilen olay alındı.')); nTot=avail; }
  if(nTot<=0) throw new Error(T('Veri bölümü boş.'));

  /* --- veriyi çöz --- */
  var dv=new DataView(buf,dA,nTot*evBytes);
  var cols=[],k;
  for(k=0;k<nPar;k++) cols.push(new Float32Array(nTot));

  /* tamsayıda $PnR ikinin kuvvetiyse maskele (spec 3.2.21) */
  var masks=pars.map(function(pp){
    if(dt!=='I') return 0;
    var bits=Math.ceil(Math.log(pp.R)/Math.LN2);
    if(!isFinite(bits)||bits<1||bits>=pp.B) return 0;
    return Math.pow(2,bits)-1;
  });

  var ofs=[],acc=0;
  for(k=0;k<nPar;k++){ ofs.push(acc); acc+=pars[k].B/8; }

  for(var e=0;e<nTot;e++){
    var base=e*evBytes;
    for(k=0;k<nPar;k++){
      var o=base+ofs[k], B=pars[k].B, v;
      if(dt==='F') v=dv.getFloat32(o,little);
      else if(dt==='D') v=dv.getFloat64(o,little);
      else if(B===8)  v=dv.getUint8(o);
      else if(B===16) v=dv.getUint16(o,little);
      else if(B===32) v=dv.getUint32(o,little);
      else if(B===64) v=Number(dv.getBigUint64(o,little));
      else { /* 24 bit vb. */
        v=0;
        for(var q=0;q<B/8;q++) v+=dv.getUint8(o+(little?q:B/8-1-q))*Math.pow(256,q);
      }
      if(masks[k]) v=v&masks[k];
      cols[k][e]=v;
    }
  }

  /* log yükseltme ve kazanç — ham sayımları gerçek değere çevirir */
  for(k=0;k<nPar;k++){
    var pp=pars[k],c=cols[k],n;
    if(dt==='I'&&pp.f1>0&&pp.R>0){
      var f2=pp.f2||1;
      for(n=0;n<nTot;n++) c[n]=Math.pow(10,pp.f1*c[n]/pp.R)*f2;
      pp.logged=true;
    } else if(pp.G&&pp.G!==1){
      for(n=0;n<nTot;n++) c[n]=c[n]/pp.G;
    }
  }

  /* kanal aralıkları */
  for(k=0;k<nPar;k++){
    var cc=cols[k],lo=Infinity,hi=-Infinity;
    for(var m=0;m<nTot;m++){ var x=cc[m]; if(x<lo)lo=x; if(x>hi)hi=x; }
    pars[k].min=lo; pars[k].max=hi;
  }

  return {ver:ver, kv:kv, pars:pars, cols:cols, n:nTot, dt:dt, warn:warn,
          spill:fcsSpill(kv,pars)};
}

/* $SPILLOVER / $SPILL: n, isimler…, n×n matris (satır = veren kanal) */
function fcsSpill(kv,pars){
  var raw=kv['$SPILLOVER']||kv['$SPILL']||kv['SPILL'];
  if(!raw) return null;
  var t=raw.split(',').map(function(s){return s.trim();});
  var n=parseInt(t[0],10);
  if(!n||t.length<1+n+n*n) return null;
  var names=t.slice(1,1+n), M=[];
  for(var i=0;i<n;i++){
    var row=[];
    for(var j=0;j<n;j++) row.push(parseFloat(t[1+n+i*n+j])||0);
    M.push(row);
  }
  var idx=names.map(function(nm){
    for(var i=0;i<pars.length;i++) if(pars[i].n===nm) return i;
    return -1;
  });
  if(idx.indexOf(-1)>=0) return null;
  return {names:names, M:M, idx:idx, n:n};
}

/* Gauss-Jordan ters alma — kompanzasyon S⁻¹ ile çarpmadır */
function matInv(A){
  var n=A.length,i,j,k,a=[];
  for(i=0;i<n;i++){ a.push(A[i].slice()); for(j=0;j<n;j++) a[i].push(i===j?1:0); }
  for(i=0;i<n;i++){
    var piv=i;
    for(k=i+1;k<n;k++) if(Math.abs(a[k][i])>Math.abs(a[piv][i])) piv=k;
    if(Math.abs(a[piv][i])<1e-12) return null;
    var tmp=a[i]; a[i]=a[piv]; a[piv]=tmp;
    var d=a[i][i];
    for(j=0;j<2*n;j++) a[i][j]/=d;
    for(k=0;k<n;k++){ if(k===i) continue;
      var f=a[k][i]; if(!f) continue;
      for(j=0;j<2*n;j++) a[k][j]-=f*a[i][j];
    }
  }
  return a.map(function(r){ return r.slice(n); });
}
/* kompanzasyonu uygula: her olayın ilgili kanalları Sᵀ⁻¹ ile çarpılır */
function fcsCompensate(D){
  if(!D.spill) return false;
  var inv=matInv(D.spill.M);
  if(!inv) return false;
  var n=D.spill.n, idx=D.spill.idx, N=D.n, i, j, e;
  var src=[]; for(i=0;i<n;i++) src.push(D.cols[idx[i]]);
  var out=[]; for(i=0;i<n;i++) out.push(new Float32Array(N));
  for(e=0;e<N;e++)
    for(j=0;j<n;j++){
      var s=0;
      for(i=0;i<n;i++) s+=src[i][e]*inv[i][j];
      out[j][e]=s;
    }
  for(j=0;j<n;j++){
    D.cols[idx[j]]=out[j];
    var c=out[j],lo=Infinity,hi=-Infinity;
    for(e=0;e<N;e++){ var x=c[e]; if(x<lo)lo=x; if(x>hi)hi=x; }
    D.pars[idx[j]].min=lo; D.pars[idx[j]].max=hi;
    D.pars[idx[j]].comp=true;
  }
  return true;
}

/* ==================================================================
   FLOW — ölçek dönüşümleri
   Logicle: Parks, Roederer, Moore 2006, Cytometry A 69:541
     S(x) = T·10^-(M-W) · (10^(x-W) - p²·10^-((x-W)/p) + p² - 1),  x ≥ W
     S(x) = -S(2W-x),                                              x < W
     p şu denklemi çözer:  W = 2p·ln(p)/(p+1)
   Ters yön (değer → konum) kapalı biçimde yok; ileri yönden
   tablo kurup ikili arama ile çeviriyoruz.
   ================================================================== */

function logiclP(W){
  if(W<=0) return 1;
  var lo=1,hi=1e6,mid,f;
  for(var i=0;i<80;i++){
    mid=(lo+hi)/2;
    f=2*mid*Math.log(mid)/(mid+1)-W;
    if(f>0) hi=mid; else lo=mid;
  }
  return (lo+hi)/2;
}
function logiclS(x,Tp,W,M,p){
  if(x<W) return -logiclS(2*W-x,Tp,W,M,p);
  var p2=p*p;
  return Tp*Math.pow(10,-(M-W))*
         (Math.pow(10,x-W)-p2*Math.pow(10,-(x-W)/p)+p2-1);
}
/* veriye göre W: en negatif değer kadar doğrusal bölge aç (FlowJo yaklaşımı) */
function logiclW(Tp,M,negMin){
  if(!(negMin<0)) return 0.5;
  var r=Math.abs(negMin);
  var W=(M-Math.log(Tp/r)/Math.LN10)/2;
  if(!isFinite(W)||W<0) W=0;
  if(W>M/2) W=M/2;
  return W;
}

var TXN=256;   /* tablo çözünürlüğü — 256 nokta 4.5 dekatta ~0.02 dekat */
function mkLogicle(Tp,M,negMin){
  var W=logiclW(Tp,M,negMin), p=logiclP(W);
  var xs=new Float64Array(TXN+1), vs=new Float64Array(TXN+1);
  for(var i=0;i<=TXN;i++){
    var x=i*M/TXN;
    xs[i]=x; vs[i]=logiclS(x,Tp,W,M,p);
  }
  return {T:Tp,W:W,M:M,p:p,xs:xs,vs:vs};
}
/* değer → [0,1] konum */
function logiclPos(L,v){
  var vs=L.vs,n=TXN;
  if(v<=vs[0]) return 0;
  if(v>=vs[n]) return 1;
  var lo=0,hi=n,mid;
  while(hi-lo>1){ mid=(lo+hi)>>1; if(vs[mid]<=v) lo=mid; else hi=mid; }
  var d=vs[hi]-vs[lo];
  var f=d>0?(v-vs[lo])/d:0;
  return (lo+f)/n;
}
/* [0,1] konum → değer (eksen etiketleri ve gate sınırları için) */
function logiclVal(L,t){
  if(t<=0) return L.vs[0];
  if(t>=1) return L.vs[TXN];
  var q=t*TXN, i=Math.floor(q), f=q-i;
  return L.vs[i]+(L.vs[i+1]-L.vs[i])*f;
}

var SCALES=[['logicle','Logicle'],['asinh','asinh'],['log','Log'],['lin',LANG==='en'?'Linear':'Doğrusal']];

/* bir kanal için dönüşüm nesnesi */
function mkScale(kind,par,cof){
  var hi=par.max, lo=par.min;
  var o={kind:kind,lo:lo,hi:hi};
  if(kind==='logicle'){
    var Tp=Math.max(par.R||0,hi,10);
    o.L=mkLogicle(Tp,4.5,lo);
    o.pos=function(v){ return logiclPos(o.L,v); };
    o.val=function(t){ return logiclVal(o.L,t); };
  } else if(kind==='asinh'){
    var c=cof||150;
    o.cof=c;
    var a=Math.asinh(lo/c), b=Math.asinh(hi/c), d=(b-a)||1;
    o.pos=function(v){ return (Math.asinh(v/c)-a)/d; };
    o.val=function(t){ return Math.sinh(a+t*d)*c; };
  } else if(kind==='log'){
    var l0=Math.log(Math.max(lo,1))/Math.LN10;
    var l1=Math.log(Math.max(hi,10))/Math.LN10;
    if(l1<=l0) l1=l0+1;
    o.pos=function(v){ return v<=0?0:Math.min(1,Math.max(0,
             (Math.log(v)/Math.LN10-l0)/(l1-l0))); };
    o.val=function(t){ return Math.pow(10,l0+t*(l1-l0)); };
    o.l0=l0; o.l1=l1;
  } else {
    var s=(hi-lo)||1;
    o.pos=function(v){ return (v-lo)/s; };
    o.val=function(t){ return lo+t*s; };
  }
  return o;
}
/* eksen işaretleri */
function scaleTicks(o){
  var out=[],k,v,t;
  if(o.kind==='lin'){
    var step=nicePow((o.hi-o.lo)/4);
    for(v=Math.ceil(o.lo/step)*step; v<=o.hi; v+=step){
      t=o.pos(v); if(t>=-0.001&&t<=1.001) out.push({t:t,l:shortNum(v),big:true});
    }
    return out;
  }
  if(o.kind==='logicle'||o.kind==='asinh'){
    out.push({t:o.pos(0),l:'0',big:true});
    for(var sg=1;sg>=-1;sg-=2)
      for(k=1;k<=6;k++){
        v=sg*Math.pow(10,k); t=o.pos(v);
        if(t<0.012||t>0.988) continue;
        out.push({t:t,l:(sg<0?'-10':'10')+sup(k),big:true});
        for(var m=2;m<=9;m++){
          var tm=o.pos(sg*m*Math.pow(10,k-1));
          if(tm>0.012&&tm<0.988) out.push({t:tm,l:'',big:false});
        }
      }
    return out;
  }
  for(k=Math.ceil(o.l0);k<=Math.floor(o.l1);k++){
    t=o.pos(Math.pow(10,k));
    out.push({t:t,l:'10'+sup(k),big:true});
    for(var mm=2;mm<=9;mm++){
      var t2=o.pos(mm*Math.pow(10,k));
      if(t2>0&&t2<1) out.push({t:t2,l:'',big:false});
    }
  }
  return out;
}