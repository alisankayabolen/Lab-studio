
/* ==================================================================
   TEZGÂH — mobil lab asistanı
   DNA Studio'nun kardeşi: orada DNA, burada tezgâhın kendisi.
   ================================================================== */

/* ---------------- dil ---------------- */
var LANG=(localStorage.getItem('tezgah:lang')||
          ((navigator.language||'tr').slice(0,2)==='tr'?'tr':'en'));
var EN={
 'Aralığın iki sınırına dokunun. Histogramda pozitiflik eşiği için en kullanışlısı budur.':'Tap the two boundaries of the interval. On a histogram this is the most useful way to set a positivity threshold.',
 'En fazla dört grafik':'Four plots at most',
 'aralık':'interval',
 'açık':'open',
 'yeni grafik':'new plot',
 'İkinci sınıra dokunun.':'Tap the second boundary.',

 ' sınırından büyük olabilir. Aralığı genişletin.':' limit. Widen the range.',
 '). Bu bölge temiz olmalı; primer ya da hizalama sorunu olabilir.':'). That region should be clean; suspect the primer or the alignment.',
 '.ab1 dizini okunamadı.':'The .ab1 directory could not be read.',
 '.ab1 dosyasında baz çağrıları ya da tepe konumları yok.':'The .ab1 file has no base calls or peak locations.',
 '.ab1 dosyasında izlerin işlenmiş hali (DATA9-12) yok.':'The .ab1 file has no processed traces (DATA9-12).',
 'Aralığın ucunda sinyal var: gerçek indeller ±':'There is signal at the edge of the range: real indels may exceed the ±',
 'Aynı primerle okunmuş iki .ab1 gerekir: düzenlenmemiş kontrol ve düzenlenmiş örnek.':'Two .ab1 files read with the same primer are needed: an unedited control and the edited sample.',
 'Ayrıştır':'Decompose',
 'Ayrıştırma için yeterli veri yok.':'Not enough data to decompose.',
 'Bu bir .ab1 dosyası değil.':'This is not an .ab1 file.',
 'Düzenleme verimi':'Editing efficiency',
 'Düzenleme verimi düşük. Kesim öncesi sinyal temizse sonuç gerçek, değilse ayrıştırma güvenilmez.':'Editing efficiency is low. If the pre-cut signal is clean the result is real; if not, the decomposition is unreliable.',
 'Düzenlenmiş':'Edited',
 'Düzenlenmiş (.ab1)':'Edited (.ab1)',
 'En büyük indel':'Largest indel',
 'Guide':'Guide',
 'Guide bulundu':'Guide found',
 'Guide dizisi (PAM\'siz, 20 nt)':'Guide sequence (no PAM, 20 nt)',
 'Guide dizisi kontrol kromatogramında bulunamadı. Diziyi ya da yönünü kontrol edin.':'The guide sequence was not found in the control chromatogram. Check the sequence or its orientation.',
 'Kesim sonrası dizi ayrıştırma için çok kısa. Daha uzun okuma ya da daha önce bağlanan bir primer gerekir.':'The sequence after the cut is too short to decompose. You need a longer read or a primer that binds further upstream.',
 'Kesim öncesi değişmemiş':'Unmodified before the cut',
 'Kesim öncesinde de sinyal karışık (%':'The signal is mixed before the cut too (',
 'Kontrol':'Control',
 'Kontrol (.ab1)':'Control (.ab1)',
 'Pencere başlangıcı':'Window start',
 'R² 0,90 altında: ayrıştırma iyi oturmamış. Okuma kalitesi düşük olabilir ya da gerçek indeller aralığın dışında kalıyor olabilir.':'R² below 0.90: the decomposition does not fit well. Read quality may be poor, or the real indels may fall outside the range.',
 'baz':'bases',
 'değişmemiş':'unmodified',
 'geri iplik':'reverse strand',
 'ileri iplik':'forward strand',
 'indel boyu (nt)':'indel size (nt)',
 'kesim':'cut',
 'ÖRNEK VERİ — uygulamanın ürettiği sentetik kromatogram, gerçek ölçüm değil.':'SAMPLE DATA — a synthetic chromatogram the app generated, not a real measurement.',
 'üstü':'and above',
 'İki kromatogram hizalanamadı. Aynı bölgeyi ve aynı primeri kullandığınızdan emin olun.':'The two chromatograms could not be aligned. Make sure they cover the same region and were read with the same primer.',
 'İndel dağılımı':'Indel spectrum',

 '1 µL altındaki hacimlerde pipetleme hatası doğrudan titreye yansır.':'Below 1 µL, pipetting error feeds straight into the titre.',
 'Arka plan %2 üstünde: virüssüz kontrolde bu kadar sinyal olmamalı, otofloresan ya da kapı eşiği şüpheli.':'Background above 2%: a virus-free control should not show this much signal. Suspect autofluorescence or the gate threshold.',
 'Arka plan çıkarılmış pozitiflik':'Background-subtracted positivity',
 'Arka plan çıkarılınca pozitiflik sıfır ya da altına iniyor.':'Positivity falls to zero or below once background is subtracted.',
 'Ata':'Assign',
 'Biçim':'Format',
 'Biçim değişince atamalar silinir. Devam?':'Changing the format clears the assignments. Continue?',
 'Bu kuyudaki MOI':'MOI in this well',
 'Cihaz çıktısında Well sütunu varsa örnek adlarını bu haritadan doldurur.':'If the instrument export has a Well column, sample names are filled in from this map.',
 'Gereken TU':'TU needed',
 'Hacim 0,5 µL altında: önce ara seyreltme yapın.':'Volume below 0.5 µL: make an intermediate dilution first.',
 'Hacim büyük: besiyerinin önemli kısmı virüs stoğu olur. Derişikleştirmeyi ya da MOI\'yi düşürmeyi düşünün.':'Large volume: a big part of the medium becomes virus stock. Consider concentrating the virus or lowering the MOI.',
 'Hedef MOI':'Target MOI',
 'Hiçbir kuyu eşleşmedi':'No wells matched',
 'Hücre sayısı (transdüksiyon anı)':'Cell count (at transduction)',
 'Kaydedilemedi':'Could not be saved',
 'Kayıtlı plaka yok.':'No saved plates.',
 'Kayıtlı plakalar':'Saved plates',
 'Kayıtlılar':'Saved',
 'Kontrolde arka plan':'Background in control',
 'MOI 10 üstünde hücre hatlarında bile toksisite görülür; VSV-G zarfı yüksek dozda zarar verir.':'Above MOI 10 you see toxicity even in cell lines; the VSV-G envelope does damage at high dose.',
 'Plaka adı':'Plate name',
 'Plaka kaydedildi':'Plate saved',
 'Plakadaki tüm atamalar silinsin mi?':'Clear every assignment on the plate?',
 'Pozitif oran':'Positive fraction',
 'Pozitiflik %1 altında: sayım hatası büyük, titre oynak olur.':'Positivity below 1%: counting error is large and the titre will be unstable.',
 'Pozitiflik %20 üstünde: bir hücreye birden çok partikül düşer ve titre olduğundan düşük çıkar. Daha seyreltik bir kuyu kullanın.':'Positivity above 20%: more than one particle lands per cell and the titre comes out too low. Use a more dilute well.',
 'Seyreltme serisinden pozitifliği %20\'nin altında olan bir kuyuyu kullanın.':'From the dilution series, use a well whose positivity is below 20%.',
 'Temizle':'Clear',
 'Titre':'Titre',
 'Transdüke hücre (TU)':'Transduced cells (TU)',
 'Transdükte edilecek hücre':'Cells to transduce',
 'Virüs hacmi':'Virus volume',
 'adsız plaka':'untitled plate',
 'aç':'open',
 'aşağı yay':'fill down',
 'boş bırakıp Ata = temizle':'leave empty and press Assign to clear',
 'eşleşmedi':'did not match',
 'hacim hesapla':'compute volume',
 'kuyu atanmış':'wells assigned',
 'kuyu boşaltıldı':'wells cleared',
 'kuyu eşleşti':'wells matched',
 'kuyu seçili':'wells selected',
 'kuyuya atandı':'wells assigned',
 'qPCR tablosunda kuyu sütunu yok':'The qPCR table has no well column',
 'qPCR tablosundaki kuyulara uygula':'Apply to the wells in the qPCR table',
 'sağa yay':'fill right',
 'seçimi bırak':'clear selection',
 'titre hesapla':'compute titre',
 'Önce kuyu seçin':'Select wells first',
 'Önce qPCR tablosunu okuyun':'Read the qPCR table first',
 'Örnek adı':'Sample name',
 'Örnek harita':'Sample map',
 'örnek plaka':'sample plate',

 'Bu tüpte gerçek bir pozitif popülasyon yok':'This tube has no real positive population',

 'Aynı kanal iki kez birincil seçilmiş: ':'The same channel is set as primary twice: ',
 'Açık dosyaya uygula':'Apply to the open file',
 'Bir kanal diğerine %90\'dan fazla taşıyor. Bu genelde yanlış birincil kanal seçimi ya da aynı boyanın iki tüpte bulunması demektir.':'One channel spills more than 90% into another. That usually means the wrong primary channel was chosen, or the same dye is in two tubes.',
 'Bu dosyada spillover matrisi yok.':'This file carries no spillover matrix.',
 'En az iki tek-boyalı kontrol gerekir.':'At least two single-stain controls are needed.',
 'Her boya için yalnız o boyayı taşıyan bir tüp çekin. Her dosyada o kanalın hem negatif hem pozitif hücresi olsun — katsayı ikisinin farkından çıkıyor.':'Acquire one tube per dye carrying only that dye. Each file needs both negative and positive cells in that channel — the coefficient comes from the difference between them.',
 'Kanal adları veri dosyasıyla uyuşmuyor':'Channel names do not match the data file',
 'Kompanzasyon matrisi kur':'Build a compensation matrix',
 'Pozitif ile negatif arasında fark yok':'No difference between positive and negative',
 'Pozitif popülasyon çok küçük':'The positive population is too small',
 'Spillover matrisi':'Spillover matrix',
 'Tek-boyalı kontrollerden matris kur':'Build a matrix from single-stain controls',
 'boyasız':'unstained',
 'bu tüpte negatif popülasyon yok, boyasız kontrol taban alındı':'no negative population in this tube, the unstained control was used as the baseline',
 'katsayı oynak olur':'the coefficient will be unstable',
 'pozitif olay az':'few positive events',
 'satır = veren kanal':'row = spilling channel',
 'Önce bir veri dosyası açın':'Open a data file first',
 'İsteğe bağlı: boyasız kontrol. Bir tüpte negatif popülasyon yoksa taban olarak kullanılır.':'Optional: an unstained control. Used as the baseline when a tube has no negative population.',

 'Cihazın Ct tablosunu buraya yapıştırın. Sample / Target / Ct sütunları olsun; CSV, TSV ya da sekmeyle ayrılmış olabilir.':'Paste your instrument\'s Ct table here. It needs Sample / Target / Ct columns; CSV, TSV or tab-separated all work.',
 'Ct (ya da Cq) sütunu bulunamadı. Başlık satırı tabloda olmalı.':'No Ct (or Cq) column found. The header row has to be part of the table.',
 'Ct 35 üstü, güvenilmez':'Ct above 35, unreliable',
 'En az bir başlık satırı ve bir veri satırı gerekir.':'At least a header row and one data row are needed.',
 'Grafik için önce seçimleri tamamlayın':'Complete the selections to see the chart',
 'Hedef gen sütunu bulunamadı (Target / Gene / Hedef).':'No target gene column found (Target / Gene).',
 'Her hedef için standart eğriden hesapladığınız verimi girin (2 = %100). Boş bırakılan 2 sayılır.':'Enter the efficiency you computed from a standard curve for each target (2 = 100%). Anything left blank counts as 2.',
 'Hesaplanacak hedef kalmadı — tüm genleri referans seçmiş olabilirsiniz.':'No target left to compute — you may have selected every gene as a reference.',
 'Kalibratör':'Calibrator',
 'Kalibratör örnek (kat değişimi buna göre)':'Calibrator sample (fold change is relative to this)',
 'Kalibratör örnek seçin.':'Choose a calibrator sample.',
 'Kalibratörde ölçüm yok: ':'No measurement in the calibrator: ',
 'NTC gibi görünüyor':'looks like an NTC',
 'NTC\'de sinyal var, bulaşma olabilir':'Signal in the NTC, possible contamination',
 'Pfaffl (verim düzeltmeli)':'Pfaffl (efficiency corrected)',
 'Primer verimini hesaba kat (Pfaffl)':'Account for primer efficiency (Pfaffl)',
 'Referans':'Reference',
 'Referans (housekeeping) gen':'Reference (housekeeping) gene',
 'Referans gen seçin.':'Choose a reference gene.',
 'Referans gen ve kalibratör seçin.':'Choose a reference gene and a calibrator.',
 'Referans gen örnekler arasında oynuyor':'Reference gene varies between samples',
 'Tabloyu oku':'Read the table',
 'Tek tekrar, hata hesaplanamaz':'Single replicate, no error can be computed',
 'Tekrarlar arası SS yüksek':'High SD between replicates',
 'Uyarılar':'Warnings',
 'Veri satırı okunamadı.':'No data rows could be read.',
 'kalibratör':'calibrator',
 'kat değişimi':'fold change',
 'uyarı daha':'more warnings',
 'ÖRNEK VERİ — uygulamanın ürettiği sentetik tablo, gerçek ölçüm değil.':'SAMPLE DATA — a synthetic table the app generated, not a real measurement.',
 'Örnek adı sütunu bulunamadı (Sample / Örnek).':'No sample name column found (Sample).',
 'Örnek veri':'Sample data',
 'çoğalma yok':'no amplification',
 'örnek':'samples',
 'ΔΔCt (verim 2 kabul edildi)':'ΔΔCt (efficiency assumed to be 2)',
 '— seçin —':'— choose —',

 'Aşağıdakiler Claude\'un değerlendirmesidir, laboratuvar kaydının parçası değildir. Protokolü değiştirmeden önce kendiniz tartın.':'What follows is Claude\'s assessment, not part of the lab record. Weigh it yourself before changing the protocol.',
 'Claude\'ın değerlendirmesi, laboratuvar kaydının parçası değil.':'Claude\'s assessment, not part of the lab record.',
 'Literatür notu':'Literature note',

 'Bu dosyada spillover matrisi yok, kompanzasyon uygulanamaz.':'This file carries no spillover matrix, so compensation cannot be applied.',
 'Kompanzasyon nedir?':'What is compensation?',
 'Nasıl çalışır?':'How does this work?',
 'Neden?':'Why?',

 'Sekmeye uygun örnek görüntü üretilir: koloni plakası, agaroz jel ya da floresan + toplam kanal çifti. Denemek ve ayarları görmek için.':'A sample image is generated to match the tab: a colony plate, an agarose gel, or a fluorescence plus total-channel pair. For trying things out and seeing what the settings do.',
 'ÖRNEK VERİ — uygulamanın ürettiği sentetik dosya, gerçek ölçüm değil.':'SAMPLE DATA — a synthetic file the app generated, not a real measurement.',
 'ÖRNEK VERİ — uygulamanın ürettiği sentetik görüntü, gerçek ölçüm değil.':'SAMPLE DATA — a synthetic image the app generated, not a real measurement.',
 'Örnek FCS dosyası yükle':'Load a sample FCS file',
 'Örnek dosya: 40.000 olay, FSC/SSC/FITC/PE, canlı ve ölü popülasyon, %32 GFP pozitif, FITC\'ten PE\'ye %18 taşma — kompanzasyonu da denemek için.':'Sample file: 40,000 events, FSC/SSC/FITC/PE, a live and a dead population, 32% GFP positive, 18% spillover from FITC into PE — so you can try compensation too.',
 'Örnek görüntü yükle':'Load a sample image',
 'örnek veri':'sample data',

 'histogram':'histogram',
 'nokta grafiği':'dot plot',

 '$PAR yok — kanal sayısı okunamadı.':'$PAR missing — channel count could not be read.',
 '$TOT yoktu; olay sayısı dosya boyundan hesaplandı.':'$TOT was missing; event count computed from file size.',
 'ASCII veri (DATATYPE=A) okunmuyor.':'ASCII data (DATATYPE=A) is not read.',
 'Bayta oturmayan bit genişliği okunmuyor.':'Bit widths that do not fall on byte boundaries are not read.',
 'Bilinmeyen DATATYPE: ':'Unknown DATATYPE: ',
 'Bu bir FCS dosyası değil.':'This is not an FCS file.',
 'Bu kapıda 300\'den az olay var; yüzde de ortanca da oynak olur.':'Fewer than 300 events in this gate; both the percentage and the median will be unstable.',
 'Deftere yaz':'Save to notebook',
 'Desteklenmeyen FCS sürümü: ':'Unsupported FCS version: ',
 'Dosya FCS olamayacak kadar kısa.':'File is too short to be FCS.',
 'Dosya telefonunuzdan çıkmaz; her şey cihazda hesaplanır.':'The file never leaves your phone; everything is computed on the device.',
 'Dosyada spillover matrisi var ama uygulanmadı. Kompanze edilmemiş kanallarda pozitiflik olduğundan yüksek çıkar.':'There is a spillover matrix in the file but it has not been applied. Positivity in uncompensated channels comes out higher than it is.',
 'Eksenler':'Axes',
 'Flow':'Flow',
 'Gate\'ler':'Gates',
 'Grafikte bir noktaya dokunun; orası dört kadrana bölünür.':'Tap a point on the plot; it is split into four quadrants there.',
 'Grafikte köşelere dokunun; en az üç köşeden sonra kapatın.':'Tap the vertices on the plot; close it after at least three.',
 'Kapat ve gate yap':'Close and make a gate',
 'Kompanzasyon':'Compensation',
 'Kompanzasyon uygulandı':'Compensation applied',
 'Kompanzasyonu uygula':'Apply compensation',
 'Köşe sayısı: ':'Vertices: ',
 'Sitometreden aldığınız .fcs dosyasını seçin. FCS 2.0, 3.0 ve 3.1, liste modu okunur.':'Choose the .fcs file from your cytometer. FCS 2.0, 3.0 and 3.1, list mode, are read.',
 'Spillover matrisi tersine çevrilemedi':'Spillover matrix could not be inverted',
 'Veri bölümü $TOT için kısa; okunabilen olay alındı.':'Data segment is short for $TOT; the readable events were taken.',
 'Veri bölümü boş.':'Data segment is empty.',
 'Yalnız liste modu (MODE=L) okunuyor; bu dosya: ':'Only list mode (MODE=L) is read; this file: ',
 'Yalnız çizimi seyreltir; yüzdeler hep tüm olaylardan hesaplanır.':'Thins the plot only; percentages are always computed from all events.',
 'asinh eş katsayısı':'asinh cofactor',
 'kadran':'quadrant',
 'kanal':'channels',
 'kapatmaya hazır':'ready to close',
 'kompanzasyon uygulanmadı':'compensation not applied',
 'kompanze':'compensated',
 'matris var, uygulanmadı':'matrix present, not applied',
 'matris yok':'no matrix',
 'olay':'events',
 'olay sayısı':'event count',
 'ort.':'mean',
 'ortanca':'median',
 'tüm olaylar':'all events',
 'tümü':'all',
 'tümünün':'of all',
 'uygulandı':'applied',
 'yok.':'missing.',
 'çizimde her N. olay':'every Nth event in the plot',
 'çokgen':'polygon',
 'üstünün':'of parent',

 'Bu bir yazılmış protokol değil: tek bir deney kaydından çıkarıldı. Sayılar o deneyde kullanıldığı gibi; kendi koşulunuza uyarlamadan önce kaydı açıp bağlamına bakın.':'This is not a written protocol: it was derived from a single experiment log. The numbers are as they were used in that run; open the log and read its context before adapting them to your own conditions.',
 'deney kaydından':'from an experiment log',

 'Brightfield\'da hücreler zeminle aynı parlaklıkta olduğu için yerel varyansa (doku) bakılır. Seyrek hücrede sayım iyi çalışır; konfluent katmanda nesneler birleşir — o durumda nesne sayısı yerine kaplanan alana bakın.':'In brightfield the cells are as bright as the background, so it looks at local variance (texture) instead. Counting works well on sparse cells; in a confluent layer the objects merge - there, compare covered area rather than object count.',
 'Görünüm':'View',
 'Hücreye denk gelmeyen':'Not on a cell',
 'Kaplanan alan':'Covered area',
 'Medyan nesne alanı':'Median object area',
 'Pozitif kanal':'Positive channel',
 'Pozitif nesnelerin beşte birinden fazlası toplam kanalda hücreye denk gelmiyor. Ya eşik çok düşük (gürültü sayılıyor) ya da iki görüntü hizalı değil.':'More than a fifth of the positive objects do not land on a cell in the total channel. Either the threshold is too low (noise is being counted) or the two images are not aligned.',
 'Toplam hücre kanalı':'Total-cell channel',
 'Toplam hücre kanalını da yüklerseniz pozitif hücre yüzdesi ve örtüşme hesaplanır.':'Load the total-cell channel too and it works out the percentage of positive cells and the overlap.',
 'Toplam kanal':'Total channel',
 'Toplam kanal konfluente yakın; nesneler birleştiği için hücre sayısı olduğundan az çıkar. Bu yoğunlukta oran yerine kaplanan alanı karşılaştırın.':'The total channel is close to confluent; objects merge, so the cell count comes out lower than it is. At this density compare covered area rather than a ratio.',
 'Toplam kanalla örtüşen':'Overlapping with the total channel',
 'Yeşil halka: toplam kanalda bir hücreye denk gelen pozitif nesne. Turuncu: denk gelmeyen. Mavi: toplam kanalın kendi nesneleri.':'Green ring: a positive object that lands on a cell in the total channel. Orange: one that does not. Blue: the total channel\'s own objects.',
 'brightfield':'brightfield',
 'brightfield / faz':'brightfield / phase',
 'en küçük hücre (piksel)':'smallest cell (pixels)',
 'floresan (DAPI)':'fluorescence (DAPI)',
 'kaplanan alan':'covered area',
 'konfluent':'confluent',
 'pozitif':'positive',
 'toplam kanal eşiği':'total channel threshold',
 'toplam kanalı kaldır':'remove the total channel',
 'Çekirdek boyası en güvenilir toplam kanaldır.':'A nuclear stain is the most reliable total channel.',
 'Örtüşen':'Overlapping',
 'Örtüşme':'Overlap',
 'örtüşme hesaplanamadı. Aynı alandan aynı büyütmede çekin.':'the overlap could not be computed. Image the same field at the same magnification.',
 'üst üste':'overlay',
 'İki görüntünün boyutu farklı':'The two images differ in size',

 'Bantların üzerine parmağınızla bir kutu çizin.':'Drag a box over the bands with your finger.',
 'Bu TIFF okunamadı':'This TIFF could not be read',
 'Bu görüntü doğrusal değil (telefon fotoğrafı / 8 bit JPEG). Çıkan oranları yayımlamayın; cihazın 16 bit TIFF\'ini okutun.':'This image is not linear (a phone photo or 8-bit JPEG). Do not publish the ratios it gives; load the imager\'s 16-bit TIFF instead.',
 'Deftere kaydet':'Save to the notebook',
 'Değerler, taban çizgisi çıkarıldıktan sonra şerit profilinin integralidir ve seçtiğiniz şeride bölünmüştür. Yükleme kontrolünüze bölmeyi unutmayın.':'The values are the integral of the lane profile after baseline subtraction, divided by the lane you picked. Do not forget to divide by your loading control.',
 'Elle düzeltme':'Manual correction',
 'Elle düzeltmeleri sıfırla':'Reset the manual corrections',
 'Floresan':'Fluorescence',
 'Fotoğraf çekin ya da dosya seçin. Cihazınızın kendi TIFF dosyasını da okuyabilir — nicel ölçüm için onu tercih edin.':'Take a photo or pick a file. It can also read your imager\'s own TIFF file - prefer that for quantitative work.',
 'Göreli yoğunluk':'Relative density',
 'Görüntü çözülemedi':'The image could not be decoded',
 'Görüntünün bir kısmı doygun — doygun bantların yoğunluğu olduğundan düşük çıkar.':'Part of the image is saturated - the density of saturated bands comes out lower than it is.',
 'Görüntüye dokunarak koloni ekleyebilir, işaretliye dokunarak çıkarabilirsiniz.':'Tap the image to add a colony, tap a marked one to drop it.',
 'Jel yoğunluğu':'Gel density',
 'Koloni sayımı':'Colony count',
 'Medyan koloni alanı':'Median colony area',
 'Medyandan 1,8 kat büyük bölgeler birleşik sayılıp alana bölündü; ×N etiketleri bunu gösterir.':'Regions more than 1.8x the median are treated as touching and divided by area; the xN labels show that.',
 'Nesne sayısı':'Object count',
 'Normalize edilecek şerit':'Lane to normalise to',
 'Otomatik':'Automatic',
 'Otomatik bulunan':'Found automatically',
 'Pozitif alan':'Positive area',
 'Pozitif hücre oranı':'Positive cells',
 'Sayım':'Count',
 'Sıkıştırmasız ya da LZW, 8/16 bit tek kanallı TIFF destekleniyor.':'Uncompressed or LZW, 8/16-bit single-channel TIFF is supported.',
 'Telefon fotoğrafına gamma, HDR ve otomatik pozlama uygulanır; piksel değeri ışık şiddetiyle doğrusal değildir. Sayım ve yüzde gibi oranlar buna dayanıklıdır, bant yoğunluğu değildir. Jel/blot nicelemesi için görüntüleme cihazının 16 bit TIFF\'ini okutun.':'A phone photo has gamma, HDR and auto-exposure applied; the pixel value is not linear in light intensity. Ratios such as counts and percentages tolerate that, band density does not. For gel or blot quantification, load the imager\'s 16-bit TIFF.',
 'Toplam hücre görüntüsü yüklendi':'Total-cell image loaded',
 'Toplam hücre kanalı (ör. DAPI) — isteğe bağlı':'Total-cell channel (e.g. DAPI) - optional',
 'Toplam hücre kanalını da yüklerseniz pozitif hücre yüzdesi hesaplanır.':'Load the total-cell channel too and it works out the percentage of positive cells.',
 'UYARI: doğrusal olmayan kaynak, yayımlamayın':'WARNING: non-linear source, do not publish',
 'Yüzde pozitiflik bir orandır ve doğrusal olmayan görüntüye nispeten dayanıklıdır; ortalama şiddet (MFI benzeri) değildir — onun için cihazın 16 bit dosyası gerekir.':'Per cent positive is a ratio and fairly robust on a non-linear image; mean intensity (the MFI equivalent) is not - that needs the instrument\'s 16-bit file.',
 'arka plan yarıçapı':'background radius',
 'açık zemin, koyu koloni':'dark colonies on light',
 'birleşikleri böl':'split touching',
 'bölge':'regions',
 'doygun':'saturated',
 'doygunluk':'saturation',
 'doğrusal':'linear',
 'doğrusal 16 bit kaynak':'linear 16-bit source',
 'doğrusal değil':'not linear',
 'elle':'manual',
 'en küçük boyut (piksel)':'smallest size (pixels)',
 'en küçük nesne (piksel)':'smallest object (pixels)',
 'eşik kaydırma':'threshold offset',
 'kaldır':'remove',
 'koyu bant, açık zemin':'dark bands on light',
 'kutuyu sil':'clear the box',
 'nesne':'objects',
 'okunuyor…':'reading...',
 /* CytExpert deney dosyası */
 'CytExpert deneyi':'CytExpert experiment',
 'Bu dosya deneyin ayarlarını tutar, olay verisini değil. Veri, aynı adlı klasördeki .fcs dosyalarındadır.':
   'This file holds the experiment settings, not the event data. The data is in the .fcs files in the folder of the same name.',
 'kanallar':'channels',
 'kompanzasyon':'compensation',
 'tanımlı değil (birim matris)':'not set (identity matrix)',
 'matris':'matrix',
 'uygula':'apply',
 'tüpler':'tubes',
 'Bu tüpleri açmak için yukarıdan klasördeki .fcs dosyalarını seçin; hepsini birden seçebilirsiniz.':
   'To open these tubes, choose the .fcs files from that folder above; you can select them all at once.',
 'Sitometreden aldığınız .fcs dosyasını seçin. FCS 2.0, 3.0 ve 3.1, liste modu okunur. Birden çok tüpü aynı anda seçebilirsiniz.':
   'Choose the .fcs file from your cytometer. FCS 2.0, 3.0 and 3.1, list mode, are read. You can select several tubes at once.',
 'Deney dosyası okunamadı: ':'Could not read the experiment file: ',
 'Önce bir .fcs tüpü açın':'Open a .fcs tube first',
 'Matris birim; uygulanacak bir şey yok':'The matrix is the identity; there is nothing to apply',
 'Matris kanallarla eşleşmedi':'The matrix did not match the channels',
 'Kompanzasyon uygulanamadı':'Compensation could not be applied',
 'Grafik':'Plot',
 'piksel':'pixels',
 'taban çizgisi penceresi':'baseline window',
 'İki görüntünün boyutu farklı; aynı alanı kapsadıklarından emin olun.':'The two images differ in size; make sure they cover the same field.',
 'Şerit sayısını ayarlayın; kutu eşit aralıklarla bölünür.':'Set the number of lanes; the box is split evenly.',
 'şerit':'lane',
 'şerit sayısı':'number of lanes',
 'şeritler dikey':'lanes vertical',
 'şeritler yatay':'lanes horizontal',
 'koloni / hücre':'colonies / cells',
 'jel yoğunluğu':'gel density',
 'floresan':'fluorescence',

 'AbuGoot Lab\'ın Benchling\'indeki "Protocols" projesi boş çıktı; protokoller ortak bir kütüphane yerine proje defterlerinin içinde duruyor. Hangi projelere bakmamı istersen söyle, oradan çıkarayım.':'AbuGoot Lab\'s "Protocols" project on Benchling came back empty; the protocols sit inside the project notebooks rather than in one shared library. Tell me which projects to look at and I will pull them out.',
 'Benchling\'de aç':'Open on Benchling',
 'Benchling\'de boş':'empty on Benchling',
 'Besiyeri':'Medium',
 'Bu kaydın özeti henüz çıkarılmadı. Adı ve bağlantısı burada; içeriğini istersen Benchling\'den okuyup buraya özetlerim.':'This entry has not been summarised yet. Its name and link are here; say the word and I will read it on Benchling and summarise it.',
 'Bu protokol Benchling\'de açılmış ama içi doldurulmamış — yalnızca şablon metni duruyor. Doldurduğunuzda buraya getirebilirim.':'This protocol exists on Benchling but was never filled in — only the template text is there. Once you fill it in I can bring it over.',
 'DNA':'DNA',
 'DNA / kuyu':'DNA per well',
 'DNA miksi':'DNA mix',
 'Dakika':'Minutes',
 'Ekim planı hesapla':'Work out a seeding plan',
 'Ekim yoğunluğu':'Seeding density',
 'Geçerli bir dakika girin':'Enter a valid number of minutes',
 'Hücre hattı':'Cell line',
 'Kap ve hücre hattını seçin; kuyu başına hücre, süspansiyondan alınacak hacim ve transfeksiyon miktarları çıksın.':'Pick the vessel and the cell line; it gives cells per well, the volume to take from the suspension and the transfection amounts.',
 'Kaç kuyu':'How many wells',
 'Ne zaman kullanacaksınız?':'When will you use them?',
 'PEI miksi':'PEI mix',
 'Süreyi gir':'Enter a duration',
 'Süspansiyon (hücre/mL)':'Suspension (cells/mL)',
 'Toplam DNA':'Total DNA',
 'Transfeksiyon (PEI, AKB Lab tablosu)':'Transfection (PEI, AKB Lab table)',
 'Uygula':'Apply',
 'Yoğunluklar tipik başlangıç değerleridir; kendi hattınızda bir kez doğrulayın.':'The densities are typical starting points; check them once in your own line.',
 'alana göre ölçeklendi':'scaled by area',
 'başka süre':'other duration',
 'devam':'resume',
 'duraklat':'pause',
 'duraklı':'paused',
 'hücre/cm²':'cells/cm²',
 'kabul edilip':'assumed, diluted so they reach the same density in',
 'kuyu':'well',
 'saatte aynı yoğunluğa gelecek şekilde seyreltildi.':'hours.',
 'süreyi gir':'set duration',
 'süspansiyon':'suspension',
 'toplam':'total',
 'yalnız bağlantı':'link only',
 'İki miks ayrı hazırlanıp DNA miksi PEI miksinin üzerine eklenir, 20 dk oda sıcaklığında bekletilir, damla damla verilir. 16 saat sonra besiyeri değiştirilir. Kaynak: AKB Lab Benchling "Transfection" protokolü.':'Prepare the two mixes separately, add the DNA mix onto the PEI mix, leave 20 min at room temperature, then add dropwise. Change the medium after 16 h. Source: the AKB Lab Benchling "Transfection" protocol.',
 'İkilenme süresi':'Doubling time',

 'İndirildi':'Downloaded',
 'İndirme bu ortamda çalışmıyor — içerik panoya kopyalandı':'Downloading does not work here — the content was copied to the clipboard',
 'Dosya':'File',
 'Bu ortamda indirme çalışmıyor. Metni buradan seçip kopyalayabilirsiniz.':'Downloading does not work in this environment. You can select and copy the text here.',

 'DNA + CaCl₂ hacmi':'DNA + CaCl₂ volume',
 'karışımda':'in the mix',

 '1 µM için':'For 1 µM',
 '2 µL/µg DNA':'2 µL per µg DNA',
 'Ad':'Name',
 'Ada ihtiyacım var':'I need a name',
 'Adım ekle':'Add a step',
 'Adımlar':'Steps',
 'Adımlara ayır':'Split into steps',
 'Agaroz':'Agarose',
 'Agaroz tartısı':'Agarose to weigh',
 'Alan oranına göre 6 kuyudan ölçeklendi. Lipofectamine ve PEI oranları üreticinin genel önerisidir; hücre hattına göre 1:2–1:4 aralığında optimize edin.':'Scaled from a 6-well by surface area. The Lipofectamine and PEI ratios are the manufacturer\'s general recommendation; optimise between 1:2 and 1:4 for your own cell line.',
 'Alarm yalnız uygulama açıkken güvenilir. Telefon kilitliyken ya da başka uygulamadayken çalmayabilir — uzun adımlar için telefonun kendi zamanlayıcısını da kurun. Geri döndüğünüzde kalan süre doğru görünür.':'The alarm is only reliable while the app is open. It may not sound with the phone locked or another app in front — for long steps also set the phone\'s own timer. The remaining time is correct when you come back.',
 'Anahtar koşullar':'Key conditions',
 'Aralığınız bu yüzdenin dışına taşıyor; uçtaki bantlar iyi ayrışmayabilir.':'Your range runs outside this percentage; the bands at the ends may not resolve well.',
 'Ayarlar':'Settings',
 'Ayrılan yer':'Allocated space',
 'Ayırmak istediğiniz aralığı girin, uygun agaroz yüzdesini ve reçeteyi versin.':'Enter the range you want to separate and it gives the agarose percentage and the recipe.',
 'Bakteri kültürü':'Bacterial culture',
 'Bağlantı':'Link',
 'Başlık':'Title',
 'Benimkiler':'Mine',
 'Besiyeri hacmi (mL)':'Medium volume (mL)',
 'Besiyerine eklenecek stok hacmi. Stok derişimleri yaygın kullanılan değerlerdir.':'Stock volume to add to the medium. The stock concentrations are the usual ones.',
 'Birim':'Unit',
 'Bitir ve deftere yaz':'Finish and write to the notebook',
 'Boya':'Dye',
 'Boş kayıt kaydedilmez':'An empty entry is not saved',
 'Bu aralığı tek jelde ayırmak zor — iki ayrı jel ya da gradyan düşünün.':'This range is hard to resolve on one gel — consider two gels or a gradient.',
 'Bu bir Lab Studio yedeği değil':'This is not a Lab Studio backup',
 'Bu bir kişisel tezgâh defteri; patent ya da denetim için geçerli bir elektronik defter (ELN) değil. Kurumunuzun defteri yerine geçmez.':'This is a personal bench notebook, not an electronic lab notebook (ELN) valid for patent or audit purposes. It does not replace your institution\'s notebook.',
 'Bu gömülü bir protokol. Silerseniz uygulama bir sonraki açılışta özgün hâlini geri koyar.':'This is a built-in protocol. If you delete it, the app restores the original on the next start.',
 'Bu gömülü protokolün metni şimdilik yalnızca Türkçe.':'The text of this built-in protocol is in Turkish only for now.',
 'Bu rotorda':'On this rotor',
 'Bu sayılar hafızadan yazıldı. El kitabından bir kez karşılaştırın, sonra aşağıdaki düğmeyle işaretleyin.':'These numbers were written from memory. Check them once against the manual, then mark it with the button below.',
 'Bu çalıştırmanın notu':'Note for this run',
 'Cihaz etiketlerindeki yarıçap genelde r-max; r-av kullanırsanız sonuç daha düşük çıkar.':'The radius on instrument labels is usually r-max; with r-av the result comes out lower.',
 'C₂, C₁\'den küçük olmalı.':'C₂ must be smaller than C₁.',
 'Defter boş. Bir protokolü çalıştırdığınızda da buraya kayıt düşer.':'The notebook is empty. Running a protocol also drops an entry here.',
 'Defter kaydı':'Notebook entry',
 'Deftere yazıldı':'Written to the notebook',
 'Depolama kalıcılığı':'Storage persistence',
 'Derişim':'Concentration',
 'Dil':'Language',
 'Dizi (isteğe bağlı)':'Sequence (optional)',
 'Diziyi yapıştırırsanız tam bileşimden hesaplanır; boş bırakırsanız ortalama baz kütlesi kullanılır.':'Paste the sequence and it is computed from the actual composition; leave it empty and an average base mass is used.',
 'Diğer':'Other',
 'Dosya okunamadı':'The file could not be read',
 'Dosyadan geri yükle':'Restore from a file',
 'Doğrulama işaretini kaldır':'Remove the verified mark',
 'Düzenle':'Edit',
 'Düzenlenecek protokol yok.':'There is no protocol to edit.',
 'Dışa aktarıldı':'Exported',
 'El kitabıyla karşılaştırdım':'I checked it against the manual',
 'En az bir adım yazın':'Write at least one step',
 'En büyük bant (bp)':'Largest band (bp)',
 'En büyük bant en küçükten büyük olmalı.':'The largest band must be bigger than the smallest.',
 'En küçük bant (bp)':'Smallest band (bp)',
 'Eşleşen kayıt yok.':'No matching entry.',
 'Eşleşen kit yok.':'No matching kit.',
 'Eşleşen protokol yok.':'No matching protocol.',
 'FCS dosyası okuma':'Reading FCS files',
 'Floresan pozitiflik':'Fluorescence positivity',
 'Flow sitometri':'Flow cytometry',
 'Fotoğraf':'Photo',
 'Fotoğrafı kaldır':'Remove the photo',
 'Geri yükleme kısmen başarısız':'The restore partly failed',
 'Geri yükleme mevcut kayıtların üzerine yazmaz, aynı kimlikli kayıtları günceller ve yenilerini ekler.':'Restoring does not wipe what is there: entries with the same id are updated and new ones are added.',
 'Görüntü':'Imaging',
 'Görüntü okunamadı':'The image could not be read',
 'Hacim (mL)':'Volume (mL)',
 'Hacim (µL)':'Volume (µL)',
 'Hakkında':'About',
 'Henüz kendi protokolünüz yok. Aşağıdan ekleyebilirsiniz.':'You have no protocols of your own yet. You can add one below.',
 'Hepsi suyla tamamlanır. Reçeteler standart laboratuvar tarifleridir.':'All are topped up with water. The recipes are standard laboratory ones.',
 'Her adımda':'At each step',
 'Her şeyi dosyaya aktar':'Export everything to a file',
 'Herhangi bir reaktif için molarite ↔ kütle. MA = molekül ağırlığı (g/mol).':'Molarity ↔ mass for any reagent. MW = molecular weight (g/mol).',
 'IndexedDB açılmadı, localStorage kullanılıyor — yer sınırlı':'IndexedDB did not open; localStorage is in use — space is limited',
 'Jel hacmi (mL)':'Gel volume (mL)',
 'Jel ve WB dansitometrisi':'Gel and Western densitometry',
 'Kalsiyum fosfat':'Calcium phosphate',
 'Kap':'Vessel',
 'Kap büyüklüğüne göre DNA ve reaktif miktarı. Oranlar üreticinin yaygın kullanılan değerleridir; kendi hücre hattınızda optimize edin.':'DNA and reagent amounts by vessel size. The ratios are the manufacturer\'s usual ones; optimise them in your own cell line.',
 'Katalog no':'Catalogue no',
 'Kategori':'Category',
 'Kaydedildi':'Saved',
 'Kaydedilemedi — yer dolmuş olabilir':'Could not save — storage may be full',
 'Kaydet':'Save',
 'Kaynak':'Source',
 'Kaynak adı':'Source name',
 'Kaynakça':'References',
 'Kayıt bulunamadı.':'Entry not found.',
 'Kayıt yok.':'No entry.',
 'Kayıtlı':'Stored',
 'Kendi notunuz':'Your own note',
 'Kit bulunamadı.':'Kit not found.',
 'Kitler':'Kits',
 'Koloni ve hücre sayımı':'Colony and cell counting',
 'Kopya sayısı':'Copy number',
 'Kopyala':'Duplicate',
 'Kopyalanamadı':'Could not copy',
 'Kuyu başına':'Per well',
 'Kuyu sayısı':'Number of wells',
 'Kültürdeki toplam':'Total in the culture',
 'Kütle (ng)':'Mass (ng)',
 'Lab asistanı':'Lab assistant',
 'Lisans':'Licence',
 'MA (g/mol)':'MW (g/mol)',
 'Madde miktarı':'Amount of substance',
 'Malzeme':'Materials',
 'Malzeme (her satıra bir tane)':'Materials (one per line)',
 'Markdown olarak kopyala':'Copy as Markdown',
 'Memeli hücre ekimi':'Mammalian cell seeding',
 'Memeli seçim derişimleri hücre hattına göre çok değişir — her yeni hat için öldürme eğrisi çıkarın.':'Mammalian selection concentrations vary a lot by cell line — run a kill curve for each new line.',
 'Metin':'Text',
 'Metin boş':'The text is empty',
 'Metinden içe aktar':'Import from text',
 'Molekül ağırlığı':'Molecular weight',
 'Nereden aldığınızı yazın ki sonra güvenip güvenmeyeceğinizi bilesiniz.':'Write where you got it from, so that later you know whether to trust it.',
 'Nokta grafiği ve gating':'Dot plots and gating',
 'Notu kaydet':'Save the note',
 'Numaralı ya da tireli bir adım listesi yapıştırın. Satırdaki süreleri (10 dk, 1 saat, 30 s) ve sıcaklıkları (37 °C) kendisi yakalar. Sonra düzenleme ekranı açılır.':'Paste a numbered or dashed list of steps. It picks up the durations (10 min, 1 hour, 30 s) and temperatures (37 °C) in each line. The editor opens afterwards.',
 'OD₆₀₀ 1,0 ≈ 8×10⁸ E. coli/mL kabulüyle. Suş, cihaz ve küvet yoluna göre değişir ve ancak OD 0,6–0,8\'e kadar doğrusaldır — kendi cihazınızla bir kere kalibre edin.':'Assuming OD₆₀₀ 1.0 ≈ 8×10⁸ E. coli/mL. This varies with strain, instrument and cuvette path, and is only linear up to about OD 0.6–0.8 — calibrate once on your own instrument.',
 'Olmadı':'That didn\'t work',
 'Ortalama 617,96 Da/bp (serbest asit), uçlar için +36 Da. NEB gibi hesaplayıcılar sodyum tuzu için 650 Da/bp alır; sonuçlar ~%5 ayrışır.':'617.96 Da/bp on average (free acid), +36 Da for the ends. Calculators such as NEB\'s use 650 Da/bp for the sodium salt; results differ by about 5%.',
 'Popülasyon yüzdeleri':'Population percentages',
 'Protokol bulunamadı.':'Protocol not found.',
 'Protokoller':'Protocols',
 'Resmî el kitabı':'Official manual',
 'Rotor yarıçapı (cm)':'Rotor radius (cm)',
 'Safari, 7 gün açılmayan sitenin verisini silebiliyor. Ana ekrana eklerseniz bu sayaç fiilen dolmaz; yine de düzenli dışa aktarın.':'Safari can delete the data of a site not opened for 7 days. Adding it to the Home Screen means that counter effectively never fills; export regularly anyway.',
 'Seri adım sayısı':'Serial steps',
 'Serumsuz besiyeri':'Serum-free medium',
 'Seyreltme katı':'Dilution factor',
 'Sil':'Delete',
 'Silindi':'Deleted',
 'Silinsin mi?':'Delete this?',
 'Sonra devam et':'Continue later',
 'Stoktan al':'Take from the stock',
 'Süre doldu':'Time is up',
 'Süspansiyon (hücre/mL — hemositometreden)':'Suspension (cells/mL — from the haemocytometer)',
 'Süspansiyondan al':'Take from the suspension',
 'Tarayıcı bu bilgiyi vermiyor. Düzenli dışa aktarın.':'The browser does not report this. Export regularly.',
 'Tarayıcı bu uygulamanın verisini kendiliğinden silmeyeceğini bildirdi.':'The browser reported that it will not delete this app\'s data on its own.',
 'Tartılacak':'Weigh out',
 'Tek cümlelik açıklama':'One-line description',
 'Lab Studio, DNA Studio\'nun kardeş uygulaması. Veriler yalnızca bu cihazda, tarayıcının deposunda durur; hiçbir yere gönderilmez. Düzenli olarak dışa aktarın.':'Lab Studio is DNA Studio\'s sibling app. The data lives only on this device, in the browser\'s storage; it is sent nowhere. Export it regularly.',
 'Toplam (%10 fazlasıyla)':'Total (with 10% extra)',
 'Toplam madde':'Total substance',
 'Tüp':'Tube',
 'Uzunluk (bp)':'Length (bp)',
 'Uzunluk (nt)':'Length (nt)',
 'Vazgeç':'Cancel',
 'Veri':'Data',
 'Yaklaşık yoğunluk':'Approximate density',
 'Yapım aşamasında.':'Under construction.',
 'Yaygın tamponların reçeteleri. Hacmi girin, miktarlar ölçeklensin.':'Recipes for common buffers. Enter the volume and the amounts scale.',
 'Yeni kayıt':'New entry',
 'Yeni protokol':'New protocol',
 'Yeni protokol yaz':'Write a new protocol',
 'Yoğunluk (hücre/cm²)':'Density (cells/cm²)',
 'adım':'steps',
 'adım tamamlandı':'steps completed',
 'ara — ad, malzeme, adım':'search — name, materials, steps',
 'ayrım aralığı':'resolving range',
 'bakteri':'bacteria',
 'bakılıyor…':'checking…',
 'başlangıç':'started',
 'başlat':'start',
 'başlıksız':'untitled',
 'bekleme':'waiting',
 'belirtilmemiş':'not stated',
 'birimler kendi aralarında tutarlı olsun.':'keep the units consistent with each other.',
 'damla damla, hava kabarcıklı':'dropwise, while bubbling air through',
 'defter kaydı':'notebook entries',
 'defterde ara':'search the notebook',
 'dk':'min',
 'doğruladım':'verified',
 'doğrulandı':'verified',
 'doğrulanmadı':'not verified',
 'durdur':'stop',
 'favoride':'in favourites',
 'favoriye':'add to favourites',
 'gerekir':'needed',
 'hedef':'target',
 'hepsi':'all',
 'hücre':'cells',
 'hücre/mL':'cells/mL',
 'içe aktarılan protokol':'imported protocol',
 'içinde':'in',
 'jel kalıba dökülmeden önce, 50–60 °C\'de ekleyin':'add at 50–60 °C, before pouring the gel',
 'kalıcı':'persistent',
 'kalıcı değil':'not persistent',
 'kayıt geri yüklendi':'entries restored',
 'kit':'kits',
 'kopya':'copy',
 'kopyalandı':'copied',
 'kullanılan':'used',
 'lineer':'linear',
 'memeli':'mammalian',
 'mikrosantrifüj, tipik':'microcentrifuge, typical',
 'oligo (ssDNA)':'oligo (ssDNA)',
 'protokol':'protocols',
 'protokol çalıştırması':'protocol run',
 'sa':'h',
 'seyreltici':'diluent',
 'sn':'s',
 'son':'final',
 'son doğrulama':'last verified',
 'son hacim':'final volume',
 'stok':'stock',
 'süre':'duration',
 'süre (dk)':'duration (min)',
 'süre doldu':'time is up',
 'sıcaklık (°C)':'temperature (°C)',
 'temizle':'clear',
 'tüp':'tube',
 'yapıştırılan metin':'pasted text',
 'yükleniyor…':'loading…',
 'Çalıştır':'Run',
 'Çalıştırılacak protokol yok.':'No protocol to run.',
 'Üretici':'Manufacturer',
 'Üzerine ekle':'Add on top',
 'çalıştırma':'runs',
 'çift iplik':'double-stranded',
 'önceki tüpten':'from the previous tube',
 'İndirilemedi':'Could not download',
};
function T(s){ return LANG==='en'?(EN[s]!==undefined?EN[s]:s):s; }
function setLang(l){
  LANG=l; try{localStorage.setItem('tezgah:lang',l);}catch(e){}
  document.documentElement.lang=l; renderAll(); closeSheet();
}

/* ---------------- küçük yardımcılar ---------------- */
function esc(s){return String(s==null?'':s).replace(/&/g,'&amp;').replace(/</g,'&lt;')
  .replace(/>/g,'&gt;').replace(/"/g,'&quot;');}
function num(n){return Number(n).toLocaleString(LANG==='en'?'en-US':'tr');}
function trunc(s,n){s=String(s==null?'':s);return s.length>n?s.slice(0,n-1)+'…':s;}
function $(id){return document.getElementById(id);}
function gv(id){var e=$(id);return e?parseFloat(e.value)||0:0;}
function kvr(k,v,b){return '<div class="kv"><span class="k">'+k+'</span><span class="v">'+
  (b?'<b>'+v+'</b>':v)+'</span></div>';}
function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,8);}
function toast(msg){
  var t=$('toast'); if(!t)return;
  t.textContent=msg; t.classList.add('on');
  clearTimeout(toast._t); toast._t=setTimeout(function(){t.classList.remove('on');},2200);
}
function copy(txt,btn,okmsg){
  if(!navigator.clipboard){ toast(T('Kopyalanamadı')); return; }
  navigator.clipboard.writeText(txt).then(function(){
    if(btn){ var o=btn.textContent; btn.textContent=okmsg||T('kopyalandı');
      setTimeout(function(){btn.textContent=o;},1400); }
    else toast(okmsg||T('kopyalandı'));
  },function(){ toast(T('Kopyalanamadı')); });
}
/* Dosya kaydetme. Artifact görüntüleyicide normal indirme bağlantısı çalışmaz,
   platformun downloads yeteneği gerekir. Yoksa panoya kopyalamaya düşeriz —
   dışa aktarma sessizce kaybolmasın. */
var DL=null, DLTRIED=false;
function dlReady(){
  if(DLTRIED) return Promise.resolve(DL);
  DLTRIED=true;
  if(!(window.claude&&window.claude.use)) return Promise.resolve(null);
  return window.claude.use('downloads').then(function(d){ DL=d; return d; },
                                            function(){ return null; });
}
function dlText(txt,fn,mime){
  dlReady().then(function(d){
    if(d&&d.save){
      d.save({filename:fn,data:txt}).then(function(){ toast(T('İndirildi')+': '+fn); },
        function(){ dlFallback(txt,fn,mime); });
      return;
    }
    dlFallback(txt,fn,mime);
  });
}
function dlFallback(txt,fn,mime){
  /* eski yol: bazı ortamlarda çalışır */
  var worked=false;
  try{
    var b=new Blob([txt],{type:mime||'text/plain'}), u=URL.createObjectURL(b);
    var a=document.createElement('a'); a.href=u; a.download=fn;
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    setTimeout(function(){URL.revokeObjectURL(u);},2000);
    worked=true;
  }catch(e){}
  /* indirme güvenilir değil: metni panoya koy ve kullanıcıya söyle */
  if(navigator.clipboard) navigator.clipboard.writeText(txt).then(function(){
    toast(T('İndirme bu ortamda çalışmıyor — içerik panoya kopyalandı'));
  },function(){ if(!worked) showRawText(txt,fn); });
  else if(!worked) showRawText(txt,fn);
}
function showRawText(txt,fn){
  navTo('showRawText',[]);
  openSheet('<h2>'+T('Dosya')+': '+esc(fn)+'</h2>'+
    '<div class="note">'+T('Bu ortamda indirme çalışmıyor. Metni buradan seçip kopyalayabilirsiniz.')+'</div>'+
    '<textarea class="inp" style="height:300px" readonly>'+esc(txt)+'</textarea>');
}
function fmtDur(s){
  s=Math.round(s);
  if(s<60) return s+' '+T('sn');
  var m=Math.floor(s/60), r=s%60;
  if(m<60) return m+' '+T('dk')+(r?' '+r+' '+T('sn'):'');
  var h=Math.floor(m/60); m=m%60;
  return h+' '+T('sa')+(m?' '+m+' '+T('dk'):'');
}
function fmtClock(s){
  s=Math.max(0,Math.round(s));
  var m=Math.floor(s/60), r=s%60;
  return m+':'+(r<10?'0':'')+r;
}
function dateStr(ms){
  var d=new Date(ms||Date.now());
  return d.toLocaleDateString(LANG==='en'?'en-GB':'tr-TR');
}

/* ==================================================================
   DEPOLAMA
   IndexedDB; açılmazsa localStorage'a düşer. Koleksiyon başına bir
   object store, anahtar 'id'. Safari 7 günden uzun dokunulmayan
   sitenin verisini siliyor, o yüzden kalıcılık istiyoruz ve dışa
   aktarmayı sürekli hatırlatıyoruz.
   ================================================================== */
var COLLS=['protocols','notes','runs','kits','settings','plates'];
var DBH=null, DBFAIL=false;
function dbOpen(){
  return new Promise(function(res){
    if(DBH) return res(DBH);
    if(DBFAIL||!window.indexedDB) return res(null);
    var rq;
    try{ rq=indexedDB.open('tezgah',2); }catch(e){ DBFAIL=true; return res(null); }
    rq.onupgradeneeded=function(e){
      var db=e.target.result;
      for(var i=0;i<COLLS.length;i++)
        if(!db.objectStoreNames.contains(COLLS[i]))
          db.createObjectStore(COLLS[i],{keyPath:'id'});
    };
    rq.onsuccess=function(e){ DBH=e.target.result; res(DBH); };
    rq.onerror=function(){ DBFAIL=true; res(null); };
    rq.onblocked=function(){ DBFAIL=true; res(null); };
  });
}
function lsKey(c){ return 'tezgah:'+c; }
function lsAll(c){
  try{ return JSON.parse(localStorage.getItem(lsKey(c))||'[]'); }catch(e){ return []; }
}
function lsWrite(c,arr){
  try{ localStorage.setItem(lsKey(c),JSON.stringify(arr)); return true; }
  catch(e){ return false; }
}
var Store={
  all:function(c){
    return dbOpen().then(function(db){
      if(!db) return lsAll(c);
      return new Promise(function(res){
        try{
          var t=db.transaction(c,'readonly').objectStore(c).getAll();
          t.onsuccess=function(){ res(t.result||[]); };
          t.onerror=function(){ res(lsAll(c)); };
        }catch(e){ res(lsAll(c)); }
      });
    });
  },
  put:function(c,obj){
    if(!obj.id) obj.id=uid();
    obj.mtime=Date.now();
    return dbOpen().then(function(db){
      if(!db){ var a=lsAll(c).filter(function(x){return x.id!==obj.id;});
               a.push(obj); return lsWrite(c,a)?obj:Promise.reject(new Error('quota')); }
      return new Promise(function(res,rej){
        try{
          var r=db.transaction(c,'readwrite').objectStore(c).put(obj);
          r.onsuccess=function(){ res(obj); };
          r.onerror=function(){ rej(r.error||new Error('put')); };
        }catch(e){ rej(e); }
      });
    });
  },
  del:function(c,id){
    return dbOpen().then(function(db){
      if(!db) return lsWrite(c,lsAll(c).filter(function(x){return x.id!==id;}));
      return new Promise(function(res){
        try{
          var r=db.transaction(c,'readwrite').objectStore(c).delete(id);
          r.onsuccess=function(){res(1);}; r.onerror=function(){res(0);};
        }catch(e){ res(0); }
      });
    });
  },
  get:function(c,id){
    return Store.all(c).then(function(a){
      for(var i=0;i<a.length;i++) if(a[i].id===id) return a[i];
      return null;
    });
  }
};
/* kalıcı depolama izni — ilk dokunuşta iste */
var PERSIST={asked:false, granted:null, quota:null, usage:null};
function askPersist(){
  if(PERSIST.asked||!navigator.storage) return;
  PERSIST.asked=true;
  if(navigator.storage.persisted)
    navigator.storage.persisted().then(function(p){
      PERSIST.granted=p;
      if(!p&&navigator.storage.persist)
        navigator.storage.persist().then(function(g){ PERSIST.granted=g; });
    });
  if(navigator.storage.estimate)
    navigator.storage.estimate().then(function(e){
      PERSIST.quota=e.quota; PERSIST.usage=e.usage;
    });
}

/* ==================================================================
   SEKMELER, SAYFA VE GEZİNME
   ================================================================== */
var TABS=[['proto','Protokoller','📋'],['calc','Hesap','🧮'],['note','Defter','📓'],
          ['img','Görüntü','🔬'],['flow','Analiz','📊']];
var TAB='proto';
function renderNav(){
  $('nav').innerHTML=TABS.map(function(t){
    return '<button class="'+(TAB===t[0]?'on':'')+'" onclick="setTab(\''+t[0]+'\')">'+
           '<span class="gl">'+t[2]+'</span>'+T(t[1])+'</button>';
  }).join('');
}
function setTab(t){
  TAB=t; renderNav();
  for(var i=0;i<TABS.length;i++){
    var p=$('p-'+TABS[i][0]); if(p) p.classList.toggle('on',TABS[i][0]===t);
  }
  renderPane(t);
  try{localStorage.setItem('tezgah:tab',t);}catch(e){}
}
function renderPane(t){
  if(t==='proto') renderProto();
  else if(t==='calc') renderCalc();
  else if(t==='note') renderNotes();
  else if(t==='img') renderImg();
  else if(t==='flow') renderAna();
}
function renderAll(){
  renderNav(); setTab(TAB);
  $('hsub').textContent=T('Lab asistanı');
}

/* ---------------- alt sayfa (sheet) ve geri yığını ---------------- */
var NAVST=[], NAV_CUR=null;
function navTo(fn,args){
  if(NAV_CUR) NAVST.push(NAV_CUR);
  NAV_CUR={f:fn,a:args||[]};
  syncBack();
}
function navReset(){ NAVST=[]; NAV_CUR=null; syncBack(); }
function navBack(){
  if(!NAVST.length){ closeSheet(); return; }
  var p=NAVST.pop(); NAV_CUR=null;
  var fn=window[p.f];
  if(typeof fn==='function'){ NAV_CUR=null; fn.apply(null,p.a); }
  else closeSheet();
}
function syncBack(){
  var b=$('sheetback'), s=$('sheet'), bd=$('sheetbody');
  var on=NAVST.length>0;
  if(b) b.style.visibility=on?'visible':'hidden';
  if(s) s.classList.toggle('hasback',on);
  if(bd) bd.classList.toggle('hasback',on);
}
function openSheet(html){
  var b=$('sheetbody'); b.innerHTML=html; b.scrollTop=0;
  $('sheet').classList.add('on');
  syncBack(); askPersist();
}
function closeSheet(){ $('sheet').classList.remove('on'); navReset(); }
function sheetError(msg){ openSheet('<h2>'+T('Olmadı')+'</h2><div class="err">'+esc(msg)+'</div>'); }

/* ==================================================================
   AYARLAR, DIŞA/İÇE AKTARMA
   ================================================================== */
function showSettings(){
  navTo('showSettings',[]);
  var h='<h2>'+T('Ayarlar')+'</h2>';
  h+='<label class="fl">'+T('Dil')+' / Language</label>';
  h+='<div class="btnrow">'+
     '<button class="btn sec" style="margin-top:0'+(LANG==='tr'?';background:var(--acc);color:#fff;border-color:var(--acc)':'')+
     '" onclick="setLang(\'tr\')">Türkçe</button>'+
     '<button class="btn sec" style="margin-top:0'+(LANG==='en'?';background:var(--acc);color:#fff;border-color:var(--acc)':'')+
     '" onclick="setLang(\'en\')">English</button></div>';

  h+='<h3 class="sub">'+T('Veri')+'</h3>';
  h+='<div id="stStats" class="note">'+T('bakılıyor…')+'</div>';
  h+='<button class="btn" onclick="exportAll()">'+T('Her şeyi dosyaya aktar')+'</button>';
  h+='<label class="fl">'+T('Dosyadan geri yükle')+'</label>';
  h+='<input type="file" id="stFile" accept=".json,application/json" class="inp" '+
     'onchange="importAll(this)">';
  h+='<div class="note">'+T('Geri yükleme mevcut kayıtların üzerine yazmaz, aynı kimlikli kayıtları günceller ve yenilerini ekler.')+'</div>';

  h+='<h3 class="sub">'+T('Depolama kalıcılığı')+'</h3>';
  h+='<div id="stPersist" class="note">'+T('bakılıyor…')+'</div>';

  h+='<h3 class="sub">'+T('Hakkında')+'</h3>';
  h+='<div class="note">'+T('Lab Studio, DNA Studio\'nun kardeş uygulaması. Veriler yalnızca bu cihazda, tarayıcının deposunda durur; hiçbir yere gönderilmez. Düzenli olarak dışa aktarın.')+'</div>';
  openSheet(h);
  statsInto();
}
function statsInto(){
  var counts={};
  Promise.all(COLLS.map(function(c){
    return Store.all(c).then(function(a){ counts[c]=a.length; });
  })).then(function(){
    var e=$('stStats'); if(!e) return;
    e.innerHTML=T('Kayıtlı')+': '+
      [['protocols',T('protokol')],['notes',T('defter kaydı')],['runs',T('çalıştırma')],
       ['kits',T('kit')]].map(function(x){ return (counts[x[0]]||0)+' '+x[1]; }).join(' · ')+
      (DBFAIL?'<br><b class="tag warn">'+T('IndexedDB açılmadı, localStorage kullanılıyor — yer sınırlı')+'</b>':'');
  });
  var p=$('stPersist');
  if(!p) return;
  askPersist();
  setTimeout(function(){
    var e=$('stPersist'); if(!e) return;
    var s='';
    if(PERSIST.granted===true) s='<b class="tag ok">'+T('kalıcı')+'</b> '+T('Tarayıcı bu uygulamanın verisini kendiliğinden silmeyeceğini bildirdi.');
    else if(PERSIST.granted===false) s='<b class="tag warn">'+T('kalıcı değil')+'</b> '+T('Safari, 7 gün açılmayan sitenin verisini silebiliyor. Ana ekrana eklerseniz bu sayaç fiilen dolmaz; yine de düzenli dışa aktarın.');
    else s=T('Tarayıcı bu bilgiyi vermiyor. Düzenli dışa aktarın.');
    if(PERSIST.quota) s+='<br>'+T('Ayrılan yer')+': '+(PERSIST.quota/1048576).toFixed(0)+' MB'+
      (PERSIST.usage!=null?' · '+T('kullanılan')+' '+(PERSIST.usage/1048576).toFixed(1)+' MB':'');
    e.innerHTML=s;
  },420);
}
function exportAll(){
  var out={app:'lab-studio', v:1, at:Date.now()};
  Promise.all(COLLS.map(function(c){
    return Store.all(c).then(function(a){ out[c]=a; });
  })).then(function(){
    var d=new Date(), p=function(n){return (n<10?'0':'')+n;};
    dlText(JSON.stringify(out),'lab-studio-'+d.getFullYear()+p(d.getMonth()+1)+p(d.getDate())+'.json',
           'application/json');
    toast(T('Dışa aktarıldı'));
  });
}
function importAll(inp){
  var f=inp&&inp.files&&inp.files[0]; if(!f) return;
  var r=new FileReader();
  r.onload=function(){
    var j;
    try{ j=JSON.parse(r.result); }catch(e){ toast(T('Dosya okunamadı')); return; }
    if(!j||(j.app!=='tezgah'&&j.app!=='lab-studio')){ toast(T('Bu bir Lab Studio yedeği değil')); return; }
    var n=0, jobs=[];
    COLLS.forEach(function(c){
      (j[c]||[]).forEach(function(o){ if(o&&o.id){ n++; jobs.push(Store.put(c,o)); } });
    });
    Promise.all(jobs).then(function(){
      toast(n+' '+T('kayıt geri yüklendi')); renderAll(); statsInto();
    },function(){ toast(T('Geri yükleme kısmen başarısız')); renderAll(); });
  };
  r.readAsText(f);
}

/* ---------------- açılış ---------------- */
function boot(){
  document.documentElement.lang=LANG;
  try{ var aa=localStorage.getItem('tezgah:ana'); if(aa) ANA=aa; }catch(e){}
  var t=null; try{ t=localStorage.getItem('tezgah:tab'); }catch(e){}
  if(t&&TABS.some(function(x){return x[0]===t;})) TAB=t;
  seedProtocols().then(function(){ renderAll(); });
  document.addEventListener('visibilitychange',function(){ if(document.hidden) runFlush(); });
  window.addEventListener('pagehide',runFlush);
}