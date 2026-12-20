

/* ------------------------------------------------------------------
   Diğer klasörlerden gelen protokoller (16.12.2026)
   ------------------------------------------------------------------ */
BUILTIN.push(

LB_({id:'akb-ivt-sgrna', cat:'dna', sv:1,
 name:'sgRNA in vitro transkripsiyonu (T7, PCR kalıbı) — AKB Lab',
 desc:'Oligo bindirmeyle sgRNA kalıbı kurma, gece boyu T7 transkripsiyonu, SPRI ile temizleme.',
 src:{name:'Benchling · Protocol Repository · Alişan Kayabölen', ver:'23.05.2020',
      url:'https://benchling.com/protocols/NBCUzqUG/in-vitro-transcription-of-guide-rnas'},
 mats:['T7 FwdVar ve T7 RevLong (1 µM)','T7 FwdAmp ve T7 RevAmp (100 µM)',
       'Phusion HF polimeraz (2 U/µL) ve 5× HF tamponu','dNTP ve NTP setleri',
       'SPRI boncuk, manyetik stand','%80 etanol','TE tamponu'],
 steps:[
 {t:'50 µL kalıp PCR\'ını buzda kur: su 35,5 — 5× Phusion HF tamponu 10 — 10 mM dNTP 1 — T7FwdVar (1 µM) 1 — T7RevLong (1 µM) 1 — T7FwdAmp (100 µM) 0,5 — T7RevAmp (100 µM) 0,5 — Phusion 0,5 µL.'},
 {t:'PCR: 95 °C 30 sn; sonra 30 döngü 95 °C 10 sn / 57 °C 10 sn / 72 °C 10 sn; 72 °C 2 dk; 4 °C. Bu aşamada temizlik gerekmez.',temp:95},
 {t:'Transkripsiyon miksi: 10× tampon 2 — ATP/GTP/CTP/UTP (100 mM) 2\'şer — DNA kalıbı (85 ng/µL) 8 — T7 RNA polimeraz miksi 2 µL. Finalde her NTP 10 mM, kalıp 25 ng/µL.'},
 {t:'37 °C\'de yaklaşık 18 saat inkübe et.',sec:64800,temp:37},
 {t:'1 µL RNaz-free DNase I ekle, oda sıcaklığında 20 dakika.',sec:1200},
 {t:'Hacmi %100 etanolle 150 µL\'ye tamamla — küçük parçaların boncuğa bağlanmasını artırır.'},
 {t:'5× SPRI ekle (10 µL IVT için 50 µL, 20 µL için 100 µL boncuk). 10 kez pipetleyerek karıştır.'},
 {t:'Oda sıcaklığında 5 dakika bekle.',sec:300},
 {t:'Manyetik stantta 5 dakika bekle, süpernatantı at.',sec:300},
 {t:'200 µL %80 etanolle yıka, 2 dakika bekle, etanolü al. İkinci kez tekrarla.',sec:120},
 {t:'5–10 dakika havada kurut — pelet parlak/ıslaktan mat/kuruya döner.',sec:600},
 {t:'20 µL su ya da TE ile elüe et, 10 kez pipetle, 2 dakika bekle.',sec:120},
 {t:'Manyetik stantta 5 dakika, süpernatantı yeni tüpe al.',sec:300}],
 lit:[
 {s:3, tr:'18 saat uzun. Standart T7 sgRNA transkripsiyonu 2–4 saattir ve genelde doygunluğa o aralıkta ulaşır. Gece boyu çalıştırmak verimi bir miktar artırır ama abortif ürünleri ve çift zincirli RNA yan ürününü de artırır; dsRNA hücrede RIG-I/MDA5 üzerinden interferon yanıtı tetikler. Yalnız in vitro kesim deneyi yapacaksanız sorun değil; sgRNA hücreye ya da hayvana girecekse 4 saati deneyip verimi karşılaştırın.',
       en:'18 hours is long. A standard T7 sgRNA transcription runs 2–4 hours and usually saturates there. Overnight gains some yield but also increases abortive products and double-stranded RNA byproduct, which triggers an interferon response through RIG-I/MDA5. Fine if the sgRNA is only for an in vitro cleavage assay; if it goes into cells or animals, try 4 hours and compare yields.'},
 {s:9, tr:'Burada %80 etanol kullanılıyor, laboratuvarın Ampure protokolünde %75 yazıyor. İkisi de savunulabilir ama RNA için %80 daha doğrudur: etanol oranı düştükçe küçük RNA\'lar yıkamada kaybolur. İki protokolü aynı değere getirip hangisinin hangisi için olduğunu yazmakta fayda var.',
       en:'This uses 80% ethanol while the lab\'s Ampure protocol says 75%. Both are defensible, but 80% is the better choice for RNA: as the ethanol fraction drops, small RNAs are lost during the wash. Worth aligning the two protocols and noting which value belongs to which application.'},
 {s:-1, tr:'Temizlik sonrası kaliteyi denatüre jelde ya da Bioanalyzer/TapeStation\'da kontrol edin. T7 kalıbın 3′ ucundan kayarak sgRNA\'ya fazladan baz ekleyebilir; tek bantta görünmeyen ürün kesim verimini düşürür.',
       en:'Check quality after cleanup on a denaturing gel or Bioanalyzer/TapeStation. T7 can run off the template\'s 3′ end and add extra bases to the sgRNA; a product that does not run as a single band lowers cleavage efficiency.'},
 {s:-1, tr:'DNase basamağı var ama kalıntı DNA kontrolü yok. IVT sgRNA\'sını hücreye verdiğinizde kalıntı PCR kalıbı da transfekte olur ve küçük de olsa bir arka plan yaratır; şüpheliyseniz DNase sonrası kalıp primerleriyle qPCR yapın.',
       en:'There is a DNase step but no residual-DNA check. When you transfect IVT sgRNA, leftover PCR template goes in too and creates a small background. If in doubt, run a qPCR with the template primers after the DNase step.'}]}),

LB_({id:'akb-sgrna-clone', cat:'clone', sv:1,
 name:'sgRNA\'yı PX330/PX458 omurgasına klonlama (BbsI) — AKB Lab',
 desc:'Zhang lab yöntemi: BbsI kesimi, oligo fosforilasyon-bindirme, ligasyon, isteğe bağlı PlasmidSafe.',
 src:{name:'Benchling · Protocol Repository · Alişan Kayabölen (Zhang lab / Addgene\'den)', ver:'23.05.2020',
      url:'https://benchling.com/protocols/Rncxw7JX/cloning-customsgrnas-into-zhang-lab-plasmids'},
 mats:['SpCas9 plazmidi (PX330, PX458–462, PX260, PX334)','FastDigest BbsI ve FastAP (Fermentas)',
       '10× FastDigest tamponu','QIAquick jel ekstraksiyon kiti','10× T4 ligasyon tamponu (NEB)',
       'T4 PNK','sgRNA oligo çiftleri','2× Quick Ligase tamponu ve Quick Ligase'],
 steps:[
 {t:'Plazmidi BbsI ile kes ve defosforile et: 1 µg plazmit + 1 µL FastDigest BbsI + 1 µL FastAP + 2 µL 10× tampon + 15 µL su = 20 µL. 37 °C\'de 30 dakika.',sec:1800,temp:37},
 {t:'Kesilmiş plazmidi jelden saflaştır (QIAquick) ve EB ile elüe et.'},
 {t:'Oligo çiftlerini fosforile edip bindir: 1 µL 10× T4 ligasyon tamponu + 6,5 µL su + 0,5 µL T4 PNK + 1 µL oligo 1 (100 µM) + 1 µL oligo 2 (100 µM) = 10 µL. PNK ile gelen tamponda ATP yok; T4 ligasyon tamponu kullanın.'},
 {t:'Termal döngücüde: 37 °C 30 dakika, sonra 95 °C 5 dakika ve 5 °C/dakika hızla 25 °C\'ye indirin.',sec:1800,temp:37},
 {t:'Bindirilmiş oligoları steril su ya da EB ile 1:200 seyreltin.'},
 {t:'Ligasyonu kurun ve oda sıcaklığında 10 dakika bekletin: 50 ng kesilmiş plazmit + 5 µL 2× Quick Ligase tamponu + 3 µL su + 1 µL seyreltilmiş oligo dubleksi + 1 µL Quick Ligase = 11 µL.',sec:600},
 {t:'İsteğe bağlı: istenmeyen rekombinasyon ürünlerini engellemek için PlasmidSafe eksonükleaz uygulayın — 1,5 µL 10× tampon + 1,5 µL 10 mM ATP + 1 µL su + 11 µL ligasyon = 15 µL.'},
 {t:'Transformasyona geçin.'}],
 lit:[
 {s:4, tr:'1:200 seyreltme bu protokolün en kritik ve en sık atlanan adımı. Seyreltmeden ligasyona giren oligo fazlası, omurgaya birden çok dubleks takılmasına yol açar ve dizileme yapana kadar fark etmezsiniz. Koloni az çıkarsa önce seyreltmeyi değil, kesimin tamlığını kontrol edin.',
       en:'The 1:200 dilution is the most critical and most often skipped step here. Without it, excess oligo in the ligation inserts multiple duplexes into the backbone, and you will not notice until you sequence. If colony numbers are low, check that the digest went to completion before you touch the dilution.'},
 {s:1, tr:'Jel saflaştırma adımı atlanabilir. Tek kesen bir enzimle (BbsI, PX330\'da iki kesim yapar ve küçük bir dolgu parçası çıkarır) FastAP\'li kesimden sonra basit bir sütun temizliği çoğu zaman yeterlidir. Daha hızlısı: kesim ve ligasyonu tek tüpte, Golden Gate döngüsüyle (37 °C 5 dk / 20 °C 5 dk × 10–15) yapmak — laboratuvarın AbuGoot tarafındaki "Oligo bindirme ve Golden Gate" protokolü tam olarak bunu yapıyor ve genelde daha yüksek verim verir.',
       en:'The gel purification can be skipped. After a FastAP digest, a simple column cleanup is usually enough (BbsI cuts PX330 twice and releases a short filler). Faster still: do the digest and ligation in one tube with a Golden Gate cycle (37 °C 5 min / 20 °C 5 min × 10–15). The lab\'s own "Oligo anneal and Golden Gate" protocol on the AbuGoot side does exactly this and generally gives higher efficiency.'},
 {s:6, tr:'PlasmidSafe\'i "isteğe bağlı" bırakmak makul ama boş omurga arka planı yüksekse ilk başvurulacak adım budur; kesilmemiş dairesel plazmidi sindirmez, lineer olanı sindirir, yani asıl işi lineer kalıntıyı temizlemektir. Boş koloni sorununun asıl çaresi FastAP ile tam defosforilasyondur.',
       en:'Leaving PlasmidSafe optional is reasonable, but it is the first thing to add when the empty-backbone background is high. Note what it actually does: it digests linear DNA, not uncut circles, so it clears linear leftovers. The real cure for empty colonies is complete dephosphorylation with FastAP.'},
 {s:-1, tr:'Protokolde dizileme adımı yok. BbsI bölgesine giren oligo dubleksini yalnız U6 ileri primeriyle Sanger dizilemesi doğrular; koloni PCR\'ı doğru boyutta bant verse bile yönü ve diziyi göstermez.',
       en:'There is no sequencing step. Only Sanger sequencing with the U6 forward primer confirms the duplex that went into the BbsI site; a colony PCR gives the right-size band without telling you the orientation or the sequence.'}]}),

AG_({id:'ag-gg', cat:'clone', sv:1,
 name:'Golden Gate birleştirme (1–6 parça, BbsI) — AbuGoot',
 desc:'Tip IIS enzimle tek tüpte kesim ve ligasyon; izsiz, çok parçalı birleştirme.',
 src:AGS('VWRZYucO','golden-gate-cloning','04.04.2025','Michael Trinh'),
 mats:['Tip IIS kısıtlama enzimi (BbsI)','T7 ligaz','2× Rapid ligasyon tamponu (Enzymatics/NEB)',
       'BSA 20 mg/mL','ddH2O','Vektör ve insertler','Stbl3 kompetan hücre','SOC besiyeri'],
 steps:[
 {t:'Vektör ve insert derişimlerini ve boylarını not edin. Hedef: 50–100 ng vektör, insertler 2–3 kat molar fazlalıkta.'},
 {t:'25 µL reaksiyon kurun: ddH2O ~5 µL — vektör (100 ng) — her insert molar orana göre — T7 ligaz 0,125 µL — 2× Rapid ligasyon tamponu 12,5 µL — BbsI 1 µL — BSA (20 mg/mL) 0,125 µL.'},
 {t:'Vorteksleyip santrifüjleyin, sonra döngü: 15 kez 37 °C 5 dakika / 20 °C 5 dakika, ardından 4 °C.',temp:37},
 {t:'Reaksiyondan 2 µL\'yi Stbl3 hücreye verin.'},
 {t:'25 µL\'lik Stbl3 alikotlarını −80 °C\'den alıp buzda 10 dakika çözün; mavi pipet ucu kapağı üstünde tutun.',sec:600},
 {t:'Reaksiyonu kısa santrifüjleyin. Golden Gate reaksiyonu seyreltilebilir de seyreltilmeyebilir de.'},
 {t:'Çözülmüş alikotlara 3 µL reaksiyon ekleyin; ucun tüpün dibine, hücrelere değdiğinden emin olun. Karıştırmak için pipetlemeyin, hücreler zarar görür.'},
 {t:'Buzda 5 dakika bekletin.',sec:300},
 {t:'42 °C su banyosunda tam 45 saniye ısı şoku. Kapağı açık tutun ki kirli su tüplere damlamasın.',sec:45,temp:42},
 {t:'Buza alıp 2–3 dakika bekletin.',sec:150},
 {t:'25 µL SOC ekleyin (oda sıcaklığında tutulur; bulanıksa kullanmayın).'},
 {t:'7,5 µL hücreyi uygun antibiyotikli plakaya yayın.'}],
 lit:[
 {s:11, tr:'Burada toparlanma (outgrowth) inkübasyonu yok — SOC eklenip doğrudan plaklanıyor. Ampisilin için sorun değil, çünkü β-laktamaz salgılanır ve hızlı iş görür. Kanamisin, klorampenikol, spektinomisin ya da zeosin seçiyorsanız bu adım zorunludur: direnç proteininin birikmesi için 37 °C\'de 45–60 dakika çalkalamadan plaklarsanız transformantların büyük kısmını kaybedersiniz. Golden Gate verimi zaten yüksek olduğu için bu çoğu zaman fark edilmez, ama zor birleştirmelerde fark eder.',
       en:'There is no outgrowth incubation here: SOC is added and the cells are plated straight away. Fine for ampicillin, since β-lactamase is secreted and acts fast. For kanamycin, chloramphenicol, spectinomycin or zeocin this step is mandatory: without 45–60 minutes of shaking at 37 °C to let the resistance protein accumulate, you lose most of your transformants. Golden Gate efficiency is high enough that this usually goes unnoticed, but it matters on hard assemblies.'},
 {s:2, tr:'Son bir kesim basamağı eksik. Döngüden sonra 60 °C\'de 5 dakika tutmak, yeniden kapanmış boş vektörü BbsI\'ya kestirip ligazı inaktive eder ve arka planı belirgin düşürür (NEB\'in güncel Golden Gate programı bunu içerir). Ayrıca 5 dakikalık basamaklar uzun: NEB 1\'er dakikalık 30 döngü öneriyor, toplam süre yarıya iner.',
       en:'A final digest step is missing. Holding at 60 °C for 5 minutes after cycling lets BbsI cut any re-ligated empty vector and inactivates the ligase, which drops the background markedly (NEB\'s current Golden Gate program includes it). The 5-minute steps are also long: NEB recommends 30 cycles of 1 minute each, which halves the total time.'},
 {s:1, tr:'Reaksiyonda BSA var. Eski tamponlarda gerekliydi, ama Rapid Ligation Buffer ve güncel NEB tamponları (rCutSmart) BSA\'yı zaten içeriyor; fazlası zarar vermez ama gereksiz bir değişken. Enzimatics tamponu kullanıyorsanız üreticinin güncel tablosuna bakıp çıkarabilirsiniz.',
       en:'The reaction includes BSA. It was needed with older buffers, but Rapid Ligation Buffer and current NEB buffers (rCutSmart) already contain it; the extra does no harm but is a needless variable. If you are on the Enzymatics buffer, check their current table and you can probably drop it.'},
 {s:-1, tr:'Stbl3 seçimi tekrar dizili (LTR, uzun tekrar) yapılar içindir ve bu kullanım doğru. Ama Stbl3 kompetanlığı yüksek değildir; sıradan bir birleştirmede DH5α ya da NEB 10-beta daha çok koloni verir. Tekrar içermeyen bir vektörde Stbl3 kullanmak koloni sayısını gereksizce düşürüyor olabilir.',
       en:'Stbl3 is for repeat-containing constructs (LTRs, long repeats) and that use is right here. But Stbl3 is not highly competent; for an ordinary assembly DH5α or NEB 10-beta gives many more colonies. Using Stbl3 on a repeat-free vector may be costing you colonies for nothing.'}]}),

AG_({id:'ag-oligo-gg', cat:'clone', sv:1,
 name:'Oligo bindirme ve Golden Gate (BpiI) — AbuGoot',
 desc:'IDT oligolarını bindirip tek tüpte vektöre klonlama; guide klonlamanın hızlı yolu.',
 src:AGS('hr3B4QGP','oligo-anneal-and-golden-gate','08.08.2024','Zhaoqing Yan'),
 mats:['Oligo çiftleri (100 µM)','10× ligasyon tamponu (Enzymatics/NEB)','T4 PNK',
       '2× Rapid ligasyon tamponu','T7 ligaz','BpiI','ddH2O','Stbl3 kompetan hücre','SOC'],
 steps:[
 {t:'Bindirme reaksiyonu (10 µL): oligo 1 (100 µM) 1 — oligo 2 (100 µM) 1 — 10× ligasyon tamponu 1 — ddH2O 6,5 — T4 PNK 0,5 µL.'},
 {t:'Döngü: 37 °C 30 dakika, 95 °C 5 dakika, sonra 5 saniyede 1 °C hızla 4 °C\'ye indir.',sec:1800,temp:37},
 {t:'Çift zincirli ürünü 1:10 seyreltin (yarım reaksiyon yaptıysanız genelde 1:20).'},
 {t:'Golden Gate (25 µL): seyreltilmiş dsDNA 1 — 2× Rapid ligasyon tamponu 12,5 — vektör (25 ng) 1 — ddH2O 9,875 — T7 ligaz 0,125 — BpiI 0,5 µL.'},
 {t:'Vorteksleyip santrifüjleyin; 15 kez 37 °C 5 dakika / 20 °C 5 dakika, sonra 4 °C. Guide klonlamada ~7 döngü de yeter.',temp:37},
 {t:'Reaksiyondan 2 µL\'yi Stbl3\'e verin; transformasyon basamakları Golden Gate protokolündeki gibi (buzda 5 dk, 42 °C 45 sn, buzda 2–3 dk, 25 µL SOC, 7,5 µL plakla).'}],
 lit:[
 {s:2, tr:'1:10 seyreltme PX330 ailesinin klasik 1:200\'ünden çok daha derişik. Golden Gate\'te kesim ve ligasyon aynı tüpte döngü yaptığı için fazla oligo dubleksi daha az sorun çıkarır, yani bu savunulabilir. Yine de çoklu insert kuşkunuz varsa birkaç koloniyi dizileyin; U6 primeriyle tek Sanger okuması yeter.',
       en:'A 1:10 dilution is far more concentrated than the classic 1:200 used with the PX330 family. In Golden Gate, cutting and ligation cycle in the same tube, so excess oligo duplex causes less trouble, and this is defensible. Still, if you suspect multiple inserts, sequence a few colonies; one Sanger read with the U6 primer settles it.'},
 {s:1, tr:'95 °C 5 dakika sonrası 5 saniyede 1 °C\'lik iniş çok yavaş — 4 °C\'ye inmek yaklaşık 1,5 saat sürer. 20 baz civarı guide oligoları için bu kadar yavaş soğutma gerekmiyor; dakikada 5 °C ya da blokta ısıtıp tezgâhta soğutmaya bırakmak da aynı sonucu veriyor ve cihazı saatlerce işgal etmiyor.',
       en:'Ramping down at 1 °C per 5 seconds after the 95 °C step is very slow — reaching 4 °C takes about an hour and a half. Guide oligos of around 20 bases do not need a ramp that slow; 5 °C per minute, or simply heating the block and letting it cool on the bench, gives the same duplex and frees the machine.'},
 {s:5, tr:'Bu protokol de toparlanma inkübasyonu olmadan plaklıyor. Guide vektörlerinin çoğu ampisilin seçimli olduğu için pratikte sorun çıkmıyor; kanamisinli bir omurgaya geçerseniz 45–60 dakikalık 37 °C toparlanmayı eklemeyi unutmayın.',
       en:'This protocol also plates without an outgrowth incubation. Most guide vectors are ampicillin-selected so it rarely bites; if you move to a kanamycin backbone, remember to add the 45–60 minute recovery at 37 °C.'},
 {s:-1, tr:'BpiI ile BbsI aynı enzimin iki ticari adı (Thermo BpiI = NEB BbsI, GAAGAC). Aynı laboratuvarın iki protokolünde iki ayrı ad geçmesi kafa karıştırıyor; kartlara "BpiI (= BbsI)" yazmak yeni gelen birinin iki farklı enzim aramasını önler.',
       en:'BpiI and BbsI are two trade names for the same enzyme (Thermo BpiI = NEB BbsI, GAAGAC). Having both names across two protocols from the same lab is confusing; writing "BpiI (= BbsI)" on the cards saves a newcomer from hunting for two different enzymes.'}]})
);

/* ------------------------------------------------------------------
   Daha önce eklenmiş protokollere literatür notları.
   Claude'un değerlendirmesi; laboratuvar kaydının parçası değil.
   ------------------------------------------------------------------ */
(function(){
var L={

'ag-miseq':[
 {s:5, tr:'Protokolde PhiX katkısı yok ve amplikon kütüphanelerinde en sık run kaybı buradan oluyor. Amplikon kütüphaneleri düşük çeşitlilikli: ilk döngülerde her kümede aynı baz okunur, MiSeq küme konumlarını ayıramaz ve run ya düşük Q30 ile biter ya da hiç okumaz. Illumina amplikon için %10–20 PhiX öneriyor; dengelenmemiş kütüphanelerde %25\'e çıkanlar var. Shotgun/Tn5 kütüphanelerinde %1 yeter.',
      en:'There is no PhiX spike-in here, and this is the most common way an amplicon run is lost. Amplicon libraries are low-diversity: the first cycles read the same base in every cluster, the MiSeq cannot resolve cluster positions, and the run ends with poor Q30 or does not call at all. Illumina recommends 10–20% PhiX for amplicons; people go to 25% on badly balanced libraries. For shotgun or Tn5 libraries 1% is enough.'},
 {s:0, tr:'0,2 N NaOH\'ı her seferinde taze hazırlayın ve denatürasyon süresini 5 dakikada tutun. Bekletilmiş NaOH havadan CO₂ çeker, derişimi düşer, kütüphane tam denatüre olmaz ve küme yoğunluğu beklenenin altında çıkar.',
      en:'Make the 0.2 N NaOH fresh every time and keep denaturation at 5 minutes. NaOH left standing absorbs CO₂ from the air, its concentration drops, the library does not fully denature and cluster density comes out below target.'},
 {s:-1, tr:'8 pM giriş MiSeq v2 için uygun bir orta değer. v3 kimyasında Illumina 10–20 pM öneriyor, dolayısıyla kartuş kimyasını değiştirirseniz bu sayı da değişmeli. Kütüphaneyi 4 nM kabul etmeden önce qPCR ile ölçün: Qubit ve TapeStation adaptörsüz parçaları da sayar, qPCR yalnız küme kurabilenleri.',
      en:'8 pM loading is a reasonable mid-range figure for MiSeq v2. On v3 chemistry Illumina recommends 10–20 pM, so the number has to change if you change cartridge chemistry. Quantify the library by qPCR before accepting it as 4 nM: Qubit and TapeStation also count fragments without adapters, qPCR counts only what can form a cluster.'}],

'ag-tn5':[
 {s:4, tr:'62 °C\'lik bağlanma sıcaklığı Tn5 adaptörlerinden gelen kuyruklu primerler için yüksek olabilir. Kuyruklu primerlerde ilk birkaç döngüde yalnız hedefe bağlanan kısım iş görür; o kısmın Tm\'i genelde 55–58 °C civarındadır. Zayıf ürün alıyorsanız 58 °C\'yi deneyin ya da ilk 5 döngüyü düşük, kalanını yüksek sıcaklıkta yapan iki basamaklı bir program kurun.',
      en:'A 62 °C annealing temperature may be high for the tailed primers that come with Tn5 adapters. With tailed primers only the target-binding part works in the first few cycles, and its Tm is usually around 55–58 °C. If the product is weak, try 58 °C, or run a two-stage program with the first 5 cycles low and the rest high.'},
 {s:4, tr:'30 döngü tek tüp etiketleme için fazla. Kütüphane PCR\'ında aşırı döngü, kopya (duplicate) oranını ve zincir değiştirme (chimera) ürünlerini artırır; amplikon sayımı yapıyorsanız bu doğrudan niceliği bozar. Girişe göre 18–22 döngü genelde yeter; qPCR ile doygunluğa girmeden önceki döngüyü seçin.',
      en:'30 cycles is a lot for one-pot tagmentation. Over-cycling a library PCR raises the duplicate rate and chimeric products from template switching, which directly distorts quantification if you are counting amplicons. 18–22 cycles is usually enough depending on input; pick the cycle before saturation using a qPCR.'},
 {s:1, tr:'Kalıp QuickExtract\'ten 1:20 geliyor. Bu makul bir seyreltme, ama QuickExtract tuz ve proteinaz taşır; aynı plakada bazı kuyular hiç ürün vermiyorsa seyreltmeyi 1:50\'ye çıkarıp karşılaştırın. QuickExtract\'i 95 °C\'de inaktive etmeyi atlamak da aynı belirtiyi verir.',
      en:'The template comes 1:20 from QuickExtract. That is a reasonable dilution, but QuickExtract carries salt and proteinase; if some wells on a plate give no product at all, compare against a 1:50 dilution. Skipping the 95 °C inactivation of QuickExtract produces the same symptom.'}],

'ag-spri':[
 {s:1, tr:'1,8× oranı ~100 bp ve üstünü tutar, yani primer ve primer-dimerini atar. Boy seçimi yapacaksanız yön önemli: oran düştükçe eşik yukarı kayar (0,8× ≈ 400 bp, 0,6× ≈ 600 bp). Küçük parçayı istiyorsanız iki aşamalı yapın — önce düşük oranla büyükleri boncuğa bağlayıp süpernatantı saklayın, sonra ona yüksek oran ekleyin.',
      en:'A 1.8× ratio retains roughly 100 bp and above, clearing primers and primer dimer. For size selection the direction matters: as the ratio drops the cutoff moves up (0.8× ≈ 400 bp, 0.6× ≈ 600 bp). To keep the small fragment, do it in two steps — bind the large ones at a low ratio, save the supernatant, then add a high ratio to that.'},
 {s:9, tr:'"Fazla kurutmayın" uyarısı yerinde; fazla kurumuş boncuk çatlar ve DNA geri çözünmez, verim yarıya kadar düşebilir. Pratik ölçüt: pelet parlaklığını kaybedip mat olduğu anda elüsyona geçin, çatlak görünürse zaten geç kalınmıştır.',
      en:'The "do not overdry" warning is well placed; over-dried beads crack and the DNA does not go back into solution, which can halve your yield. A practical cue: move to elution the moment the pellet loses its sheen and turns matte; if you can see cracks you are already late.'},
 {s:6, tr:'%75 etanol burada, laboratuvarın sgRNA IVT protokolünde %80 yazıyor. DNA için %75–80 aralığı sorun değil ama RNA için %80 gerekir. İki protokolü aynı sayıya çekmek yerine, hangisinin DNA hangisinin RNA için olduğunu karta yazmak daha doğru olur.',
      en:'This says 75% ethanol while the lab\'s sgRNA IVT protocol says 80%. For DNA the 75–80% range is fine, but RNA needs 80%. Rather than forcing one number, it is better to note on each card which one is for DNA and which for RNA.'}],

'ag-mc':[
 {s:8, tr:'OD\'yi Nanodrop\'ta 1:10 seyreltmeyle ölçüp 4–7 beklemek bu sisteme özgü yüksek bir değer; minisirkül indüksiyonu yoğun kültürde yapılıyor. Nanodrop\'un OD₆₀₀\'ü bir spektrofotometreninkiyle birebir aynı değildir (ışık yolu farkı), dolayısıyla bu 4–7 aralığı yalnız aynı cihazda anlamlı. Cihaz değiştirirseniz aralığı yeniden kalibre edin.',
      en:'Reading OD at 1:10 on a Nanodrop and expecting 4–7 is a high value specific to this system; minicircle induction is done in a dense culture. A Nanodrop OD₆₀₀ is not identical to a cuvette spectrophotometer\'s (different path length), so this 4–7 window is only meaningful on the same instrument. Recalibrate the range if you change instruments.'},
 {s:11, tr:'İndüksiyon 32 °C\'de yapılıyor ve bu doğru: ZYCY10P3S2T\'de ParA rezolvaz ve I-SceI araninduklenebilir, ama 37 °C\'de bakterinin kendi büyümesi rezolüsyonun önüne geçiyor. Süre 4–5 saat; daha uzun tutmak minisirkül oranını belirgin artırmaz ama parental plazmit sindirimini iyileştirebilir. Jelde hâlâ parental bant görüyorsanız indüksiyonu 6 saate çıkarmayı deneyin.',
      en:'Induction at 32 °C is right: in ZYCY10P3S2T the ParA resolvase and I-SceI are arabinose-inducible, but at 37 °C the bacterium\'s own growth outruns resolution. The 4–5 hour window is standard; running longer does not raise the minicircle fraction much but can improve digestion of the parental plasmid. If you still see a parental band on the gel, try extending induction to 6 hours.'},
 {s:-1, tr:'Protokolde minisirkül saflığını doğrulama adımı yok. Midiprep sonrası ürünü bir kesim kontrolüyle ya da jelde kontrol edin: parental plazmit minisirkülden belirgin daha büyüktür ve kalıntısı transfeksiyonda bakteriyel omurga avantajını tamamen ortadan kaldırır — minisirkül kullanmanın tek sebebi buydu.',
      en:'There is no purity check in the protocol. After the midiprep, verify the product by a diagnostic digest or on a gel: the parental plasmid is clearly larger than the minicircle, and any carryover removes the whole point of using minicircles, which was to avoid bacterial backbone in the transfection.'}],

'ag-luc':[
 {s:13, tr:'Enjektörle okuma şart, pipetle değil. Gaussia lusiferaz "flash" kinetiğine sahip: sinyal substrat temasından sonraki birkaç saniyede zirve yapıp düşer. Elle pipetleyip plakayı okuyucuya koyduğunuzda kuyular arasında saniyeler fark eder ve bu doğrudan kat farkı gibi görünür. 1 saniyelik bekleme süresi de bu yüzden her kuyuda aynı olmalı.',
      en:'Reading with the injector rather than by pipette is essential. Gaussia luciferase has flash kinetics: the signal peaks within seconds of meeting substrate and then falls. Pipetting by hand and carrying the plate to the reader puts seconds between wells, and that reads out as a fold difference. The 1-second delay has to be identical for every well for the same reason.'},
 {s:7, tr:'1:5 seyreltme doygunluğu önlemek için var ama doğru seyreltme deneye göre değişir. Önce bir örneği seyreltmeden ve 1:5, 1:25 seyreltilmiş okuyup sinyalin doğrusal kaldığı aralığı bulun; Gaussia\'nın dinamik aralığı geniş olduğu için okuyucunun tavanına vurmak kolaydır ve tavana vuran kuyu sessizce "eşit" görünür.',
      en:'The 1:5 dilution is there to avoid saturation, but the right dilution depends on the experiment. Read one sample undiluted and at 1:5 and 1:25 first to find the range where the signal stays linear; Gaussia has a wide dynamic range, it is easy to hit the reader\'s ceiling, and a saturated well quietly looks "equal".'},
 {s:-1, tr:'Normalleştirme adımı yok. Salgılanan lusiferazda sinyal hem ifadeye hem hücre sayısına hem de süpernatant hacmine bağlıdır. İki raportörden birini (genelde Cypridina) iç kontrol olarak kullanıp oran rapor etmek ya da ölçümden sonra kuyuları bir canlılık ölçümüyle normalleştirmek gerekir; aksi halde transfeksiyon verimindeki fark ifade farkı gibi okunur.',
      en:'There is no normalisation step. With a secreted luciferase the signal depends on expression, on cell number and on supernatant volume. You need to use one of the two reporters (usually Cypridina) as an internal control and report a ratio, or normalise the wells to a viability readout after the assay; otherwise a difference in transfection efficiency reads as a difference in expression.'}],

'ag-cdna':[
 {s:0, tr:'DNase basamağı yok. Genomik DNA taşınması, ekson sınırını geçmeyen primerlerle qPCR yaparsanız doğrudan yanlış pozitif verir. En temizi RNA izolasyonu sırasında kolon üstü DNase; yoksa RT\'siz kontrol (no-RT) koyup o kuyudaki sinyali ölçün — fark 5 Ct\'den azsa sonuç güvenilmezdir.',
      en:'There is no DNase step. Genomic DNA carryover gives a false positive outright if your qPCR primers do not span an exon junction. The cleanest fix is an on-column DNase during RNA isolation; failing that, include a no-RT control and look at its signal — if the gap is under 5 Ct the result is not trustworthy.'},
 {s:3, tr:'Master miksi 42 °C\'deyken eklemek sıcak başlatmalı RT demek ve doğru bir seçim: gene özgü primerin düşük sıcaklıkta spesifik olmayan bağlanması azalır. Bu yüzden bu adımda hızlı çalışın, plakayı bloktan çıkarmayın.',
      en:'Adding the master mix while the plate is at 42 °C is a hot-start RT and a good choice: it reduces non-specific annealing of the gene-specific primer at low temperature. For that reason work fast at this step and do not take the plate off the block.'},
 {s:-1, tr:'Uzun ürün için 42 °C\'lik uzatma makul ama ~12 kb iddiası iyimser. İkincil yapısı yüksek kalıplarda 50–55 °C\'ye çıkabilen bir RT (ya da betain/DMSO katkısı) uzun ürünü belirgin iyileştirir. 5 kb üstü hedefliyorsanız ürünü jelde doğrulayın; qPCR tek başına kısa bir parçanın çoğaldığını gösterir, tam uzunluktaki cDNA\'yı değil.',
      en:'A 42 °C extension is reasonable for a long product, but the ~12 kb claim is optimistic. On templates with strong secondary structure, an RT that tolerates 50–55 °C (or adding betaine/DMSO) improves long products markedly. If you are targeting over 5 kb, verify the product on a gel; a qPCR alone shows that a short amplicon worked, not that you have full-length cDNA.'}],

'ag-paste-np':[
 {s:2, tr:'180 pmol sgRNA 25 µL\'lik bir reaksiyon için çok yüksek — yaklaşık 7 µM final. Tipik RNP nükleofeksiyonları 20–60 pmol ile çalışır. Burada Cas9 plazmitten ifade edildiği için sgRNA\'nın proteinin birikmesini beklemesi gerekiyor ve fazlalık bunu telafi ediyor olabilir, ama sentetik sgRNA pahalı ve fazlası hücreye toksiktir. 60 ve 120 pmol ile bir titrasyon yapıp düzenleme veriminin nerede doygunlaştığını görmeye değer.',
      en:'180 pmol of sgRNA is very high for a 25 µL reaction — roughly 7 µM final. Typical RNP nucleofections work with 20–60 pmol. Here Cas9 is expressed from a plasmid, so the sgRNA has to wait for protein to accumulate and the excess may be compensating for that, but synthetic sgRNA is expensive and excess is toxic to cells. A titration at 60 and 120 pmol is worth doing to see where editing efficiency saturates.'},
 {s:8, tr:'"10 dakika içinde bitir" uyarısı doğru ve en sık ihlal edilen kuraldır. Nükleofeksiyon tamponu hücreler için fizyolojik değildir; küvette geçen her dakika canlılığı düşürür. Çok örnekli günlerde tamponu önceden bölüp plakaları sırayla kurmak, hepsini birden kurup beklemekten belirgin daha iyi sonuç verir.',
      en:'The "finish within 10 minutes" warning is correct and the most commonly broken rule here. Nucleofection buffer is not physiological; every minute in the cuvette costs viability. On days with many samples, splitting the buffer and setting up plates in sequence gives clearly better results than setting everything up at once and letting it sit.'},
 {s:0, tr:'SF tamponuna supplement eklemeyi unutmamak kayıtta büyük harfle yazılmış; haklı olarak. Supplement eklenmemiş tampon düzenlemeyi tamamen sıfırlamaz ama canlılığı ve verimi birkaç kat düşürür ve belirti "deney tutmadı" olarak görünür, "tampon eksikti" olarak değil.',
      en:'The reminder to add supplement to the SF buffer is written in capitals in the record, and rightly so. Buffer without supplement does not zero out editing, but it drops viability and efficiency several-fold, and the symptom presents as "the experiment did not work" rather than "the buffer was incomplete".'}],

'akb-ivt':[
 {s:5, tr:'ARCA ile ortak transkripsiyonel kaplama Cap0 verir ve kaplama oranı tipik olarak %60–80\'dir. mRNA hücre kültüründe kullanılacaksa bu genelde yeterli. Hayvana ya da bağışıklık yanıtının önemli olduğu bir sisteme girecekse CleanCap (Cap1, ~%95) belirgin daha iyi: Cap1, RIG-I tanımasından kaçar ve çeviri verimi daha yüksektir. Laboratuvarın CleanCap kiti zaten var, hangi işte hangisinin kullanılacağını karta yazmakta fayda var.',
      en:'Co-transcriptional capping with ARCA gives Cap0 and the capping rate is typically 60–80%. That is usually enough if the mRNA is for cell culture. If it goes into an animal, or into any system where the immune response matters, CleanCap (Cap1, around 95%) is clearly better: Cap1 evades RIG-I recognition and translates more efficiently. The lab already has the CleanCap kit; it is worth noting on the card which job calls for which.'},
 {s:8, tr:'Temizlik basamağında çift zincirli RNA giderme yok. IVT her zaman bir miktar dsRNA yan ürünü üretir ve bu, hücrede interferon yanıtını tetikleyip ifadeyi düşüren asıl sebeptir. Kolon temizliği dsRNA\'yı ayırmaz. İfade beklediğinizden düşükse selüloz bazlı dsRNA giderme (Baiersdörfer ve ark. yöntemi) ya da RNase III muamelesi ucuz ve etkili bir ek adımdır.',
      en:'There is no double-stranded RNA removal in the cleanup. IVT always produces some dsRNA byproduct, and that is the main reason expression drops through an interferon response in cells. A column cleanup does not separate dsRNA. If expression is lower than expected, cellulose-based dsRNA removal (the Baiersdörfer method) or an RNase III treatment is a cheap and effective extra step.'},
 {s:0, tr:'Kalıbı küt ya da 5′ çıkıntı bırakacak şekilde kesme kuralı doğru ve önemli. 3′ çıkıntı bırakan enzimlerle (PstI, KpnI, SacI gibi) T7 kalıbın yanlış zincirini de kopyalayıp belirgin miktarda dsRNA üretir — yukarıdaki dsRNA sorununun en büyük tek kaynağı budur.',
      en:'The rule to linearise leaving a blunt end or a 5′ overhang is correct and important. With enzymes that leave a 3′ overhang (PstI, KpnI, SacI and the like) T7 also copies the wrong strand of the template and produces substantial dsRNA — this is the single largest source of the dsRNA problem above.'}],

'akb-lenti':[
 {s:1, tr:'10 : 9 : 1 oranında VSV-G toplam DNA\'nın yalnız %5\'i. Yaygın 2. nesil oranları 4 : 3 : 1 (VSV-G ~%13) ya da 4 : 2 : 1 civarındadır ve zarf proteini genelde titreyi sınırlayan bileşendir. Titreniz düşükse ilk denenecek değişiklik budur. Öte yandan fazla VSV-G üretici hücreye toksiktir; iki oranı yan yana deneyip transdüksiyon yüzdesine bakmak en hızlı yol.',
      en:'At 10 : 9 : 1, VSV-G is only 5% of the total DNA. Common second-generation ratios are 4 : 3 : 1 (VSV-G around 13%) or 4 : 2 : 1, and the envelope is usually the titre-limiting component. If your titre is low this is the first thing to change. On the other hand, too much VSV-G is toxic to the producer cells; running the two ratios side by side and comparing transduction percentage is the quickest way to settle it.'},
 {s:7, tr:'0,45 µm filtre doğru seçim — 0,22 µm lentivirüs partikülünü keser ve titreyi belirgin düşürür. PEG ile derişikleştirme ucuz ama inhibitör de derişikleştirir; hassas hücrelerde (primer hücre, nöron) ultrasantrifüj ya da ticari bir konsantratör daha temiz sonuç verir.',
      en:'The 0.45 µm filter is the right choice — 0.22 µm shears lentiviral particles and drops the titre noticeably. PEG concentration is cheap but also concentrates inhibitors; on sensitive cells (primary cells, neurons) ultracentrifugation or a commercial concentrator gives a cleaner result.'},
 {s:8, tr:'Antibiyotik seçiminde virüssüz kontrol kullanmak doğru. Eklenecek bir nokta: öldürme eğrisini her yeni hücre hattı ve her yeni antibiyotik partisi için ayrı çıkarın. Puromisin derişimi hatlar arasında 10 kata kadar değişir ve eski stoklar aktivite kaybeder; "kontroldeki hücreler ölene kadar" ölçütü doğru ama o süre 2 günden 10 güne kadar değişebilir.',
      en:'Using a virus-free control for antibiotic selection is right. One thing to add: derive the kill curve separately for every new cell line and every new batch of antibiotic. Puromycin concentrations vary up to tenfold between lines and old stocks lose activity; "until the control cells die" is the right criterion, but that window can be anywhere from 2 to 10 days.'},
 {s:0, tr:'Çamaşır suyu kuralı doğru ve alkol uyarısı da yerinde. Eklenecek nokta: VSV-G ile psödotiplenmiş lentivirüs geniş konak aralığına sahiptir ve insan hücrelerini enfekte eder; bu yüzden üretim BSL-2 (bazı kurumlarda BSL-2+) gerektirir ve ikinci nesil sistemde bile atık sıvıların çamaşır suyuyla en az 30 dakika bekletilmesi standarttır.',
      en:'The bleach rule is right and the warning about alcohol is well placed. One thing to add: VSV-G pseudotyped lentivirus has a broad host range and does infect human cells, so production requires BSL-2 (BSL-2+ at some institutions), and even with a second-generation system it is standard to hold liquid waste in bleach for at least 30 minutes.'}],

'akb-lnp':[
 {s:9, tr:'PDI\'yi (standart sapma / ortalama)² olarak hesaplamak NTA verisi için makul bir tanım, ama literatürdeki LNP PDI değerleri neredeyse her zaman DLS\'in kümülant analizinden gelir ve ikisi aynı sayı değildir. "PDI < 0,2" gibi bir eşiği NTA\'dan hesapladığınız değerle karşılaştırmak yanıltıcı olur. Yayında hangi yöntemle ölçtüğünüzü yazın; mümkünse boyutu DLS ile de doğrulayın.',
      en:'Computing PDI as (standard deviation / mean)² is a reasonable definition for NTA data, but LNP PDI values in the literature almost always come from the cumulant analysis of DLS, and the two are not the same number. Comparing a threshold like "PDI < 0.2" against a value you computed from NTA is misleading. State the method in any publication, and confirm size by DLS where you can.'},
 {s:7, tr:'N:P 6 mRNA-LNP için yerleşik bir değer (Pfizer/BioNTech formülasyonu 6 civarındadır). Düşük N:P kapsülleme verimini düşürür, yüksek N:P serbest iyonlaşabilir lipit bırakır ve toksisiteyi artırır. Yeni bir kargoya geçerken N:P\'yi değiştirmeden önce kapsülleme verimini (RiboGreen) ölçün — asıl bakılacak sayı odur.',
      en:'N:P 6 is a well-established value for mRNA-LNP (the Pfizer/BioNTech formulation sits around 6). Lower N:P reduces encapsulation efficiency, higher N:P leaves free ionisable lipid and raises toxicity. Before changing N:P for a new cargo, measure encapsulation efficiency (RiboGreen) — that is the number that actually matters.'},
 {s:8, tr:'%10 final sükroz dondurma için standart ve doğru. Eklenecek nokta: LNP\'yi dondurup çözmek boyutu ve kapsülleme verimini her döngüde bir miktar bozar. Dondurulmuş partiden ilk kullanımda boyutu NTA ile yeniden ölçmek, eski ölçüme güvenmekten daha emniyetli.',
      en:'A 10% final sucrose is standard for freezing and correct. One thing to add: freeze-thawing LNPs degrades size and encapsulation efficiency a little on every cycle. Re-measuring size by NTA on first use from a frozen batch is safer than trusting the measurement made before freezing.'}],

'akb-transfection':[
 {s:2, tr:'Kap başına DNA miktarları iki ayrı yoğunluk rejimi oluşturuyor: 96 kuyu ve 48 kuyu yaklaşık 310 ng/cm², 6 kuyu ve 10 cm ise yaklaşık 105 ng/cm². Küçük kuyularda kenar etkisini telafi etmek için fazla vermek yaygın bir pratik, yani bu bir hata değil; ama formatlar arasında sonuç karşılaştıracaksanız (örneğin 96 kuyuda tarayıp 6 kuyuda doğrulayacaksanız) aynı DNA dozuyla çalışmadığınızı bilin.',
      en:'The per-vessel DNA amounts create two different density regimes: 96-well and 48-well come to about 310 ng/cm², while 6-well and 10 cm come to about 105 ng/cm². Giving more in small wells to compensate for edge effects is common practice, so this is not an error; but if you compare results across formats (screening in 96-well and confirming in 6-well, say) you should know you are not working at the same DNA dose.'},
 {s:4, tr:'DNA ve PEI\'yi ayrı ayrı ve serumsuz DMEM içinde hazırlama kuralı doğru; serum proteinleri kompleks oluşumunu bozar. Buna eklenecek nokta: Opti-MEM yerine düz DMEM kullanmak işe yarar ama kompleks boyutunu tampon iyonları etkiler, dolayısıyla besiyeri partisi değiştiğinde verim de bir miktar değişebilir. Verim gün be gün oynuyorsa ilk şüpheleneceğiniz yer burası.',
      en:'Preparing DNA and PEI separately in serum-free DMEM is right; serum proteins disrupt complex formation. One thing to add: plain DMEM instead of Opti-MEM works, but buffer ions affect complex size, so efficiency can shift a little when the medium lot changes. If efficiency varies day to day, this is the first place to look.'},
 {s:8, tr:'16 saat sonra besiyeri değişimi PEI toksisitesini düşürmek için doğru. Hassas hatlarda bu süreyi 6 saate indirmek canlılığı belirgin artırır ve ifadeyi genelde düşürmez; HEK293 için 16 saat sorun değil ama primer ya da yavaş bölünen hücrelerde erken değişimi deneyin.',
      en:'Changing the medium after 16 hours is right for reducing PEI toxicity. On sensitive lines, dropping this to 6 hours improves viability markedly and usually does not cost expression; 16 hours is fine for HEK293, but on primary or slowly dividing cells try the earlier change.'}]
};
BUILTIN.forEach(function(p){ if(L[p.id]){ p.lit=L[p.id]; p.sv=(p.sv||1)+1; } });
})();