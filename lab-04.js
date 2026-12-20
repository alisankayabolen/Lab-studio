
/* 120.000 yerine 120k — mobil eksende yan yana sığsın */
function shortNum(v){
  var a=Math.abs(v),b;
  if(a>=1e6) b=num(a/1e6,3)+'M';
  else if(a>=1000) b=num(a/1000,3)+'k';
  else b=num(a,3);
  /* yuvarlayınca sıfıra inen değer eksi işareti almasın */
  return (v<0&&!/^0([.,]0+)?$/.test(b)?'-':'')+b;
}
function sup(k){
  var m={'-':'⁻','0':'⁰','1':'¹','2':'²','3':'³','4':'⁴','5':'⁵','6':'⁶','7':'⁷','8':'⁸','9':'⁹'};
  return String(k).split('').map(function(c){return m[c]||c;}).join('');
}
function nicePow(x){
  if(!(x>0)) return 1;
  var e=Math.pow(10,Math.floor(Math.log(x)/Math.LN10)), f=x/e;
  return (f<1.5?1:f<3.5?2:f<7.5?5:10)*e;
}

/* ==================================================================
   FLOW — yoğunluk çizimi, gate geometrisi
   ================================================================== */
/* Her grafik bir "panel": hangi kapının içini gösterdiği, eksenleri ve
   kendi çizim durumu. Panel 0'ın alanları FLOW üstünden de okunur
   (FLOW.xi, FLOW.cur …) — eski kod ve testler böyle yazılmıştı. */
function newPanel(gate){
  return {id:uid(), gate:gate||null, xi:0, yi:1, xk:'logicle', yk:'logicle',
          view:'den', mode:'poly', draw:null};
}
var FLOW={D:null,name:'',cof:150,gates:[],panels:[],bins:256,comp:false,sub:1,hot:null};
FLOW.panels=[newPanel(null)];
/* panel 0 ↔ FLOW kısayolları */
['xi','yi','xk','yk','view','mode','draw'].forEach(function(k){
  Object.defineProperty(FLOW,k,{
    get:function(){ return FLOW.panels[0][k]; },
    set:function(v){ FLOW.panels[0][k]=v; },
    enumerable:true, configurable:true});
});
Object.defineProperty(FLOW,'cur',{
  get:function(){ return FLOW.panels[0].gate; },
  set:function(v){ FLOW.panels[0].gate=v; },
  enumerable:true, configurable:true});
function panelAt(i){ return FLOW.panels[i]||FLOW.panels[0]; }
function panelReset(){ FLOW.panels=[newPanel(null)]; FLOW.hot=null; }

/* yoğunluk renk merdiveni (mavi → camgöbeği → yeşil → sarı → kırmızı) */
var DENMAP=(function(){
  var stops=[[0,[12,20,60]],[0.18,[20,80,190]],[0.38,[20,180,190]],
             [0.58,[60,200,80]],[0.78,[240,210,40]],[1,[230,50,40]]];
  var lut=new Uint8Array(256*3);
  for(var i=0;i<256;i++){
    var t=i/255,a=stops[0],b=stops[stops.length-1];
    for(var s=0;s<stops.length-1;s++)
      if(t>=stops[s][0]&&t<=stops[s+1][0]){ a=stops[s]; b=stops[s+1]; break; }
    var f=(b[0]-a[0])>0?(t-a[0])/(b[0]-a[0]):0;
    for(var c=0;c<3;c++) lut[i*3+c]=a[1][c]+(b[1][c]-a[1][c])*f;
  }
  return lut;
})();

function flowScales(P){
  var D=FLOW.D; P=P||FLOW.panels[0];
  return {x:mkScale(P.xk,D.pars[P.xi],FLOW.cof),
          y:mkScale(P.yk,D.pars[P.yi],FLOW.cof)};
}
/* etkin maske: seçili gate'in (ve atalarının) olayları */
function flowMask(P){
  P=P||FLOW.panels[0];
  var g=gateById(P.gate);
  return g?g.mask:null;
}
function gateById(id){
  for(var i=0;i<FLOW.gates.length;i++) if(FLOW.gates[i].id===id) return FLOW.gates[i];
  return null;
}
function gateDepth(g){ var d=0; while(g&&g.parent){ g=gateById(g.parent); d++; } return d; }

/* nokta-çokgen (ışın atma), görüntü uzayında */
function inPoly(px,py,pts){
  var inside=false,n=pts.length;
  for(var i=0,j=n-1;i<n;j=i++){
    var xi=pts[i][0],yi=pts[i][1],xj=pts[j][0],yj=pts[j][1];
    if(((yi>py)!==(yj>py))&&(px<(xj-xi)*(py-yi)/(yj-yi)+xi)) inside=!inside;
  }
  return inside;
}

/* gate'i yeniden hesapla: köşeler veri değeri olarak saklanır,
   değerlendirme o anki ölçeğin görüntü uzayında yapılır (FlowJo da böyle) */
function gateEval(g){
  var D=FLOW.D,N=D.n;
  var sx=mkScale(g.xk,D.pars[g.xi],FLOW.cof),
      sy=mkScale(g.yk,D.pars[g.yi],FLOW.cof);
  var cx=D.cols[g.xi],cy=D.cols[g.yi];
  var par=g.parent?gateById(g.parent):null;
  var pm=par?par.mask:null;
  var m=new Uint8Array(N),cnt=0,e;
  if(g.type==='poly'){
    var pts=g.pts.map(function(p){ return [sx.pos(p[0]),sy.pos(p[1])]; });
    for(e=0;e<N;e++){
      if(pm&&!pm[e]) continue;
      if(inPoly(sx.pos(cx[e]),sy.pos(cy[e]),pts)){ m[e]=1; cnt++; }
    }
  } else if(g.type==='line'){     /* tek eksende aralık */
    var lo=Math.min(g.lo,g.hi), hi=Math.max(g.lo,g.hi);
    for(e=0;e<N;e++){
      if(pm&&!pm[e]) continue;
      var xv=cx[e];
      if(xv>=lo&&xv<=hi){ m[e]=1; cnt++; }
    }
  } else { /* quad: q = 0 sol-alt, 1 sağ-alt, 2 sol-üst, 3 sağ-üst */
    var vx=g.vx,vy=g.vy,q=g.q;
    for(e=0;e<N;e++){
      if(pm&&!pm[e]) continue;
      var r=(cx[e]>vx?1:0)+(cy[e]>vy?2:0);
      if(r===q){ m[e]=1; cnt++; }
    }
  }
  g.mask=m; g.n=cnt;
  g.pct=pm?(par.n?cnt/par.n*100:0):(cnt/N*100);
  g.pctAll=cnt/N*100;
}
function gateEvalAll(){
  /* ebeveynler önce */
  FLOW.gates.slice().sort(function(a,b){return gateDepth(a)-gateDepth(b);})
    .forEach(gateEval);
}

/* --- yoğunluk ızgarası --- */
function flowGrid(W,H,P){
  P=P||FLOW.panels[0];
  var D=FLOW.D,s=flowScales(P),cx=D.cols[P.xi],cy=D.cols[P.yi];
  var m=flowMask(P),N=D.n,step=FLOW.sub;
  var g=new Uint32Array(W*H),mx=0,used=0;
  for(var e=0;e<N;e+=step){
    if(m&&!m[e]) continue;
    var px=(s.x.pos(cx[e])*W)|0, py=(s.y.pos(cy[e])*H)|0;
    if(px<0)px=0; if(px>=W)px=W-1;
    if(py<0)py=0; if(py>=H)py=H-1;
    var k=(H-1-py)*W+px;
    g[k]++; used++;
    if(g[k]>mx) mx=g[k];
  }
  return {g:g,max:mx,W:W,H:H,n:used,s:s};
}
function flowPaint(ctx,G,x0,y0,w,h){
  var img=ctx.createImageData(G.W,G.H),d=img.data;
  /* tek olaylı kutu hep merdivenin dibinde dursun; tepe için bir taban koy,
     yoksa seyrek dosyada 2-3 olay en sıcak rengi alıyor */
  var lm=Math.log(Math.max(G.max,10));
  for(var i=0;i<G.W*G.H;i++){
    var c=G.g[i],o=i*4;
    if(!c){ d[o]=0;d[o+1]=0;d[o+2]=0;d[o+3]=0; continue; }
    var t=Math.log(c)/lm;
    if(t<0) t=0;
    var ix=(t*255)|0; if(ix>255)ix=255;
    d[o]=DENMAP[ix*3]; d[o+1]=DENMAP[ix*3+1]; d[o+2]=DENMAP[ix*3+2]; d[o+3]=255;
  }
  var tmp=document.createElement('canvas');
  tmp.width=G.W; tmp.height=G.H;
  tmp.getContext('2d').putImageData(img,0,0);
  ctx.imageSmoothingEnabled=(G.W<w);
  ctx.drawImage(tmp,x0,y0,w,h);
}

/* --- 1B histogram --- */
function flowHist1(nb,P){
  P=P||FLOW.panels[0];
  var D=FLOW.D,s=mkScale(P.xk,D.pars[P.xi],FLOW.cof);
  var c=D.cols[P.xi],m=flowMask(P),N=D.n;
  var h=new Float64Array(nb),mx=0,tot=0;
  for(var e=0;e<N;e++){
    if(m&&!m[e]) continue;
    var b=(s.pos(c[e])*nb)|0;
    if(b<0)b=0; if(b>=nb)b=nb-1;
    h[b]++; tot++;
  }
  /* 3 kutuluk düzleştirme — mobilde okunur çizgi */
  var sm=new Float64Array(nb);
  for(var i=0;i<nb;i++){
    var a=h[Math.max(0,i-1)],bq=h[i],cq=h[Math.min(nb-1,i+1)];
    sm[i]=(a+2*bq+cq)/4;
    if(sm[i]>mx) mx=sm[i];
  }
  return {h:sm,max:mx,n:tot,s:s,nb:nb};
}

/* ==================================================================
   FLOW — arayüz
   ================================================================== */
var FM={L:46,R:8,T:8,B:34};          /* çizim alanı kenar boşlukları (CSS px) */

function renderFlow(){
  var el=anaTarget(); if(!el) return;
  var h='<div style="padding:0 14px">';
  h+='<div class="btnrow"><button class="btn sm ghost" onclick="sampleFCS()">'+T('Örnek FCS dosyası yükle')+
     '</button><button class="btn sm ghost" onclick="showLearn(\'flow-comp\')">'+T('Nasıl çalışır?')+'</button></div>';
  h+='<input type="file" class="inp" id="fcFile" accept=".fcs,.lmd,application/octet-stream" onchange="fcsLoad(this)">';
  if(FLOW.busy) h+='<div class="note">'+T('okunuyor…')+'</div>';
  if(FLOW.err) h+='<div class="err">'+esc(FLOW.err)+'</div>';
  if(!FLOW.D){
    h+='<div class="note">'+T('Sitometreden aldığınız .fcs dosyasını seçin. FCS 2.0, 3.0 ve 3.1, liste modu okunur.')+'</div>';
    h+='<div class="note sm">'+T('Örnek dosya: 40.000 olay, FSC/SSC/FITC/PE, canlı ve ölü popülasyon, %32 GFP pozitif, FITC\'ten PE\'ye %18 taşma — kompanzasyonu da denemek için.')+'</div>';
    h+='</div>'; el.innerHTML=h; return;
  }
  var D=FLOW.D;
  h+='<div class="imgmeta">'+esc(trunc(FLOW.name,24))+' · '+num(D.n,0)+' '+T('olay')+
     ' · '+D.pars.length+' '+T('kanal')+' · '+D.ver+
     (FLOW.comp?' <i class="tag ok">'+T('kompanze')+'</i>'
      :D.spill?' <i class="tag warn">'+T('kompanzasyon uygulanmadı')+'</i>':'')+
     (FLOW.sample?' <i class="tag warn">'+T('örnek veri')+'</i>':'')+'</div>';
  (D.warn||[]).forEach(function(w){ h+='<div class="note warn sm">'+esc(w)+'</div>'; });
  h+='</div>';
  /* her panel kendi kutusunda */
  FLOW.panels.forEach(function(P,i){
    h+='<div class="panel" id="pan'+i+'"></div>';
  });
  h+='<div style="padding:0 14px 24px" id="flTail"></div>';
  el.innerHTML=h;
  FLOW.panels.forEach(function(P,i){ paintPanel(i); });
  flowTail();
}
/* bir panelin başlığı + tuvali + denetimleri */
function paintPanel(i){
  var box=$('pan'+i); if(!box) return;
  var P=FLOW.panels[i], g=gateById(P.gate);
  var h='<div class="panhd"><b>'+(i===0?T('tüm olaylar'):esc(g?g.name:'?'))+'</b>'+
        '<span>'+num(g?g.n:FLOW.D.n,0)+' '+T('olay')+
        (g?' · %'+g.pctAll.toFixed(2):'')+'</span>'+
        (i>0?'<button class="btn xs ghost" onclick="panDel('+i+')">×</button>':'')+'</div>';
  h+='<div class="seg sm">'+
     [['den',T('nokta grafiği')],['hist',T('histogram')]].map(function(v){
       return '<button class="'+(P.view===v[0]?'on':'')+'" onclick="panSet('+i+',\'view\',\''+v[0]+'\')">'+
              v[1]+'</button>';
     }).join('')+'</div>';
  h+='<canvas id="'+canId(i)+'" style="width:100%;border-radius:10px;margin-top:6px;touch-action:none"></canvas>';
  h+='<div id="ctl'+i+'"></div><div id="out'+i+'" class="calcout"></div>';
  box.innerHTML=h;
  drawPanel(i); ctlPanel(i); showPanel(i);
}
function canId(i){ return i===0?'flCan':('flCan'+i); }
function panSet(i,k,v){
  var P=FLOW.panels[i];
  P[k]=v;
  if(k==='view'){ P.draw=null; if(v==='hist'&&P.mode==='quad') P.mode='line'; }
  paintPanel(i);
}
function panDel(i){
  if(i<=0) return;
  FLOW.panels.splice(i,1);
  renderFlow();
}
function panFromGate(id){
  if(FLOW.panels.length>=4){ toast(T('En fazla dört grafik')); return; }
  var g=gateById(id); if(!g) return;
  var P=newPanel(id);
  /* alt grafikte kapının kendi eksenlerinden farklı bir şey göstermek mantıklı */
  P.xi=g.yi!=null?g.yi:g.xi; P.yi=g.xi;
  P.xk=g.yk||g.xk; P.yk=g.xk;
  FLOW.panels.push(P);
  renderFlow();
  var el=$('pan'+(FLOW.panels.length-1));
  if(el&&el.scrollIntoView) el.scrollIntoView({block:'start',behavior:'smooth'});
}

function chanSel(id,sel,oni){
  var D=FLOW.D;
  return '<select class="inp sm" id="'+id+'" onchange="'+oni+'">'+
    D.pars.map(function(p,i){
      return '<option value="'+i+'"'+(i===sel?' selected':'')+'>'+esc(p.label)+'</option>';
    }).join('')+'</select>';
}
function scaleSeg(i,which){
  var P=FLOW.panels[i];
  return '<div class="seg xs">'+SCALES.map(function(s){
    return '<button class="'+(P[which]===s[0]?'on':'')+'" onclick="panScale('+i+',\''+which+
      '\',\''+s[0]+'\')">'+s[1]+'</button>';
  }).join('')+'</div>';
}
function panScale(i,which,v){
  FLOW.panels[i][which]=v;
  gateEvalAll(); renderFlow();
}
function panChan(i,which,v){
  FLOW.panels[i][which]=+v;
  gateEvalAll(); drawPanel(i); showPanel(i); ctlPanel(i);
}
function ctlPanel(i){
  var el=$('ctl'+i); if(!el) return;
  var P=FLOW.panels[i];
  var h='<div class="row2" style="margin-top:8px"><div>';
  h+='<label class="fl">X</label>'+chanSel('flX'+i,P.xi,'panChan('+i+',\'xi\',this.value)');
  h+=scaleSeg(i,'xk')+'</div><div>';
  if(P.view==='den'){
    h+='<label class="fl">Y</label>'+chanSel('flY'+i,P.yi,'panChan('+i+',\'yi\',this.value)');
    h+=scaleSeg(i,'yk');
  } else h+='<label class="fl">&nbsp;</label>';
  h+='</div></div>';

  if(P.xk==='asinh'||P.yk==='asinh')
    h+=sld('flCof'+i,T('asinh eş katsayısı'),5,2000,FLOW.cof,
           'FLOW.cof=+this.value;gateEvalAll();renderFlow()');

  /* kapı kurma araçları */
  var tools=P.view==='hist'?[['line',T('aralık')]]
                           :[['poly',T('çokgen')],['quad',T('kadran')],['line',T('aralık')]];
  h+='<div class="seg sm" style="margin-top:10px">'+tools.map(function(m){
       return '<button class="'+(P.mode===m[0]?'on':'')+'" onclick="panSetMode('+i+',\''+m[0]+
         '\')">'+m[1]+'</button>';
     }).join('')+'</div>';
  var np=P.draw?P.draw.length:0;
  if(P.mode==='poly'){
    h+='<div class="note sm">'+(np?T('Köşe sayısı: ')+np+(np>=3?' · '+T('kapatmaya hazır'):''):
          T('Grafikte köşelere dokunun; en az üç köşeden sonra kapatın.'))+'</div>';
    if(np>=3) h+='<button class="btn sm" onclick="polyClose('+i+')">'+T('Kapat ve gate yap')+'</button>';
  } else if(P.mode==='line'){
    h+='<div class="note sm">'+(np===1?T('İkinci sınıra dokunun.'):
          T('Aralığın iki sınırına dokunun. Histogramda pozitiflik eşiği için en kullanışlısı budur.'))+'</div>';
  } else h+='<div class="note sm">'+T('Grafikte bir noktaya dokunun; orası dört kadrana bölünür.')+'</div>';
  if(np) h+='<button class="btn sm ghost" onclick="FLOW.panels['+i+'].draw=null;drawPanel('+i+');ctlPanel('+i+')">'+T('Vazgeç')+'</button>';
  el.innerHTML=h;
}
function panSetMode(i,m){
  var P=FLOW.panels[i];
  P.mode=m; P.draw=null;
  drawPanel(i); ctlPanel(i);
}
/* panelin altındaki kapı listesi — tüm panellerin ortak ağacı */
function flowTail(){
  var el=$('flTail'); if(!el) return;
  el.innerHTML=(!FLOW.comp&&FLOW.D.spill?
      '<div class="note warn sm">'+T('Dosyada spillover matrisi var ama uygulanmadı. Kompanze edilmemiş kanallarda pozitiflik olduğundan yüksek çıkar.')+'</div>':'')+
    gateList()+
    '<button class="btn sm ghost" onclick="flowToNote()">'+T('Deftere yaz')+'</button>'+
    (FLOW.D.spill&&!FLOW.comp?
      '<button class="btn sm" onclick="doComp()">'+T('Kompanzasyonu uygula')+' ('+FLOW.D.spill.n+' '+T('kanal')+')</button>'+
      '<button class="btn sm ghost" onclick="showLearn(\'flow-comp\')">'+T('Kompanzasyon nedir?')+'</button>':'')+
    (!FLOW.D.spill?
      '<div class="note sm">'+T('Bu dosyada spillover matrisi yok.')+
      ' <a href="#" onclick="showLearn(\'flow-comp\');return false">'+T('Neden?')+'</a></div>'+
      '<button class="btn sm" onclick="showComp()">'+T('Tek-boyalı kontrollerden matris kur')+'</button>':'')+
    (FLOW.D.n>120000?
      sld('flSub',T('çizimde her N. olay'),1,20,FLOW.sub,'FLOW.sub=+this.value;FLOW.panels.forEach(function(p,i){drawPanel(i);})')+
      '<div class="note sm">'+T('Yalnız çizimi seyreltir; yüzdeler hep tüm olaylardan hesaplanır.')+'</div>':'');
}
/* ---------- çizim ---------- */
function drawPanel(i){
  var c=$(canId(i)); if(!c||!FLOW.D) return;
  var P=FLOW.panels[i];
  var dpr=Math.min(window.devicePixelRatio||1,2.5);
  var cssW=c.clientWidth||340, cssH=Math.round(cssW*(FLOW.panels.length>1?0.76:0.92));
  c.width=Math.round(cssW*dpr); c.height=Math.round(cssH*dpr);
  c.style.height=cssH+'px';
  var x=c.getContext('2d');
  x.setTransform(dpr,0,0,dpr,0,0);
  x.clearRect(0,0,cssW,cssH);
  var x0=FM.L,y0=FM.T,w=cssW-FM.L-FM.R,h=cssH-FM.T-FM.B;
  P.rect={x:x0,y:y0,w:w,h:h};
  if(i===0) FLOW.rect=P.rect;
  x.fillStyle='#0b0d12'; x.fillRect(x0,y0,w,h);
  if(P.view==='hist') drawHist(x,x0,y0,w,h,P,i);
  else drawDen(x,x0,y0,w,h,dpr,P,i);
  x.strokeStyle='#2a2f3a'; x.lineWidth=1;
  x.strokeRect(x0+0.5,y0+0.5,w-1,h-1);
  flowBind(c,i);
}
/* eski ad: testler ve tek panelli çağrılar için */
function drawFlow(){ drawPanel(0); }
function ctlFlow(){ ctlPanel(0); }
function showFlow(){ showPanel(0); }

function drawDen(x,x0,y0,w,h,dpr,P,i){
  P=P||FLOW.panels[0];
  var want=Math.round(Math.sqrt(Math.max(1,FLOW.D.n/FLOW.sub)/2.5));
  var px=Math.max(72,Math.min(Math.min(420,Math.round(w*dpr)),want));
  var G=flowGrid(px,px,P);
  P.lastN=G.n; if(P===FLOW.panels[0]) FLOW.lastN=G.n;
  if(G.max) flowPaint(x,G,x0,y0,w,h);
  axes(x,G.s.x,G.s.y,x0,y0,w,h,P);
  overlayGates(x,G.s,x0,y0,w,h,P,i);
}
function drawHist(x,x0,y0,w,h,P,i){
  P=P||FLOW.panels[0];
  var H=flowHist1(Math.min(256,Math.round(w)),P);
  P.lastN=H.n; if(P===FLOW.panels[0]) FLOW.lastN=H.n;
  if(H.max){
    x.beginPath();
    x.moveTo(x0,y0+h);
    for(var k=0;k<H.nb;k++){
      var px=x0+(k+0.5)/H.nb*w, py=y0+h-(H.h[k]/H.max)*h*0.94;
      x.lineTo(px,py);
    }
    x.lineTo(x0+w,y0+h);
    x.closePath();
    x.fillStyle='rgba(90,160,230,0.28)'; x.fill();
    x.strokeStyle='#6fb0ee'; x.lineWidth=1.4; x.stroke();
  }
  axes(x,H.s,null,x0,y0,w,h,P);
  overlayLines(x,H.s,x0,y0,w,h,P);
}
function axes(x,sx,sy,x0,y0,w,h,P){
  P=P||FLOW.panels[0];
  var D=FLOW.D;
  x.font='9px -apple-system,system-ui,sans-serif';
  x.fillStyle='#8b93a3'; x.strokeStyle='#232833'; x.lineWidth=1;
  var lastX=-1e9;
  scaleTicks(sx).forEach(function(t){
    var px=x0+t.t*w;
    x.beginPath();
    x.moveTo(px,y0+h); x.lineTo(px,y0+h+(t.big?5:2.5)); x.stroke();
    if(t.l&&px-lastX>=30){ x.textAlign='center'; x.fillText(t.l,px,y0+h+15); lastX=px; }
  });
  var lastY=1e9;
  if(sy) scaleTicks(sy).forEach(function(t){
    var py=y0+h-t.t*h;
    x.beginPath();
    x.moveTo(x0,py); x.lineTo(x0-(t.big?5:2.5),py); x.stroke();
    if(t.l&&lastY-py>=13){ x.textAlign='right'; x.textBaseline='middle';
      x.fillText(t.l,x0-7,py); lastY=py; }
  });
  x.textBaseline='alphabetic'; x.fillStyle='#aeb6c6';
  x.textAlign='center';
  x.fillText(trunc(D.pars[P.xi].label,30),x0+w/2,y0+h+29);
  x.save(); x.translate(10,y0+h/2); x.rotate(-Math.PI/2);
  x.fillText(sy?trunc(D.pars[P.yi].label,26):T('olay sayısı'),0,0); x.restore();
}
/* histogramda aralık kapıları + çizilmekte olan sınırlar */
function overlayLines(x,s,x0,y0,w,h,P){
  var px=function(v){ return x0+s.pos(v)*w; };
  (P.draw||[]).forEach(function(d){
    var q=px(d[0]);
    x.strokeStyle='#ffd166'; x.lineWidth=1.6;
    x.beginPath(); x.moveTo(q,y0); x.lineTo(q,y0+h); x.stroke();
  });
  FLOW.gates.forEach(function(g){
    if(g.type!=='line'||g.xi!==P.xi) return;
    var on=(P.gate===g.id);
    var a=px(Math.min(g.lo,g.hi)), b=px(Math.max(g.lo,g.hi));
    x.fillStyle=on?'rgba(126,231,135,0.13)':'rgba(220,226,238,0.07)';
    x.fillRect(Math.max(x0,a),y0,Math.min(x0+w,b)-Math.max(x0,a),h);
    x.strokeStyle=on?'#7ee787':'rgba(220,226,238,0.55)';
    x.lineWidth=on?2:1.2;
    x.beginPath();
    x.moveTo(a,y0); x.lineTo(a,y0+h); x.moveTo(b,y0); x.lineTo(b,y0+h);
    x.stroke();
    x.font='10px -apple-system,system-ui,sans-serif'; x.textAlign='left';
    x.fillStyle='#e6edf3';
    x.fillText(g.name+' %'+g.pct.toFixed(1),Math.max(x0+3,a+4),y0+13);
  });
}
function overlayGates(x,s,x0,y0,w,h,P,pi){
  P=P||FLOW.panels[0];
  var PT=function(vx,vy){ return [x0+s.x.pos(vx)*w, y0+h-s.y.pos(vy)*h]; };
  /* çizilmekte olan çokgen ya da aralık */
  if(P.mode==='line'&&P.draw&&P.draw.length){
    x.strokeStyle='#ffd166'; x.lineWidth=1.6;
    P.draw.forEach(function(d){
      var q=x0+s.x.pos(d[0])*w;
      x.beginPath(); x.moveTo(q,y0); x.lineTo(q,y0+h); x.stroke();
    });
  }
  if(P.mode!=='line'&&P.draw&&P.draw.length){
    x.strokeStyle='#ffd166'; x.lineWidth=1.6;
    x.beginPath();
    P.draw.forEach(function(p,i){ var q=PT(p[0],p[1]); i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]); });
    x.stroke();
    x.fillStyle='#ffd166';
    P.draw.forEach(function(p){ var q=PT(p[0],p[1]); x.beginPath(); x.arc(q[0],q[1],3.5,0,7); x.fill(); });
  }
  var own=function(g){ return (g.parent||null)===(P.gate||null); };
  FLOW.gates.forEach(function(g){
    if(!own(g)) return;
    if(g.type==='line'){
      if(g.xi!==P.xi) return;
      var la=x0+s.x.pos(Math.min(g.lo,g.hi))*w, lb=x0+s.x.pos(Math.max(g.lo,g.hi))*w;
      var onL=(FLOW.hot===g.id);
      x.strokeStyle=onL?'#7ee787':'rgba(220,226,238,0.7)';
      x.lineWidth=onL?2:1.3;
      x.beginPath(); x.moveTo(la,y0); x.lineTo(la,y0+h); x.moveTo(lb,y0); x.lineTo(lb,y0+h); x.stroke();
      gLabel(x,g,Math.max(x0+3,la+4),y0+13);
      return;
    }
    if(g.xi!==P.xi||g.yi!==P.yi) return;
    var on=(FLOW.hot===g.id);
    x.strokeStyle=on?'#7ee787':'rgba(220,226,238,0.7)';
    x.lineWidth=on?2:1.3;
    if(g.type==='poly'){
      x.beginPath();
      g.pts.forEach(function(p,i){ var q=PT(p[0],p[1]); i?x.lineTo(q[0],q[1]):x.moveTo(q[0],q[1]); });
      x.closePath(); x.stroke();
      var c0=PT(g.pts[0][0],g.pts[0][1]);
      gLabel(x,g,c0[0]+4,c0[1]-4);
    } else if(g.q===0){            /* kadran çizgilerini bir kez çiz */
      var q=PT(g.vx,g.vy);
      x.beginPath(); x.moveTo(x0,q[1]); x.lineTo(x0+w,q[1]);
      x.moveTo(q[0],y0); x.lineTo(q[0],y0+h); x.stroke();
    }
  });
  /* kadran yüzdeleri dört köşeye */
  var qs=FLOW.gates.filter(function(g){return g.type==='quad'&&own(g)&&g.xi===P.xi&&g.yi===P.yi;});
  if(qs.length){
    x.font='10.5px -apple-system,system-ui,sans-serif';
    x.fillStyle='#e6edf3';
    qs.forEach(function(g){
      var right=!!(g.q&1), top=!!(g.q&2);
      x.textAlign=right?'right':'left';
      x.fillText('%'+g.pct.toFixed(1),
                 right?x0+w-5:x0+5,
                 top?y0+14:y0+h-6);
    });
  }
}
function gLabel(x,g,px,py){
  x.font='10px -apple-system,system-ui,sans-serif';
  x.textAlign='left'; x.fillStyle='#e6edf3';
  x.fillText(g.name+' %'+g.pct.toFixed(1),px,py);
}

/* ==================================================================
   FLOW — dosya, dokunma, gate kurma, çıktı
   ================================================================== */
function fcsLoad(inp){
  var f=inp&&inp.files&&inp.files[0]; if(!f) return;
  FLOW.err=''; FLOW.busy=true; FLOW.name=f.name; renderFlow();
  var r=new FileReader();
  r.onerror=function(){ FLOW.busy=false; FLOW.err=T('Dosya okunamadı'); renderFlow(); };
  r.onload=function(){
    var D;
    try{ D=fcsParse(r.result); }
    catch(e){ FLOW.busy=false; FLOW.err=e.message; renderFlow(); return; }
    FLOW.busy=false; FLOW.D=D; FLOW.comp=false; FLOW.sample=false;
    FLOW.gates=[]; panelReset();
    FLOW.panels[0].xi=0; FLOW.panels[0].yi=Math.min(1,D.pars.length-1);
    FLOW.sub=D.n>400000?4:D.n>150000?2:1;
    /* dağılım kanalları doğrusal, floresan kanalları logicle açılsın */
    FLOW.panels[0].xk=scatterLike(D.pars[FLOW.panels[0].xi])?'lin':'logicle';
    FLOW.panels[0].yk=scatterLike(D.pars[FLOW.panels[0].yi])?'lin':'logicle';
    renderFlow();
  };
  r.readAsArrayBuffer(f);
}
function scatterLike(p){
  return /^(FSC|SSC|TIME)/i.test(p.n)&&!p.logged;
}
function doComp(){
  if(!FLOW.D||!FLOW.D.spill) return;
  if(fcsCompensate(FLOW.D)){ FLOW.comp=true; gateEvalAll(); renderFlow(); toast(T('Kompanzasyon uygulandı')); }
  else toast(T('Spillover matrisi tersine çevrilemedi'));
}

/* ---------- dokunma ---------- */
function flowBind(c,i){
  if(c._fbound) return; c._fbound=1;
  c.addEventListener('pointerdown',function(e){
    if(!FLOW.D) return;
    var P=FLOW.panels[i]; if(!P||!P.rect) return;
    e.preventDefault();
    var r=c.getBoundingClientRect(),R=P.rect;
    var px=(e.clientX-r.left)-R.x, py=(e.clientY-r.top)-R.y;
    if(px<0||py<0||px>R.w||py>R.h) return;
    if(P.view==='hist'){
      var sx=mkScale(P.xk,FLOW.D.pars[P.xi],FLOW.cof);
      lineTap(i,sx.val(px/R.w));
      return;
    }
    var s=flowScales(P);
    var vx=s.x.val(px/R.w), vy=s.y.val(1-py/R.h);
    if(P.mode==='poly'){
      if(!P.draw) P.draw=[];
      P.draw.push([vx,vy]);
      drawPanel(i); ctlPanel(i);
    } else if(P.mode==='line'){
      lineTap(i,vx);
    } else quadMake(vx,vy,i);
  });
}
/* aralık kapısı: iki dokunuş */
function lineTap(i,v){
  var P=FLOW.panels[i];
  if(!P.draw) P.draw=[];
  P.draw.push([v]);
  if(P.draw.length>=2){
    var lo=P.draw[0][0], hi=P.draw[1][0];
    P.draw=null;
    lineClose(i,lo,hi);
    return;
  }
  drawPanel(i); ctlPanel(i);
}
function lineClose(i,lo,hi){
  var P=FLOW.panels[i];
  if(lo===hi) return;
  var g={id:uid(), type:'line', lo:Math.min(lo,hi), hi:Math.max(lo,hi),
         xi:P.xi, xk:P.xk, yi:P.yi, yk:P.yk,
         parent:P.gate,
         name:'L'+(FLOW.gates.filter(function(x){return x.type==='line';}).length+1)};
  FLOW.gates.push(g);
  gateEval(g); FLOW.hot=g.id;
  renderFlow();
}
function polyClose(i){
  i=i||0;
  var P=FLOW.panels[i];
  if(!P.draw||P.draw.length<3) return;
  var g={id:uid(), type:'poly', pts:P.draw.slice(),
         xi:P.xi, yi:P.yi, xk:P.xk, yk:P.yk,
         parent:P.gate,
         name:'G'+(FLOW.gates.filter(function(x){return x.type==='poly';}).length+1)};
  FLOW.gates.push(g); P.draw=null;
  gateEval(g); FLOW.hot=g.id;
  renderFlow();
}
function quadMake(vx,vy,i){
  i=i||0;
  var P=FLOW.panels[i];
  FLOW.gates=FLOW.gates.filter(function(g){
    return !(g.type==='quad'&&g.xi===P.xi&&g.yi===P.yi&&g.parent===P.gate);
  });
  var names=['Q3 (−/−)','Q4 (+/−)','Q1 (−/+)','Q2 (+/+)'];
  var par=P.gate;
  for(var q=0;q<4;q++){
    var g={id:uid(), type:'quad', q:q, vx:vx, vy:vy,
           xi:P.xi, yi:P.yi, xk:P.xk, yk:P.yk,
           parent:par, name:names[q]};
    FLOW.gates.push(g); gateEval(g);
  }
  renderFlow();
}
function gateDel(id){
  var kids=FLOW.gates.filter(function(g){return g.parent===id;});
  kids.forEach(function(k){ gateDel(k.id); });
  FLOW.gates=FLOW.gates.filter(function(g){return g.id!==id;});
  FLOW.panels.forEach(function(P){ if(P.gate===id) P.gate=null; });
  FLOW.panels=FLOW.panels.filter(function(P,i){ return i===0||P.gate!=null; });
  renderFlow();
}
/* ---------- kapı listesi ---------- */
function gateList(){
  if(!FLOW.gates.length) return '';
  var D=FLOW.D;
  var h='<div class="lanerow" style="margin-top:12px"><b>'+T('Gate\'ler')+'</b></div>';
  FLOW.gates.slice().sort(function(a,b){return gateDepth(a)-gateDepth(b);}).forEach(function(g){
    var d=gateDepth(g);
    var shown=FLOW.panels.some(function(P){ return P.gate===g.id; });
    h+='<div class="lanerow" style="padding-left:'+(d*14)+'px">'+
       '<span style="font-size:11.5px">'+esc(g.name)+' · '+num(g.n,0)+' · %'+g.pct.toFixed(1)+'</span>'+
       (shown?'<i class="tag ok">'+T('açık')+'</i>'
             :'<button class="btn xs" onclick="panFromGate(\''+g.id+'\')">'+T('yeni grafik')+'</button>')+
       '<button class="btn xs ghost" onclick="gateDel(\''+g.id+'\')">×</button></div>';
  });
  return h;
}
/* ---------- çıktı ---------- */
function showPanel(i){
  var el=$('out'+i); if(!el||!FLOW.D) return;
  var P=FLOW.panels[i];
  var D=FLOW.D,g=gateById(P.gate);
  var n=g?g.n:D.n;
  var h='<div class="statrow"><b>'+(g?esc(g.name):T('tüm olaylar'))+'</b><span>'+
        num(n,0)+' '+T('olay')+
        (g?(g.parent?' · %'+g.pct.toFixed(2)+' '+T('üstünün')+
                     ' · %'+g.pctAll.toFixed(2)+' '+T('tümünün')
                   :' · %'+g.pctAll.toFixed(2)):'')+'</span></div>';

  /* seçili pencerede görünen kanalın istatistikleri */
  var st=flowStats(P.xi,g&&g.mask);
  if(st){
    h+='<div class="statrow"><span>'+esc(trunc(D.pars[P.xi].label,22))+'</span><span>'+
       T('ortanca')+' '+num(st.med,3)+' · '+T('ort.')+' '+num(st.mean,3)+'</span></div>';
    if(P.view==='den'){
      var sy=flowStats(P.yi,g&&g.mask);
      h+='<div class="statrow"><span>'+esc(trunc(D.pars[P.yi].label,22))+'</span><span>'+
         T('ortanca')+' '+num(sy.med,3)+' · '+T('ort.')+' '+num(sy.mean,3)+'</span></div>';
    }
  }
  if(n<300) h+='<div class="note warn sm">'+T('Bu kapıda 300\'den az olay var; yüzde de ortanca da oynak olur.')+'</div>';
  el.innerHTML=h;
}
function flowStats(pi,mask){
  var c=FLOW.D.cols[pi],N=FLOW.D.n,v=[],s=0,e;
  for(e=0;e<N;e++){ if(mask&&!mask[e]) continue; v.push(c[e]); s+=c[e]; }
  if(!v.length) return null;
  v.sort(function(a,b){return a-b;});
  var m=v.length>>1;
  return {med:v.length%2?v[m]:(v[m-1]+v[m])/2, mean:s/v.length, n:v.length};
}
function flowToNote(){
  if(!FLOW.D) return;
  var D=FLOW.D,lines=[];
  lines.push(T('Dosya')+': '+FLOW.name+' · '+num(D.n,0)+' '+T('olay')+' · '+D.ver);
  if(FLOW.sample) lines.push('⚠ '+T('ÖRNEK VERİ — uygulamanın ürettiği sentetik dosya, gerçek ölçüm değil.'));
  lines.push(T('Kompanzasyon')+': '+(FLOW.comp?T('uygulandı'):D.spill?T('matris var, uygulanmadı'):T('matris yok')));
  FLOW.panels.forEach(function(P,i){
    var pg=gateById(P.gate);
    lines.push(T('Grafik')+' '+(i+1)+': '+(pg?pg.name:T('tüm olaylar'))+' — '+
      D.pars[P.xi].label+' ('+P.xk+')'+
      (P.view==='den'?' × '+D.pars[P.yi].label+' ('+P.yk+')':' '+T('histogram')));
  });
  lines.push('');
  FLOW.gates.slice().sort(function(a,b){return gateDepth(a)-gateDepth(b);}).forEach(function(g){
    lines.push(new Array(gateDepth(g)+1).join('  ')+g.name+': '+num(g.n,0)+
      ' · %'+g.pct.toFixed(2)+(g.parent?' '+T('üstünün'):'')+' · %'+g.pctAll.toFixed(2)+' '+T('tümünün'));
  });
  var note={id:uid(), at:Date.now(), kind:'flow',
            title:T('Flow')+' · '+trunc(FLOW.name,20), body:lines.join('\n')};
  var c=$('flCan');
  try{ if(c) note.img=c.toDataURL('image/jpeg',0.82); }catch(e){}
  Store.put('notes',note).then(function(){ toast(T('Deftere yazıldı')); repaintNotes(); },
    function(){ toast(T('Kaydedilemedi — yer dolmuş olabilir')); });
}

/* ==================================================================
   qPCR — ΔΔCt (Livak) ve verim düzeltmeli Pfaffl
   Livak & Schmittgen 2001, Methods 25:402 · Pfaffl 2001, NAR 29:e45
   ================================================================== */
var QP={raw:'', rows:[], ref:[], cal:'', eff:{}, res:null, err:'', useEff:false, sample:false};

/* --- yapıştırılan tabloyu ayrıştır: CSV, TSV ya da birden çok boşluk --- */
/* Ayracı başlık satırından bir kez belirle ve tüm satırlarda onu kullan.
   Satır satır tahmin edersek '20,0' gibi ondalık virgüllü hücreler bozuyor. */
function qpDelim(lines){
  for(var i=0;i<Math.min(lines.length,25);i++){
    var l=lines[i];
    if(!/\b(ct|cq|cp)\b/i.test(l)) continue;
    if(l.indexOf('\t')>=0) return '\t';
    if(l.indexOf(';')>=0) return ';';
    if(l.indexOf(',')>=0) return ',';
    return null;            /* boşlukla hizalanmış */
  }
  return null;
}
function qpSplit(line,d){
  if(d===null||d===undefined) return line.split(/\s{2,}/);
  return line.split(d);
}
function qpParse(txt){
  var lines=txt.split(/\r?\n/).filter(function(l){ return l.trim().length; });
  if(lines.length<2) throw new Error(T('En az bir başlık satırı ve bir veri satırı gerekir.'));
  var D=qpDelim(lines);
  /* başlık satırını bul: Ct/Cq sütunu olan ilk satır */
  var hi=-1,cols=null;
  for(var i=0;i<Math.min(lines.length,25);i++){
    var c=qpSplit(lines[i],D).map(function(x){ return x.trim(); });
    if(c.some(function(x){ return /^(ct|cq|c\.t\.|crossing point|cp)$/i.test(x); })){ hi=i; cols=c; break; }
  }
  if(hi<0) throw new Error(T('Ct (ya da Cq) sütunu bulunamadı. Başlık satırı tabloda olmalı.'));
  var find=function(re){
    for(var k=0;k<cols.length;k++) if(re.test(cols[k])) return k;
    return -1;
  };
  var iS=find(/^(sample|sample name|örnek|numune|specimen)$/i);
  if(iS<0) iS=find(/sample|örnek|numune/i);
  var iT=find(/^(target|target name|gene|detector|assay|hedef|gen)$/i);
  if(iT<0) iT=find(/target|gene|detector|assay|hedef/i);
  var iC=find(/^(ct|cq|c\.t\.|crossing point|cp)$/i);
  var iW=find(/^(well|well position|pos|kuyu)$/i);
  if(iS<0) throw new Error(T('Örnek adı sütunu bulunamadı (Sample / Örnek).'));
  if(iT<0) throw new Error(T('Hedef gen sütunu bulunamadı (Target / Gene / Hedef).'));

  var rows=[],undet=0,wells=[];
  for(var j=hi+1;j<lines.length;j++){
    var c2=qpSplit(lines[j],D).map(function(x){ return x.trim().replace(/^"|"$/g,''); });
    if(c2.length<=Math.max(iS,iT,iC)) continue;
    var s=c2[iS],t=c2[iT],cv=c2[iC];
    if(!s||!t) continue;
    var v;
    if(/^(undetermined|undet|n\/?a|-|)$/i.test(cv)){ v=null; undet++; }
    else { v=parseFloat(cv.replace(',','.')); if(!isFinite(v)) continue; }
    rows.push({s:s,t:t,ct:v});
    wells.push(iW>=0?c2[iW]:null);
  }
  if(!rows.length) throw new Error(T('Veri satırı okunamadı.'));
  return {rows:rows, undet:undet, cols:cols, wells:wells};
}

/* --- teknik tekrarları topla --- */
function qpGroup(rows){
  var m={},keys=[];
  rows.forEach(function(r){
    var k=r.s+'\u0000'+r.t;
    if(!m[k]){ m[k]={s:r.s,t:r.t,v:[],undet:0}; keys.push(k); }
    if(r.ct==null) m[k].undet++; else m[k].v.push(r.ct);
  });
  return keys.map(function(k){
    var g=m[k],n=g.v.length;
    var mean=n?g.v.reduce(function(a,b){return a+b;},0)/n:null;
    var sd=0;
    if(n>1){
      var ss=g.v.reduce(function(a,b){ return a+(b-mean)*(b-mean); },0);
      sd=Math.sqrt(ss/(n-1));
    }
    return {s:g.s,t:g.t,mean:mean,sd:sd,n:n,undet:g.undet,vals:g.v.slice()};
  });
}
function qpSamples(g){ var o=[],seen={}; g.forEach(function(x){ if(!seen[x.s]){seen[x.s]=1;o.push(x.s);} }); return o; }
function qpTargets(g){ var o=[],seen={}; g.forEach(function(x){ if(!seen[x.t]){seen[x.t]=1;o.push(x.t);} }); return o; }

function isNTC(name){ return /^(ntc|blank|no[\s_-]?template|nt?c\b|su|water|h2o|boş)/i.test(name.trim()); }

/* --- ΔΔCt --- */
function qpRun(){
  QP.err='';
  var g=qpGroup(QP.rows);
  if(!QP.ref.length){ QP.res=null; QP.err=T('Referans gen seçin.'); return; }
  if(!QP.cal){ QP.res=null; QP.err=T('Kalibratör örnek seçin.'); return; }
  var samples=qpSamples(g).filter(function(s){ return !isNTC(s); });
  var targets=qpTargets(g).filter(function(t){ return QP.ref.indexOf(t)<0; });
  var at=function(s,t){ for(var i=0;i<g.length;i++) if(g[i].s===s&&g[i].t===t) return g[i]; return null; };

  /* referans: birden çok gen varsa Ct'lerin ortalaması (geometrik ort. log uzayda = aritmetik) */
  var refOf=function(s){
    var ms=[],vs=0,k=0;
    for(var i=0;i<QP.ref.length;i++){
      var r=at(s,QP.ref[i]);
      if(!r||r.mean==null) return null;
      ms.push(r.mean); vs+=r.sd*r.sd; k++;
    }
    return {mean:ms.reduce(function(a,b){return a+b;},0)/k, sd:Math.sqrt(vs)/k};
  };
  var E=function(t){
    var e=QP.useEff?parseFloat(QP.eff[t]):2;
    return (isFinite(e)&&e>1&&e<=2.5)?e:2;
  };

  var out=[],warn=[];
  targets.forEach(function(t){
    var cal=at(QP.cal,t), calRef=refOf(QP.cal);
    if(!cal||cal.mean==null||!calRef){ warn.push(T('Kalibratörde ölçüm yok: ')+t); return; }
    var dCal=cal.mean-calRef.mean, sdCal=Math.sqrt(cal.sd*cal.sd+calRef.sd*calRef.sd);
    samples.forEach(function(s){
      var x=at(s,t), rf=refOf(s);
      if(!x||!rf) return;
      if(x.mean==null){
        out.push({s:s,t:t,ct:null,fold:null,n:x.n,undet:x.undet,sd:0});
        return;
      }
      var d=x.mean-rf.mean, sdD=Math.sqrt(x.sd*x.sd+rf.sd*rf.sd);
      var dd=d-dCal, sdDD=Math.sqrt(sdD*sdD+sdCal*sdCal);
      var e=E(t), er=QP.useEff?E(QP.ref[0]):2;
      var fold=QP.useEff? Math.pow(e,-(x.mean-cal.mean))/Math.pow(er,-(rf.mean-calRef.mean))
                        : Math.pow(2,-dd);
      out.push({s:s,t:t,ct:x.mean,sdCt:x.sd,n:x.n,undet:x.undet,
                dct:d,ddct:dd,sd:sdDD,fold:fold,
                lo:Math.pow(2,-(dd+sdDD)), hi:Math.pow(2,-(dd-sdDD))});
    });
  });

  /* --- uyarılar --- */
  g.forEach(function(x){
    if(x.n>1&&x.sd>0.5) warn.push(T('Tekrarlar arası SS yüksek')+' ('+x.sd.toFixed(2)+'): '+x.s+' / '+x.t);
    if(x.mean!=null&&x.mean>35&&!isNTC(x.s))
      warn.push(T('Ct 35 üstü, güvenilmez')+' ('+x.mean.toFixed(1)+'): '+x.s+' / '+x.t);
    if(x.n===1&&!isNTC(x.s)) warn.push(T('Tek tekrar, hata hesaplanamaz')+': '+x.s+' / '+x.t);
    if(isNTC(x.s)&&x.mean!=null&&x.mean<35)
      warn.push(T('NTC\'de sinyal var, bulaşma olabilir')+' (Ct '+x.mean.toFixed(1)+'): '+x.s+' / '+x.t);
  });
  /* referans gen kararlılığı */
  QP.ref.forEach(function(rg){
    var vs=samples.map(function(s){ var r=at(s,rg); return r?r.mean:null; })
                  .filter(function(v){ return v!=null; });
    if(vs.length<2) return;
    var span=Math.max.apply(null,vs)-Math.min.apply(null,vs);
    if(span>1.5) warn.push(T('Referans gen örnekler arasında oynuyor')+' ('+span.toFixed(1)+' Ct): '+rg);
  });

  QP.res={rows:out, groups:g, warn:warn.filter(function(v,i,a){return a.indexOf(v)===i;}),
          samples:samples, targets:targets};
}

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