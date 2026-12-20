
/* lisans etiketleri: ne kadar serbest olduğu bir bakışta görünsün */
var LICS={
  method:{t:'standart yöntem',c:'ok',
    d:'Yaygın kullanılan bir yöntemin bu uygulama için yazılmış anlatımı. Kimsenin telifli metni değil; varsa birincil kaynak ayrıca verilmiştir.'},
  cc0:{t:'CC0',c:'ok',d:'Kamuya bırakılmış.'},
  ccby:{t:'CC BY',c:'ok',d:'Kaynak gösterilerek serbestçe kullanılabilir.'},
  ccbysa:{t:'CC BY-SA',c:'ok',d:'Kaynak gösterilerek kullanılabilir; türevleri aynı lisansla paylaşılmalı.'},
  params:{t:'yalnızca parametre',c:'warn',
    d:'Üreticinin el kitabı teliflidir ve buraya kopyalanmamıştır. Burada yalnızca sayısal koşullar ve resmî bağlantı vardır; adımların tamamı için el kitabına bakın.'},
  own:{t:'kendi protokolüm',c:'',d:'Bu cihazda sizin yazdığınız kayıt.'},
  lab:{t:'lab protokolü',c:'ok',
    d:'Laboratuvarınızın Benchling\'indeki kayıttan özetlendi. Tamamı ve son hâli için karttaki bağlantıya bakın — Benchling\'de değişmiş olabilir.'},
  imported:{t:'dışarıdan',c:'warn',d:'Dışarıdan aktarılmış; lisansını siz bilirsiniz.'}
};
function licTag(l){
  var L=LICS[l]||LICS.imported;
  return '<i class="tag'+(L.c?' '+L.c:'')+'">'+T(L.t)+'</i>';
}

/* protokol içeriği: İngilizce karşılığı varsa onu ver.
   Gömülü protokoller şimdilik Türkçe; p.en eklendiğinde kendiliğinden kullanılır. */
function tp(o,f){
  if(LANG==='en'&&o&&o.en&&o.en[f]!==undefined) return o.en[f];
  return o?o[f]:undefined;
}
function tpSteps(o){
  if(LANG==='en'&&o&&o.en&&o.en.steps) return o.en.steps;
  return (o&&o.steps)||[];
}
function tpMats(o){
  if(LANG==='en'&&o&&o.en&&o.en.mats) return o.en.mats;
  return (o&&o.mats)||[];
}
function protoIsTr(o){ return LANG==='en'&&o&&!o.en&&o.builtin; }

var LABTABS=[['akb','AKB Lab'],['abugoot','AbuGoot Lab']];
var PQ={q:'', cat:'', tab:'proto'};
var PROTOS=[], KITS=[];

function loadProtos(){
  return Promise.all([Store.all('protocols'),Store.all('kits')]).then(function(r){
    PROTOS=r[0]; KITS=r[1];
    PROTOS.sort(function(a,b){ return (a.cat===b.cat)
      ? String(a.name).localeCompare(String(b.name),LANG==='en'?'en':'tr')
      : PCATS.map(function(x){return x[0];}).indexOf(a.cat)-
        PCATS.map(function(x){return x[0];}).indexOf(b.cat); });
    KITS.sort(function(a,b){return String(a.name).localeCompare(String(b.name));});
  });
}
/* ilk açılışta gömülü protokolleri yaz; kullanıcının düzenlediklerine dokunma */
function seedProtocols(){
  return Promise.all([Store.all('protocols'),Store.all('kits')]).then(function(r){
    var have={}, haveK={};
    r[0].forEach(function(p){ have[p.id]=p; });
    r[1].forEach(function(k){ haveK[k.id]=k; });
    var jobs=[];
    BUILTIN.forEach(function(p){
      var old=have[p.id];
      if(!old) jobs.push(Store.put('protocols',JSON.parse(JSON.stringify(p))));
      else if(!old.edited&&(old.sv||0)<(p.sv||1)){
        var merged=JSON.parse(JSON.stringify(p));
        merged.fav=old.fav; merged.unote=old.unote;
        jobs.push(Store.put('protocols',merged));
      }
    });
    BUILTIN_KITS.forEach(function(k){
      var old=haveK[k.id];
      if(!old) jobs.push(Store.put('kits',JSON.parse(JSON.stringify(k))));
      else if(!old.edited&&(old.sv||0)<(k.sv||1)){
        var m=JSON.parse(JSON.stringify(k)); m.unote=old.unote;
        jobs.push(Store.put('kits',m));
      }
    });
    return Promise.all(jobs);
  }).then(loadProtos,function(){ return loadProtos(); });
}
function protoTotal(p){
  var s=0; (p.steps||[]).forEach(function(x){ s+=(x.sec||0); }); return s;
}
function renderProto(){
  var el=$('p-proto'); if(!el) return;
  if(!PROTOS.length&&!KITS.length){ el.innerHTML='<div class="empty">'+T('yükleniyor…')+'</div>';
    loadProtos().then(renderProto); return; }
  var h='';
  var tabs=[['proto',T('Protokoller')],['kit',T('Kitler')],['mine',T('Benimkiler')]]
     .concat(LABTABS.map(function(l){
       return [l[0],l[1]+' ('+PROTOS.filter(function(p){return p.lab===l[0];}).length+')']; }));
  h+='<div class="chips scrollx" style="padding:10px 14px 2px">'+tabs.map(function(x){
      return '<button class="chip'+(PQ.tab===x[0]?' on':'')+
        '" onclick="PQ.tab=\''+x[0]+'\';renderProto()">'+x[1]+'</button>';}).join('')+'</div>';
  h+='<div style="padding:0 14px"><input class="inp" id="pq" value="'+esc(PQ.q)+
     '" placeholder="'+T('ara — ad, malzeme, adım')+'" autocapitalize="off" '+
     'autocorrect="off" style="font-family:inherit;font-size:13px"></div>';
  if(PQ.tab==='proto'||LABTABS.some(function(l){return l[0]===PQ.tab;})){
    var pool=PQ.tab==='proto'?PROTOS.filter(function(p){return !p.lab;})
                             :PROTOS.filter(function(p){return p.lab===PQ.tab;});
    h+='<div class="chips" style="padding:0 14px">';
    h+='<button class="chip'+(PQ.cat===''?' on':'')+'" onclick="PQ.cat=\'\';renderProto()">'+
       T('hepsi')+'</button>';
    PCATS.forEach(function(c){
      var n=pool.filter(function(p){return p.cat===c[0];}).length;
      if(!n) return;
      h+='<button class="chip'+(PQ.cat===c[0]?' on':'')+'" onclick="PQ.cat=\''+c[0]+
         '\';renderProto()">'+T(c[1])+'<em>'+n+'</em></button>';
    });
    h+='</div>';
  }
  var q=PQ.q.toLowerCase().trim();
  function hit(p){
    if(!q) return true;
    var hay=(p.name+' '+tp(p,'name')+' '+(p.desc||'')+' '+(tp(p,'desc')||'')+' '+
             tpMats(p).join(' ')+' '+(p.mats||[]).join(' ')+' '+
             tpSteps(p).map(function(s){return s.t;}).join(' ')+' '+
             (p.steps||[]).map(function(s){return s.t;}).join(' ')+' '+
             (p.tags||[]).join(' ')).toLowerCase();
    return hay.indexOf(q)>=0;
  }
  h+='<div class="list">';
  if(PQ.tab==='kit'){
    var ks=KITS.filter(function(k){
      return !q||((k.name+' '+(k.maker||'')+' '+(k.cat||'')).toLowerCase().indexOf(q)>=0);});
    if(!ks.length) h+='<div class="empty">'+T('Eşleşen kit yok.')+'</div>';
    ks.forEach(function(k){
      h+='<div class="row" onclick="showKit(\''+k.id+'\')"><div class="main">'+
         '<div class="nm">'+esc(k.name)+'</div>'+
         '<div class="meta">'+esc(k.maker||'')+(k.catno?' · '+esc(k.catno):'')+
         ' '+licTag(k.lic||'params')+
         (k.ok?' <i class="tag ok">'+T('doğrulandı')+'</i>':'')+'</div></div>'+
         '<div class="rt">›</div></div>';
    });
  } else {
    var isLab=LABTABS.some(function(l){return l[0]===PQ.tab;});
    var ps=PROTOS.filter(function(p){
      if(PQ.tab==='mine') return (p.own||p.edited)&&hit(p);
      if(isLab){ if(p.lab!==PQ.tab) return false; }
      else if(p.lab) return false;                      /* lab protokolleri ana listede değil */
      if(PQ.cat&&p.cat!==PQ.cat) return false;
      return hit(p);
    });
    if(!ps.length)
      h+='<div class="empty">'+(PQ.tab==='mine'
        ?T('Henüz kendi protokolünüz yok. Aşağıdan ekleyebilirsiniz.')
        :T('Eşleşen protokol yok.'))+'</div>';
    var lastCat='';
    ps.forEach(function(p){
      if((PQ.tab==='proto'||isLab)&&!PQ.cat&&p.cat!==lastCat){
        lastCat=p.cat; h+='<div class="sechead" style="padding-left:2px">'+catName(p.cat)+'</div>';
      }
      var tot=protoTotal(p);
      h+='<div class="row" onclick="showProto(\''+p.id+'\')"><div class="main">'+
         '<div class="nm">'+esc(tp(p,'name'))+(p.fav?' ★':'')+'</div>'+
         '<div class="meta">'+
         (p.stub?(p.empty?'<i class="tag warn">'+T('Benchling\'de boş')+'</i>'
                         :'<i class="tag">'+T('yalnız bağlantı')+'</i>')
                :(p.steps||[]).length+' '+T('adım')+(tot?' · '+fmtDur(tot):''))+
         (p.fromEntry?' <i class="tag warn">'+T('deney kaydından')+'</i>':'')+
         ' '+licTag(p.lic)+'</div></div>'+
         '<div class="rt">›</div></div>';
    });
  }
  h+='</div>';
  h+='<div style="padding:0 14px 24px">'+
     '<button class="btn sec" onclick="newProto()">'+T('Yeni protokol yaz')+'</button>'+
     '<button class="btn sec" onclick="showImportProto()">'+T('Metinden içe aktar')+'</button></div>';
  el.innerHTML=h;
  var qe=$('pq');
  if(qe) qe.addEventListener('input',function(){
    PQ.q=this.value; renderProto();
    var e2=$('pq'); if(e2){ e2.focus(); e2.setSelectionRange(e2.value.length,e2.value.length); }
  });
}

/* ---------------- tek protokol ---------------- */
function findProto(id){ for(var i=0;i<PROTOS.length;i++) if(PROTOS[i].id===id) return PROTOS[i];
                        return null; }
function findKit(id){ for(var i=0;i<KITS.length;i++) if(KITS[i].id===id) return KITS[i]; return null; }
function showProto(id){
  navTo('showProto',[id]);
  var p=findProto(id); if(!p){ sheetError(T('Protokol bulunamadı.')); return; }
  var L=LICS[p.lic]||LICS.imported, tot=protoTotal(p);
  var h='<h2>'+esc(tp(p,'name'))+'</h2>';
  if(tp(p,'desc')) h+='<div class="note" style="margin-top:4px">'+esc(tp(p,'desc'))+'</div>';
  if(protoIsTr(p)) h+='<div class="note warn">'+T('Bu gömülü protokolün metni şimdilik yalnızca Türkçe.')+'</div>';
  h+='<div class="chips">'+
     '<span class="chip">'+catName(p.cat)+'</span>'+
     '<span class="chip">'+(p.steps||[]).length+' '+T('adım')+'</span>'+
     (tot?'<span class="chip">'+fmtDur(tot)+' '+T('bekleme')+'</span>':'')+
     '<button class="chip'+(p.fav?' on':'')+'" onclick="toggleFav(\''+p.id+'\')">★ '+
     (p.fav?T('favoride'):T('favoriye'))+'</button></div>';

  h+='<div class="srcbox">'+licTag(p.lic)+' <b>'+T('Kaynak')+':</b> ';
  if(p.src&&p.src.url) h+='<a href="'+esc(p.src.url)+'" target="_blank" rel="noopener">'+
     esc(p.src.name||p.src.url)+'</a>';
  else h+=esc((p.src&&p.src.name)||T('belirtilmemiş'));
  if(p.src&&p.src.ver) h+=' · '+T('son doğrulama')+' '+esc(p.src.ver);
  h+='<div class="note sm">'+esc(T(L.d))+'</div></div>';

  if(p.fromEntry)
    h+='<div class="note warn">'+T('Bu bir yazılmış protokol değil: tek bir deney kaydından çıkarıldı. Sayılar o deneyde kullanıldığı gibi; kendi koşulunuza uyarlamadan önce kaydı açıp bağlamına bakın.')+'</div>';
  if(p.empty)
    h+='<div class="note warn">'+T('Bu protokol Benchling\'de açılmış ama içi doldurulmamış — yalnızca şablon metni duruyor. Doldurduğunuzda buraya getirebilirim.')+'</div>';
  else if(p.stub)
    h+='<div class="note warn">'+T('Bu kaydın özeti henüz çıkarılmadı. Adı ve bağlantısı burada; içeriğini istersen Benchling\'den okuyup buraya özetlerim.')+'</div>';
  if(p.src&&p.src.url&&p.lic==='lab')
    h+='<a class="btn sec" href="'+esc(p.src.url)+'" target="_blank" rel="noopener">'+
       T('Benchling\'de aç')+'</a>';
  if(tpMats(p).length){
    h+='<h3 class="sub">'+T('Malzeme')+'</h3><div class="matl">';
    tpMats(p).forEach(function(m){ h+='<div>• '+esc(m)+'</div>'; });
    h+='</div>';
  }
  h+='<h3 class="sub">'+T('Adımlar')+'</h3>';
  tpSteps(p).forEach(function(s,i){
    h+='<div class="stepcard"><div class="sn">'+(i+1)+'</div><div class="sb">'+
       '<div>'+esc(s.t)+'</div>'+
       ((s.sec||s.temp!=null)?'<div class="sm2">'+
         (s.sec?'⏱ '+fmtDur(s.sec):'')+(s.sec&&s.temp!=null?' · ':'')+
         (s.temp!=null?'🌡 '+s.temp+' °C':'')+'</div>':'')+
       (s.note?'<div class="sm2">'+esc(s.note)+'</div>':'')+
       litFor(p,i)+
       '</div></div>';
  });
  h+=litBlock(p);
  if(p.unote) h+='<h3 class="sub">'+T('Kendi notunuz')+'</h3><div class="note">'+esc(p.unote)+'</div>';
  if(p.refs&&p.refs.length){
    h+='<h3 class="sub">'+T('Kaynakça')+'</h3>';
    p.refs.forEach(function(r){
      h+='<div class="note sm">'+(r.url?'<a href="'+esc(r.url)+'" target="_blank" rel="noopener">'+
         esc(r.t)+'</a>':esc(r.t))+'</div>';
    });
  }
  if(['cell','virus','ev'].indexOf(p.cat)>=0)
    h+='<button class="btn sec" onclick="closeSheet();setTab(\'calc\');CALC.tab=\'seed\';renderCalc()">'+
       T('Ekim planı hesapla')+'</button>';
  if((p.steps||[]).length)
    h+='<button class="btn" onclick="startRun(\''+p.id+'\')">'+T('Çalıştır')+'</button>';
  h+='<div class="btnrow">'+
     '<button class="btn sec" onclick="editProto(\''+p.id+'\')">'+T('Düzenle')+'</button>'+
     '<button class="btn sec" onclick="dupProto(\''+p.id+'\')">'+T('Kopyala')+'</button></div>';
  h+='<button class="btn sec" onclick="copy('+JSON.stringify(protoToMd(p)).replace(/"/g,'&quot;')+
     ',this,\''+T('kopyalandı')+'\')">'+T('Markdown olarak kopyala')+'</button>';
  if(p.own||p.edited)
    h+='<button class="btn dng" onclick="delProto(\''+p.id+'\')">'+T('Sil')+'</button>';
  openSheet(h);
}
function toggleFav(id){
  var p=findProto(id); if(!p) return;
  p.fav=!p.fav;
  Store.put('protocols',p).then(function(){ showProtoRefresh(id); });
}
function showProtoRefresh(id){ loadProtos().then(function(){ NAVST.pop(); showProto(id); renderProto(); }); }
function protoToMd(p){
  var L=[];
  L.push('# '+tp(p,'name'));
  if(tp(p,'desc')) L.push('', tp(p,'desc'));
  L.push('', T('Kaynak')+': '+((p.src&&p.src.name)||T('belirtilmemiş'))+
         ((p.src&&p.src.url)?' — '+p.src.url:'')+'  ['+T((LICS[p.lic]||LICS.imported).t)+']');
  if(tpMats(p).length){ L.push('','## '+T('Malzeme')); tpMats(p).forEach(function(m){L.push('- '+m);}); }
  L.push('','## '+T('Adımlar'));
  tpSteps(p).forEach(function(s,i){
    var x=(i+1)+'. '+s.t;
    var extra=[];
    if(s.sec) extra.push(fmtDur(s.sec));
    if(s.temp!=null) extra.push(s.temp+' °C');
    if(extra.length) x+='  ('+extra.join(', ')+')';
    L.push(x);
    if(s.note) L.push('   '+s.note);
    (p.lit||[]).forEach(function(n){
      if(n.s===i) L.push('   > '+T('Literatür notu')+': '+lx(n));
    });
  });
  var gen=(p.lit||[]).filter(function(n){ return n.s==null||n.s<0; });
  if(gen.length){
    L.push('','## '+T('Literatür notu'),'_'+T('Claude\'ın değerlendirmesi, laboratuvar kaydının parçası değil.')+'_');
    gen.forEach(function(n){ L.push('- '+lx(n)); });
  }
  if(p.unote) L.push('','## '+T('Kendi notunuz'),p.unote);
  if(p.refs&&p.refs.length){ L.push('','## '+T('Kaynakça'));
    p.refs.forEach(function(r){ L.push('- '+r.t+(r.url?' — '+r.url:'')); }); }
  return L.join('\n');
}
/* ---------------- kit kaydı ---------------- */
function showKit(id){
  navTo('showKit',[id]);
  var k=findKit(id); if(!k){ sheetError(T('Kit bulunamadı.')); return; }
  var h='<h2>'+esc(k.name)+'</h2>';
  h+='<div class="srcbox">'+licTag(k.lic||'params')+' '+
     esc(T(LICS[k.lic||'params'].d))+'</div>';
  h+=kvr(T('Üretici'),esc(k.maker||'—'));
  if(k.catno) h+=kvr(T('Katalog no'),esc(k.catno));
  if(k.url) h+='<a class="btn sec" href="'+esc(k.url)+'" target="_blank" rel="noopener">'+
     T('Resmî el kitabı')+'</a>';
  if(k.params&&k.params.length){
    h+='<h3 class="sub">'+T('Anahtar koşullar')+'</h3>';
    k.params.forEach(function(pp){ h+=kvr(esc(pp[0]),esc(pp[1])); });
  }
  if(k.notes) h+='<div class="note">'+esc(k.notes)+'</div>';
  h+='<div class="srcbox" style="margin-top:14px">'+
     (k.ok?'<b class="tag ok">'+T('doğruladım')+'</b> '+esc(k.okDate||'')
          :'<b class="tag warn">'+T('doğrulanmadı')+'</b> '+
           T('Bu sayılar hafızadan yazıldı. El kitabından bir kez karşılaştırın, sonra aşağıdaki düğmeyle işaretleyin.'))+
     '</div>';
  h+='<button class="btn sec" onclick="kitVerify(\''+k.id+'\','+(k.ok?'0':'1')+')">'+
     (k.ok?T('Doğrulama işaretini kaldır'):T('El kitabıyla karşılaştırdım'))+'</button>';
  h+='<label class="fl">'+T('Kendi notunuz')+'</label>'+
     '<textarea class="inp" id="kNote" style="height:80px;font-family:inherit">'+esc(k.unote||'')+'</textarea>';
  h+='<button class="btn sec" onclick="saveKitNote(\''+k.id+'\')">'+T('Notu kaydet')+'</button>';
  openSheet(h);
}
function saveKitNote(id){
  var k=findKit(id); if(!k) return;
  var e=$('kNote'); k.unote=e?e.value:''; k.edited=true;
  Store.put('kits',k).then(function(){ toast(T('Kaydedildi')); loadProtos().then(renderProto); });
}

function kitVerify(id,on){
  var k=findKit(id); if(!k) return;
  k.ok=!!on; k.okDate=on?dateStr():''; k.edited=true;
  Store.put('kits',k).then(function(){
    loadProtos().then(function(){ NAVST.pop(); showKit(id); renderProto(); });
  });
}

/* ---- literatür notları: Claude'un değerlendirmesi, lab kaydı değil ---- */
function litFor(p,i){
  var ns=(p.lit||[]).filter(function(n){ return n.s===i; });
  if(!ns.length) return '';
  return ns.map(function(n){
    return '<div class="litnote"><b>'+T('Literatür notu')+'</b> '+esc(lx(n))+'</div>';
  }).join('');
}
function litBlock(p){
  var ns=(p.lit||[]).filter(function(n){ return n.s==null||n.s<0; });
  if(!ns.length&&!(p.lit||[]).length) return '';
  var h='<h3 class="sub">'+T('Literatür notu')+'</h3>'+
        '<div class="note sm">'+T('Aşağıdakiler Claude\'un değerlendirmesidir, laboratuvar kaydının parçası değildir. Protokolü değiştirmeden önce kendiniz tartın.')+'</div>';
  ns.forEach(function(n){ h+='<div class="litnote">'+esc(lx(n))+'</div>'; });
  return h;
}

/* ==================================================================
   ÇALIŞTIRMA MODU
   Zamanlayıcılar mutlak bitiş zamanı olarak saklanır: telefon
   uyusa da, uygulama arka plana atılsa da geri dönünce doğru kalır.
   Alarmın arka planda çalacağının garantisi yok, bunu da söylüyoruz.
   ================================================================== */
var RUN=null, RUNT=null, AC=null;
function primeAudio(){
  try{ if(!AC) AC=new (window.AudioContext||window.webkitAudioContext)();
       if(AC.state==='suspended') AC.resume(); }catch(e){}
}
function beep(n){
  primeAudio(); if(!AC) return;
  for(var i=0;i<(n||2);i++){
    try{
      var o=AC.createOscillator(), g=AC.createGain();
      o.connect(g); g.connect(AC.destination);
      o.frequency.value=880; o.type='sine';
      var t0=AC.currentTime+i*0.32;
      g.gain.setValueAtTime(0.0001,t0);
      g.gain.exponentialRampToValueAtTime(0.25,t0+0.02);
      g.gain.exponentialRampToValueAtTime(0.0001,t0+0.26);
      o.start(t0); o.stop(t0+0.3);
    }catch(e){}
  }
  try{ if(navigator.vibrate) navigator.vibrate([200,100,200]); }catch(e){}
}
function startRun(pid){
  var p=findProto(pid); if(!p) return;
  primeAudio();
  RUN={id:uid(), pid:pid, name:p.name, started:Date.now(), done:{}, timers:{}, fired:{}, note:''};
  Store.put('runs',RUN);
  navTo('showRun',[]);
  showRun();
}
function resumeRun(r){
  RUN=r; if(!RUN.fired) RUN.fired={};
  navTo('showRun',[]); showRun();
}
function runFlush(){ if(RUN) Store.put('runs',RUN); }
function showRun(){
  if(!NAV_CUR||NAV_CUR.f!=='showRun') navTo('showRun',[]);
  var p=RUN&&findProto(RUN.pid);
  if(!p){ sheetError(T('Çalıştırılacak protokol yok.')); return; }
  var steps=tpSteps(p), nd=0;
  steps.forEach(function(s,i){ if(RUN.done[i]) nd++; });
  var h='<h2>'+esc(tp(p,'name'))+'</h2>';
  h+='<div class="note" style="margin-top:2px">'+nd+' / '+steps.length+' '+T('adım')+
     ' · '+T('başlangıç')+' '+new Date(RUN.started).toLocaleTimeString(LANG==='en'?'en-GB':'tr-TR',
     {hour:'2-digit',minute:'2-digit'})+'</div>';
  h+='<div class="prog"><i style="width:'+(steps.length?Math.round(nd/steps.length*100):0)+'%"></i></div>';
  steps.forEach(function(s,i){
    var dn=!!RUN.done[i], tm=timerOf(i), left=timerLeft(tm);
    h+='<div class="stepcard run'+(dn?' done':'')+'">'+
       '<button class="ck'+(dn?' on':'')+'" onclick="toggleStep('+i+')">'+(dn?'✓':'')+'</button>'+
       '<div class="sb"><div>'+esc(s.t)+'</div>';
    var meta=[];
    if(s.temp!=null) meta.push('🌡 '+s.temp+' °C');
    if(s.note) meta.push(esc(s.note));
    if(meta.length) h+='<div class="sm2">'+meta.join(' · ')+'</div>';
    if(s.sec){
      if(tm&&left>0){
        h+='<div class="tmr'+(tm.left!=null?' paused':'')+'">'+
           '<b id="tm'+i+'">'+fmtClock(left)+'</b>'+
           (tm.left!=null?'<i class="tag warn">'+T('duraklı')+'</i>':'')+
           '<button class="chip" onclick="pauseTimer('+i+')">'+
           (tm.left!=null?T('devam'):T('duraklat'))+'</button>'+
           '<button class="chip" onclick="stopTimer('+i+')">'+T('durdur')+'</button></div>';
        h+='<div class="tmr adj">'+
           '<button class="chip" onclick="bumpTimer('+i+',-300)">−5</button>'+
           '<button class="chip" onclick="bumpTimer('+i+',-60)">−1</button>'+
           '<span class="sm2">'+T('dk')+'</span>'+
           '<button class="chip" onclick="bumpTimer('+i+',60)">+1</button>'+
           '<button class="chip" onclick="bumpTimer('+i+',300)">+5</button>'+
           '<button class="chip" onclick="setTimerUI('+i+')">'+T('süreyi gir')+'</button></div>';
      } else if(tm&&left<=0){
        h+='<div class="tmr done"><b>'+T('süre doldu')+'</b>'+
           '<button class="chip" onclick="bumpTimer('+i+',300)">+5 '+T('dk')+'</button>'+
           '<button class="chip" onclick="stopTimer('+i+')">'+T('temizle')+'</button></div>';
      } else {
        h+='<div class="tmr"><button class="chip" onclick="startTimer('+i+','+s.sec+')">⏱ '+
           fmtDur(s.sec)+' '+T('başlat')+'</button>'+
           '<button class="chip" onclick="setTimerUI('+i+','+s.sec+')">'+T('başka süre')+'</button></div>';
      }
    }
    h+='</div></div>';
  });
  h+='<label class="fl">'+T('Bu çalıştırmanın notu')+'</label>'+
     '<textarea class="inp" id="runNote" style="height:70px;font-family:inherit" '+
     'oninput="RUN.note=this.value">'+esc(RUN.note||'')+'</textarea>';
  h+='<div class="note sm">'+T('Alarm yalnız uygulama açıkken güvenilir. Telefon kilitliyken ya da başka uygulamadayken çalmayabilir — uzun adımlar için telefonun kendi zamanlayıcısını da kurun. Geri döndüğünüzde kalan süre doğru görünür.')+'</div>';
  h+='<button class="btn" onclick="finishRun()">'+T('Bitir ve deftere yaz')+'</button>';
  h+='<button class="btn sec" onclick="runFlush();closeSheet()">'+T('Sonra devam et')+'</button>';
  openSheet(h);
  tickOn();
}
function toggleStep(i){
  if(!RUN) return;
  if(RUN.done[i]) delete RUN.done[i]; else RUN.done[i]=Date.now();
  Store.put('runs',RUN); showRunInPlace();
}
/* zamanlayıcı kaydı: {end:ts} çalışıyor, {left:sn} duraklı.
   Eski sürümlerde düz sayı olarak saklanıyordu, onu da kabul et. */
function timerOf(i){
  var t=RUN&&RUN.timers[i];
  if(t==null) return null;
  if(typeof t==='number') return {end:t};
  return t;
}
function timerLeft(tm){
  if(!tm) return 0;
  if(tm.left!=null) return tm.left;
  return (tm.end-Date.now())/1000;
}
function startTimer(i,sec){
  if(!RUN) return;
  primeAudio();
  RUN.timers[i]={end:Date.now()+sec*1000};
  delete RUN.fired[i];
  Store.put('runs',RUN); showRunInPlace(); tickOn();
}
function pauseTimer(i){
  var tm=timerOf(i); if(!tm) return;
  primeAudio();
  if(tm.left!=null) RUN.timers[i]={end:Date.now()+tm.left*1000};   /* devam */
  else RUN.timers[i]={left:Math.max(0,(tm.end-Date.now())/1000)};  /* duraklat */
  Store.put('runs',RUN); showRunInPlace(); tickOn();
}
/* çalışırken de duraklıyken de süreyi kaydır */
function bumpTimer(i,sec){
  var tm=timerOf(i); if(!tm) return;
  if(tm.left!=null) RUN.timers[i]={left:Math.max(0,tm.left+sec)};
  else RUN.timers[i]={end:Math.max(Date.now(),tm.end+sec*1000)};
  if(timerLeft(timerOf(i))>0) delete RUN.fired[i];
  Store.put('runs',RUN); showRunInPlace(); tickOn();
}
function setTimerUI(i,def){
  var tm=timerOf(i);
  var cur=tm?Math.round(timerLeft(tm)/60*10)/10:(def?def/60:10);
  navTo('setTimerUI',[i,def]);
  openSheet('<h2>'+T('Süreyi gir')+'</h2>'+
    '<label class="fl">'+T('Dakika')+'</label>'+
    '<input class="inp" id="tmMin" type="number" step="0.5" value="'+cur+'" inputmode="decimal">'+
    '<div class="chips">'+[1,2,5,10,15,20,30,45,60,90].map(function(m){
      return '<button class="chip" onclick="document.getElementById(\'tmMin\').value='+m+'">'+m+'</button>';
    }).join('')+'</div>'+
    '<button class="btn" onclick="applyTimer('+i+')">'+T('Uygula')+'</button>'+
    '<button class="btn sec" onclick="navBack()">'+T('Vazgeç')+'</button>');
}
function applyTimer(i){
  var e=$('tmMin'), m=e?parseFloat(e.value):0;
  if(!(m>0)){ toast(T('Geçerli bir dakika girin')); return; }
  var sec=Math.round(m*60), tm=timerOf(i);
  primeAudio();
  if(tm&&tm.left!=null) RUN.timers[i]={left:sec};
  else RUN.timers[i]={end:Date.now()+sec*1000};
  delete RUN.fired[i];
  Store.put('runs',RUN);
  navBack(); showRunInPlace(); tickOn();
}
function stopTimer(i){
  if(!RUN) return;
  delete RUN.timers[i]; delete RUN.fired[i];
  Store.put('runs',RUN); showRunInPlace();
}
function showRunInPlace(){
  var prev=NAV_CUR; showRun();
  if(prev&&prev.f==='showRun'&&NAVST.length&&NAVST[NAVST.length-1].f==='showRun') NAVST.pop();
}
function tickOn(){
  if(RUNT) return;
  RUNT=setInterval(function(){
    if(!RUN){ tickOff(); return; }
    var any=false, fire=false;
    for(var k in RUN.timers){
      if(!RUN.timers.hasOwnProperty(k)) continue;
      var tm=timerOf(k);
      if(tm&&tm.left!=null){ any=true; continue; }      /* duraklı: sayma */
      var left=timerLeft(tm);
      var e=$('tm'+k);
      if(left>0){ any=true; if(e) e.textContent=fmtClock(left); }
      else if(!RUN.fired[k]){ RUN.fired[k]=1; fire=true; }
    }
    if(fire){ beep(3); toast(T('Süre doldu')); Store.put('runs',RUN); showRunInPlace(); }
    if(!any&&!fire) tickOff();
  },500);
}
function tickOff(){ if(RUNT){ clearInterval(RUNT); RUNT=null; } }
function finishRun(){
  if(!RUN) return;
  var p=findProto(RUN.pid), steps=p?tpSteps(p):[], nd=0;
  steps.forEach(function(s,i){ if(RUN.done[i]) nd++; });
  RUN.ended=Date.now(); RUN.doneN=nd; RUN.total=steps.length;
  var note={id:uid(), at:RUN.started, kind:'run', title:RUN.name,
            body:(RUN.note||'')+'\n\n'+nd+'/'+steps.length+' '+T('adım tamamlandı')+' · '+
                 T('süre')+' '+fmtDur((RUN.ended-RUN.started)/1000),
            runId:RUN.id};
  Promise.all([Store.put('runs',RUN),Store.put('notes',note)]).then(function(){
    RUN=null; tickOff(); closeSheet(); toast(T('Deftere yazıldı')); setTab('note');
  });
}

/* ==================================================================
   PROTOKOL DÜZENLEME VE İÇE AKTARMA
   ================================================================== */
var PE=null;
function newProto(){
  PE={id:uid(), name:'', cat:'other', desc:'', mats:[], steps:[{t:'',sec:0,temp:null}],
      lic:'own', own:true, src:{name:'', url:'', ver:dateStr()}, isNew:true};
  navTo('editProtoUI',[]); editProtoUI();
}
function editProto(id){
  var p=findProto(id); if(!p) return;
  PE=JSON.parse(JSON.stringify(p));
  if(!PE.steps||!PE.steps.length) PE.steps=[{t:'',sec:0,temp:null}];
  if(!PE.src) PE.src={name:'',url:'',ver:''};
  navTo('editProtoUI',[]); editProtoUI();
}
function dupProto(id){
  var p=findProto(id); if(!p) return;
  PE=JSON.parse(JSON.stringify(p));
  PE.id=uid(); PE.name=p.name+' ('+T('kopya')+')'; PE.own=true; PE.edited=true;
  PE.lic=p.lic==='own'?'own':p.lic; PE.fav=false; PE.isNew=true;
  navTo('editProtoUI',[]); editProtoUI();
}
function editProtoUI(){
  if(!PE){ sheetError(T('Düzenlenecek protokol yok.')); return; }
  var h='<h2>'+(PE.isNew?T('Yeni protokol'):T('Düzenle'))+'</h2>';
  h+='<label class="fl">'+T('Ad')+'</label>'+
     '<input class="inp" id="peName" style="font-family:inherit;font-size:14px" value="'+esc(PE.name)+'">';
  h+='<label class="fl">'+T('Kategori')+'</label><select class="inp" id="peCat">'+
     PCATS.map(function(c){return '<option value="'+c[0]+'"'+(PE.cat===c[0]?' selected':'')+
       '>'+T(c[1])+'</option>';}).join('')+'</select>';
  h+='<label class="fl">'+T('Tek cümlelik açıklama')+'</label>'+
     '<input class="inp" id="peDesc" style="font-family:inherit;font-size:13px" value="'+esc(PE.desc||'')+'">';
  h+='<label class="fl">'+T('Malzeme (her satıra bir tane)')+'</label>'+
     '<textarea class="inp" id="peMats" style="height:80px;font-family:inherit">'+
     esc((PE.mats||[]).join('\n'))+'</textarea>';
  h+='<h3 class="sub">'+T('Adımlar')+'</h3>';
  PE.steps.forEach(function(s,i){
    h+='<div class="editstep"><div class="eh">'+(i+1)+
       '<button class="chip" onclick="peMove('+i+',-1)">↑</button>'+
       '<button class="chip" onclick="peMove('+i+',1)">↓</button>'+
       '<button class="chip" onclick="peDel('+i+')">✕</button></div>'+
       '<textarea class="inp" style="height:58px;font-family:inherit" '+
       'oninput="PE.steps['+i+'].t=this.value">'+esc(s.t||'')+'</textarea>'+
       '<div class="row2" style="margin-top:6px">'+
       '<div><label class="fl" style="margin-top:0">'+T('süre (dk)')+'</label>'+
       '<input class="inp" type="number" step="0.5" value="'+(s.sec?s.sec/60:'')+
       '" oninput="PE.steps['+i+'].sec=Math.round((+this.value||0)*60)"></div>'+
       '<div><label class="fl" style="margin-top:0">'+T('sıcaklık (°C)')+'</label>'+
       '<input class="inp" type="number" value="'+(s.temp!=null?s.temp:'')+
       '" oninput="PE.steps['+i+'].temp=this.value===\'\'?null:(+this.value)"></div></div>'+
       '</div>';
  });
  h+='<button class="btn sec" onclick="peAdd()">+ '+T('Adım ekle')+'</button>';
  h+='<h3 class="sub">'+T('Kaynak')+'</h3>';
  h+='<div class="note sm">'+T('Nereden aldığınızı yazın ki sonra güvenip güvenmeyeceğinizi bilesiniz.')+'</div>';
  h+='<label class="fl">'+T('Kaynak adı')+'</label>'+
     '<input class="inp" id="peSrcN" style="font-family:inherit;font-size:13px" value="'+
     esc((PE.src&&PE.src.name)||'')+'">';
  h+='<label class="fl">'+T('Bağlantı')+'</label>'+
     '<input class="inp" id="peSrcU" style="font-size:12px" value="'+esc((PE.src&&PE.src.url)||'')+'">';
  h+='<label class="fl">'+T('Lisans')+'</label><select class="inp" id="peLic">'+
     ['own','method','cc0','ccby','ccbysa','params','imported'].map(function(k){
       return '<option value="'+k+'"'+(PE.lic===k?' selected':'')+'>'+T(LICS[k].t)+'</option>';
     }).join('')+'</select>';
  h+='<label class="fl">'+T('Kendi notunuz')+'</label>'+
     '<textarea class="inp" id="peNote" style="height:70px;font-family:inherit">'+esc(PE.unote||'')+'</textarea>';
  h+='<button class="btn" onclick="saveProto()">'+T('Kaydet')+'</button>';
  h+='<button class="btn sec" onclick="navBack()">'+T('Vazgeç')+'</button>';
  openSheet(h);
}
function peAdd(){ PE.steps.push({t:'',sec:0,temp:null}); editProtoInPlace(); }
function peDel(i){ PE.steps.splice(i,1); if(!PE.steps.length) PE.steps=[{t:'',sec:0,temp:null}];
                   editProtoInPlace(); }
function peMove(i,d){
  var j=i+d; if(j<0||j>=PE.steps.length) return;
  var t=PE.steps[i]; PE.steps[i]=PE.steps[j]; PE.steps[j]=t; editProtoInPlace();
}
function editProtoInPlace(){
  peRead(); editProtoUI();
  if(NAVST.length&&NAVST[NAVST.length-1].f==='editProtoUI') NAVST.pop();
}
function peRead(){
  if(!PE) return;
  var g=function(id){ var e=$(id); return e?e.value:undefined; };
  var v;
  if((v=g('peName'))!==undefined) PE.name=v.trim();
  if((v=g('peCat'))!==undefined) PE.cat=v;
  if((v=g('peDesc'))!==undefined) PE.desc=v.trim();
  if((v=g('peMats'))!==undefined)
    PE.mats=v.split('\n').map(function(x){return x.trim();}).filter(Boolean);
  if((v=g('peSrcN'))!==undefined) PE.src.name=v.trim();
  if((v=g('peSrcU'))!==undefined) PE.src.url=v.trim();
  if((v=g('peLic'))!==undefined) PE.lic=v;
  if((v=g('peNote'))!==undefined) PE.unote=v;
}
function saveProto(){
  peRead();
  if(!PE.name){ toast(T('Ada ihtiyacım var')); return; }
  PE.steps=PE.steps.filter(function(s){ return (s.t||'').trim(); });
  if(!PE.steps.length){ toast(T('En az bir adım yazın')); return; }
  PE.edited=true; delete PE.isNew;
  if(!PE.src) PE.src={};
  PE.src.ver=PE.src.ver||dateStr();
  var id=PE.id;
  Store.put('protocols',PE).then(function(){
    PE=null;
    loadProtos().then(function(){ navReset(); renderProto(); showProto(id); toast(T('Kaydedildi')); });
  },function(){ toast(T('Kaydedilemedi — yer dolmuş olabilir')); });
}
function delProto(id){
  var p=findProto(id); if(!p) return;
  navTo('delProtoUI',[id]);
  openSheet('<h2>'+T('Silinsin mi?')+'</h2><div class="note">'+esc(p.name)+'</div>'+
    (p.own?'':'<div class="note warn">'+T('Bu gömülü bir protokol. Silerseniz uygulama bir sonraki açılışta özgün hâlini geri koyar.')+'</div>')+
    '<button class="btn dng" onclick="delProtoGo(\''+id+'\')">'+T('Sil')+'</button>'+
    '<button class="btn sec" onclick="navBack()">'+T('Vazgeç')+'</button>');
}
function delProtoGo(id){
  Store.del('protocols',id).then(function(){
    loadProtos().then(function(){ navReset(); closeSheet(); renderProto(); toast(T('Silindi')); });
  });
}
/* ---------------- metinden içe aktarma ---------------- */
function showImportProto(){
  navTo('showImportProto',[]);
  var h='<h2>'+T('Metinden içe aktar')+'</h2>';
  h+='<div class="note">'+T('Numaralı ya da tireli bir adım listesi yapıştırın. Satırdaki süreleri (10 dk, 1 saat, 30 s) ve sıcaklıkları (37 °C) kendisi yakalar. Sonra düzenleme ekranı açılır.')+'</div>';
  h+='<label class="fl">'+T('Ad')+'</label><input class="inp" id="ipName" style="font-family:inherit">';
  h+='<label class="fl">'+T('Metin')+'</label>'+
     '<textarea class="inp" id="ipText" style="height:170px;font-family:inherit" placeholder="'+
     esc('1. Kolonu 13.000 g\'de 1 dk santrifüjle\n2. 500 µl tamponla yıka\n3. 37 °C\'de 10 dk bekle')+'"></textarea>';
  h+='<button class="btn" onclick="doImportProto()">'+T('Adımlara ayır')+'</button>';
  openSheet(h);
}
/* "10 dk", "1 saat", "90 sn", "overnight" → saniye */
function parseDur(line){
  var m=line.match(/(\d+(?:[.,]\d+)?)\s*(saniye|sn|s\b|dakika|dk|min\b|m\b|saat|sa\b|h\b|hour)/i);
  if(m){
    var v=parseFloat(m[1].replace(',','.')), u=m[2].toLowerCase();
    if(/^(saniye|sn|s)$/.test(u)) return Math.round(v);
    if(/^(dakika|dk|min|m)$/.test(u)) return Math.round(v*60);
    return Math.round(v*3600);
  }
  if(/gece boyu|overnight|o\/n\b/i.test(line)) return 16*3600;
  return 0;
}
function parseTemp(line){
  var m=line.match(/(-?\d+(?:[.,]\d+)?)\s*°?\s*C\b/);
  if(m) return parseFloat(m[1].replace(',','.'));
  if(/oda sıcaklı|room temp|\bRT\b/i.test(line)) return 22;
  if(/buzda|on ice/i.test(line)) return 4;
  return null;
}
function doImportProto(){
  var nm=($('ipName')||{}).value||'', tx=($('ipText')||{}).value||'';
  var lines=tx.split('\n').map(function(l){
      return l.replace(/^\s*(?:\d+[.)]\s*|[-•*]\s*)/,'').trim();
    }).filter(Boolean);
  if(!lines.length){ toast(T('Metin boş')); return; }
  PE={id:uid(), name:nm.trim()||T('içe aktarılan protokol'), cat:'other', desc:'',
      mats:[], own:true, lic:'imported', src:{name:T('yapıştırılan metin'), url:'', ver:dateStr()},
      steps:lines.map(function(l){ return {t:l, sec:parseDur(l), temp:parseTemp(l)}; }),
      isNew:true};
  navBack(); navTo('editProtoUI',[]); editProtoUI();
}

/* ==================================================================
   HESAPLAYICILAR
   Nükleik asit kütleleri IDT'nin baz kütleleriyle; çift iplik için
   617,96 Da/bp (serbest asit) — NEB'in 650 Da/bp'si sodyum tuzudur,
   sonuçlar ~%5 ayrışır, panelde yazıyor.
   ================================================================== */
var CALC={tab:'seed', kind:'ds', rotor:8.4};
var CALCTABS=[['seed','ekim planı'],['conc','ng ↔ pmol'],['dil','seyreltme'],['mol','molarite'],
              ['cells','hücre'],['spin','g ↔ rpm'],['abx','antibiyotik'],
              ['gel','agaroz jel'],['tx','transfeksiyon'],['buf','tampon'],['moi','MOI / titre']];
var VESSELS=[['96 kuyu',0.32,0.1],['48 kuyu',0.95,0.3],['24 kuyu',1.9,0.5],
             ['12 kuyu',3.8,1],['6 kuyu',9.6,2],['35 mm',8.0,2],['60 mm',21,4],
             ['100 mm',56.7,10],['150 mm',152,20],['T25',25,5],['T75',75,12],['T175',175,25]];
var ABX=[['Ampisilin',100,'su',100,0],['Karbenisilin',50,'su',50,0],
         ['Kanamisin',50,'su',50,0],['Kloramfenikol',25,'etanol',25,0],
         ['Tetrasiklin',10,'70% etanol',10,0],['Spektinomisin',50,'su',50,0],
         ['Gentamisin',10,'su',10,0],['Streptomisin',50,'su',50,0],
         ['Puromisin',10,'su',0,2],['Blastisidin',10,'su',0,8],
         ['Higromisin B',50,'su',0,200],['G418 (neomisin)',50,'su',0,600],
         ['Zeosin',100,'su',0,200]];
/* agaroz yüzdesi → ayrım aralığı (bp) */
var AGAR=[[0.5,1000,30000],[0.7,800,12000],[1.0,500,10000],[1.2,400,7000],
          [1.5,200,3000],[2.0,50,2000],[3.0,10,500]];
function dsMW(bp){ return bp*617.96+36.04; }
function ssMW(s){ var w={A:313.21,T:304.2,C:289.18,G:329.21},t=0;
  for(var i=0;i<s.length;i++) t+=w[s[i]]||308.9; return t-61.96; }
function rnaMW(s){ var w={A:329.21,U:306.17,T:306.17,C:305.18,G:345.21},t=0;
  for(var i=0;i<s.length;i++) t+=w[s[i]]||321.5; return t-61.96; }

function renderCalc(){
  var el=$('p-calc'); if(!el) return;
  var h='<div class="chips scrollx" style="padding:10px 14px 0">'+CALCTABS.map(function(x){
      return '<button class="chip'+(CALC.tab===x[0]?' on':'')+
        '" onclick="CALC.tab=\''+x[0]+'\';renderCalc()">'+T(x[1])+'</button>';}).join('')+'</div>';
  h+='<div style="padding:0 16px 30px">'+calcBody()+'</div>';
  el.innerHTML=h;
  calcRun();
}
function calcBody(){
  var h='';
  if(CALC.tab==='seed'){ h+=renderSeed(); }
  else if(CALC.tab==='conc'){
    h+='<div class="seg sm" style="margin:12px 0">'+
       [['ds',T('çift iplik')],['ss',T('oligo (ssDNA)')],['rna','RNA']].map(function(x){
         return '<button class="'+(CALC.kind===x[0]?'on':'')+'" onclick="CALC.kind=\''+x[0]+
         '\';renderCalc()">'+x[1]+'</button>';}).join('')+'</div>';
    if(CALC.kind==='ds'){
      h+='<div class="note">'+T('Ortalama 617,96 Da/bp (serbest asit), uçlar için +36 Da. NEB gibi hesaplayıcılar sodyum tuzu için 650 Da/bp alır; sonuçlar ~%5 ayrışır.')+'</div>';
      h+='<label class="fl">'+T('Uzunluk (bp)')+'</label><input class="inp" id="cbp" type="number" value="1000" oninput="calcConc()">';
    } else {
      h+='<div class="note">'+T('Diziyi yapıştırırsanız tam bileşimden hesaplanır; boş bırakırsanız ortalama baz kütlesi kullanılır.')+'</div>';
      h+='<label class="fl">'+T('Dizi (isteğe bağlı)')+'</label>'+
         '<input class="inp m" id="cseq" autocapitalize="characters" autocorrect="off" spellcheck="false" oninput="calcConc()">';
      h+='<label class="fl">'+T('Uzunluk (nt)')+'</label><input class="inp" id="cbp" type="number" value="20" oninput="calcConc()">';
    }
    h+='<div class="row2"><div><label class="fl">'+T('Kütle (ng)')+'</label>'+
       '<input class="inp" id="cng" type="number" value="100" oninput="calcConc()"></div>'+
       '<div><label class="fl">'+T('Hacim (µL)')+'</label>'+
       '<input class="inp" id="cul" type="number" value="20" oninput="calcConc()"></div></div>';
    h+='<div id="cout" class="calcout"></div>';
  } else if(CALC.tab==='dil'){
    h+='<div class="note">C₁V₁ = C₂V₂ — '+T('birimler kendi aralarında tutarlı olsun.')+'</div>';
    h+='<div class="row2"><div><label class="fl">C₁ ('+T('stok')+')</label><input class="inp" id="d1" type="number" value="100" oninput="calcDil()"></div>'+
       '<div><label class="fl">C₂ ('+T('hedef')+')</label><input class="inp" id="d2" type="number" value="10" oninput="calcDil()"></div></div>';
    h+='<div class="row2"><div><label class="fl">V₂ ('+T('son hacim')+')</label><input class="inp" id="d3" type="number" value="50" oninput="calcDil()"></div>'+
       '<div><label class="fl">'+T('Seri adım sayısı')+'</label><input class="inp" id="d4" type="number" value="0" oninput="calcDil()"></div></div>';
    h+='<div id="dout" class="calcout"></div>';
  } else if(CALC.tab==='mol'){
    h+='<div class="note">'+T('Herhangi bir reaktif için molarite ↔ kütle. MA = molekül ağırlığı (g/mol).')+'</div>';
    h+='<div class="row2"><div><label class="fl">'+T('MA (g/mol)')+'</label>'+
       '<input class="inp" id="mw" type="number" value="58.44" oninput="calcMol()"></div>'+
       '<div><label class="fl">'+T('Hacim (mL)')+'</label><input class="inp" id="mv" type="number" value="100" oninput="calcMol()"></div></div>';
    h+='<div class="row2"><div><label class="fl">'+T('Derişim')+'</label>'+
       '<input class="inp" id="mc" type="number" value="1" oninput="calcMol()"></div>'+
       '<div><label class="fl">'+T('Birim')+'</label><select class="inp" id="mu" onchange="calcMol()">'+
       '<option value="1">M</option><option value="0.001">mM</option><option value="0.000001">µM</option></select></div></div>';
    h+='<div class="chips">'+[['NaCl',58.44],['Tris',121.14],['EDTA·2Na·2H₂O',372.24],['HEPES',238.3],
        ['MgCl₂·6H₂O',203.3],['KCl',74.55],['Glisin',75.07],['DTT',154.25],['SDS',288.37],['Sükroz',342.3]]
        .map(function(x){return '<button class="chip" onclick="$(\'mw\').value='+x[1]+';calcMol()">'+
        x[0]+'</button>';}).join('')+'</div>';
    h+='<div id="mout" class="calcout"></div>';
  } else if(CALC.tab==='cells'){
    h+='<h3 class="sub">'+T('Memeli hücre ekimi')+'</h3>';
    h+='<label class="fl">'+T('Kap')+'</label><select class="inp" id="vsl" onchange="calcCells()">'+
       VESSELS.map(function(v,i){return '<option value="'+v[1]+'"'+(i===4?' selected':'')+'>'+
         T(v[0])+' — '+v[1]+' cm² · '+v[2]+' mL</option>';}).join('')+'</select>';
    h+='<div class="row2"><div><label class="fl">'+T('Kuyu sayısı')+'</label>'+
       '<input class="inp" id="vn" type="number" value="6" oninput="calcCells()"></div>'+
       '<div><label class="fl">'+T('Yoğunluk (hücre/cm²)')+'</label>'+
       '<input class="inp" id="vd" type="number" value="25000" oninput="calcCells()"></div></div>';
    h+='<label class="fl">'+T('Süspansiyon (hücre/mL — hemositometreden)')+'</label>'+
       '<input class="inp" id="vs" type="number" value="500000" oninput="calcCells()">';
    h+='<div id="vout" class="calcout"></div>';
    h+='<h3 class="sub">'+T('Bakteri kültürü')+'</h3>';
    h+='<div class="row2"><div><label class="fl">OD₆₀₀</label>'+
       '<input class="inp" id="od" type="number" step="0.05" value="0.5" oninput="calcCells()"></div>'+
       '<div><label class="fl">'+T('Hacim (mL)')+'</label>'+
       '<input class="inp" id="odv" type="number" value="5" oninput="calcCells()"></div></div>';
    h+='<div id="odout" class="calcout"></div>';
  } else if(CALC.tab==='spin'){
    h+='<div class="note">RCF = 1,118 × 10⁻⁵ × r(cm) × rpm²</div>';
    h+='<label class="fl">'+T('Rotor yarıçapı (cm)')+'</label>'+
       '<input class="inp" id="rr" type="number" step="0.1" value="'+CALC.rotor+'" oninput="calcSpin()">';
    h+='<div class="chips">'+[['Eppendorf 5424',8.4],['Eppendorf 5418',8.0],['5810R · A-4-81',18.7],
        ['5810R · F-34-6-38',15.3],[T('mikrosantrifüj, tipik'),8.5]].map(function(x){
        return '<button class="chip" onclick="$(\'rr\').value='+x[1]+';calcSpin()">'+esc(x[0])+'</button>';
      }).join('')+'</div>';
    h+='<div class="row2"><div><label class="fl">rpm</label>'+
       '<input class="inp" id="srpm" type="number" value="13000" oninput="calcSpin(1)"></div>'+
       '<div><label class="fl">× g (RCF)</label>'+
       '<input class="inp" id="srcf" type="number" oninput="calcSpin(2)"></div></div>';
    h+='<div id="sout" class="calcout"></div>';
    h+='<div class="note sm">'+T('Cihaz etiketlerindeki yarıçap genelde r-max; r-av kullanırsanız sonuç daha düşük çıkar.')+'</div>';
  } else if(CALC.tab==='abx'){
    h+='<div class="note">'+T('Besiyerine eklenecek stok hacmi. Stok derişimleri yaygın kullanılan değerlerdir.')+'</div>';
    h+='<label class="fl">'+T('Besiyeri hacmi (mL)')+'</label>'+
       '<input class="inp" id="amv" type="number" value="50" oninput="calcAbx()">';
    h+='<div id="aout" class="calcout"></div>';
  } else if(CALC.tab==='gel'){
    h+='<div class="note">'+T('Ayırmak istediğiniz aralığı girin, uygun agaroz yüzdesini ve reçeteyi versin.')+'</div>';
    h+='<div class="row2"><div><label class="fl">'+T('En küçük bant (bp)')+'</label>'+
       '<input class="inp" id="gmin" type="number" value="500" oninput="calcGel()"></div>'+
       '<div><label class="fl">'+T('En büyük bant (bp)')+'</label>'+
       '<input class="inp" id="gmax" type="number" value="5000" oninput="calcGel()"></div></div>';
    h+='<label class="fl">'+T('Jel hacmi (mL)')+'</label>'+
       '<input class="inp" id="gvol" type="number" value="50" oninput="calcGel()">';
    h+='<div id="gout" class="calcout"></div>';
  } else if(CALC.tab==='tx'){
    h+='<div class="note">'+T('Kap büyüklüğüne göre DNA ve reaktif miktarı. Oranlar üreticinin yaygın kullanılan değerleridir; kendi hücre hattınızda optimize edin.')+'</div>';
    h+='<label class="fl">'+T('Kap')+'</label><select class="inp" id="txv" onchange="calcTx()">'+
       VESSELS.map(function(v,i){return '<option value="'+v[1]+'"'+(i===4?' selected':'')+'>'+
         T(v[0])+' — '+v[1]+' cm²</option>';}).join('')+'</select>';
    h+='<label class="fl">'+T('Kuyu sayısı')+'</label>'+
       '<input class="inp" id="txn" type="number" value="1" oninput="calcTx()">';
    h+='<div id="txout" class="calcout"></div>';
  } else if(CALC.tab==='buf'){
    h+='<div class="note">'+T('Yaygın tamponların reçeteleri. Hacmi girin, miktarlar ölçeklensin.')+'</div>';
    h+='<label class="fl">'+T('Hacim (mL)')+'</label>'+
       '<input class="inp" id="bv" type="number" value="1000" oninput="calcBuf()">';
    h+='<div id="bout" class="calcout"></div>';
  }
  else if(CALC.tab==='moi'){ h+=renderMoi(); }
  return h;
}
function calcRun(){
  var f={seed:calcSeed,conc:calcConc,dil:calcDil,mol:calcMol,cells:calcCells,
         spin:function(){calcSpin(1);},abx:calcAbx,gel:calcGel,tx:calcTx,buf:calcBuf,
         moi:calcMoi}[CALC.tab];
  if(f) f();
}

/* ==================================================================
   EKİM PLANI
   Kap + hücre hattı + hedef → kuyu başına hücre, süspansiyondan
   alınacak hacim, besiyeri ve (transfeksiyon ise) DNA miktarı.
   Yoğunluklar tipik başlangıç değerleridir; her hat için doğrulanmalı.
   ================================================================== */
/* ad, ertesi gün ~%70 için hücre/cm² (adherent) ya da hücre/mL (süspansiyon), tip, ikilenme saati */
var LINES=[
 ['HEK293 / 293T',28000,'adh',24],['HeLa',16000,'adh',24],['U2OS',14000,'adh',26],
 ['A549',20000,'adh',22],['MCF7',25000,'adh',30],['HCT116',25000,'adh',21],
 ['SH-SY5Y',30000,'adh',36],['U87',15000,'adh',24],['NIH/3T3',14000,'adh',20],
 ['CHO',20000,'adh',16],['Neuro-2a (N2a)',20000,'adh',22],['HUVEC',10000,'adh',30],
 ['Jurkat',300000,'susp',24],['THP-1',300000,'susp',30],['K562',200000,'susp',20],
 ['Diğer / elle',20000,'adh',24]
];
/* AKB Lab'ın kendi PEI transfeksiyon tablosu (HEK, ng DNA / kuyu) */
var AKB_DNA=[[0.32,100],[0.95,300],[9.6,1000],[56.7,6000]];
function dnaForArea(cm2){
  for(var i=0;i<AKB_DNA.length;i++) if(Math.abs(AKB_DNA[i][0]-cm2)<0.01)
    return {ng:AKB_DNA[i][1], exact:true};
  /* tabloda yoksa en yakın iki noktadan alana göre ölçekle */
  var lo=AKB_DNA[0], hi=AKB_DNA[AKB_DNA.length-1];
  for(var j=0;j<AKB_DNA.length-1;j++)
    if(cm2>=AKB_DNA[j][0]&&cm2<=AKB_DNA[j+1][0]){ lo=AKB_DNA[j]; hi=AKB_DNA[j+1]; }
  var k=(cm2-lo[0])/Math.max(1e-9,hi[0]-lo[0]);
  return {ng:Math.round((lo[1]+k*(hi[1]-lo[1]))/10)*10, exact:false};
}
var SEED={line:0, vsl:4, n:6, when:24, conc:500000, ratio:3, dnaConc:500};
function renderSeed(){
  var L=LINES[SEED.line], V=VESSELS[SEED.vsl];
  var h='<div class="note">'+T('Kap ve hücre hattını seçin; kuyu başına hücre, süspansiyondan alınacak hacim ve transfeksiyon miktarları çıksın.')+'</div>';
  h+='<label class="fl">'+T('Hücre hattı')+'</label><select class="inp" id="sdLine" onchange="SEED.line=+this.value;renderCalc()">'+
     LINES.map(function(x,i){return '<option value="'+i+'"'+(SEED.line===i?' selected':'')+'>'+
       esc(x[0])+(x[2]==='susp'?' · '+T('süspansiyon'):'')+'</option>';}).join('')+'</select>';
  h+='<div class="row2"><div><label class="fl">'+T('Kap')+'</label>'+
     '<select class="inp" id="sdV" onchange="SEED.vsl=+this.value;renderCalc()">'+
     VESSELS.map(function(v,i){return '<option value="'+i+'"'+(SEED.vsl===i?' selected':'')+'>'+
       T(v[0])+'</option>';}).join('')+'</select></div>'+
     '<div><label class="fl">'+T('Kaç kuyu')+'</label>'+
     '<input class="inp" id="sdN" type="number" value="'+SEED.n+'" oninput="SEED.n=+this.value||1;calcSeed()"></div></div>';
  h+='<label class="fl">'+T('Ne zaman kullanacaksınız?')+'</label>'+
     '<div class="seg sm" style="margin:0 0 4px">'+[[24,'24 '+T('sa')],[48,'48 '+T('sa')],[72,'72 '+T('sa')]]
     .map(function(x){return '<button class="'+(SEED.when===x[0]?'on':'')+'" onclick="SEED.when='+x[0]+
       ';renderCalc()">'+x[1]+'</button>';}).join('')+'</div>';
  h+='<label class="fl">'+T('Süspansiyon (hücre/mL)')+'</label>'+
     '<input class="inp" id="sdC" type="number" value="'+SEED.conc+'" oninput="SEED.conc=+this.value||0;calcSeed()">';
  h+='<div id="sdOut" class="calcout"></div>';
  return h;
}
function calcSeed(){
  var o=$('sdOut'); if(!o) return;
  var L=LINES[SEED.line], V=VESSELS[SEED.vsl], n=Math.max(1,SEED.n||1);
  var dens=L[1], dt=L[3], susp=(L[2]==='susp');
  /* 24 saatten uzun bekleyecekse ikilenme süresine göre daha seyrek ek */
  var gens=(SEED.when-24)/dt, fac=Math.pow(2,-Math.max(0,gens));
  var per = susp ? dens*V[2]*fac : dens*V[1]*fac;
  var tot=per*n*1.1;
  var h=kvr(T('Kuyu başına'),num(Math.round(per))+' '+T('hücre'),1);
  h+=kvr(T('Toplam (%10 fazlasıyla)'),num(Math.round(tot))+' '+T('hücre'));
  if(SEED.conc>0){
    var ul=tot/SEED.conc*1000;
    h+=kvr(T('Süspansiyondan al'),(ul<1000?num(Math.round(ul))+' µL':(ul/1000).toFixed(2)+' mL'),1);
    h+=kvr(T('Besiyeri'),num(+(V[2]*n*1.1).toFixed(1))+' mL '+T('toplam')+' · '+V[2]+' mL/'+T('kuyu'));
  }
  h+=kvr(T('Ekim yoğunluğu'),(susp?num(Math.round(dens*fac))+' '+T('hücre/mL')
        :num(Math.round(dens*fac))+' '+T('hücre/cm²'))+' · '+V[1]+' cm²');
  if(SEED.when>24)
    h+='<div class="note sm">'+T('İkilenme süresi')+' ~'+dt+' '+T('sa')+' '+
       T('kabul edilip')+' '+SEED.when+' '+T('saatte aynı yoğunluğa gelecek şekilde seyreltildi.')+'</div>';
  /* transfeksiyon miktarları */
  var d=dnaForArea(V[1]);
  h+='<h3 class="sub">'+T('Transfeksiyon (PEI, AKB Lab tablosu)')+'</h3>';
  h+=kvr(T('DNA / kuyu'),num(d.ng)+' ng'+(d.exact?'':' <i class="tag warn">'+T('alana göre ölçeklendi')+'</i>'),1);
  h+=kvr(T('Toplam DNA'),num(d.ng*n)+' ng ('+(d.ng*n/1000).toFixed(1)+' µg)');
  h+=kvr('PEI (1 mg/mL)',(d.ng*n*SEED.ratio/1000).toFixed(1)+' µL · '+SEED.ratio+':1 (w/w)');
  h+=kvr(T('DNA miksi'),Math.round(V[2]*1000*0.05*n)+' µL DMEM-only'+' + '+T('DNA'));
  h+=kvr(T('PEI miksi'),Math.round(V[2]*1000*0.05*n)+' µL DMEM-only + PEI');
  h+='<div class="note sm">'+T('İki miks ayrı hazırlanıp DNA miksi PEI miksinin üzerine eklenir, 20 dk oda sıcaklığında bekletilir, damla damla verilir. 16 saat sonra besiyeri değiştirilir. Kaynak: AKB Lab Benchling "Transfection" protokolü.')+'</div>';
  h+='<div class="note sm">'+T('Yoğunluklar tipik başlangıç değerleridir; kendi hattınızda bir kez doğrulayın.')+'</div>';
  o.innerHTML=h;
}

function calcConc(){
  var o=$('cout'); if(!o)return;
  var ng=gv('cng'), ul=gv('cul'), mw=0, n=gv('cbp'), lbl='bp';
  if(CALC.kind==='ds'){ mw=dsMW(n); }
  else {
    lbl='nt';
    var e=$('cseq'), s=e?String(e.value).toUpperCase().replace(/[^ACGTU]/g,''):'';
    if(s){ n=s.length; var ib=$('cbp'); if(ib&&+ib.value!==n) ib.value=n; }
    mw=s?(CALC.kind==='rna'?rnaMW(s):ssMW(s))
        :(CALC.kind==='rna'?n*321.5-61.96:n*308.9-61.96);
  }
  if(!n||!ng||!mw||mw<0){ o.innerHTML=''; return; }
  var pmol=(ng*1e-9)/mw*1e12;
  var h=kvr(T('Madde miktarı'),pmol.toFixed(3)+' pmol',1);
  h+=kvr(T('Molekül ağırlığı'),(mw>1e5?(mw/1e6).toFixed(3)+' MDa':Math.round(mw)+' Da')+' · '+num(n)+' '+lbl);
  h+=kvr(T('Kopya sayısı'),(pmol*6.022e11).toExponential(2));
  if(ul){
    h+=kvr(T('Derişim'),(pmol/ul*1000).toFixed(1)+' nM · '+(ng/ul).toFixed(1)+' ng/µL',1);
    h+=kvr(T('1 µM için'),num(Math.round(mw*ul*1e-3))+' ng '+T('gerekir'));
  }
  o.innerHTML=h;
}
function calcDil(){
  var c1=gv('d1'), c2=gv('d2'), v2=gv('d3'), ns=Math.round(gv('d4')), o=$('dout');
  if(!o)return;
  if(!c1||!c2||!v2||c2>c1){ o.innerHTML='<div class="note">'+T('C₂, C₁\'den küçük olmalı.')+'</div>'; return; }
  var v1=c2*v2/c1, f=c1/c2;
  var h=kvr(T('Stoktan al'),v1.toFixed(2),1)+kvr(T('Üzerine ekle'),(v2-v1).toFixed(2))+
        kvr(T('Seyreltme katı'),'1:'+f.toFixed(1));
  if(ns>0){
    var step=v2/f;
    h+='<div class="note">'+T('Her adımda')+' <b>'+step.toFixed(2)+'</b> '+T('önceki tüpten')+
       ', <b>'+(v2-step).toFixed(2)+'</b> '+T('seyreltici')+'</div>';
    var c=c1;
    for(var i=0;i<=ns&&i<12;i++){ h+=kvr(T('Tüp')+' '+i,c.toPrecision(3)); c=c/f; }
  }
  o.innerHTML=h;
}
function calcMol(){
  var mw=gv('mw'), v=gv('mv'), c=gv('mc'), ue=$('mu'), u=ue?parseFloat(ue.value):1, o=$('mout');
  if(!o)return;
  if(!mw||!v||!c){ o.innerHTML=''; return; }
  var g=mw*c*u*(v/1000);
  var gs=g<0.1?(g*1000).toFixed(1)+' mg':String(+g.toFixed(4)).replace('.',LANG==='en'?'.':',')+' g';
  o.innerHTML=kvr(T('Tartılacak'),gs,1)+kvr('% w/v',(g/(v/1000)/10).toFixed(3)+' %')+
    kvr(T('Toplam madde'),(c*u*v).toPrecision(4)+' mmol');
}
function calcCells(){
  var a=gv('vsl'), n=gv('vn'), d=gv('vd'), s=gv('vs'), o=$('vout');
  if(o){
    if(a&&n&&d){
      var per=a*d, tot=per*n*1.1;
      var h=kvr(T('Kuyu başına'),num(Math.round(per))+' '+T('hücre'),1)+
            kvr(T('Toplam (%10 fazlasıyla)'),num(Math.round(tot))+' '+T('hücre'));
      if(s) h+=kvr(T('Süspansiyondan al'),num(Math.round(tot/s*1000))+' µL',1);
      o.innerHTML=h;
    } else o.innerHTML='';
  }
  var od=gv('od'), odv=gv('odv'), o2=$('odout');
  if(o2){
    if(od){
      var cm=od*8e8;
      o2.innerHTML=kvr(T('Yaklaşık yoğunluk'),cm.toExponential(2)+' '+T('hücre/mL'),1)+
        (odv?kvr(T('Kültürdeki toplam'),(cm*odv).toExponential(2)+' '+T('hücre')):'')+
        '<div class="note sm">'+T('OD₆₀₀ 1,0 ≈ 8×10⁸ E. coli/mL kabulüyle. Suş, cihaz ve küvet yoluna göre değişir ve ancak OD 0,6–0,8\'e kadar doğrusaldır — kendi cihazınızla bir kere kalibre edin.')+'</div>';
    } else o2.innerHTML='';
  }
}
function calcSpin(from){
  var r=gv('rr'), o=$('sout'), er=$('srpm'), ec=$('srcf');
  if(!r||!o||!er||!ec) return;
  CALC.rotor=r;
  var k=1.118e-5*r;
  if(from===2){ var rcf=parseFloat(ec.value)||0; if(rcf) er.value=Math.round(Math.sqrt(rcf/k)); }
  else { var rpm=parseFloat(er.value)||0; ec.value=Math.round(k*rpm*rpm); }
  var r2=parseFloat(er.value)||0;
  o.innerHTML=kvr(T('Bu rotorda'),num(Math.round(r2))+' rpm = '+num(Math.round(k*r2*r2))+' × g',1);
}
function calcAbx(){
  var v=gv('amv'), o=$('aout'); if(!o)return;
  var h='';
  for(var i=0;i<ABX.length;i++){
    var a=ABX[i], w=a[3]||a[4], host=a[3]?T('bakteri'):T('memeli');
    var ul=(w/1000)*v/a[1]*1000;
    h+='<div class="row" style="cursor:default"><div class="main">'+
       '<div class="nm">'+T(a[0])+'</div><div class="meta">'+w+' µg/mL · '+host+
       ' · '+T('stok')+' '+a[1]+' mg/mL · '+T(a[2])+'</div></div>'+
       '<div class="rt"><b>'+(ul<1000?ul.toFixed(1)+' µL':(ul/1000).toFixed(2)+' mL')+'</b></div></div>';
  }
  o.innerHTML=h+'<div class="note sm">'+
    T('Memeli seçim derişimleri hücre hattına göre çok değişir — her yeni hat için öldürme eğrisi çıkarın.')+'</div>';
}
function calcGel(){
  var lo=gv('gmin'), hi=gv('gmax'), vol=gv('gvol'), o=$('gout'); if(!o)return;
  if(!lo||!hi||hi<lo){ o.innerHTML='<div class="note">'+T('En büyük bant en küçükten büyük olmalı.')+'</div>'; return; }
  /* istenen aralığın log-orta noktasına en yakın jel; tam kapsayanlar önce */
  var best=null, reqMid=Math.sqrt(lo*hi);
  AGAR.forEach(function(a){
    var cov=(lo>=a[1]&&hi<=a[2])?1:0;
    if(!cov&&!(hi>=a[1]&&lo<=a[2])) return;
    var d=Math.abs(Math.log(Math.sqrt(a[1]*a[2])/reqMid));
    var sc=cov*100-d;
    if(!best||sc>best.sc) best={a:a,sc:sc,cov:cov};
  });
  if(!best){ o.innerHTML='<div class="note warn">'+
    T('Bu aralığı tek jelde ayırmak zor — iki ayrı jel ya da gradyan düşünün.')+'</div>'; return; }
  var pct=best.a[0];
  var h=kvr(T('Agaroz'),'<b>'+String(pct).replace('.',LANG==='en'?'.':',')+' %</b> — '+
        T('ayrım aralığı')+' '+num(best.a[1])+'–'+num(best.a[2])+' bp',0);
  if(best.cov<2) h+='<div class="note warn">'+T('Aralığınız bu yüzdenin dışına taşıyor; uçtaki bantlar iyi ayrışmayabilir.')+'</div>';
  if(vol){
    h+=kvr(T('Agaroz tartısı'),(pct/100*vol).toFixed(2)+' g '+T('içinde')+' '+num(vol)+' mL 1× TAE',1);
    h+=kvr(T('Boya'),T('jel kalıba dökülmeden önce, 50–60 °C\'de ekleyin'));
  }
  o.innerHTML=h;
}