

/* ---------- koloni plakası ---------- */
function sampleColony(){
  var W=720,H=720,r=rng(20251216),g=gaussOf(r);
  var im=new Float32Array(W*H),cx=W/2,cy=H/2,R=W*0.70,x,y,i;
  /* kırpılmış plaka fotoğrafı gibi: sert kenar yok, yalnız yumuşak vinyet.
     Sert kenar koyarsak halka parçalanıp onlarca sahte koloni sayılıyor. */
  for(y=0;y<H;y++) for(x=0;x<W;x++){
    var dx=(x-cx)/R,dy=(y-cy)/R;
    im[y*W+x]=50000-11000*(dx*dx+dy*dy);
  }
  /* koloniler: arka plandan koyu gauss çukurları */
  var put=[],tries=0,n=0;
  function place(px,py,rad,dep){
    var x0=Math.max(0,(px-rad*3)|0),x1=Math.min(W,(px+rad*3)|0);
    var y0=Math.max(0,(py-rad*3)|0),y1=Math.min(H,(py+rad*3)|0);
    for(var yy=y0;yy<y1;yy++) for(var xx=x0;xx<x1;xx++){
      var ddx=xx-px,ddy=yy-py,dd=(ddx*ddx+ddy*ddy)/(rad*rad);
      im[yy*W+xx]-=dep*Math.exp(-dd*1.4);
    }
  }
  while(n<84&&tries<4000){
    tries++;
    var px=34+r()*(W-68),py=34+r()*(H-68),rad=5+r()*6.5;
    var clash=false;
    for(i=0;i<put.length;i++){
      var q=put[i],dd=Math.hypot(px-q[0],py-q[1]);
      if(dd<(rad+q[2])*1.35){ clash=true; break; }
    }
    if(clash) continue;
    place(px,py,rad,22000+r()*9000);
    put.push([px,py,rad]); n++;
  }
  /* üç değen çift — ayırma eşiğini denemek için */
  for(i=0;i<3&&i<put.length;i++){
    var p=put[i*7%put.length];
    place(p[0]+p[2]*1.5,p[1]+p[2]*0.5,p[2]*0.92,24000);
    n++;
  }
  for(i=0;i<W*H;i++){
    im[i]+=g()*700;
    if(im[i]<0)im[i]=0; if(im[i]>65535)im[i]=65535;
  }
  SAMPLE.img='colony'; SAMPLE.n=n;
  sampleSet({w:W,h:H,gray:im},'ornek_koloni.tif');
  COL.inv=true; COL.bgR=40; COL.thOff=0; COL.minA=8;
  COL.add=[]; COL.off={};
  runColony(); renderImg();
}

/* ---------- agaroz jel ---------- */
function sampleGel(){
  var W=640,H=400,r=rng(424242),g=gaussOf(r);
  var im=new Float32Array(W*H),x,y,i;
  for(y=0;y<H;y++) for(x=0;x<W;x++)
    im[y*W+x]=57000-5000*Math.abs(x/W-0.5)*2-2500*(y/H);   /* hafif eşit olmayan zemin */
  /* 4 kulvar; 1. kulvar merdiven */
  var lanes=[
    [[0.10,9000,7],[0.20,11000,7],[0.31,14000,8],[0.44,12000,8],[0.58,10000,9],[0.74,8000,10]],
    [[0.27,30000,9],[0.55,9000,8]],
    [[0.27,17000,9],[0.55,21000,8]],
    [[0.27,6000,9],[0.55,31000,8]]
  ];
  lanes.forEach(function(bands,li){
    var cxl=(li+0.5)/4*W;
    bands.forEach(function(b){
      var cyl=0.08*H+b[0]*H*0.82, dep=b[1], sg=b[2];
      /* kulvar ortasına doğru hafif gülümseme */
      cyl+=Math.abs(li-1.5)*4;
      for(y=Math.max(0,(cyl-sg*4)|0);y<Math.min(H,(cyl+sg*4)|0);y++)
        for(x=Math.max(0,(cxl-52)|0);x<Math.min(W,(cxl+52)|0);x++){
          var dy=(y-cyl)/sg, dx=(x-cxl)/42;
          im[y*W+x]-=dep*Math.exp(-dy*dy)*Math.exp(-Math.pow(dx,6));
        }
    });
  });
  for(i=0;i<W*H;i++){
    im[i]+=g()*450;
    if(im[i]<0)im[i]=0; if(im[i]>65535)im[i]=65535;
  }
  SAMPLE.img='gel';
  sampleSet({w:W,h:H,gray:im},'ornek_jel.tif');
  GEL.lanes=4; GEL.vert=true; GEL.inv=true; GEL.bgR=25; GEL.norm=0;
  GEL.box={x:W*0.04,y:H*0.05,w:W*0.92,h:H*0.90};
  runGel(); renderImg();
}

/* ---------- floresan: pozitif kanal + toplam kanal ---------- */
function sampleFlu(){
  var W=600,H=600,r=rng(31337),g=gaussOf(r);
  var pos=new Float32Array(W*H),tot=new Float32Array(W*H),i;
  for(i=0;i<W*H;i++){ pos[i]=900; tot[i]=1200; }
  var cells=[],k;
  for(k=0;k<150;k++){
    var px=20+r()*(W-40),py=20+r()*(H-40),rad=8+r()*5;
    var clash=false;
    for(i=0;i<cells.length;i++)
      if(Math.hypot(px-cells[i][0],py-cells[i][1])<(rad+cells[i][2])*1.1){clash=true;break;}
    if(clash) continue;
    cells.push([px,py,rad,r()<0.34]);       /* üçte biri GFP pozitif */
  }
  function blob(buf,px,py,rad,amp){
    var x0=Math.max(0,(px-rad*3)|0),x1=Math.min(W,(px+rad*3)|0);
    var y0=Math.max(0,(py-rad*3)|0),y1=Math.min(H,(py+rad*3)|0);
    for(var yy=y0;yy<y1;yy++) for(var xx=x0;xx<x1;xx++){
      var dx=xx-px,dy=yy-py;
      buf[yy*W+xx]+=amp*Math.exp(-(dx*dx+dy*dy)/(rad*rad)*1.3);
    }
  }
  cells.forEach(function(c){
    blob(tot,c[0],c[1],c[2],16000+r()*6000);              /* hepsi toplam kanalda */
    if(c[3]) blob(pos,c[0],c[1],c[2]*0.85,14000+r()*12000); /* pozitifler GFP'de */
  });
  /* iki yalancı benek: hücreye denk gelmeyen kir — örtüşme uyarısını göstersin */
  blob(pos,70,540,5,18000); blob(pos,540,60,4.5,16000);
  for(i=0;i<W*H;i++){
    pos[i]+=g()*420; tot[i]+=g()*500;
    if(pos[i]<0)pos[i]=0; if(tot[i]<0)tot[i]=0;
  }
  SAMPLE.img='flu'; SAMPLE.cells=cells.length;
  SAMPLE.cellsPos=cells.filter(function(c){return c[3];}).length;
  sampleSet({w:W,h:H,gray:pos},'ornek_gfp.tif');
  FLU.thOff=0; FLU.bgR=30; FLU.minA=12; FLU.tMode='fluo'; FLU.tTh=0; FLU.tMin=40;
  runFlu();
  FLU.total={gray:tot,w:W,h:H,name:'ornek_dapi.tif',max:65535};
  FLU.view='ov';
  retotal(); renderImg();
}
function sampleImg(){
  if(IMG.mode==='colony') sampleColony();
  else if(IMG.mode==='gel') sampleGel();
  else sampleFlu();
}

/* ---------- FCS: gerçek dosya baytı üretip kendi ayrıştırıcımızdan geçir ---------- */
function sampleFCSBuf(){
  var N=40000,r=rng(90210),g=gaussOf(r);
  var fsc=new Float32Array(N),ssc=new Float32Array(N),
      fitc=new Float32Array(N),pe=new Float32Array(N),i;
  for(i=0;i<N;i++){
    var live=r()<0.80;
    fsc[i]=live?72000+g()*12000:26000+g()*7000;
    ssc[i]=live?44000+g()*11000:62000+g()*17000;
    var gfpPos=live&&r()<0.32, chPos=live&&r()<0.17;
    var tf=gfpPos?Math.exp(Math.log(9500)+g()*0.42):g()*130+45;
    var tp=chPos ?Math.exp(Math.log(4200)+g()*0.48):g()*95+30;
    /* FITC'in %18'i PE kanalına taşsın — kompanzasyon denenebilsin */
    fitc[i]=tf;
    pe[i]=tp+tf*0.18;
  }
  var pars=[['FSC-A',''],['SSC-A',''],['FITC-A','GFP'],['PE-A','mCherry']];
  var kv={'$MODE':'L','$DATATYPE':'F','$BYTEORD':'1,2,3,4','$PAR':'4','$TOT':String(N),
          '$CYT':'Ornek','$DATE':'16-DEC-2026','$SPILLOVER':'2,FITC-A,PE-A,1,0.18,0,1'};
  pars.forEach(function(p,k){
    kv['$P'+(k+1)+'B']='32'; kv['$P'+(k+1)+'R']='262144'; kv['$P'+(k+1)+'E']='0,0';
    kv['$P'+(k+1)+'N']=p[0]; if(p[1]) kv['$P'+(k+1)+'S']=p[1];
  });
  var tA=58;
  function txt(dA,dB){
    var o='/',k2=Object.assign({},kv,{'$BEGINDATA':String(dA),'$ENDDATA':String(dB)});
    for(var k in k2) o+=k+'/'+k2[k]+'/';
    return o;
  }
  var t=txt(0,0),tB,dA,dB;
  for(var pass=0;pass<3;pass++){
    tB=tA+t.length-1; dA=tB+1; dB=dA+N*4*4-1; t=txt(dA,dB);
  }
  tB=tA+t.length-1; dA=tB+1; dB=dA+N*4*4-1;
  var buf=new ArrayBuffer(dB+1),u=new Uint8Array(buf),dv=new DataView(buf);
  function put(s,o){ for(var j=0;j<s.length;j++) u[o+j]=s.charCodeAt(j); }
  function f8(v){ v=String(v); while(v.length<8) v=' '+v; return v; }
  put('FCS3.1  ',0);
  put(f8(tA),10); put(f8(tB),18); put(f8(dA),26); put(f8(dB),34);
  put(f8(0),42); put(f8(0),50);
  put(t,tA);
  var cols=[fsc,ssc,fitc,pe],o=dA;
  for(i=0;i<N;i++) for(var c=0;c<4;c++){ dv.setFloat32(o,cols[c][i],true); o+=4; }
  return buf;
}
function sampleFCS(){
  var D;
  try{ D=fcsParse(sampleFCSBuf()); }
  catch(e){ FLOW.err=e.message; renderFlow(); return; }
  FLOW.D=D; FLOW.name='ornek_transfeksiyon.fcs'; FLOW.err='';
  FLOW.comp=false; FLOW.gates=[]; panelReset();
  var P0=FLOW.panels[0];
  P0.xi=0; P0.yi=1; P0.xk='lin'; P0.yk='lin'; P0.view='den'; P0.mode='poly';
  FLOW.sub=D.n>150000?2:1;
  FLOW.sample=true; SAMPLE.flow=true;
  renderFlow();
}

/* ==================================================================
   ÖĞREN — modüllerin arkasındaki teknik bilgi.
   İçerik iki dilde doğrudan yazılı (tr/en), T() sözlüğünden geçmez.
   ================================================================== */
var LEARN={

'flow-comp':{
 t:{tr:'Kompanzasyon nedir, nasıl yapılır',en:'What compensation is and how to do it'},
 s:[
 {h:{tr:'Sorun',en:'The problem'},
  p:{tr:'Floresan boyaların yayılım tayfları örtüşür. GFP\'yi uyardığınızda ışığının bir kısmı PE dedektörüne de düşer. Hiçbir şey yapmazsanız yalnız GFP taşıyan hücreler PE kanalında da yukarı kayar ve çift pozitifmiş gibi görünür. Bu bir boyama hatası değil, optik bir gerçek.',
      en:'Fluorophore emission spectra overlap. When you excite GFP, part of its light also lands on the PE detector. Do nothing about it and cells carrying only GFP shift up in the PE channel too, looking double positive. This is not a staining error, it is optics.'}},
 {h:{tr:'Çözüm deney gününde, sitometride',en:'The fix happens on the day, at the cytometer'},
  p:{tr:'Her boya için yalnız o boyayı taşıyan bir tüp (tek-boyalı kontrol) ve bir de boyasız tüp çekersiniz. Sitometri yazılımı bunlardan her kanalın diğerine yüzde kaç taştığını ölçer ve bir spillover matrisi kurar. Kontrollerin parlaklığı gerçek örnekle benzer olmalı; aynı boya, aynı ayarlar.',
      en:'For each dye you run a tube carrying only that dye (single-stain control) plus an unstained tube. The cytometer software measures how much each channel spills into every other and builds a spillover matrix. The controls must be about as bright as the real sample, same dye, same settings.'}},
 {h:{tr:'Matris dosyanın içine yazılır',en:'The matrix is written into the file'},
  p:{tr:'FACSDiva, CytExpert ve benzerleri bu matrisi FCS dosyasına $SPILLOVER anahtarıyla gömer. Lab Studio dosyayı açarken onu okur, tersini alır ve her olayın ilgili kanallarını bu tersle çarpar. Flow sekmesinde "Kompanzasyonu uygula" düğmesi ancak dosyada matris varsa çıkar.',
      en:'FACSDiva, CytExpert and the like embed that matrix in the FCS file under the $SPILLOVER keyword. Lab Studio reads it on open, inverts it, and multiplies each event\'s affected channels by the inverse. The "Apply compensation" button appears only when the file carries a matrix.'}},
 {h:{tr:'Dosyada matris yoksa',en:'If the file has no matrix'},
  p:{tr:'Uygulama matrisi uyduramaz — tek-boyalı kontrol dosyaları olmadan hesaplanamaz. O durumda sitometri yazılımında kompanze edip öyle dışa aktarın, ya da kontrolleri de çekip orada matrisi kurun. Uydurulmuş bir matris, kompanze edilmemiş veriden daha kötüdür.',
      en:'The app cannot invent one: without the single-stain control files there is nothing to compute it from. Compensate in the cytometer software and export from there, or acquire the controls and build the matrix there. A made-up matrix is worse than no compensation.'}},
 {h:{tr:'Doğru yapılıp yapılmadığını nasıl anlarsınız',en:'How to tell it worked'},
  p:{tr:'Kompanze edilmiş veride tek-boyalı örneğin diğer kanaldaki ortancası, boyasız kontrolün aynı kanaldaki ortancasıyla aynı olmalı. Yüksek kalıyorsa eksik kompanzasyon; belirgin eksiye iniyorsa aşırı kompanzasyon. İkisi de yüzdeleri bozar.',
      en:'In compensated data, the median of the single-stain sample in the other channel should match the unstained control\'s median in that same channel. Still high means under-compensated; pushed clearly negative means over-compensated. Both distort your percentages.'}},
 {h:{tr:'Negatif değerler normaldir',en:'Negative values are normal'},
  p:{tr:'Kompanzasyondan sonra bazı olaylar sıfırın altına düşer; bu bir hata değil, çıkarmanın gürültüyle birlikte yaptığı şeydir. Log ölçek bunları gösteremez, o yüzden logicle kullanın.',
      en:'After compensation some events fall below zero. That is not an error, it is what subtraction does in the presence of noise. A log axis cannot show them, which is why you use logicle.'}}]},

'flow-scale':{
 t:{tr:'Eksen ölçekleri: logicle, log, asinh, doğrusal',en:'Axis scales: logicle, log, asinh, linear'},
 s:[
 {h:{tr:'Doğrusal',en:'Linear'},
  p:{tr:'FSC ve SSC için doğru seçim — bu değerler zaten dar bir aralıkta ve negatif değil. Floresan için kötüdür: negatif popülasyon ezilir, pozitifler sağ kenara sıkışır.',
      en:'The right choice for FSC and SSC: those sit in a narrow, non-negative range. Bad for fluorescence, where the negative population is squashed and the positives pile up at the right edge.'}},
 {h:{tr:'Log',en:'Log'},
  p:{tr:'Klasik seçim ama sıfır ve negatif değerleri gösteremez. Kompanzasyondan sonra negatifler kaçınılmaz olduğu için bu olaylar eksenin soluna yığılır ve popülasyon olduğundan dar görünür.',
      en:'The classic choice, but it cannot show zero or negative values. Since negatives are unavoidable after compensation, those events pile against the left edge and the population looks narrower than it is.'}},
 {h:{tr:'Logicle (varsayılan)',en:'Logicle (the default)'},
  p:{tr:'Sıfır civarında doğrusal, uzaklaştıkça logaritmik. Negatifleri de gösterir, pozitif popülasyonu da ayırır. Lab Studio doğrusal bölgenin genişliğini verinin en negatif değerinden hesaplar — FlowJo\'nun yaptığının aynısı. Floresan kanalları varsayılan olarak bununla açılır.',
      en:'Linear near zero, logarithmic further out. It shows negatives and still separates the positive population. Lab Studio computes the width of the linear region from the data\'s most negative value, the same way FlowJo does. Fluorescence channels open on this by default.'}},
 {h:{tr:'asinh',en:'asinh'},
  p:{tr:'Logicle\'a yakın davranır, tek bir eş katsayısıyla ayarlanır. Kütle sitometrisinde (CyTOF) 5 civarı, floresanda 150–500 arası kullanılır. Kaydırıcıyla deneyip popülasyonun en iyi ayrıldığı değeri seçin.',
      en:'Behaves much like logicle, tuned with a single cofactor. Around 5 for mass cytometry (CyTOF), 150–500 for fluorescence. Slide it and pick the value where the populations separate best.'}},
 {h:{tr:'Ölçek değiştirmek yüzdeyi değiştirmez',en:'Changing the scale does not change the percentage'},
  p:{tr:'Lab Studio\'ta gate\'lerin köşeleri veri değeri olarak saklanır, görüntüleme o anki ölçekte yapılır. Ölçeği değiştirdiğinizde kapı aynı olayları tutmaya devam eder; yalnız şekli ekranda değişir.',
      en:'In Lab Studio a gate\'s vertices are stored as data values and evaluated in whatever scale is showing. Change the scale and the gate keeps the same events; only its shape on screen changes.'}}]},

'flow-gate':{
 t:{tr:'Gating: sıra, eşik ve yüzdeyi okumak',en:'Gating: order, thresholds, reading the percentage'},
 s:[
 {h:{tr:'Sıra önemli',en:'Order matters'},
  p:{tr:'Alışılmış sıra: önce FSC-A × SSC-A ile enkaz ve ölü hücreleri dışarıda bırakın, sonra (varsa FSC-A × FSC-H ile) tekli hücreleri seçin, en sonunda floresan kapılarını kurun. Her kapı bir öncekinin içinde çalışır.',
      en:'The usual order: first exclude debris and dead cells on FSC-A × SSC-A, then pick singlets (FSC-A × FSC-H if you have it), and only then set the fluorescence gates. Each gate works inside the one above it.'}},
 {h:{tr:'Lab Studio\'ta nasıl',en:'How it works here'},
  p:{tr:'Çokgen için grafiğe köşelere dokunun, en az üç köşeden sonra "Kapat ve gate yap". Kadran için bir noktaya dokunun. Yeni kapı, o sırada seçili olan kapının altına kurulur — alt kapı yapmak için önce üstünü seçin. Listeden bir kapıyı silmek alt kapılarını da siler.',
      en:'For a polygon, tap the vertices on the plot and press "Close and make a gate" after at least three. For a quadrant, tap a point. A new gate is created under whichever gate is selected, so select the parent first. Deleting a gate deletes its children too.'}},
 {h:{tr:'Eşiği göz kararı koymayın',en:'Do not set the threshold by eye'},
  p:{tr:'Pozitif/negatif sınırı boyasız kontrole ya da FMO kontrolüne göre konur: o kontrolde olayların %99\'u sınırın solunda kalacak şekilde. Örneğin kendisine bakarak çizilen eşik, beklediğiniz sonucu üreten eşiktir.',
      en:'The positive/negative boundary is set from the unstained or FMO control: place it so that 99% of events in that control fall on the negative side. A threshold drawn by looking at the sample itself is a threshold that produces the result you expected.'}},
 {h:{tr:'Hangi yüzdeyi raporluyorsunuz',en:'Which percentage are you reporting'},
  p:{tr:'Lab Studio her kapı için iki sayı verir: üstünün yüzdesi ve tüm olayların yüzdesi. Yayında hangisini verdiğinizi yazın — "canlı hücrelerin %32\'si GFP+" ile "tüm olayların %32\'si GFP+" çok farklı iddialardır.',
      en:'Lab Studio gives two numbers per gate: percent of parent and percent of all events. State which one you are quoting. "32% of live cells are GFP+" and "32% of all events are GFP+" are very different claims.'}},
 {h:{tr:'Az olay, oynak yüzde',en:'Few events, unstable percentage'},
  p:{tr:'Bir kapıda 300\'den az olay kaldığında Lab Studio uyarır. Kabaca, n olaylı bir kapıda yüzdenin belirsizliği ±1/√n mertebesindedir: 100 olayda %10, 10.000 olayda %1. Nadir popülasyon sayıyorsanız daha çok olay toplayın.',
      en:'Lab Studio warns when a gate holds fewer than 300 events. Roughly, the uncertainty on a percentage from n events is about ±1/√n: 10% at 100 events, 1% at 10,000. If you are counting a rare population, acquire more.'}}]},

'img-linear':{
 t:{tr:'Doğrusallık: telefon fotoğrafıyla ne ölçülür, ne ölçülmez',en:'Linearity: what a phone photo can and cannot measure'},
 s:[
 {h:{tr:'Telefon fotoğrafı doğrusal değildir',en:'A phone photo is not linear'},
  p:{tr:'Telefon kamerası gamma eğrisi, HDR birleştirme, gürültü azaltma ve otomatik pozlama uygular. Piksel değeri ışık şiddetiyle orantılı değildir ve kadraja göre kare kare değişir. Uygulama bunu amber "doğrusal değil" rozetiyle gösterir.',
      en:'A phone camera applies a gamma curve, HDR merging, noise reduction and auto-exposure. The pixel value is not proportional to light intensity, and it changes frame to frame with the framing. The app marks this with an amber "not linear" badge.'}},
 {h:{tr:'Neyi bozmaz',en:'What survives it'},
  p:{tr:'Sayım ve oran dayanıklıdır. Koloni saymak, pozitif hücre yüzdesi çıkarmak, nesne alanı ölçmek — bunlar eşik üstü/altı kararına dayanır, mutlak parlaklığa değil. Telefon fotoğrafı bunlar için yeterlidir.',
      en:'Counting and ratios survive. Counting colonies, computing a percentage of positive cells, measuring object area: these rest on an above/below-threshold decision, not on absolute brightness. A phone photo is good enough for them.'}},
 {h:{tr:'Neyi bozar',en:'What it ruins'},
  p:{tr:'Bant yoğunluğu, kat değişimi, floresan şiddeti karşılaştırması. "A bandı B\'nin iki katı" demek için piksel değerinin ışıkla doğrusal olması gerekir. Jel veya blot nicelemesi yapacaksanız görüntüleme cihazının 16 bit TIFF dosyasını okutun; uygulama onu yeşil "doğrusal" rozetiyle işaretler.',
      en:'Band density, fold change, comparing fluorescence intensities. To say "band A is twice band B" the pixel value has to be linear in light. For gel or blot quantification, load the imager\'s 16-bit TIFF; the app marks it with a green "linear" badge.'}},
 {h:{tr:'Doygunluk her şeyi bitirir',en:'Saturation ends the discussion'},
  p:{tr:'Piksel tavana vurduysa (8 bitte 255, 16 bitte 65535) oradaki gerçek sinyal kaybolmuştur ve geri getirilemez. Uygulama doygun piksel oranı %0,2\'yi aşınca kırmızı rozet gösterir. O görüntüyü yeniden çekin — pozlamayı kısaltın.',
      en:'If pixels hit the ceiling (255 at 8-bit, 65535 at 16-bit) the real signal there is gone and cannot be recovered. The app shows a red badge above 0.2% saturated pixels. Re-acquire that image with a shorter exposure.'}}]},

'img-gel':{
 t:{tr:'Jel yoğunluğu ölçmenin kuralları',en:'Rules for gel densitometry'},
 s:[
 {h:{tr:'Kutuyu nasıl çizersiniz',en:'How to draw the box'},
  p:{tr:'Kutu her kulvarın tüm bantlarını ve bantların etrafında bir miktar boş zemini içermeli. Zemin olmadan taban çizgisi hesaplanamaz. Kulvarları eşit genişlikte bölünür, o yüzden kutuyu kulvarlara hizalı çizin.',
      en:'The box must contain every band in each lane plus some empty background around them. Without background there is no baseline to compute. The box is split into equal-width lanes, so align it to the lanes.'}},
 {h:{tr:'Taban çizgisi penceresi',en:'The baseline window'},
  p:{tr:'Pencere en geniş bandınızdan büyük olmalı, yoksa bandın kendisi zemin sanılır ve sinyal yenir. Çok büyük olursa zemin eğimi takip edilemez. Bir bandı gözle görünür biçimde yiyene kadar büyütüp bir tık geri alın.',
      en:'The window must be wider than your widest band, otherwise the band itself is taken for background and the signal is eaten. Too wide and the background slope is not followed. Widen it until it visibly eats a band, then step back one.'}},
 {h:{tr:'Neyi neyle karşılaştırabilirsiniz',en:'What you may compare with what'},
  p:{tr:'Aynı jel, aynı pozlama içindeki kulvarları karşılaştırın. Farklı jeller arasında mutlak değer karşılaştırmayın; yükleme kontrolüne normalize edin. Lab Studio hangi kulvara normalize edeceğinizi seçtirir.',
      en:'Compare lanes within the same gel and the same exposure. Do not compare absolute values across gels; normalise to a loading control. Lab Studio lets you choose which lane to normalise to.'}},
 {h:{tr:'Ölçülemeyen bant',en:'A band you cannot measure'},
  p:{tr:'Doygun bant ölçülemez — tepesi kesilmiştir, gerçek alanı bilinmez. Bulaşmış, eğik ya da komşusuyla birleşmiş bant da ölçülemez. Bu durumlarda jeli tekrar çekin.',
      en:'A saturated band cannot be measured: its top is clipped and the true area is unknown. Nor can a smeared, skewed or merged band. Re-run the gel in those cases.'}}]},

'img-flu':{
 t:{tr:'Floresan pozitiflik ve toplam kanal',en:'Fluorescence positivity and the total channel'},
 s:[
 {h:{tr:'Oran için toplam kanal gerekir',en:'A ratio needs a total channel'},
  p:{tr:'"Hücrelerin yüzde kaçı pozitif" sorusunun paydası vardır. Yalnız GFP görüntüsü size pozitif nesne sayısını verir, oranı vermez. Toplam kanal olarak çekirdek boyası (DAPI/Hoechst), brightfield ya da faz kontrast yükleyin.',
      en:'"What percentage of cells are positive" has a denominator. A GFP image alone gives you the count of positive objects, not the ratio. Load a nuclear stain (DAPI/Hoechst), brightfield or phase contrast as the total channel.'}},
 {h:{tr:'Brightfield neden farklı işlenir',en:'Why brightfield is handled differently'},
  p:{tr:'Floresanda hücre arka plandan parlaktır, eşikleme yeter. Brightfield ve fazda hücrenin ortalama parlaklığı arka planla hemen hemen aynıdır; ayırt eden şey dokudur — halka, kenar, iç yapı. Lab Studio bu modlarda parlaklık yerine yerel varyans eşikler, böylece hücreyi halkasıyla değil gövdesiyle alır.',
      en:'In fluorescence the cell is brighter than the background and thresholding is enough. In brightfield and phase the cell\'s mean brightness is close to the background; what distinguishes it is texture — the halo, the edges, the internal structure. In those modes Lab Studio thresholds local variance instead of intensity, so it takes the cell body rather than just its halo.'}},
 {h:{tr:'Örtüşme neyi söyler',en:'What the overlap tells you'},
  p:{tr:'Lab Studio her pozitif nesnenin ağırlık merkezinin toplam kanaldaki bir hücreye denk gelip gelmediğine bakar. Denk gelenler yeşil, gelmeyenler turuncu çizilir. Turuncuların oranı %20\'yi aşarsa uyarı çıkar: bu genelde toz, otofloresan kir ya da iki kanalın kaymış olması demektir.',
      en:'Lab Studio checks whether each positive object\'s centroid lands on a cell in the total channel. Those that do are drawn green, those that do not orange. Above 20% orange it warns: that usually means dust, autofluorescent debris, or the two channels being misaligned.'}},
 {h:{tr:'Konfluent kültürde sayı düşer',en:'Counts drop in a confluent culture'},
  p:{tr:'Hücreler değdiğinde toplam kanalda birleşip tek nesne sayılırlar, payda küçülür ve pozitiflik oranı olduğundan yüksek çıkar. Lab Studio kaplanan alan %60\'ı geçince "konfluent" rozeti gösterir. Böyle görüntülerde nesne sayısı yerine kaplanan alan oranına bakın ya da daha seyrek ekilmiş bir alanı görüntüleyin.',
      en:'When cells touch they merge into one object in the total channel, the denominator shrinks and positivity comes out too high. Lab Studio shows a "confluent" badge above 60% covered area. In such images use the covered-area ratio rather than the object count, or image a sparser field.'}}]}
};

LEARN['qpcr-ddct']={
 t:{tr:'ΔΔCt nasıl hesaplanır, nerede yanılır',en:'How ΔΔCt works and where it goes wrong'},
 s:[
 {h:{tr:'İki normalleştirme üst üste',en:'Two normalisations, one on top of the other'},
  p:{tr:'ΔCt hedefi referans gene göre düzeltir — kuyuya ne kadar cDNA koyduğunuzdaki farkı siler. ΔΔCt ise bunu kalibratör örneğe göre düzeltir, yani "kontrole göre kaç kat" sorusunu cevaplar. Kat değişimi 2^−ΔΔCt; buradaki 2, her döngüde ürünün tam ikiye katlandığı varsayımıdır.',
      en:'ΔCt corrects the target against a reference gene, removing differences in how much cDNA went into the well. ΔΔCt then corrects that against a calibrator sample, answering "how many fold versus control". The fold change is 2^−ΔΔCt, where the 2 is the assumption that product doubles exactly every cycle.'}},
 {h:{tr:'O 2 varsayımı her zaman doğru değil',en:'That assumption of 2 is not always true'},
  p:{tr:'Gerçek primer verimi genelde 1,8–2,0 arasındadır. İki hedefin verimi farklıysa 2^−ΔΔCt sistematik olarak yanlış kat verir ve fark döngü sayısıyla büyür. Standart eğriden verim hesapladıysanız Pfaffl seçeneğini açın; açmazsanız en azından iki hedefin verimlerinin birbirine yakın olduğunu doğrulayın.',
      en:'Real primer efficiency is usually between 1.8 and 2.0. If two targets differ in efficiency, 2^−ΔΔCt gives a systematically wrong fold, and the error grows with cycle number. If you have efficiencies from a standard curve, switch on the Pfaffl option; if not, at least confirm that the two targets have similar efficiencies.'}},
 {h:{tr:'Referans gen seçimi sonucun yarısıdır',en:'The reference gene is half the result'},
  p:{tr:'GAPDH ve ACTB alışkanlıktan seçiliyor ama ikisi de birçok koşulda değişir — hipoksi, farklılaşma, konfluensi, ilaç muamelesi. Referans gen örnekler arasında oynuyorsa bütün kat değişimleri kayar. Lab Studio referansın örnekler arası yayılımı 1,5 Ct\'yi aşınca uyarıyor. En sağlamı iki ya da üç referans genin ortalamasını kullanmak.',
      en:'GAPDH and ACTB get picked out of habit, but both move under many conditions: hypoxia, differentiation, confluence, drug treatment. If the reference gene varies between samples, every fold change shifts with it. Lab Studio warns when the reference spans more than 1.5 Ct across samples. The robust approach is to average two or three reference genes.'}},
 {h:{tr:'Ct 35 üstü sayı değil, gürültüdür',en:'Above Ct 35 you are reading noise, not a number'},
  p:{tr:'35. döngüde kuyuda birkaç kopya kalmıştır ve Poisson dalgalanması tek başına 1–2 Ct oynatır. Böyle bir değerden hesaplanan kat değişimi anlamlı görünür ama tekrarlanmaz. Lab Studio bunları işaretler; "çoğalma yok" ile "çok geç çoğaldı" arasındaki farkı raporda belirtin.',
      en:'By cycle 35 only a few copies remain in the well, and Poisson fluctuation alone moves the value by 1–2 Ct. A fold change computed from such a value looks meaningful but does not reproduce. Lab Studio flags these; state the difference between "no amplification" and "amplified very late" in your report.'}},
 {h:{tr:'NTC ve RT\'siz kontrol',en:'NTC and the no-RT control'},
  p:{tr:'NTC\'de sinyal varsa reaktif ya da primer bulaşmıştır ve o plakanın tamamı şüphelidir. RT\'siz kontrol ise genomik DNA taşınmasını yakalar; primerleriniz ekson sınırını geçmiyorsa bu kontrol olmadan ölçtüğünüz şeyin ne kadarının RNA olduğunu bilemezsiniz. Lab Studio NTC\'yi adından tanıyıp uyarır ama RT\'siz kontrolü siz koymalısınız.',
      en:'Signal in the NTC means a reagent or primer is contaminated and the whole plate is suspect. The no-RT control catches genomic DNA carryover; unless your primers span an exon junction, without it you cannot know how much of what you measured was RNA. Lab Studio recognises an NTC by its name and warns, but the no-RT control is yours to include.'}},
 {h:{tr:'Teknik tekrar biyolojik tekrar değildir',en:'Technical replicates are not biological replicates'},
  p:{tr:'Buradaki hata çubukları aynı cDNA\'dan kurulan kuyuların yayılımını gösterir, yani pipetleme hatasını. Biyolojik anlam için ayrı kültür, ayrı RNA izolasyonu ve ayrı RT\'den gelen en az üç tekrar gerekir; istatistik testi o tekrarlar üzerinde yapılır, teknik kuyular üzerinde değil.',
      en:'The error bars here show the spread of wells set up from the same cDNA, which is pipetting error. Biological meaning needs at least three replicates from separate cultures, separate RNA preparations and separate RT reactions; the statistical test belongs on those, not on technical wells.'}}]};

LEARN['sanger-tide']={
 t:{tr:'Sanger izinden indel oranı nasıl çıkar',en:'How indel percentages come out of a Sanger trace'},
 s:[
 {h:{tr:'Karışık iz bir toplamdır',en:'A mixed trace is a sum'},
  p:{tr:'Düzenlenmiş bir havuzda her hücrenin kendi indeli vardır. Sanger hepsini aynı anda okur, yani kesimden sonraki kromatogram üst üste binmiş dizilerin toplamıdır. Gözle bakınca yalnız "bozulmuş" görünür; içindeki oranlar matematikle çıkar.',
      en:'In an edited pool every cell carries its own indel. Sanger reads them all at once, so the chromatogram after the cut is a sum of overlapping sequences. By eye it just looks "messy"; the proportions inside it come out by maths.'}},
 {h:{tr:'Kontrol kaydırılarak model kurulur',en:'The model is built by shifting the control'},
  p:{tr:'k bazlık bir indel, kesimden sonra kontrol dizisini k kadar kaydırır. Uygulama her olası k için kontrolün kaydırılmış kopyasını üretir ve düzenlenmiş izi bu kopyaların negatif olmayan ağırlıklı toplamı olarak çözer. Ağırlıklar doğrudan indel yüzdeleridir. Yöntem Brinkman ve ark. 2014 (TIDE).',
      en:'An indel of k bases shifts the control sequence by k after the cut. The app generates a shifted copy of the control for every possible k and solves the edited trace as a non-negative weighted sum of those copies. The weights are the indel percentages. The method is Brinkman et al. 2014 (TIDE).'}},
 {h:{tr:'R² ve kesim öncesi bölge kontrolünüz',en:'R² and the pre-cut region are your controls'},
  p:{tr:'R² modelin izi ne kadar açıkladığını söyler; 0,90 altı sonucun şüpheli olduğu anlamına gelir. Kesim öncesi bölge ise bağımsız bir denetim: orada henüz indel olamaz, dolayısıyla ayrıştırma %95 üstü "değişmemiş" vermeli. Vermiyorsa sorun düzenlemede değil, hizalamada ya da okuma kalitesindedir.',
      en:'R² says how much of the trace the model explains; below 0.90 the result is suspect. The pre-cut region is an independent check: no indel can exist there yet, so the decomposition should return over 95% "unmodified". If it does not, the problem is not the editing but the alignment or the read quality.'}},
 {h:{tr:'Neyi göremez',en:'What it cannot see'},
  p:{tr:'Büyük delesyonlar (yüzlerce baz) primer bölgesini de götürebilir ve o aleller hiç çoğalmaz; böyle bir havuzda yöntem verimi olduğundan düşük verir. Aynı şekilde kesim yerinden uzaktaki olaylar, ters çevrilmeler ve iki farklı guide\'ın birlikte yaptığı delesyonlar bu modele girmez. Tek bazlık değişimler (base editing) de indel değildir; onları ayrı bir analiz gerekir.',
      en:'Large deletions of hundreds of bases can remove the primer site, so those alleles never amplify, and the method then underestimates efficiency in such a pool. Events far from the cut, inversions, and deletions made jointly by two guides also fall outside the model. Single-base changes from base editing are not indels either and need a separate analysis.'}},
 {h:{tr:'Pratik gereksinimler',en:'Practical requirements'},
  p:{tr:'İki okuma aynı primerle yapılmalı ve kesimden sonra en az 70–100 temiz baz vermeli. Primeri kesim yerinden 150–250 baz önce bağlanacak şekilde seçin: hem kesim öncesi denetim bölgesi oluşur hem de sonrasında yeterli uzunluk kalır. Kontrol gerçekten düzenlenmemiş olmalı — transfekte edilmiş ama guide\'sız bir örnek en iyisidir.',
      en:'Both reads must use the same primer and give at least 70–100 clean bases after the cut. Choose a primer that binds 150–250 bases before the cut: that gives you the pre-cut control region and still leaves enough length after it. The control has to be genuinely unedited — a transfected but guide-free sample is the best choice.'}}]};

var LEARNSETS={
  flow:['flow-comp','flow-scale','flow-gate'],
  colony:['img-linear'],
  gel:['img-linear','img-gel'],
  flu:['img-linear','img-flu'],
  qpcr:['qpcr-ddct'],
  sanger:['sanger-tide']
};
function lx(o){ return (LANG==='en'&&o.en)?o.en:o.tr; }
function learnBtn(keys){
  return '<button class="btn sm ghost" onclick="showLearn(\''+keys[0]+'\')">'+
         T('Nasıl çalışır?')+'</button>';
}
function showLearn(key){
  var L=LEARN[key]; if(!L) return;
  var set=[];
  for(var g in LEARNSETS) if(LEARNSETS[g].indexOf(key)>=0){ set=LEARNSETS[g]; break; }
  var h='<div class="chips scrollx">'+set.map(function(k){
      return '<button class="chip'+(k===key?' on':'')+'" onclick="showLearn(\''+k+'\')">'+
             esc(lx(LEARN[k].t))+'</button>';
    }).join('')+'</div>';
  h+='<div style="padding:4px 2px">';
  L.s.forEach(function(x){
    h+='<div class="sechead" style="padding:14px 0 4px">'+esc(lx(x.h))+'</div>'+
       '<div style="font-size:13px;line-height:1.62;color:var(--fg2)">'+esc(lx(x.p))+'</div>';
  });
  h+='</div>';
  openSheet('<h2>'+esc(lx(L.t))+'</h2>'+h);
}

/* ==================================================================
   GÖMÜLÜ PROTOKOLLER
   Hepsi bu uygulama için yazıldı; kimsenin telifli metninden
   kopyalanmadı. Birincil kaynağı olanlarda kaynakça verilmiştir.
   sv: içerik sürümü — artarsa, kullanıcı düzenlememişse güncellenir.
   ================================================================== */
function P_(o){ o.sv=o.sv||1; o.lic=o.lic||'method'; o.builtin=true; return o; }
var BUILTIN=[
P_({id:'bp-miniprep', cat:'dna', name:'Plazmit miniprep (alkali liziz)',
 desc:'5 mL gecelik kültürden kolon saflaştırması.',
 src:{name:'Standart yöntem; alkali liziz Birnboim & Doly 1979', ver:'2026-12'},
 refs:[{t:'Birnboim HC, Doly J. Nucleic Acids Res 1979;7:1513–23',url:'https://doi.org/10.1093/nar/7.6.1513'}],
 mats:['Gecelik LB kültürü (uygun antibiyotikle)','P1: 50 mM Tris pH 8,0 · 10 mM EDTA · 100 µg/mL RNaz A (+4 °C)',
       'P2: 200 mM NaOH · %1 SDS (taze)','P3: 3 M potasyum asetat pH 5,5 (+4 °C)',
       'Silika kolon ve yıkama tamponu','Elüsyon: 10 mM Tris pH 8,5 ya da su'],
 steps:[
 {t:'1–5 mL gecelik kültürü 13.000 g\'de 1 dk santrifüjle, üstteki sıvıyı tamamen dök.',sec:60},
 {t:'Pelleti 250 µL P1 ile vortekste tamamen dağıt. Topak kalmamalı.'},
 {t:'250 µL P2 ekle, 4–6 kez altüst et. Vorteksleme — genomik DNA kırılır. Çözelti berraklaşır.'},
 {t:'En çok 5 dakika oda sıcaklığında bekle. Daha uzun tutma: plazmit geri dönüşsüz denatüre olur.',sec:300,temp:22},
 {t:'350 µL P3 ekle, hemen 4–6 kez altüst et. Beyaz çökelti oluşur.'},
 {t:'13.000 g\'de 10 dk santrifüjle.',sec:600},
 {t:'Berrak üstteki sıvıyı kolona aktar, çökeltiyi taşıma. 1 dk santrifüjle, geçeni dök.',sec:60},
 {t:'Kolonu yıkama tamponuyla yıka, 1 dk santrifüjle.',sec:60},
 {t:'Boş kolonu 1 dk daha santrifüjle — kalan etanol elüsyonu ve sonraki enzim reaksiyonlarını bozar.',sec:60},
 {t:'Kolonu temiz tüpe al, 30–50 µL elüsyon tamponunu membranın ortasına damlat, 1 dk bekle, 1 dk santrifüjle.',sec:60},
 {t:'A260/A280 ve A260/A230 bak. 1,8 ve 2,0 civarı beklenir; A260/A230 düşükse tuz ya da guanidin kalmıştır.'}]}),

P_({id:'bp-agarose', cat:'dna', name:'Agaroz jel elektroforezi',
 desc:'DNA fragmanlarını boya göre ayırma.',
 src:{name:'Standart yöntem', ver:'2026-12'},
 mats:['Agaroz','1× TAE ya da TBE','DNA boyası','6× yükleme tamponu','Boy merdiveni'],
 steps:[
 {t:'Ayırmak istediğiniz aralığa göre agaroz yüzdesini seçin (Hesap → agaroz jel yardımcı olur).'},
 {t:'Agarozu tamponda mikrodalgada kaynatarak çöz; tamamen berrak olmalı, çözünmemiş tanecik kalmasın.'},
 {t:'50–60 °C\'ye soğut, boyayı ekle, kalıba dök, tarağı yerleştir.',sec:1200,temp:55},
 {t:'En az 30 dk donmaya bırak.',sec:1800},
 {t:'Örnekleri 6× yükleme tamponuyla karıştır, merdivenle birlikte yükle.'},
 {t:'5–8 V/cm uygula. Bromfenol mavisi jelin 2/3\'üne gelene kadar yürüt.',sec:2700},
 {t:'UV ya da mavi ışıkta görüntüle. Kesip alacaksanız mavi ışık ve kısa süre kullanın — UV, klonlanacak DNA\'da timin dimeri yapar.'}]}),

P_({id:'bp-gelext', cat:'dna', name:'Jelden DNA geri kazanımı',
 desc:'Kesilen bantın kolonla saflaştırılması.',
 src:{name:'Standart yöntem', ver:'2026-12'},
 mats:['Jel çözme tamponu (guanidin tuzu)','Silika kolon','Temiz jilet','Mavi ışık masası'],
 steps:[
 {t:'Bandı mümkün olan en küçük jel parçasıyla kes; fazla agaroz verimi düşürür. Tüpü önceden tart.'},
 {t:'Jel ağırlığının 3 katı hacimde çözme tamponu ekle (100 mg ≈ 300 µL).'},
 {t:'50–55 °C\'de, ara ara karıştırarak jel tamamen çözünene kadar bekle.',sec:600,temp:55},
 {t:'Verim önemliyse 1 jel hacmi izopropanol ekle (özellikle <500 bp ve >4 kb fragmanlarda).'},
 {t:'Kolona yükle, 1 dk santrifüjle, geçeni dök.',sec:60},
 {t:'Yıkama tamponuyla yıka, 1 dk santrifüjle; sonra boş kolonu 1 dk daha santrifüjle.',sec:60},
 {t:'20–30 µL ısıtılmış elüsyon tamponuyla elüe et; 2 dk beklemek verimi artırır.',sec:120}]}),

P_({id:'bp-etoh', cat:'dna', name:'Etanol çöktürme',
 desc:'DNA/RNA\'yı derişikleştirme ve tuzdan arındırma.',
 src:{name:'Standart yöntem', ver:'2026-12'},
 mats:['3 M sodyum asetat pH 5,2','%100 ve %70 etanol','Glikojen ya da lineer akrilamid (düşük miktarlar için)'],
 steps:[
 {t:'Örneğe 1/10 hacim 3 M sodyum asetat pH 5,2 ekle. Çok az DNA varsa 1 µL glikojen (20 mg/mL) ekle.'},
 {t:'2,5 hacim soğuk %100 etanol ekle, altüst ederek karıştır.'},
 {t:'−20 °C\'de en az 30 dk bekle (gece boyu daha iyi).',sec:1800,temp:-20},
 {t:'4 °C\'de 13.000 g\'de 20 dk santrifüjle. Pelletin tüpün hangi tarafında olduğunu önceden işaretle.',sec:1200,temp:4},
 {t:'Üstteki sıvıyı dök, 500 µL %70 etanolle yıka, 5 dk santrifüjle.',sec:300,temp:4},
 {t:'Etanolü tamamen çek, pelleti 5–10 dk açıkta kurut. Fazla kurutma: çözünmesi zorlaşır.',sec:420},
 {t:'Uygun hacimde su ya da TE ile çöz.'}]}),

P_({id:'bp-trizol', cat:'dna', name:'RNA izolasyonu (guanidinyum-fenol)',
 desc:'TRIzol tipi tek adımlı RNA izolasyonu.',
 src:{name:'Standart yöntem; Chomczynski & Sacchi 1987', ver:'2026-12'},
 refs:[{t:'Chomczynski P, Sacchi N. Anal Biochem 1987;162:156–9',url:'https://doi.org/10.1016/0003-2697(87)90021-2'}],
 mats:['Guanidinyum-fenol reaktifi','Kloroform','İzopropanol','%75 etanol (RNaz\'sız suyla)','RNaz\'sız su ve uçlar'],
 steps:[
 {t:'Hücreleri doğrudan kapta lize et: 10 cm² başına 1 mL reaktif. Pipetleyerek homojenleştir.'},
 {t:'5 dk oda sıcaklığında bekle — nükleoprotein kompleksleri ayrışsın.',sec:300,temp:22},
 {t:'1 mL reaktif başına 0,2 mL kloroform ekle, 15 sn kuvvetle çalkala, 3 dk bekle.',sec:180},
 {t:'4 °C\'de 12.000 g\'de 15 dk santrifüjle. Üstteki berrak faz RNA\'dır.',sec:900,temp:4},
 {t:'Üst fazı dikkatle al — ara fazı kesinlikle alma, DNA ve protein oradadır.'},
 {t:'1 mL reaktif başına 0,5 mL izopropanol ekle, 10 dk bekle.',sec:600},
 {t:'4 °C\'de 12.000 g\'de 10 dk santrifüjle.',sec:600,temp:4},
 {t:'%75 etanolle yıka, 7.500 g\'de 5 dk santrifüjle.',sec:300,temp:4},
 {t:'5–10 dk kurut (tamamen kurutma), RNaz\'sız suda çöz, 55 °C\'de 10 dk bekle.',sec:600,temp:55},
 {t:'Derişim ve A260/A280 bak (≈2,0 beklenir). Kalite önemliyse Bioanalyzer/TapeStation ile RIN bak.'}]}),

P_({id:'bp-cdna', cat:'dna', name:'cDNA sentezi',
 desc:'Ters transkripsiyonla RNA\'dan cDNA.',
 src:{name:'Standart yöntem', ver:'2026-12'},
 mats:['Toplam RNA (DNaz işlemli)','Ters transkriptaz ve tamponu','Oligo(dT) ve/veya rastgele hekzamer','dNTP karışımı','RNaz inhibitörü'],
 steps:[
 {t:'Genomik DNA kalıntısı için RNA\'yı DNaz I ile işle ve enzimi inaktive et. qPCR yapacaksanız bu adımı atlamayın.'},
 {t:'0,1–1 µg RNA + primer + dNTP karışımını 65 °C\'de 5 dk tut, hemen buza al.',sec:300,temp:65},
 {t:'Tampon, RNaz inhibitörü ve ters transkriptazı ekle.'},
 {t:'Rastgele hekzamer kullandıysanız 25 °C\'de 10 dk bekle.',sec:600,temp:25},
 {t:'Enzimin önerdiği sıcaklıkta uzat (tipik 42–50 °C, 30–60 dk).',sec:2700,temp:50},
 {t:'Enzimi 70–85 °C\'de 5–15 dk inaktive et.',sec:600,temp:80},
 {t:'−20 °C\'de sakla. qPCR\'da 1:5–1:20 seyreltilmiş kullanmak tipiktir.'},
 {t:'Ters transkriptazsız (−RT) kontrol koyun — genomik DNA sinyalini ancak o ayırt eder.'}]})
];
BUILTIN.push(
P_({id:'bp-digest', cat:'clone', name:'Restriksiyon kesimi',
 desc:'Analitik ve preparatif kesim.',
 src:{name:'Standart yöntem', ver:'2026-12'},
 mats:['DNA','Restriksiyon enzim(ler)i','10× uygun tampon','Nükleaz\'sız su'],
 steps:[
 {t:'Analitik için 0,2–1 µg, klonlama için 1–3 µg DNA al. Enzim hacmi toplamın %10\'unu geçmesin — gliserol yıldız aktivitesi yapar.'},
 {t:'Çift kesimde iki enzimin de iyi çalıştığı tamponu seç; %50\'nin altında kalan varsa sıralı kesim yap.'},
 {t:'Analitik 20 µL, preparatif 50 µL kurun: DNA + 10× tampon (1/10 hacim) + enzim (10 U) + su.'},
 {t:'Enzimin kendi sıcaklığında 1 saat bekle. Çoğu 37 °C\'dir; SmaI 25, BstEII 60 °C ister.',sec:3600,temp:37},
 {t:'Tek enzimle açılmış vektör kullanacaksanız son 30 dk\'da 1 µL rSAP ekleyin.',sec:1800,temp:37},
 {t:'Varsa ısıyla inaktive et (tipik 65 °C 20 dk) ya da kolondan geçir.',sec:1200,temp:65},
 {t:'Kesimi jelde doğrula; preparatifse istenen bandı kes.'}]}),

P_({id:'bp-ligation', cat:'clone', name:'Ligasyon',
 desc:'T4 ligazla vektör ve insert birleştirme.',
 src:{name:'Standart yöntem', ver:'2026-12'},
 mats:['Kesilmiş ve saflaştırılmış vektör','Kesilmiş insert','T4 DNA ligaz ve 10× tamponu'],
 steps:[
 {t:'50–100 ng vektör al. İnsert miktarını 3:1 molar orandan hesapla (Hesap → ng ↔ pmol).'},
 {t:'20 µL kur: vektör + insert + 2 µL 10× ligaz tamponu + 1 µL T4 ligaz + su. Tampon ATP içerir, çözülünce buzda tut ve tekrar tekrar dondurup çözme.'},
 {t:'Yapışkan uç: oda sıcaklığında 1 saat.',sec:3600,temp:22},
 {t:'Küt uç ya da zor ligasyon: 16 °C\'de gece boyu.',sec:57600,temp:16},
 {t:'İnsert yerine su koyduğunuz bir kontrol tüpü mutlaka kurun — arka plan kolonilerini ancak o gösterir.'},
 {t:'Elektroporasyon yapacaksanız reaksiyonu tuzdan arındır; kimyasal dönüşümde 2–5 µL doğrudan kullanılabilir.'}]}),

P_({id:'bp-competent', cat:'clone', name:'Kimyasal yetkin hücre hazırlama (CaCl₂)',
 desc:'Kendi yetkin hücrenizi yapmak.',
 src:{name:'Standart yöntem; Hanahan 1983', ver:'2026-12'},
 refs:[{t:'Hanahan D. J Mol Biol 1983;166:557–80',url:'https://doi.org/10.1016/S0022-2836(83)80284-8'}],
 mats:['E. coli suşu (DH5α, Stbl3…)','LB','Soğuk 100 mM CaCl₂','Soğuk 100 mM CaCl₂ + %15 gliserol','Buz'],
 steps:[
 {t:'Tek koloniden 5 mL gecelik kültür kur.',sec:57600,temp:37},
 {t:'100 mL LB\'ye 1 mL aşıla, 37 °C\'de OD₆₀₀ 0,3–0,4 olana kadar çalkala. Bu aralığı geçmeyin.',sec:7200,temp:37},
 {t:'Kültürü 20 dk buzda beklet. Bu noktadan sonra her şey soğuk kalmalı.',sec:1200,temp:4},
 {t:'4 °C\'de 3.000 g\'de 10 dk santrifüjle, üstteki sıvıyı tamamen dök.',sec:600,temp:4},
 {t:'Pelleti 30 mL soğuk 100 mM CaCl₂ içinde nazikçe çöz (vortekslemeyin), 30 dk buzda bekle.',sec:1800,temp:4},
 {t:'Tekrar santrifüjle, 4 mL soğuk CaCl₂ + %15 gliserol içinde çöz.',sec:600,temp:4},
 {t:'50–100 µL olarak böl, sıvı azotta ya da kuru buz-etanolde dondur, −80 °C\'de sakla.'},
 {t:'Verimi ölç: bilinen miktarda süper sarmal plazmitle dönüşüm yapıp koloni say (cfu/µg).'}]}),

P_({id:'bp-transform', cat:'clone', name:'Isı şoklu dönüşüm',
 desc:'Kimyasal yetkin hücreye plazmit sokma.',
 src:{name:'Standart yöntem', ver:'2026-12'},
 mats:['Yetkin hücre (buzda çözülmüş)','Plazmit ya da ligasyon karışımı','SOC','Antibiyotikli LB plağı','42 °C su banyosu'],
 steps:[
 {t:'Yetkin hücreyi buzda çöz; asla elde ya da oda sıcaklığında ısıtma.',sec:600,temp:4},
 {t:'50 µL hücreye 1–5 µL DNA ekle, parmakla hafifçe karıştır. Pipetleme ve vorteksleme verimi düşürür.'},
 {t:'30 dk buzda bekle.',sec:1800,temp:4},
 {t:'Tam 42 °C\'de 45 saniye ısı şoku. Süreyi ve sıcaklığı kaçırmayın.',sec:45,temp:42},
 {t:'Hemen 2 dk buza al.',sec:120,temp:4},
 {t:'250 µL SOC ekle, 37 °C\'de 1 saat çalkala. Ampisilin seçimi yapacaksanız bu adım 30 dk\'ya inebilir; kanamisin ve diğerlerinde tam 1 saat gerekir.',sec:3600,temp:37},
 {t:'20–200 µL\'yi önceden 37 °C\'ye getirilmiş plağa yay.'},
 {t:'37 °C\'de gece boyu inkübe et. Düşük kopyalı ya da toksik ekler için 30 °C daha iyi olabilir.',sec:57600,temp:37}]}),

P_({id:'bp-colonypcr', cat:'clone', name:'Koloni PCR',
 desc:'Kolonileri plazmit çıkarmadan eleme.',
 src:{name:'Standart yöntem', ver:'2026-12'},
 mats:['Taq master mix','Tarama primerleri (biri omurgada, biri insert\'te)','Steril uçlar','Yedek plak'],
 steps:[
 {t:'Primerlerden birini omurgaya, diğerini insert\'e tasarlayın — ikisi de insert\'te olursa boş vektörü ayırt edemezsiniz.'},
 {t:'Koloniyi uçla al, önce yedek plağa çiz, sonra kalanı 10 µL reaksiyona daldır.'},
 {t:'İlk denatürasyonu 95 °C\'de 5–10 dk tut — hücrenin açılması için gerekir.',sec:600,temp:95},
 {t:'25–30 döngü: 95 °C 30 s / bağlanma 30 s / 72 °C (kb başına 60 s Taq ile).',sec:1800},
 {t:'Jelde yürüt. Boş vektör kontrolü koymayı unutmayın.'},
 {t:'Doğru çıkan kolonileri yedek plaktan alıp sıvı kültüre aşıla, miniprep ve sekans.'}]}),

P_({id:'bp-gibson', cat:'clone', name:'Gibson assembly',
 desc:'Örtüşen uçlarla dikişsiz birleştirme.',
 src:{name:'Standart yöntem; Gibson ve ark. 2009', ver:'2026-12'},
 refs:[{t:'Gibson DG ve ark. Nat Methods 2009;6:343–5',url:'https://doi.org/10.1038/nmeth.1318'}],
 mats:['Lineerleştirilmiş vektör','PCR ürünleri (15–40 bp örtüşmeli)','2× Gibson master mix'],
 steps:[
 {t:'Her bitişik parça çiftinde 15–40 bp örtüşme olacak şekilde primer tasarla. Örtüşmelerin Tm\'i 48 °C üzerinde olsun.'},
 {t:'Vektörü kesim ya da ters PCR ile lineerleştir; şablon plazmit kalıntısını DpnI ile yok et.',sec:1800,temp:37},
 {t:'Parçaları jelden ya da kolondan saflaştır, derişimlerini ölç.'},
 {t:'Her parçadan 0,02–0,5 pmol al; toplam hacim 10 µL\'yi geçmesin. 2–3 parçada vektöre 1:2–1:3 molar fazlalık iyi gider.'},
 {t:'10 µL 2× master mix ekle, toplam 20 µL.'},
 {t:'50 °C\'de bekle: 2–3 parça için 15 dk, 4–6 parça için 60 dk.',sec:900,temp:50},
 {t:'Buza al, 2 µL\'yi dönüştür. Vektörü tek başına koyduğunuz kontrolü kurmayı unutmayın.'}]}),

P_({id:'bp-grna', cat:'clone', name:'gRNA oligo tavlama ve BsmBI klonlaması',
 desc:'Hazır oligolardan tek gRNA vektörü.',
 src:{name:'Standart yöntem', ver:'2026-12'},
 refs:[{t:'Ran FA ve ark. Nat Protoc 2013;8:2281–308',url:'https://doi.org/10.1038/nprot.2013.143'}],
 mats:['gRNA oligo çifti (vektörün çıkıntılarına uygun)','T4 PNK ve 10× ligaz tamponu','BsmBI (ya da BbsI)','T4 ligaz','Omurga vektör'],
 steps:[
 {t:'Oligoları vektörün istediği çıkıntılara göre tasarla; spacer U6 promotöründen yazılacaksa G ile başlaması verimi artırır.'},
 {t:'Tavlama ve fosforilasyonu birlikte kur: 1 µL her oligo (100 µM) + 1 µL 10× T4 ligaz tamponu + 0,5 µL T4 PNK + 6,5 µL su.'},
 {t:'37 °C\'de 30 dk (fosforilasyon).',sec:1800,temp:37},
 {t:'95 °C\'de 5 dk, sonra dakikada 5 °C düşerek 25 °C\'ye in (tavlama).',sec:300,temp:95},
 {t:'Tavlanan oligoyu 1:200 seyrelt.'},
 {t:'Golden Gate kur: 75 ng vektör + 1 µL seyreltilmiş oligo + 1 µL BsmBI + 1 µL T4 ligaz + 2 µL 10× ligaz tamponu + su, 20 µL.'},
 {t:'37 °C 5 dk ↔ 16 °C 5 dk, 30 döngü; ardından 60 °C 5 dk.',sec:1800},
 {t:'2 µL\'yi dönüştür. Oligosuz kontrol koyun: arka plan kesilmemiş vektörden gelir.'},
 {t:'Kolonileri U6 ileri primeriyle sekansla.'}]})
);
BUILTIN.push(
P_({id:'bp-passage', cat:'cell', name:'Adherent hücre pasajlama',
 desc:'Tripsinle ayırma ve seyreltip ekme.',
 src:{name:'Standart yöntem', ver:'2026-12'},
 mats:['PBS (Ca²⁺/Mg²⁺ içermeyen)','%0,25 tripsin-EDTA','Tam besiyeri (serumlu)','Steril kabin'],
 steps:[
 {t:'Hücreleri mikroskopta kontrol et: %70–90 yoğunluk uygundur. Tam kaplanmış kültürler pasaj sonrası kötü tutunur.'},
 {t:'Besiyerini çek, PBS ile yıka — serum tripsini inhibe eder, kalıntısı kalmasın.'},
 {t:'Tripsin ekle (T75 için 2 mL), kabı eğerek yüzeyi kapla, fazlasını çek.'},
 {t:'37 °C\'de 2–5 dk bekle. Hücreler yuvarlanıp gevşeyene kadar; uzun tripsin yüzey proteinlerini keser.',sec:180,temp:37},
 {t:'Eşit ya da iki katı hacimde serumlu besiyeri ekleyip tripsini durdur, pipetleyerek tek hücre süspansiyonu yap.'},
 {t:'Gerekirse 300 g\'de 5 dk santrifüjle ve taze besiyerinde çöz.',sec:300},
 {t:'İstediğiniz oranda seyrelt (1:3 – 1:10) ya da sayıp belli yoğunlukta ek.'},
 {t:'Pasaj numarasını ve tarihi kaydet. Yüksek pasajlarda hücreler değişir.'}]}),

P_({id:'bp-freeze', cat:'cell', name:'Hücre dondurma',
 desc:'DMSO ile stok hazırlama.',
 src:{name:'Standart yöntem', ver:'2026-12'},
 mats:['Dondurma besiyeri: %90 FBS + %10 DMSO (ya da tam besiyeri + %10 DMSO)','Kriyo tüpler','Kontrollü soğutma kabı'],
 steps:[
 {t:'Hücreleri log fazında, %70–80 yoğunlukta ve sağlıklıyken dondurun.'},
 {t:'Tripsinleyip topla, say.'},
 {t:'300 g\'de 5 dk santrifüjle.',sec:300},
 {t:'Soğuk dondurma besiyerinde mL başına 1–5 ×10⁶ hücre olacak şekilde çöz. DMSO hücreye oda sıcaklığında toksiktir — hızlı çalış.'},
 {t:'1 mL olarak kriyo tüplere böl, etiketle (hat, pasaj, tarih, hücre sayısı).'},
 {t:'Kontrollü soğutma kabında −80 °C\'ye koy (dakikada ~1 °C).',sec:57600,temp:-80},
 {t:'Ertesi gün sıvı azota aktar. −80 °C uzun süreli saklama için uygun değildir.'},
 {t:'Bir tüpü birkaç gün sonra çözüp canlılığı ve kontaminasyonu kontrol et.'}]}),

P_({id:'bp-thaw', cat:'cell', name:'Hücre çözme',
 desc:'Azottan çıkarıp kültüre alma.',
 src:{name:'Standart yöntem', ver:'2026-12'},
 mats:['Donmuş tüp','37 °C su banyosu','Önceden ısıtılmış tam besiyeri'],
 steps:[
 {t:'Tüpü azottan alıp hemen 37 °C su banyosuna koy. Sadece küçük bir buz parçası kalana kadar — 1–2 dakika.',sec:90,temp:37},
 {t:'Tüpün dışını %70 etanolle sil, kabine al.'},
 {t:'Hücreyi damla damla 9 mL ısıtılmış besiyerine ekle. Tersi değil: ani seyrelme osmotik şok yapar.'},
 {t:'300 g\'de 5 dk santrifüjle ve DMSO\'yu uzaklaştır. Hassas hatlarda doğrudan ekip ertesi gün besiyeri değiştirmek daha iyidir.',sec:300},
 {t:'Taze besiyerinde çöz, uygun kaba ek.'},
 {t:'Ertesi gün tutunmayı ve canlılığı kontrol et, besiyerini değiştir.'}]}),

P_({id:'bp-count', cat:'cell', name:'Hemositometre ile sayım',
 desc:'Hücre sayısı ve canlılık.',
 src:{name:'Standart yöntem', ver:'2026-12'},
 mats:['Hemositometre ve lamel','%0,4 tripan mavisi','Tek hücre süspansiyonu'],
 steps:[
 {t:'Süspansiyonu iyice karıştır — çökmüş hücre sayımı bozar.'},
 {t:'10 µL süspansiyon + 10 µL tripan mavisi karıştır (1:2 seyreltme). 5 dakikadan fazla bekletme, canlı hücreler de boyanmaya başlar.'},
 {t:'10 µL\'yi lamelin kenarından odaya çek; taşırma.'},
 {t:'Dört köşe karesini say. Üst ve sol çizgiye değenleri say, alt ve sağa değenleri sayma.'},
 {t:'Hücre/mL = (4 karenin ortalaması) × seyreltme katı × 10⁴.'},
 {t:'Canlılık % = canlı / (canlı + mavi) × 100. %90\'ın altındaysa nedenini araştırın.'},
 {t:'Kare başına 20–50 hücre ideal; daha fazlaysa seyreltin.'}]}),

P_({id:'bp-myco', cat:'cell', name:'Mikoplazma testi (PCR)',
 desc:'Kültür üstü sıvısından tarama.',
 src:{name:'Standart yöntem', ver:'2026-12'},
 mats:['Antibiyotiksiz, en az 48 saat beklemiş kültür üstü sıvısı','Mikoplazma primer karışımı','Taq master mix','Pozitif kontrol DNA\'sı'],
 steps:[
 {t:'Test edilecek kültürü en az 48 saat antibiyotiksiz besiyerinde tut — antibiyotik mikoplazmayı baskılayıp testi yanlış negatif yapar.'},
 {t:'1 mL üst sıvıyı al, 250 g\'de 5 dk santrifüjle ve hücreleri uzaklaştır.',sec:300},
 {t:'Üst sıvıyı 95 °C\'de 5 dk kaynat, buza al. Kalıp olarak 2 µL kullan.',sec:300,temp:95},
 {t:'PCR kur: pozitif kontrol ve kalıpsız kontrol mutlaka olsun.'},
 {t:'35 döngü çalıştır, ürünü %2 agaroz jelde yürüt.',sec:3600},
 {t:'Pozitif çıkarsa kültürü imha etmek en güvenlisidir; kurtarmaya çalışacaksanız karantinada yapın ve komşu kültürleri de test edin.'},
 {t:'Her yeni hat geldiğinde ve düzenli aralıklarla tekrar edin.'}]}),

P_({id:'bp-lenti', cat:'virus', name:'Lentivirüs üretimi (3. nesil)',
 desc:'HEK293T\'de dört plazmitli paketleme.',
 src:{name:'Standart yöntem; 3. nesil sistem Dull ve ark. 1998', ver:'2026-12'},
 refs:[{t:'Dull T ve ark. J Virol 1998;72:8463–71',url:'https://doi.org/10.1128/JVI.72.11.8463-8471.1998'}],
 mats:['HEK293T (düşük pasaj)','Transfer plazmidi','pMDLg/pRRE','pRSV-Rev','pMD2.G (VSV-G)','Transfeksiyon reaktifi','0,45 µm PES filtre'],
 steps:[
 {t:'Biyogüvenlik: VSV-G ile psödotiplenmiş lentivirüs geniş konak aralığına sahiptir ve BSL-2 gerektirir. Kurumunuzun kurallarına ve onayına uyun.'},
 {t:'Transfeksiyondan bir gün önce 10 cm kaba 4–5 ×10⁶ HEK293T ek; ertesi gün %70–80 olmalı.',sec:57600,temp:37},
 {t:'10 cm kap için plazmitleri karıştır: 10 µg transfer, 6,5 µg pMDLg/pRRE, 2,5 µg pRSV-Rev, 3,5 µg pMD2.G.'},
 {t:'Reaktifle transfekte et (Hesap → transfeksiyon ölçeklendirmeye yardım eder).'},
 {t:'6–16 saat sonra besiyerini değiştir; 8 mL taze besiyeri yeterlidir, virüs daha derişik olur.',sec:28800,temp:37},
 {t:'48. saatte üst sıvıyı topla, taze besiyeri koy.',sec:172800,temp:37},
 {t:'72. saatte ikinci kez topla ve birleştir.',sec:86400,temp:37},
 {t:'500 g\'de 10 dk santrifüjle, 0,45 µm PES filtreden geçir. Selüloz asetat kullanmayın, virüs tutar.',sec:600},
 {t:'Derişikleştirme gerekiyorsa ultrasantrifüj (100.000 g, 2 saat, 4 °C) ya da PEG çöktürmesi uygula.',sec:7200,temp:4},
 {t:'Küçük hacimlere böl ve −80 °C\'de sakla. Her dondurma-çözme titreyi belirgin düşürür.'},
 {t:'Titreyi hedef hücrede floresan ya da seçim ile ölç; MOI hesabı buna dayanır.'}]}),

P_({id:'bp-transduce', cat:'virus', name:'Lentivirüs transdüksiyonu ve seçim',
 desc:'Hedef hücreye aktarım ve puromisin seçimi.',
 src:{name:'Standart yöntem', ver:'2026-12'},
 mats:['Filtrelenmiş virüs','Hedef hücreler','Polibren ya da protamin sülfat','Seçim antibiyotiği'],
 steps:[
 {t:'Yeni bir hücre hattıyla çalışıyorsanız önce öldürme eğrisi çıkarın: transdükte edilmemiş hücrede 3–7 günde hepsini öldüren en düşük derişimi bulun.'},
 {t:'Transdüksiyondan bir gün önce hücreleri ek; ertesi gün %40–60 yoğunlukta olsunlar.',sec:57600,temp:37},
 {t:'Virüsü istenen MOI\'de besiyerine ekle; 8 µg/mL polibren tutunmayı artırır (bazı hatlarda toksiktir, önce deneyin).'},
 {t:'Zor hatlarda 800–1000 g\'de 30–90 dk, 32 °C\'de spinoküle edin.',sec:3600,temp:32},
 {t:'6–16 saat sonra besiyerini değiştir.',sec:28800,temp:37},
 {t:'48 saat sonra seçimi başlat.',sec:172800,temp:37},
 {t:'Transdükte edilmemiş kontrol kuyusunda hücrelerin tamamı ölene kadar seçimi sürdür.',sec:259200,temp:37},
 {t:'Atık ve plastikleri kurumunuzun lentivirüs kurallarına göre imha edin.'}]})
);