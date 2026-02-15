-- Seed Stages
INSERT INTO stages (key, title, description) VALUES
('niyet_istikamet', 'Niyet ve İstikamet', 'Projenin gayesi ve temel değerlerinin belirlendiği aşama.'),
('taslak_cerceve', 'Taslak ve Çerçeve', 'Fikrin somutlaştığı, kapsamın çizildiği planlama aşaması.'),
('ilk_yayin', 'İlk Yayın (MVP)', 'Ürünün veya içeriğin ilk kez hedef kitleyle buluştuğu aşama.'),
('kullaniciya_acilim', 'Kullanıcıya Açılım', 'Geri bildirimlerin toplandığı ve kitlenin büyüdüğü aşama.'),
('istikrar_sureklilik', 'İstikrar ve Süreklilik', 'Düzenli üretimin ve operasyonun oturduğu aşama.'),
('yayinginlastirma', 'Yaygınlaştırma', 'Etkinin artırıldığı ve daha geniş kitlelere ulaşıldığı aşama.'),
('arsiv_kurumsallasma', 'Arşiv ve Kurumsallaşma', 'Bilgi birikiminin korunduğu ve yapının kurumsallaştığı aşama.');

-- Seed Stage Checklists
INSERT INTO stage_checklists (stage_key, items) VALUES
('niyet_istikamet', '["Niyeti tazelemek", "İstişare heyeti kurmak", "Hedef kitle analizi", "Rakip/Benzer analizi", "Temel değerleri yazmak"]'),
('taslak_cerceve', '["Proje dökümanı hazırlamak", "Teknoloji seçimi", "Yol haritası (Roadmap)", "Kaynak planlaması", "Logo ve isim belirleme"]'),
('ilk_yayin', '["Prototip geliştirme", "İlk içerik üretimi", "Test süreci", "Yayın platformu kurulumu", "Lansman duyurusu"]'),
('kullaniciya_acilim', '["Analitik takibi", "Kullanıcı geri bildirimi toplama", "İyileştirme döngüsü", "Sosyal medya tanıtımı", "Topluluk oluşturma"]'),
('istikrar_sureklilik', '["Düzenli içerik takvimi", "Ekip içi görev dağılımı", "Performans değerlendirme", "Sürdürülebilirlik planı", "Otomasyon kurguları"]'),
('yayinginlastirma', '["İş birlikleri geliştirme", "Reklam/Tanıtım bütçesi", "Yeni kanallar deneme", "Farklı dillerde yayın", "Etkinlik düzenleme"]'),
('arsiv_kurumsallasma', '["Dokümantasyon arşivi", "Bilgi bankası oluşturma", "Yeni liderler yetiştirme", "Vakıf/Dernekleşme", "Gelecek vizyonu güncelleme"]');

-- Seed Needs Catalog
INSERT INTO needs_catalog (category, title, description, stage_key) VALUES
('networking', 'Ekip arkadaşı / paydaş arıyorum (Açık Çağrı)', 'Proje için yol arkadaşları.', NULL),
('mentorluk', 'Genel yönlendirme (15-30 dk)', 'Tecrübeli birinden kısa süreli tavsiye.', NULL),
('data', 'Basit ölçüm / analitik kurulum', 'Veri takibi için temel kurulum.', NULL),
('operasyon', 'Moderasyon desteği', 'Topluluk yönetimi için destek.', 'kullaniciya_acilim'),
('teknik', 'MVP kapsamı belirleme', 'İlk sürümde nelerin olacağını netleştirme.', 'taslak_cerceve');
