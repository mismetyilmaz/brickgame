# Pıt Pıt

[Tarayıcıda oyna](https://mismetyilmaz.github.io/brickgame/) · [Model dosyaları](models/)

Pıt Pıt, ahşap bir masada tek başına veya dört kişiye kadar birlikte oynanan bir 3D yapı oyunudur. Puan, süre sınırı ve kaybetme yoktur. Masaüstünde veya telefonda WebGL 2 destekli güncel bir tarayıcı kullanın. Three.js 0.170.0 ve Firebase Web SDK 10.14.1 sabit sürümlü CDN bağlantılarından gelir. Derleme gerekmez.

## Hızlı başlangıç

Yayımlanmış sürüm için bağlantıya tıklamanız yeterli. Yerelde çalıştırmak için ZIP'i çıkarın, index.html bulunan klasörde terminal açın ve şu komutu çalıştırın.

```sh
python -m http.server 8080
```

[localhost:8080](http://localhost:8080/) adresini açın. Dosyaya çift tıklamak ES modüllerini ve JSON yüklemelerini engelleyebilir. İlk yüklemede ve CDN dosyaları önbellekte yoksa internet gerekir. Tek oyunculu mod Firebase oturumu açmaz.

- Her açılışta ana sayfa gelir. **Devam et** son kayıtlı modele, serbest yapıya veya kalıcı odaya döner. Oyun sırasında veya model tamamlandığında üstteki ev simgesiyle ana sayfaya dönebilirsiniz. Bu işlem odadan ayrılmanızı sağlar. Kalıcı odayı silmez.
- **Oyunlarım** bu tarayıcıda katıldığınız ve hâlâ erişilebilen kalıcı odaları, model kayıtlarını ve otomatik kaydedilen serbest yapıyı listeler. Adlandırılmış serbest yapı kayıtları oyun içindeki **Yapılarım** ekranındadır.
- **Tek başına oyna** ekranında **Serbest mod** veya **Model modu** seçin. Model modunda listeden bir model seçtiğinizde atölye açılır. Parçalar menüsünden bir şekil ve renk seçin. Yeşil önizleme yerleştirilebilir konumu gösterir. Bir parçayı söktüğünüzde başka parçalar havada kalacaksa işlem engellenir.
- **Birlikte oyna** ekranında **Oda kur** veya **Odaya katıl** seçeneğini kullanın. Takma adınızı ve renginizi seçin. Davet bağlantısı oda kodunu otomatik doldurur.
- Model modunda kedi yakındaki boş bir parçayı, yakınında yoksa uzaktaki bir parçayı yanına alır. Herhangi bir oyuncu kediyi sevince kedi uyur ve parça masadaki eski yerine döner. Serbest modda kedi yapınıza dokunmaz. Kediyi sevmek için üstüne dokunun veya tıklayın. Mırlama efekt sesine bağlıdır. Hareketi azalt ayarı açıkken kedi hareketsiz kalır.
- **Modeller** ile 38 modelden birini seçin. Sarı ipucu eşleşen parçayı ve hedefini gösterir. Her model açıldığında hayalet rehber ilk eksik katmanı gösterir. Katman tamamlanınca otomatik ilerler. Rehberin küçük görüntüsünü sürükleyip çevirin. Her modelin ilerlemesi ayrı saklanır.
- **Sonbahar Ekspresi** 3.200 parça ve üç montaj adımı içerir. Lokomotifi, yolcu vagonunu ve yük vagonunu ayrı ayrı kurun. Demiryolunu tamamlayınca sepetten sırayla seçip raydaki halkaya sürükleyin. Tren hareket ederken istasyonu, kasabayı ve tüneli inşa edin. İstasyon tamamlanınca tren her turda dört saniye durur. Düdük için lokomotife dokunun. Rehberde treni duraklatabilir, model tamamlandığında takip kamerasını açabilirsiniz. Hareket ve kamera her cihazda yerel olarak çalışır.
- **Kehribar saat meydanı** 705 parça ve iki montaj adımından oluşur. Kuleyi, sonra akrep ve yelkovanıyla kadranı kurun. Kadranı kuleye takınca saat 10.10’dan başlar. Meydanı düzenlerken yelkovan 30 saniyede bir tur atar. Rehberden saati duraklatabilirsiniz.
- **Yapı montajı** için sepetten tamamlanan yapıyı seçin. Fare veya parmakla saydam hedefe sürükleyin ve yeşil olduğunda bırakın. Hedefi kaçırırsanız tekrar sürükleyebilir, İptal ile seçimi bırakabilirsiniz.
- **Esinti değirmeni** 2.087 tuğla ve iki montaj adımı içerir. Gövdeyi ve pervaneyi ayrı ayrı tamamlayın. Sepetin yapı bölümünden önce gövdeyi, sonra pervaneyi takın. Yapılar 30 parçalık kapasiteden düşmez. Bahçeyi kurarken pervane döner. Rehberden kendi ekranınızdaki hareketi durdurabilirsiniz. Azaltılmış hareket açıkken pervane duraklatılmış başlar.
- **Panayır dönme dolabı** 2.240 tuğla ve iki montaj adımı içerir. Ayağı ve sekiz kabinli çarkı ayrı ayrı kurup yapı sepetinden sırayla takın. Parkı kurarken kabinler dik kalır. Hareketi rehberden duraklatabilirsiniz.
- Model seçerken **Rahat** yalnızca ilk eksik katmandaki doğru konuma, doğru renk ve yöndeki parçaları kabul eder. **Klasik** modda bağlantı ve çakışma kurallarına uyan parçaları serbestçe yerleştirebilirsiniz. **Tercihimi hatırla** sonraki tek kişilik modellerde seçim ekranını atlar. Ayarlardan tercihi değiştirebilirsiniz. Devam ettiğiniz oyun kendi seçimini korur.
- Birlikte oynarken oda sahibi bekleme odasında modeli ve yerleştirme kuralını seçer. Başlamış bir yapıyı paylaşırsanız kuralı da aktarılır. Oyun sırasında yalnızca oda sahibi kuralı değiştirebilir. Eski odalara katılmadan önce tüm oyuncular sayfayı yenilemelidir.
- **Kış köşkü** iki aşamalıdır. İçeri girmek için tüm dış hedefleri tamamlayın. Dış yapı tamamlanınca kilitlenir ve **İçeri gir** açılır. Dışarıda parçaları sepete ekleyin, içeride sepetten alıp yerleştirin. **Dışarı çık** ile yeniden toplayabilirsiniz. Ortak oyunda herkes kendi görünümünü seçer.

- Tek başınıza oynarken **Birlikte → Bu yapıyla oda kur** ile takılı parçaları, model veya serbest tahta boyutunu yeni bir odaya kopyalayın. Oyun doğrudan başlar. Davet bağlantısını veya kodu paylaşın. Tek kişilik kaydınız aynı kalır. Oyun sırasında pencerenin dışına dokunarak oyuna dönebilirsiniz.
- **Birlikte** ile ad ve renk seçin. Oda kodunu veya davet bağlantısını arkadaşlarınıza verin. Oda sahibi modeli ve yerleştirme kuralını seçer. Tüm oyuncular hazır olduğunda Başlat açılır. Telefonlar arasında localhost bağlantısı paylaşmak yerine Pages bağlantısını kullanın. Bir odada her oyuncu için ayrı bir tarayıcı profili veya cihaz gerekir.
- **Sepet** model modunda 30 parça alır. Rehberde **Eksik / Sepette** her renk ve tür için seçili katmana kaç parça takılması gerektiğini ve sepetteki adedi gösterir. Masadan bir parça seçip **Sepete ekle** düğmesine basın. Sepetten bir grup seçince aynı tür ve renkteki parçalar sırayla elinize gelir. Sayaç elinizdeki parçayı ve sepetteki kullanılabilir eşlerini gösterir. Elinizde parça varken diğer oyuncuların eklediği aynı tür ve renkteki parçalar otomatik olarak sıraya girer. Bırak ile sırayı durdurabilirsiniz. Diğer oyuncular henüz almadığınız parçaları kullanabilir. Çöp kutusunu açıp satıra her dokunuşunuzda bir parça masaya döner. Çöp kutusuna tekrar basarak alma moduna dönün.
- Mobilde seçilen parça yalnızca üstteki konturlu önizlemede görünür. Masaüstünde parça imleci takip eder. Döndür ile yönünü kontrol edin. Rehberde **Masayı düzenle** ile kalan parçaları tahta çevresine toplayın. Bu işlem diğer oyuncuların kamerasını değiştirmez. Kendi kameranızı kalan parçalara göre ayarlamak için **Tüm masa** seçeneğini kullanın.
- Tek kişilik sepet modelle birlikte kaydedilir. Yapıyı odaya taşıdığınızda sepet de kopyalanır. Odadaki sepet herkes için ortaktır. Sepet içindeki parçalar masada görünmez ve kedi onları alamaz.
- **Oda sohbeti** için oyun başladıktan sonra üstteki konuşma balonunu açın. Enter veya gönder düğmesiyle en fazla 240 karakterlik mesaj gönderin. Pencere kapalıyken diğer oyuncuların yeni mesajları simgede sayılır. Konum iğnesine basıp masada bir noktayı seçerek orayı işaretleyin. Esc sohbeti kapatır.
- Üst çubuktaki nota simgesi **Atölyeni kişiselleştir** menüsünü açar. Oyun sırasında gündüz, gün batımı veya geceyi seçin. Işık ve ses tercihleri yalnızca kendi cihazınızda geçerlidir. Çalma listesinden seçin veya önceki, oynat/duraklat ve sonraki düğmelerini kullanın. Sekiz parça sırayla çalar. Tekrar açıksa aynı parça baştan başlar. Müzik, efekt ve ortam düzeyleri ile yağmur ve şömine seçenekleri bu paneldedir. Seçimler bu tarayıcıda saklanır.
- **Ayarlar** menüsünde dili, kamerayı, grafikleri, titreşimi, sembolleri ve hareketi değiştirin. Ses için önce sayfaya dokunun. Yağmur, şömine ve lo-fi başlangıçta kapalıdır. Yağmur açıldığında `assets/sounds/rain.mp3` yüklenir. Diğer sesler Web Audio API ile üretilir. Titreşim cihaz ve tarayıcı desteğine bağlıdır.
- **Yapılarım** ile tek oyunculu serbest yapıyı adlandırarak kaydedin, yükleyin veya JSON olarak indirin. PNG için kamera simgesini kullanın. Otomatik kayıtlar, adlandırılmış kayıtlar ve ayarlar tarayıcıdaki localStorage içinde tutulur. Site verilerini silmek kayıtları da siler. Oda tahtası kişisel kaydınızdan ayrıdır. Güncel Firebase kurallarıyla kurulan odalar son katılım veya hamleden itibaren 30 gün saklanır.
- **Birlikte → Son odalarım** bu tarayıcıda katıldığınız odaları gösterir. Yüzde, en son gördüğünüz ilerlemedir. Son etkinlik tarihi ve kişi sayısı liste açılırken alınır. Devam et ile güncel yapı yüklenir. Başka bir cihazda aynı altı haneli kodu kullanın.
- Boş odaya ilk dönen kişi oyunu yönetir. **Odayı sil** yalnızca kurucunun aynı anonim hesabında, odada tek başınayken görünür. Onayla birlikte sohbet de silinir. Site verilerini silmek geçmiş listesini ve kurucu kimliğini kaybettirebilir. Oda kodunu saklayın.
- Süresi geçen boş odalara giriş sunucu kurallarıyla kapanır. Bu odayı hatırlayan tarayıcı oyunu veya listeyi tekrar açtığında silme denenir. Zamanlanmış sunucu görevi olmadığı için hiç ziyaret edilmeyen kayıtlar Firebase'de kalabilir.

| İşlem | Bilgisayar | Telefon |
|---|---|---|
| Parçayı bırakma | Esc veya × | Modelde sağ üstteki Bırak, serbest modda × |
| Takma | Sol tık veya sürükleme | Aynı yere iki kez dokunma veya seçilen parçayı tahtada sürükleme |
| Döndürme | Sağ tık, R veya Shift + tekerlek | Modelde parça seçince sağdaki Döndür düğmesi |
| Sökme | Delete veya Sök | Sök |
| Kamera | Sağ tuşla sürükleme | Parça seçiliyken tahta dışında, elin boşken her yerde sürükleme |
| Kaydırma | WASD veya orta tuş | İki parmak |
| Yakınlaştırma | Tekerlek | Kıstırma |
| Geçmiş | Ctrl+Z / Ctrl+Y | Geri al / Yinele |

Dar ekranlarda araç çubuğunu ve renkleri yana kaydırabilirsiniz. Co-op geçmişi oyuncuya özeldir. Bir hamleyi geri almak başka bir oyuncunun değişikliğini bozacaksa işlem reddedilir.

## 1. Kendi Firebase projenizi kurun

Bu deponun çalışan kopyasında mevcut oyunun web uygulaması ayarları bulunur. Ayrı bir yayın yapıyorsanız kendi projenizi kullanın.

1. [Firebase Console](https://console.firebase.google.com/) üzerinden bir proje oluşturun.
2. Proje genel görünümünden Web uygulaması ekleyin. Firebase Hosting zorunlu değildir.
3. Build → Realtime Database → Create Database ile bölge seçin. Kilitli modda başlayın. Data ekranındaki tam HTTPS adresini kopyalayın.
4. Project settings → General → Your apps → SDK setup and configuration → Config bölümündeki bilgileri [firebase-config.js](firebase-config.js) içine aktarın. Dışa aktarılan değişkenin adı firebaseConfig olarak kalmalı. databaseURL alanına üçüncü adımda kopyaladığınız adresi yazın.

```js
export const firebaseConfig = {
  apiKey: "",
  authDomain: "",
  databaseURL: "",
  projectId: "",
  storageBucket: "",
  messagingSenderId: "",
  appId: "",
  measurementId: ""
}
```

Bu alanlar istemci yapılandırmasıdır. Yönetici parolası, hizmet hesabı JSON'u veya özel anahtar eklemeyin.

## 2. Anonim girişi açın

Authentication → Get started → Sign-in method → Add new provider → Anonymous → Enable → Save yolunu izleyin. CONFIGURATION_NOT_FOUND hatasında Authentication kurulumunu ve projenin doğru seçildiğini kontrol edin. OPERATION_NOT_ALLOWED için Anonymous sağlayıcısını kontrol edin.

## 3. Realtime Database kurallarını yayımlayın

Okyanus Akvaryumu 6.133 parçadan ve dokuz kademeden oluşur. Canlıları tahtanın önünde kurun. Her canlı tamamlandığında suya girer. İlk kademeden sonra rehberdeki **Dalış yap** düğmesi açılır. Sürükleyerek bakın, ileri veya geri düğmesini basılı tutarak yüzün. **Balığı izle** ile sıradaki balığı takip edin, sürükleyerek takibi bırakın. **Yüzeye çık** ile masaya dönün. Dalış yalnızca kendi ekranınızı etkiler. Oda açmadan önce güncel veritabanı kurallarını yayımlayın.

Dev Yaşam Ağacı 5.847 parça ve sekiz kademeden oluşur. Gövdeyi kurunca kuşlar ve kelebekler görünür. İkinci kademeden sonra iki asansör çalışmaya başlar. Evleri, asma köprüleri ve yaprakları tahtanın önünde kurun. Tamamlandıkça ağaçtaki yerlerine taşınırlar. Gece ortamında ateş böcekleri ve ışıklı sarmaşıklar görünür. Rehberdeki **Hareketi durdur** düğmesi yalnızca kendi ekranınızdaki hareketi duraklatır. Birlikte oynamak için güncel veritabanı kurallarını yayımlayın.

Alpler Teleferik Kasabası 5.438 parçadan ve sekiz kademeden oluşur. Beşinci kademede her kabin tamamlandığında hatta çıkar. Rehberde **Kabini izle** ile kamerayı kabine bağlayabilir ve **Takibi bırak** ile önceki bakış açınıza dönebilirsiniz. **Teleferiği durdur** düğmesi yerel hareketi duraklatır. Ortak oyun için güncel kuralları yayımlayın.

Melodi bilye parkurunda ilk yedi aşama tamamlandıkça raylar uzar. Geçici toplama kabına ulaşan bilyeler asansörde yeniden başlar. Son parça takıldığında dönüş rayları huniyi asansöre bağlar. Rehberdeki **Bilyeleri durdur** düğmesi hareket ve temas seslerini duraklatır. Ses seviyesi efekt ayarını izler. Birlikte oyun için güncel `database.rules.json` dosyasını Firebase Console → Realtime Database → Rules bölümünde yayımlayın. Bu modelde başlangıç düzeni 70.000, yeniden düzenleme kaydı 1.016 karakterle sınırlıdır.

Gökyüzündeki şato 4.060 parçadan ve yedi kademeden oluşur. Pervaneli adadan sonra bölümleri tahtanın önünde kurun. Tamamlanan bölümler otomatik olarak yerlerine taşınır. Son aşamada zeplin uçarken iskeleyi kurabilirsiniz. Birlikte oyun için güncel `database.rules.json` dosyasını Firebase Console → Realtime Database → Rules bölümünde yayımlayın. Şatoda başlangıç düzeni en fazla 70.000, yeniden düzenleme kaydı 1.015 karakterdir.

Tıkır tıkır oyuncak fabrikası 64×64 tahtada yedi kademeden oluşur. Motor, dişli takımı, bant, robotlar ve paketleme bölümü tamamlandıkça çalışmaya başlar. Ortak oyun için güncel `database.rules.json` dosyasını Firebase Console → Realtime Database → Rules bölümünde yayımlayın. Fabrikaya özel sınırlar başlangıç düzeni için 70.000, yeniden düzenleme kaydı için 1.006 karakterdir.

Şeker ışıkları lunaparkı 64×64 tahtada sekiz kademeden oluşur. Oyuncaklar tamamlanınca çalışır. Hareketi azalt ayarıyla mekanizmalar durur. Birlikte oyun için güncel `database.rules.json` dosyasını Firebase Console → Realtime Database → Rules bölümünde yayımlayın. Yalnızca lunaparkta başlangıç düzeni 90.000, yeniden düzenleme kaydı 1.256 karaktere kadar çıkabilir.

Sonbahar Ekspresi ile birlikte oynamadan önce bu sürümdeki `database.rules.json` dosyasını Firebase Console → Realtime Database → Rules bölümünde yayımlayın. 64×64 tahta için x ve z en fazla 63, başlangıç düzeni 54.000 ve yeniden düzenleme kaydı 801 karakter olabilir. Eski oda kayıtları korunur.

Oyun başladıktan sonra oda sahibinin kuralı değiştirebilmesi için 10.1 sürümündeki `settings/placement` iznini içeren kuralları yayımlayın. Bekleme odasındaki ilk seçim bu izni gerektirmez.


1.000 ve üzeri numaralı model parçaları için 8.2 sürümündeki dört basamaklı parça numarası kuralı gerekir. GitHub Pages bu kuralı Firebase’e otomatik yüklemez.
Realtime Database → Rules ekranına [database.rules.json](database.rules.json) içeriğinin tamamını yapıştırıp Publish seçin. Bu işlem o veritabanının mevcut kurallarını değiştirir. Başka uygulamalarla ortak veritabanı kullanıyorsanız önce kuralları birleştirin. Herkese açık okuma ve yazma vermeyin.

**Masa düzenleme güncellemesi** için daha önce yüklediğiniz kuralları da güncelleyin. GitHub Pages yayını Firebase kurallarını değiştirmez. Realtime Database → Rules bölümünde database.rules.json içeriğini yayımlayın. Yeni kurallardan önce kurulan odalar geçicidir. Oda üyeleri, sonradan katılanlar dahil, oda açıkken mesaj geçmişine erişebilir. Arayüz son 50 mesajı gösterir. Daha eski mesajlar oda silinene kadar veritabanında kalır. Özel bilgi paylaşmayın.

Veri rooms/{kod} altında tutulur. created kuruluş zamanını, last son katılım veya hamleyi, creator kurucuyu, seats dört üyeyi ve hazır durumunu, owner oda sahibini, settings ve start model ve dağılımı saklar. Eski odalarla uyumluluk için korunan env alanı görüntüyü etkilemez. arrangement son düzenlemede öncelik verilen parça kimliklerini, basket en fazla 30 yuva, packed parça başına tek yuva eşlemesini, locks parça kilitlerini, board/rev tahta sürümünü, board/pieces yerleşen parçaları, signals imleçleri, reactions konum işaretlerini, messages sohbeti tutar. Oda kodunu bilen kimliği doğrulanmış kullanıcılar katılım için oyuncu listesini okuyabilir. Takma ad olarak kişisel bilgi kullanmayın.

Kilitler Firebase transaction ile alınır. Hamleler sürüm ve değişen parçayı birlikte yazar. İstemci çakışma, destek ve model eşleşmesini denetler. Veritabanı kuralları üyelik, sahiplik, kilit, sürüm ve veri biçimi sınırlarını uygular. Sunucu tarafında tüm 3D kuralları tekrar hesaplayan bir hakem bulunmaz. Ücretsiz kota kullanımınızı Firebase Usage ekranından izleyin.

## 4. GitHub Pages yayını

1. GitHub'da herkese açık bir depo oluşturun veya mevcut depoyu kullanın.
2. ZIP'i açın. index.html, style.css, firebase-config.js, js ve models aynı kök dizinde kalacak şekilde dosyaları main dalına yükleyin. ZIP'in kendisini yüklemeyin.
3. Settings → Pages → Build and deployment → Deploy from a branch seçin. main dalını ve / (root) klasörünü seçip Save düğmesine basın.
4. Actions bölümünde Pages dağıtımının tamamlanmasını bekleyin. https://KULLANICI.github.io/DEPO/ adresini açın. Güncellemelerde aynı dala gönderilen dosyalar otomatik yayımlanır.
5. Bir cihazda oda açın. Başka bir cihazda davet bağlantısını açıp katılın. Her iki tarafta Hazırım seçin. Bir parçayı takınca diğer tarafta da göründüğünü kontrol edin.

### Grafik ayarları

Etkileşim sırasında Dengeli (varsayılan) her cihazda 60 FPS, Yüksek masaüstünde yalnızca kamera hareket ederken 120 FPS, fare hareketi ve parça sürükleme sırasında ya da mobilde 60 FPS, Ekonomik ise her cihazda 30 FPS ile sınırlıdır. Boşta sınır Ekonomik için 20, diğerlerinde 30 FPS olur. Gizli sekmede ana sahne çizimi durur. Ayarlardaki isteğe bağlı FPS göstergesi son bir saniyede çizilen ana sahne karelerini sayar. Durağan sahnelerde, ekran yenileme hızı düşükken veya yük altında daha düşük değerler normaldir.

## 5. Yeni model ekleme

Yeni modellerde geniş yüzeyleri ve taşıyıcıları mümkün olduğunca 2×6, 2×4, 2×3 ve uzun tuğlalarla kurun. Katmanların ek yerlerini kaydırın. 1×1 parçaları küçük ayrıntılar, kıvrımlar ve büyük parçanın sığmadığı yerler için ayırın. Parça sayısını artırmak için blokları bölmeyin.

[Elma ağacı](models/agac.json) gibi bir örneği kopyalayın. models klasörüne benzersiz, küçük harfli bir JSON dosyası ekleyin. Başlangıç tahta ölçüsü 14'tür. Oyun tüm katmanlardaki parçaların dönüşlerini ve kapladıkları alanı ölçer. Dört kenarda en az iki sıra boş çıkıntı kalması için gerektiğinde tahtayı simetrik olarak büyütür. JSON dosyasına ayrıca boşluk eklemeniz gerekmez. Aşağıdaki kısa örnek veri biçimini gösterir. Katalog testine girmek için modeli seçtiğiniz zorluk aralığına tamamlayın.

```json
{
  "name": "Bahçe",
  "level": "Kolay",
  "size": 14,
  "pieces": [
    {"type": 5, "color": "#935844", "x": 6, "z": 6, "y": 0, "r": 0},
    {"type": 6, "color": "#35836a", "x": 5, "z": 6, "y": 3, "r": 0}
  ]
}
```

- x ve z parçanın döndürüldükten sonraki en küçük ızgara koordinatlarıdır. İlk hücre 0, son hücre 13'tür. y yüksekliği ince plaka birimidir. Tuğla üç, plaka ve karo bir birimdir. r değeri 0, 1, 2 veya 3 çeyrek turdur.
- color altı haneli onaltılık renktir. Renk adları ve semboller için js/colors.js içindeki palette veya modelColors renklerini kullanın. Yeni tonlara modelColors içinde ad ve sembol, js/language.js içinde İngilizce karşılık ekleyin. node tests/colors.mjs ile kontrol edin.
- Tuğla 0–8, plaka 9–17, karo 18–26 aralığındadır. Her gruptaki sıra 1×1, 1×2, 1×3, 1×4, 1×6, 2×2, 2×3, 2×4 ve 2×6 şeklindedir. Eğimler 27–34 arasında aynı sırayı 1×1 olmadan kullanır. Yuvarlak 1×1 ve 2×2 parçalar 35 ve 36'dır.
- Modelin köküne eklenen isteğe bağlı `"styles": {"1":"wheels","18":"flower","19":"grille","35":"column","36":"drum"}` alanı sırasıyla tekerlek çifti, çiçek, ızgara, sütun ve kazan geometrilerini seçer. Yalnızca kullanacağınız eşlemeleri ekleyin. Bir eşleme modelde o türdeki bütün parçalar için geçerlidir. Ölçüler, bağlantılar ve dönüş simetrileri korunur. Serbest mod ve diğer modeller etkilenmez.
- İki aşamalı modellerde `shellCount` dış yapının parça sayısıdır. Önce dış yapıyı, ardından iç mekânı ayrı ayrı aşağıdan yukarıya sıralayın. İç mekân yalnızca zemin katına dayanarak kurulabilmelidir.
- Diziyi alttan üste yapım sırasıyla yazın. Karo üstten bağlantı vermez. Eğim yalnız yüksek kenarından destek sağlar. Kolay modeller 20–40, Orta 50–100, Zor 120–250, Usta 300–600, Efsane 700–900 ve Başyapıt 1000–3203 parça içerir.
- Node.js 22.12 veya üzeriyle proje kökünde `node tests/models.mjs` çalıştırın. Doğrulama her parçayı sırayla takar ve masa dağılımındaki çakışmaları kontrol eder.
- Python yerel sunucusunda klasör listesi, github.io adresinde GitHub Contents API yeni dosyaları bulur. Dizin listelemesi kapalıysa veya GitHub API kotası dolduysa yalnızca 34 yerleşik model bulunabilir.

## Testler

Oyun için bu araçları yüklemek gerekmez. Geliştirme kontrolleri için Node.js, Python, Playwright ve Chromium kullanılabilir.

```sh
node tests/rules.mjs
node tests/tools.mjs
node tests/storage.mjs
node tests/models.mjs
node tests/shared.mjs
```

Yerel sunucu 8080 portundayken Chromium ve Python Playwright ile `python tests/browser.py` çalıştırın. Bu test dil geçişini, dokunmatik girişi, model listesini ve 500 parçalı sahnede sökme ile geri almayı denetler. Kare hızı ölçümü için gerçek cihazda tarayıcı Performance paneli kullanın.

Firebase CLI ve Java ile ayrı bir terminalde emülatörleri başlatın.

```sh
firebase emulators:start --only auth,database --project demo-pitpit
```

Ardından `node tests/rooms.mjs` ve `python tests/coop.py` çalıştırın. Bu testler yerel demo projesini kullanır. İkinci test iki bağımsız oturumda aynı modeli tamamlar.

Sohbeti sınamak için emülatörler ve yerel sunucu açıkken `python tests/chat.py` çalıştırın. İki tarayıcı oturumu ile mesaj iletimini, sayaçları ve mesajların düz metin olarak gösterilmesini kontrol eder.

### Güneş Kanatları

4.232 parçalık çift kanatlı uçağı ve havalimanını yedi aşamada kurun. İlk üç aşamada gövde ve kokpit, kanatlar ve kuyruk, ardından pervane ve tekerlekler tamamlanır. Takımlar otomatik birleşir. Kalkıştan sonra pist, terminal, hangarlar ve kontrol kulesini inşa edin. Rehberden uçuşu durdurabilir veya uçağı takip edebilirsiniz. Kedi uçağı izler, sevilince uyur. Kule bittiğinde uçak piste iner. Hareket azaltma açıkken uçuş ve iniş sabit pozlarla temsil edilir. Birlikte oynarken ucak.json için güncel database.rules.json kurallarını yayımlayın.

### Test atölyesi

`?debug=1` ile tek kişilik test panelini açın. Bu sayfada lobi çalışmaz. Oyun kayıtları ve tercihler yalnızca sayfanın belleğinde tutulur. Yenilemek testi sıfırlar. Ana sayfa simgesi normal oyuna döner.

Modeli, kademeyi ve katmanı seçin. **Seçilen katmana git** hedef katmanın başını hazırlar. Tamamlama komutları ilgili hedefe kadar tahtayı yeniden kurar. **Sepeti doldur** seçilen katmanın eksik parçalarından en çok 30 tanesini sepete koyar. Aktif oyundaki paneli üstteki **Test** düğmesi açar.

`?debug=1&fish=1` ile ilk akvaryum balığının son parçasını elde hazır bulursunuz. 1 ile 6 arasında bir balık seçebilirsiniz. **Hedefe tak** ile yerleştirin. Aynı türde beyaz parçalar balıklar arasında özellikle değiştirilir. `tests/debug.py` bu akışı, kademe geçişlerini ve kayıtların ayrı tutulduğunu kontrol eder.

`?debug=1&turtle=1` veya `?debug=1&turtle=2` ile iki kaplumbağadan birinin son parçasını takabilirsiniz. İki grubun eşdeğer parçaları karıştırılır. Diğer kaplumbağanın tabanı yerinde kalmalıdır. `tests/turtles.py` iki sırayı, geri almayı ve yinelemeyi sınar.

### İki Yaka Limanı

6.038 parçalık liman 12 kademeden oluşur. Nehir, iki rıhtım ve iki köprü kanadından sonra kaldırma mekanizmasını kurun. Trafik başladığında gemiyi hazırlayın. Gemi suya indikten sonra kırmızı ışık yanar, araçlar köprüden çıkar ve bariyerler kapanır. Kanatlar kalkar, gemi geçer, köprü kapanır ve trafik yeniden başlar. Vinçler, konteynerler, sahil evleri, deniz feneri ve parkla modeli tamamlayın.

Rehberden sürücü koltuğunu veya kaptan köşkünü seçin. **Masaya dön** ile inşaata devam edin. Hareketleri durdurmak için **Limanı durdur** düğmesini kullanın. Birlikte oynarken inşaat ortaktır. Kamera ve hareketlerin zamanlaması her cihazda yereldir. Yeni liman odaları için güncel database.rules.json dosyasını yayımlayın.

Tek kişilik test için `?debug=1&port=1` adresinde **Hedefe tak** ile geminin son parçasını takın. `node tests/port.mjs` iki yönün geçişlerini, `tests/port.py` tarayıcıdaki kontrolleri sınar.

### Çamlıbel Ekspresi

9.299 parçalık modelde önce vadiyi ve viyadüğü kurun. Üçüncü kademenin sonunda Kızıl, dördüncü kademenin sonunda Zümrüt sefere çıkar. Gar, hemzemin geçit, tünel, iki zirve, kasaba, teleferik ve çam korusuyla vadiyi tamamlayın. Zümrüt her turda farklı bir hat kullanır. Makas tren tüneldeyken değişir.

Rehberden **Kızıl makinist** veya **Zümrüt makinist** ile trene binin. **Masaya dön** inşaata geri getirir. **Seferi durdur** iki treni ve teleferiği birlikte durdurur. Oda ilerlemesi ortak, animasyonlar ve kameralar cihaz başına bağımsızdır. Yeni model için Firebase Realtime Database kurallarını güncelleyin.

Hızlı test için `?debug=1&valley=1` adresinde **Hedefe tak** düğmesiyle ikinci treni tamamlayın. Yerel sunucu 8111 numaralı portta çalışırken Playwright ve Chromium ile `python tests/valley.py` komutunu kullanabilirsiniz.

### Bulutların Üzerinde

48 katlı gökdelen 12 kademede yükselir. Her kademede dört katı tahtanın ön bölümünde yapın. Tamamlanan bölümler arka tarafta birleşir. 240 katmanda toplam 5.302 parça vardır. Bir katmanda en fazla 30 parça kullanılır.

Yakın planda kamera katman değişimini izler. Tüm masayı görmek için rehberde **Tüm masa** seçeneğini kullanın. İlk kademeden sonra **Kuleyi izle** ile tamamlanan katları inceleyin ve **İnşaata dön** ile önceki bakış açısına dönün. **Kuleyi durdur** asansörleri, vinci, bulutları ve helikopteri duraklatır. Bu kontroller cihazınıza özeldir.

Birlikte oynamak için güncel database.rules.json kurallarını yayınlayın. Hızlı tek kişilik testte `?debug=1&tower=1` adresini açıp **Hedefe tak** ile 40. katı tamamlayın. `node tests/models.mjs` hem her bir kademeyi hem de birleşik gökdelenin bağlantılarını kontrol eder. Yerel sunucu 8111 numaralı portta açıkken `python tests/tower.py` komutuyla kamera ve hareket kontrollerini sınayabilirsiniz.

### Dikey Yaşam Oteli

Her kademede bir kat kurun. Açık cepheli otelin 12 katı toplam 2.812 parça ve 136 katmandan oluşur. Lobiden sonra restoran, pastane, kütüphane, sinema, spor salonu, Lavanta odası, spa, Gül süiti, kış bahçesi ve Panorama süitini yapın. Son katta havuzu ve helikopter pistini tamamlayın. Misafirler, valiz arabası, asansörler, helikopter ve küçük dekorlar otomatik eklenir.

**Oteli izle** tamamlanan katları gösterir. **İnşaata dön** önceki kamera açısını geri yükler. **Oteli durdur** hareketleri bu cihazda duraklatır. Oda ilerlemesi ortaktır. Birlikte oynamak için güncel database.rules.json dosyasını yayımlayın.

Tek kişilik hızlı test için `?debug=1&hotel=1` adresinde **Hedefe tak** ile kış bahçesini tamamlayın. `node tests/models.mjs` bağlantıları, yerel sunucu 8111 numaralı portta açıkken `python tests/hotel.py` tarayıcı kontrollerini sınar.

### Grand Ocean

Mega Modeller bölümündeki Grand Ocean 12.638 parçadan oluşur. 20 kademede toplam 470 katman vardır. Her katman 10–30 parçadır. Önce kıç gövdeyi, makine dairesini, omurgayı ve baş kısmını tamamlayın. Geminin ilk yolcuları limanda biner. 48 saniyelik döngünün ilk 8 saniyesi limanda geçer. Gemi seyre çıkarken 8 yolcu katını, havuzu, kaptan köşkünü, bacaları ve kaydırağı inşa edin.

**Kesiti aç** yakın bordayı gizler. **Yolcu kamerası** gövdenin ardından, **Kaptan kamerası** köşk tamamlanınca açılır. **Masaya dön** ile inşaata devam edin. **Seyri durdur** hareketleri yalnız sizin cihazınızda durdurur. Yolcular, makine hareketleri, filikalar, asansörler, yunuslar ve dekoratif ayrıntılar otomatik eklenir.

Birlikte oynamadan önce güncel database.rules.json dosyasını yayımlayın. Grand Ocean odaları beş basamaklı parça kimliklerini tahta ve sepette kullanır. Yerleşim sınırı 200.000 karakterdir. Diğer modellerin sınırları değişmez.

Hızlı test için tek kişilik modda `?debug=1&cruise=1` adresini açıp **Hedefe tak** ile pruvanın son parçasını yerleştirin. Tamamını görmek için test panelinden bütün yapıyı tamamlayın. Yerel sunucu 8111 numaralı portta açıkken `python tests/cruise.py` ile kamera, kesit ve duraklatma kontrollerini sınayın.

## Sonbahar Dağ Evi

30 kademede 488 katman ve 6.192 parça kurulur. Tamamlanan bölümler oyuncunun yerleştirdiği parçalarla sergilenir. Şömine alevi, plak, sallanan koltuk ve uyuyan kedinin hareketleri de bu parçaları kullanır. Sonradan dekor eklenmez. Evi izle ile ayrıntılara yaklaşabilir, Hareketi durdur ile animasyonu duraklatabilir ve İnşaata dön ile devam edebilirsin.

Hızlı deneme için `?debug=1&cabin=1` ile aç. İkinci kademenin son parçasını Hedefe tak ile yerleştir. Tam görünüm için test panelindeki Modeli tamamla seçeneğini kullan. Birlikte oynamadan önce güncel database.rules.json dosyasını Realtime Database kurallarında yayımla.

`node tests/models.mjs` ile modelleri doğrula. Tarayıcı testi için proje kökünde `python -m http.server 8111` çalıştır ve ayrı terminalde Playwright kurulu Python ile `python tests/cabin.py` çalıştır.

## Paris Sokağı

Yaşayan Modeller bölümündeki Paris Sokağı 42 kademeden, 650 katmandan ve 8.237 parçadan oluşur. İlk kademedeki dört ray bölümünü yan yana birleştiren oyun, ikinci kademede kurduğun tramvayı hatta çıkarır. Sonraki kademelerde pastaneyi, çiçekçiyi, sahafı, kafeyi, üst katları ve sokağın iki ucunu inşa edersin. Hareketli tramvay dahil sokaktaki bütün parçalar oyuncunun yerleştirdiği parçalardır.

Sokağı izle ile tamamlanan bölümleri inceleyebilir, İnşaata dön ile önceki kamera konumuna dönebilirsin. Hareketi durdur tramvayı duraklatır. Hızlı test için `?debug=1&paris=1` ile aç ve Hedefe tak düğmesine bas. İkinci kademenin ardından tramvay hareket etmeli. Sunucu 8111 portunda çalışırken `python tests/paris.py` ile kademe geçişini ve tamamlanmış modeldeki tüm parça türlerini, renklerini ve adetlerini doğrulayabilirsin.

Birlikte oynamak için güncel database.rules.json dosyasını Realtime Database kurallarında yayımla. Paris için yerleşim sınırı 130.000, düzenleme maskesi sınırı 2.060 karakterdir.

## Yağmurlu Japon Sokağı

Mega Modeller altında 56 kademede 839 katman ve 10.709 parça kurulur. Raylardan sonra geçit kollarını, makinist kabinini ve yolcu vagonunu yaparsın. Sıradaki bölümlerde ramen ocağı, hareketli sushi tezgâhı, gece marketi, evler, bahçeler, duraklar ve iki kule var. Sokağı izle ile tamamladığın bölümlere bakabilirsin. Hareketi durdur hem treni hem tabakları duraklatır. Gece ışığını ve yağmur sesini ortam menüsünden açabilirsin.

Hızlı deneme için `?debug=1&ame=1` ile açıp Hedefe tak düğmesine bas. Sushi bandı 12. kademenin sonunda çalışır. `python tests/ame.py` testi 8111 portundaki yerel oyunda geçişi, kamerayı, hareketi ve bütün kademelerin parça dökümünü denetler. Birlikte oynamak için güncel database.rules.json dosyasını yayımla. Bu modele özel yerleşim sınırı 180.000 ve düzenleme maskesi sınırı 2.678 karakterdir.

## Çikolata ve Şekerleme Fabrikası

Mega Modeller bölümünde 67 kademelik, 1.041 katmanlı ve 14.011 parçalık bir fabrika kurabilirsin. İlk üç aşamada taşıma hattı her seferinde on yeni tepsiyle uzar. Karıştırıcılar, presler, silolar ve vagonların ardından imalathaneleri, yaşam alanlarını, bacaları ve ön bahçeyi kurarsın. Fabrikayı izle ile tamamlanan bölümleri inceleyebilirsin. Hareketi durdur ve İnşaata dön düğmeleri diğer büyük modellerdeki gibi çalışır.

Oyun içinde yalnızca yerleştirilen parçalar sergilenir. Preslerin hareketi görseldir. Bantta dolaşan çikolatalar biçim değiştirmez. Hediye kutuları ayrıca kurulur.

Hızlı deneme için `?debug=1&kakao=1` ile açıp Hedefe tak düğmesine bas. Modelin 9. kademesi tamamlanır. Bant ve pres mesafelerini `node tests/chocolate.mjs` ile, 8111 portunda çalışan oyunun tarayıcı testini `python tests/kakao.py` ile çalıştır. Birlikte oynamadan önce database.rules.json dosyasını Realtime Database kurallarında yayımla. Bu model için yerleşim sınırı 225.000 ve düzenleme maskesi sınırı 3.503 karakterdir.

## Görselli model seçimi

Tek kişilik oyunda Model modu ile, bekleme odasında ise oda sahibi olarak Model seç düğmesiyle galeriyi aç. Sabit, Yaşayan ve Mega filtreleri ile listeyi daraltabilir, ad veya parça sayısıyla arama yapabilirsin. Yeni bir model için JSON dosyasıyla aynı kök ada sahip 480 × 320 piksel WebP görselini assets/models klasörüne ekleyebilirsin. Kapak bulunmazsa oyun varsayılan görseli kullanır.

8111 portunda yerel sunucu çalışırken Playwright ile `python tests/gallery.py` ve `python tests/gallery-room.py` komutlarını çalıştır. İkinci test bağlantıyı tarayıcıda taklit eder ve Firebase'e yazmaz.

## Büyücünün Mekanik Evi

Mega Modeller bölümündeki ev 71 kademe, 903 katman ve 12.232 parçadan oluşur. Kazanı tamamlayınca karıştırıcı çalışır. Gözlemevinde her gezegen kendi kademesi bitince dönmeye başlar. Ejderhanın gövdesi, kuyruğu, iki kanadı ve başı 40–44. kademelerde yapılır. Uçuş sırasında masadaki kediyi seversen yeniden uyur. Hareketi durdur ve Evi izle düğmelerini kullanabilirsin.

Hızlı deneme için `?debug=1&buyu=1` ile açıp Hedefe tak düğmesine bas. Ejderha havalanır ve avluya geçersin. Yerelde 8111 portunda oyun açıkken `python tests/wizard.py` ile kademe geçişini ve tamamlanan parçaların dökümünü kontrol edebilirsin. Tarayıcı testi ana sahnenin çizimini kapatarak nesne ve renkleri denetler. Modeldeki assemblies alanı, kademelerin yerlerini ve hareket merkezlerini tanımlar.

Birlikte oynamadan önce güncel database.rules.json kurallarını yayımla. Bu modele özel yerleşim sınırı 195.000 karakter ve düzenleme maskesi sınırı 3.058 karakterdir.
