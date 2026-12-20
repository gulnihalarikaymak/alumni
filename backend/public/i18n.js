// Interface language: English (the default) or Turkish. Used by every page.
//
// The English text itself is the key: t('Users') returns 'Kullanıcılar' in
// Turkish and 'Users' in English. A text without a Turkish entry stays English.
// Only interface text is translated. Records from the database and the API's
// error messages stay as they are.
//
// Static HTML is translated once by translatePage(), called at the end of each
// page's <body>. JavaScript that builds a page calls t() for its own text.
// The choice is saved in localStorage ("lang"), like the theme ("theme").
(() => {
  const tr = {
    // Header, menu and footer (landing and workspace)
    'Skip to content': 'İçeriğe geç',
    'Alumni Network': 'Mezun Ağı',
    // The short name: "IU ATS" in English, "İÜ ATS" in Turkish (BRAND.md)
    'IU ATS': 'İÜ ATS',
    'IU ATS Alumni Network, home': 'İÜ ATS Mezun Ağı, ana sayfa',
    'Main navigation': 'Ana menü',
    'Platform': 'Platform',
    'Home': 'Ana sayfa',
    'Workspace': 'Çalışma alanı',
    'Opportunities': 'Fırsatlar',
    'Announcements': 'Duyurular',
    'Applications': 'Başvurular',
    'Users': 'Kullanıcılar',
    'About': 'Hakkında',
    'Register': 'Kayıt ol',
    'Menu': 'Menü',
    'Open navigation': 'Menüyü aç',
    'Close navigation': 'Menüyü kapat',
    'Switch theme': 'Temayı değiştir',
    'Switch to dark theme': 'Koyu temaya geç',
    'Switch to light theme': 'Açık temaya geç',
    'Additional resources': 'Ek kaynaklar',
    'API docs': 'API belgeleri',
    'System status': 'Sistem durumu',
    'Back to top': 'Başa dön',
    'Photo credits': 'Fotoğraf künyesi',
    'The photographs of the campus come from Wikimedia Commons. For this site they were cropped and given a warmer colour tone; the changed versions are shared under the same licence as each original.': 'Kampüs fotoğrafları Wikimedia Commons\'tan alındı. Bu site için kırpıldı ve daha sıcak bir renk tonu verildi; değiştirilmiş hâlleri her birinin özgün lisansıyla paylaşılır.',
    'Main gate': 'Ana kapı',
    'Steps and colonnade, Beyazıt campus': 'Merdivenler ve revak, Beyazıt kampüsü',
    'Atatürk and Youth Monument': 'Atatürk ve Gençlik Anıtı',
    'Faculty of Economics library': 'İktisat Fakültesi kütüphanesi',
    'Garden in autumn, Beyazıt campus': 'Sonbaharda bahçe, Beyazıt kampüsü',
    'Beyazıt Tower': 'Beyazıt Kulesi',
    'Main gate, Beyazıt Square': 'Ana kapı, Beyazıt Meydanı',
    'Atatürk and Youth Monument, in front of the rectorate': 'Atatürk ve Gençlik Anıtı, Rektörlük önü',
    'Loading workspace…': 'Çalışma alanı yükleniyor…',

    // Landing: hero and gallery
    'Beyond the Years — IU ATS Alumni Network': 'Yılların Ötesinde — İÜ ATS Mezun Ağı',
    'The main gate of İstanbul University on Beyazıt Square in late-afternoon light': 'Beyazıt Meydanı\'nda, ikindi ışığında İstanbul Üniversitesi ana kapısı',
    'İstanbul Üniversitesi · Alumni Network': 'İstanbul Üniversitesi · Mezun Ağı',
    'The story doesn’t end here.': 'Hikâye burada bitmiyor.',
    'The story|doesn’t end here.': 'Hikâye|burada bitmiyor.',
    'From the moments that shaped us to the futures we build, our connections continue beyond graduation.':
      'Bizi biz yapan anlardan kurduğumuz geleceklere, bağlarımız mezuniyetin ötesinde sürüyor.',
    'Explore the Alumni Network': 'Mezun Ağını Keşfet',
    'Enter ATS Platform': 'ATS Platformuna Gir',
    'Scroll': 'Kaydır',
    'to explore': 've keşfet',
    'Campus photo gallery': 'Kampüs fotoğraf galerisi',
    'Previous photograph': 'Önceki fotoğraf',
    'Next photograph': 'Sonraki fotoğraf',
    'The Beginning': 'Başlangıç',
    'The Milestone': 'Dönüm Noktası',
    'The Journey Forward': 'İleriye Yolculuk',
    'The Connection': 'Bağ',

    // Landing: the four chapters
    'The alumni journey': 'Mezun yolculuğu',
    'Beyond the': 'Yılların',
    'years.': 'ötesinde.',
    'Previous chapter': 'Önceki bölüm',
    'Next chapter': 'Sonraki bölüm',
    'Next chapter, The Milestone': 'Sonraki bölüm, Dönüm Noktası',
    'Jump to a chapter': 'Bir bölüme git',
    'Chapter 01': 'Bölüm 01',
    'Chapter 02': 'Bölüm 02',
    'Chapter 03': 'Bölüm 03',
    'Chapter 04': 'Bölüm 04',
    'Stone steps and a colonnade among trees on the Beyazıt campus': 'Beyazıt kampüsünde ağaçlar arasında taş merdivenler ve revak',
    'The Atatürk and Youth Monument in front of the İstanbul University rectorate': 'İstanbul Üniversitesi Rektörlüğü önündeki Atatürk ve Gençlik Anıtı',
    'The reading room of the Faculty of Economics library, with tall windows and green desk lamps': 'İktisat Fakültesi kütüphanesinin yüksek pencereli, yeşil masa lambalı okuma salonu',
    'Autumn trees along a garden path on the Beyazıt campus': 'Beyazıt kampüsünde bir bahçe yolu boyunca sonbahar ağaçları',
    'Every story begins': 'Her hikâye bir yerde',
    'somewhere.': 'başlar.',
    'For us, it began with shared classrooms, familiar corridors, and the experiences that shaped who we became.':
      'Bizim için ortak sınıflarla, tanıdık koridorlarla ve bizi biz yapan deneyimlerle başladı.',
    'Some moments change': 'Bazı anlar',
    'everything.': 'her şeyi değiştirir.',
    'Graduation marks an achievement, but it also opens the door to everything that comes next.':
      'Mezuniyet bir başarıdır, ama aynı zamanda sonrasında gelecek her şeye kapı açar.',
    'A thousand paths.': 'Binlerce yol.',
    'Infinite possibilities.': 'Sonsuz olasılık.',
    'Different careers, different cities, different ambitions — connected by a shared beginning.':
      'Farklı kariyerler, farklı şehirler, farklı hayaller — ortak bir başlangıçla birbirine bağlı.',
    'Different journeys.': 'Farklı yolculuklar.',
    'One lasting connection.': 'Kalıcı tek bir bağ.',
    'Wherever life takes us, the community we built remains part of who we are.':
      'Hayat bizi nereye götürürse götürsün, kurduğumuz topluluk kim olduğumuzun bir parçası olarak kalır.',

    // Landing: community, platform and final call to action
    'Our community': 'Topluluğumuz',
    'Behind every achievement,': 'Her başarının ardında',
    'there’s a story.': 'bir hikâye var.',
    'Every graduate carries a unique journey. Together, those journeys form a community that continues to inspire, connect, and create opportunities.':
      'Her mezun kendine özgü bir yolculuk taşır. Bu yolculuklar birlikte ilham veren, bağ kuran ve fırsat yaratan bir topluluk oluşturur.',
    'Explore alumni profiles': 'Mezun profillerini keşfet',
    'Beyazıt Tower rising above the campus trees': 'Kampüs ağaçlarının üzerinde yükselen Beyazıt Kulesi',
    'A sense of belonging': 'Aidiyet duygusu',
    'The Faculty of Economics library reading room': 'İktisat Fakültesi kütüphanesinin okuma salonu',
    'Finding a path': 'Yolunu bulmak',
    'A garden path on the Beyazıt campus in autumn': 'Sonbaharda Beyazıt kampüsünde bir bahçe yolu',
    'Staying connected': 'Bağlı kalmak',
    'A community that moves forward': 'İleriye giden bir topluluk',
    'Stay connected to': 'Bundan sonrasına',
    'what comes next.': 'bağlı kalın.',
    'IU ATS connects İstanbul University graduates through professional opportunities, university announcements, and a shared digital community.':
      'İÜ ATS, İstanbul Üniversitesi mezunlarını kariyer fırsatları, üniversite duyuruları ve ortak bir dijital toplulukla buluşturur.',
    'Alumni profiles': 'Mezun profilleri',
    'Find the people at the heart of the university community.': 'Üniversite topluluğunun kalbindeki insanları bulun.',
    'Career opportunities': 'Kariyer fırsatları',
    'Explore open positions and take the next step in your career.': 'Açık pozisyonları inceleyin ve kariyerinizde bir sonraki adımı atın.',
    'University announcements': 'Üniversite duyuruları',
    'Keep up with news and updates from the university.': 'Üniversiteden haberleri ve güncellemeleri takip edin.',
    'Follow job applications and keep track of their status.': 'İş başvurularını ve durumlarını takip edin.',
    'Your next chapter': 'Sıradaki bölümünüz',
    'Once a student.': 'Bir kez öğrenci,',
    'Always connected.': 'her zaman bağlı.',
    'Your İstanbul University journey continues through the people, opportunities, and stories that connect us.':
      'İstanbul Üniversitesi yolculuğunuz bizi birbirimize bağlayan insanlar, fırsatlar ve hikâyelerle sürüyor.',
    'Enter Alumni Tracking System': 'Mezun Takip Sistemine Gir',
    'Explore Opportunities': 'Fırsatları Keşfet',
    'Create an account': 'Hesap oluştur',

    // Workspace home and about pages
    'Alumni Tracking System': 'Mezun Takip Sistemi',
    'The alumni': 'Mezun',
    'workspace.': 'çalışma alanı.',
    'Read university news, explore career opportunities and manage the records that keep the community connected.':
      'Üniversite haberlerini okuyun, kariyer fırsatlarını keşfedin ve topluluğu bir arada tutan kayıtları yönetin.',
    'Browse opportunities': 'Fırsatlara göz at',
    'The Beyazıt campus of İstanbul University': 'İstanbul Üniversitesi Beyazıt kampüsü',
    'Workspace sections': 'Çalışma alanı bölümleri',
    'Read and publish news for the alumni community.': 'Mezun topluluğu için haberleri okuyun ve yayımlayın.',
    'Browse openings and share a position.': 'Açık pozisyonlara göz atın ve ilan paylaşın.',
    'Review applications and follow their status.': 'Başvuruları inceleyin ve durumlarını takip edin.',
    'Manage user records, roles and account status.': 'Kullanıcı kayıtlarını, rolleri ve hesap durumlarını yönetin.',
    'Developer resources': 'Geliştirici kaynakları',
    'API documentation': 'API belgeleri',
    'Service health': 'Servis durumu',
    'Hello': 'Merhaba',
    'Named greeting': 'İsimle selamlama',
    'Sum': 'Toplama',
    'About IU ATS': 'İÜ ATS hakkında',
    'A shared': 'Ortak bir',
    'beginning.': 'başlangıç.',
    'The Alumni Tracking System keeps İstanbul University students, graduates and staff in touch after graduation: one place for university announcements, job openings and applications.':
      'Mezun Takip Sistemi, İstanbul Üniversitesi’nin öğrencilerini, mezunlarını ve personelini mezuniyetten sonra da bir arada tutar: üniversite duyuruları, iş ilanları ve başvurular tek bir yerde.',
    'Enter the workspace': 'Çalışma alanına gir',
    'Autumn trees in a garden of the Beyazıt campus': 'Beyazıt kampüsündeki bir bahçede sonbahar ağaçları',
    'What you can do': 'Neler yapabilirsiniz',
    'Find opportunities': 'Fırsatları bulun',
    'Browse internships and jobs shared with the community, and apply in ATS or through the employer’s own link.':
      'Toplulukla paylaşılan staj ve iş ilanlarına göz atın; ATS üzerinden ya da işverenin kendi bağlantısıyla başvurun.',
    'Follow announcements': 'Duyuruları takip edin',
    'Read news from the university, the career centre and the alumni office in one list.':
      'Üniversitenin, kariyer merkezinin ve mezunlar ofisinin haberlerini tek bir listede okuyun.',
    'Track applications': 'Başvurularınızı izleyin',
    'See where each job application stands: submitted, reviewed, accepted or rejected.':
      'Her iş başvurusunun durumunu görün: gönderildi, incelendi, kabul edildi ya da reddedildi.',
    'Keep records current': 'Kayıtları güncel tutun',
    'Administrators approve new accounts, assign roles and keep the information up to date.':
      'Yöneticiler yeni hesapları onaylar, rol atar ve bilgileri güncel tutar.',
    'Who it is for': 'Kimler için',
    'Studying at İstanbul University: reads announcements and applies to job postings.':
      'İstanbul Üniversitesi’nde okuyanlar: duyuruları okur ve iş ilanlarına başvurur.',
    'Completed a degree: adds graduation year and city at sign-up, and applies to job postings.':
      'Mezun olanlar: kayıt olurken mezuniyet yılını ve şehrini ekler, iş ilanlarına başvurur.',
    'Career centre and alumni office: shares announcements and job postings.':
      'Kariyer merkezi ve mezunlar ofisi: duyuru ve iş ilanı paylaşır.',
    'Administrator': 'Yönetici',
    'Approves new accounts, assigns roles and manages user records.': 'Yeni hesapları onaylar, rol atar ve kullanıcı kayıtlarını yönetir.',
    'How to join': 'Nasıl katılırım',
    'Choose student, graduate or staff and set a password.': 'Öğrenci, mezun ya da personel olarak seçin ve bir şifre belirleyin.',
    'Wait for approval': 'Onayı bekleyin',
    'An administrator checks the account and activates it.': 'Bir yönetici hesabı kontrol eder ve etkinleştirir.',
    'Use your e-mail and password to open the workspace.': 'E-posta ve şifrenizle çalışma alanını açın.',
    'Your data': 'Verileriniz',
    'ATS keeps only what it needs: your e-mail, your role and your password in protected (hashed) form; for graduates also name, graduation year and city.':
      'ATS yalnızca gerekenleri saklar: e-posta adresiniz, rolünüz ve korumalı (hash’lenmiş) şifreniz; mezunlar için ayrıca ad, mezuniyet yılı ve şehir.',
    'It never asks for an ID number, birth date or home address, in line with KVKK, the Turkish personal data protection law.':
      'KVKK’ya (Kişisel Verilerin Korunması Kanunu) uygun olarak kimlik numarası, doğum tarihi veya ev adresi istemez.',
    'About this project': 'Bu proje hakkında',
    'IU ATS is a student project for the Web Programming course (YBSB3001) at İstanbul University, Faculty of Economics, Management Information Systems, in the 2026 fall term. It is not an official university service, and the records you see are synthetic demo data.':
      'İÜ ATS, İstanbul Üniversitesi İktisat Fakültesi Yönetim Bilişim Sistemleri bölümünde 2026 güz döneminde Web Programlama (YBSB3001) dersi için hazırlanmış bir öğrenci projesidir. Resmî bir üniversite hizmeti değildir; gördüğünüz kayıtlar yapay demo verileridir.',
    'Built with NestJS, PostgreSQL and Prisma.': 'NestJS, PostgreSQL ve Prisma ile geliştirildi.',

    // Workspace: shared controls and messages
    'Try again': 'Tekrar dene',
    'Loading…': 'Yükleniyor…',
    'Unable to load page': 'Sayfa yüklenemedi',
    'The service could not be reached. Check your connection and try again.': 'Servise ulaşılamadı. Bağlantınızı kontrol edip tekrar deneyin.',
    'The request could not be completed. Please try again.': 'İstek tamamlanamadı. Lütfen tekrar deneyin.',
    'Choose…': 'Seçin…',
    'Cancel': 'İptal',
    'Delete': 'Sil',
    'Edit': 'Düzenle',
    'Open': 'Aç',
    'Save': 'Kaydet',
    'Save changes': 'Değişiklikleri kaydet',
    'Create': 'Oluştur',
    'Publish': 'Yayımla',
    'View JSON': 'JSON verisini gör',
    'Details': 'Ayrıntılar',
    'newest first': 'en yeni önce',
    'ID': 'No',
    'E-mail': 'E-posta',
    'Role': 'Rol',
    'Status': 'Durum',
    'Created': 'Oluşturuldu',
    'Actions': 'İşlemler',
    'Updated': 'Güncellendi',
    'Edited': 'Düzenlendi',
    // Announcements look
    'Latest announcement': 'Son duyuru',
    'Earlier announcements': 'Önceki duyurular',
    'Announcement': 'Duyuru',
    'More announcements': 'Diğer duyurular',
    'Read more': 'Devamını oku',
    '{n} min read': '{n} dk okuma',
    'New': 'Yeni',

    // Users, announcements and job postings
    'user': 'kullanıcı',
    'users': 'kullanıcı',
    'announcement': 'duyuru',
    'announcements': 'duyuru',
    'job posting': 'iş ilanı',
    'job postings': 'iş ilanı',
    // Events
    'Events': 'Etkinlikler',
    'event': 'etkinlik',
    'events': 'etkinlik',
    'New event': 'Yeni etkinlik',
    'Edit event #{id}': 'Etkinlik #{id} düzenle',
    'Back to the event': 'Etkinliğe dön',
    'All events': 'Tüm etkinlikler',
    'No events yet.': 'Henüz etkinlik yok.',
    'No upcoming events.': 'Yaklaşan etkinlik yok.',
    'upcoming first': 'yaklaşanlar önce',
    'Past events': 'Geçmiş etkinlikler',
    'Past event': 'Geçmiş etkinlik',
    'Upcoming': 'Yaklaşan',
    'Delete this event and its registrations?': 'Bu etkinlik ve kayıtları silinsin mi?',
    'No seat limit': 'Kontenjan sınırı yok',
    '{n} seats': '{n} kişilik',
    'Starts at (İstanbul time)': 'Başlangıç (İstanbul saati)',
    'Place (optional)': 'Yer (isteğe bağlı)',
    'Seats (optional)': 'Kontenjan (isteğe bağlı)',
    'Leave the seats empty for no limit. A new or moved event must start in the future.': 'Kontenjanı sınırsız bırakmak için boş bırakın. Yeni ya da tarihi değişen etkinlik ileri bir tarihte olmalı.',
    'Starts': 'Başlangıç',
    'Place': 'Yer',
    'Seats': 'Kontenjan',
    'Public holiday': 'Resmî tatil',
    'estimated date': 'tahmini tarih',
    'This date is a public holiday: {name}. You can still save the event.': 'Bu tarih resmî tatil: {name}. Etkinliği yine de kaydedebilirsiniz.',
    '{n} registered · no seat limit': '{n} kayıtlı · kontenjan sınırı yok',
    '{n} / {cap} registered': '{n} / {cap} kayıtlı',
    'Registration': 'Kayıt',
    'This event has ended.': 'Bu etkinlik sona erdi.',
    'Log in to register for this event.': 'Bu etkinliğe kaydolmak için giriş yapın.',
    'You are registered.': 'Bu etkinliğe kayıtlısınız.',
    'Cancel my registration': 'Kaydımı iptal et',
    'Cancel your registration for this event?': 'Bu etkinlikteki kaydınız iptal edilsin mi?',
    'This event is full.': 'Bu etkinliğin kontenjanı doldu.',
    '{n} seats left': '{n} yer kaldı',
    'Register for this event': 'Etkinliğe kaydol',
    'Participants': 'Katılımcılar',
    'Registered': 'Kayıt tarihi',
    'No one has registered yet.': 'Henüz kimse kaydolmadı.',
    'See upcoming meetups and talks, and organise one.': 'Yaklaşan buluşmaları ve söyleşileri görün, siz de düzenleyin.',
    'application': 'başvuru',
    'applications': 'başvuru',
    'Job postings': 'İş ilanları',
    'New user': 'Yeni kullanıcı',
    'New announcement': 'Yeni duyuru',
    'New job posting': 'Yeni iş ilanı',
    'Edit user #{id}': 'Kullanıcıyı düzenle #{id}',
    'Edit announcement #{id}': 'Duyuruyu düzenle #{id}',
    'Edit job posting #{id}': 'İş ilanını düzenle #{id}',
    'Back to the user': 'Kullanıcıya dön',
    'Back to the announcement': 'Duyuruya dön',
    'Back to the job posting': 'İş ilanına dön',
    'All users': 'Tüm kullanıcılar',
    'All announcements': 'Tüm duyurular',
    'All job postings': 'Tüm iş ilanları',
    'No users yet.': 'Henüz kullanıcı yok.',
    'No announcements yet.': 'Henüz duyuru yok.',
    'No job postings yet.': 'Henüz iş ilanı yok.',
    'User records': 'Kullanıcı kayıtları',
    'User #{id}': 'Kullanıcı #{id}',
    'Delete this announcement?': 'Bu duyuru silinsin mi?',
    'Delete this user and their applications?': 'Bu kullanıcı ve başvuruları silinsin mi?',
    'Delete this job posting and its applications?': 'Bu iş ilanı ve başvuruları silinsin mi?',
    'Apply by': 'Son başvuru',
    'Open until removed': 'Kaldırılana kadar açık',
    'Title': 'Başlık',
    'Company': 'Şirket',
    'City (optional)': 'Şehir (isteğe bağlı)',
    'Work type': 'Çalışma şekli',
    'Employment type': 'İstihdam türü',
    'Employment': 'İstihdam',
    'On-site': 'Ofiste',
    'Hybrid': 'Hibrit',
    'Remote': 'Uzaktan',
    'Full-time': 'Tam zamanlı',
    'Part-time': 'Yarı zamanlı',
    'Internship': 'Staj',
    'Contract': 'Sözleşmeli',
    'Description': 'Açıklama',
    'Description (optional)': 'Açıklama (isteğe bağlı)',
    'Apply link (optional)': 'Başvuru bağlantısı (isteğe bağlı)',
    'Deadline (optional)': 'Son başvuru tarihi (isteğe bağlı)',
    'Deadline': 'Son başvuru',
    'Leave the deadline empty to keep the posting open until it is removed.':
      'İlanın kaldırılana kadar açık kalması için son başvuru tarihini boş bırakın.',
    'Content': 'İçerik',
    'Use up to 120 characters for the title and 2,000 for the content.': 'Başlık için en fazla 120, içerik için en fazla 2.000 karakter kullanın.',
    'New users start with pending status.': 'Yeni kullanıcılar PENDING (onay bekliyor) durumuyla başlar.',
    'Change status': 'Durumu değiştir',
    'Save status': 'Durumu kaydet',
    'Apply in ATS': 'ATS üzerinden başvur',
    'No description': 'Açıklama yok',
    'City': 'Şehir',
    'Not stated': 'Belirtilmemiş',
    'Apply': 'Başvur',
    'Posted': 'Yayımlandı',

    // Job applications
    'Job applications': 'İş başvuruları',
    'No applications yet.': 'Henüz başvuru yok.',
    'Browse job postings': 'İş ilanlarına göz at',
    'Applicant': 'Başvuran',
    'Job posting': 'İş ilanı',
    'Applied': 'Başvuru tarihi',
    'Posting #{id}': 'İlan #{id}',
    'Withdraw': 'Geri çek',
    'Withdraw this application?': 'Bu başvuru geri çekilsin mi?',
    'To apply, open a job posting.': 'Başvurmak için bir iş ilanı açın.',
    'Cover letter': 'Ön yazı',
    'Cover letter (optional)': 'Ön yazı (isteğe bağlı)',
    'Submit application': 'Başvuruyu gönder',
    'Alumni and students can apply.': 'Mezunlar ve öğrenciler başvurabilir.',
    'Add a user to get started.': 'Başlamak için bir kullanıcı ekleyin.',
    '{title} at {company}': '{company} · {title}',
    'All applications to this posting': 'Bu ilana yapılan tüm başvurular',
    'Application #{id} to': 'Başvuru #{id} ·',
    'None': 'Yok',
    'Update': 'Güncelle',

    // System status page
    'Unavailable': 'Erişilemiyor',
    'Database': 'Veritabanı',
    'Service': 'Servis',
    'Version': 'Sürüm',
    'Uptime': 'Çalışma süresi',
    'Environment': 'Ortam',
    'JSON response': 'JSON yanıtı',
    'Raw JSON': 'Ham JSON',
    'Last response': 'Son yanıt',

    // Register page
    'Join IU ATS': 'İÜ ATS’ye katılın',
    'Join the alumni': 'Mezun',
    'network.': 'ağına katılın.',
    'Students, graduates and staff of İstanbul University share announcements, career opportunities and the people behind them.':
      'İstanbul Üniversitesi’nin öğrencileri, mezunları ve personeli duyuruları, kariyer fırsatlarını ve bunların arkasındaki insanları paylaşır.',
    'Create your account': 'Hesabınızı oluşturun',
    'I am joining as': 'Katılım türüm',
    'Student': 'Öğrenci',
    'Graduate': 'Mezun',
    'Staff': 'Personel',
    'I am studying at İstanbul University.': 'İstanbul Üniversitesi’nde okuyorum.',
    'I completed a degree at İstanbul University.': 'İstanbul Üniversitesi’nden mezun oldum.',
    'I work at the university, for example at the career centre.': 'Üniversitede çalışıyorum, örneğin kariyer merkezinde.',
    'Your account is created with this address.': 'Hesabınız bu adresle oluşturulur.',
    'Graduate details': 'Mezun bilgileri',
    'Full name': 'Ad soyad',
    'Graduation year': 'Mezuniyet yılı',
    // career and education history (My account)
    'Career history': 'İş geçmişi',
    'Education': 'Eğitim',
    'Add a job': 'İş ekle',
    'Edit job': 'İşi düzenle',
    'Add a degree': 'Derece ekle',
    'Edit degree': 'Dereceyi düzenle',
    'No jobs yet.': 'Henüz iş eklenmedi.',
    'No degrees yet.': 'Henüz derece eklenmedi.',
    'present': 'devam ediyor',
    'Position': 'Pozisyon',
    'Start date': 'Başlangıç tarihi',
    'End date (empty = current job)': 'Bitiş tarihi (boş = şu anki iş)',
    'Degree': 'Derece ve bölüm',
    'Institution': 'Okul',
    'Add': 'Ekle',
    'Back to my account': 'Hesabıma dön',
    'Leave the end date empty for your current job. Dates cannot be in the future.': 'Şu anki işiniz için bitiş tarihini boş bırakın. Tarihler ileride olamaz.',
    'For a degree still in progress, enter the year you expect to graduate.': 'Devam eden bir derece için mezun olmayı beklediğiniz yılı yazın.',
    'Delete this job from your history?': 'Bu iş geçmişinizden silinsin mi?',
    'Delete this degree from your history?': 'Bu derece geçmişinizden silinsin mi?',
    'Only alumni keep a career and education history.': 'İş ve eğitim geçmişi yalnızca mezunlar için tutulur.',
    // alumni directory (/directory)
    'Directory': 'Rehber',
    'Alumni directory': 'Mezun rehberi',
    'Search the alumni directory': 'Mezun rehberinde ara',
    'Search': 'Ara',
    'Name, city, company or school': 'Ad, şehir, şirket veya okul',
    'Clear search': 'Aramayı temizle',
    'E-mail addresses are not shown in the directory.': 'Rehberde e-posta adresleri gösterilmez.',
    'Results update as you type. E-mail addresses are not shown in the directory.': 'Sonuçlar siz yazdıkça güncellenir. Rehberde e-posta adresleri gösterilmez.',
    'Back to the directory': 'Rehbere dön',
    'No jobs listed.': 'İş bilgisi yok.',
    'No degrees listed.': 'Derece bilgisi yok.',
    // the bell (notifications.js)
    'Notifications': 'Bildirimler',
    'Notifications, {count} new': 'Bildirimler, {count} yeni',
    '{who} wants to connect with you.': '{who} sizinle bağlantı kurmak istiyor.',
    '{who} accepted your request. You can now see their e-mail address.': '{who} isteğinizi kabul etti. Artık e-posta adresini görebilirsiniz.',
    '{who} declined your request.': '{who} isteğinizi reddetti.',
    'Your application for {title}: {status}.': '{title} başvurunuz: {status}.',
    'reviewed': 'incelendi',
    'accepted': 'kabul edildi',
    'not accepted': 'kabul edilmedi',
    'New announcement: {title}': 'Yeni duyuru: {title}',
    'Your event {title} is {when}.': '{title} etkinliğiniz {when}.',
    '{accounts} waiting for your approval.': '{accounts} onayınızı bekliyor.',
    'account': 'hesap',
    'accounts': 'hesap',
    'Waiting for you': 'Sizi bekliyor',
    'No notifications. Requests, answers, application news and reminders appear here.': 'Bildirim yok. İstekler, yanıtlar, başvuru haberleri ve hatırlatmalar burada görünür.',
    'Notifications could not be loaded. Try again later.': 'Bildirimler yüklenemedi. Daha sonra yeniden deneyin.',
    // My account (workspace-account.js)
    'Career': 'Kariyer',
    'now': 'bugün',
    'Staff member': 'Personel',
    'Network': 'Ağınız',
    'connected': 'bağlantı',
    'waiting for you': 'yanıtınızı bekliyor',
    'sent, no answer yet': 'gönderildi, yanıt bekleniyor',
    'Open connections': 'Bağlantılara git',
    'In the directory': 'Rehberde',
    'See your directory page': 'Rehber sayfanızı görün',
    'Account summary': 'Hesap özeti',
    'Others who log in find you by name, class, city, job or degree. Your e-mail address is shown only to people you connect with.': 'Giriş yapanlar sizi ad, mezuniyet yılı, şehir, iş ya da dereceyle bulur. E-posta adresiniz yalnızca bağlantı kurduğunuz kişilere gösterilir.',
    '1 request waiting for your answer': 'Yanıtınızı bekleyen 1 istek',
    '{count} requests waiting for your answer': 'Yanıtınızı bekleyen {count} istek',
    'All connections': 'Tüm bağlantılar',
    'Accepting shares your e-mail address with them; declining is final.': 'Kabul ederseniz e-posta adresiniz bu kişiyle paylaşılır; reddetmek kesindir.',
    // connection requests (/connections and the alumnus page)
    'Waiting for an answer': 'Yanıt bekleniyor',
    'You sent a request on': 'İsteği gönderdiğiniz tarih:',
    '{name} has not answered yet.': '{name} henüz yanıt vermedi.',
    'Your note': 'Notunuz',
    'You are connected': 'Bağlantıdasınız',
    'Their note': 'Notu',
    'You can withdraw it until they answer.': 'Yanıt gelene kadar isteği geri çekebilirsiniz.',
    'Connections': 'Bağlantılar',
    '{count} waiting for your answer': '{count} yanıt bekliyor',
    'Connect': 'Bağlantı kur',
    'This is your own page.': 'Bu sizin sayfanız.',
    'Edit your history on My account': 'Geçmişinizi Hesabım sayfasında düzenleyin',
    'Connected since': 'Bağlantı tarihi:',
    'Remove connection': 'Bağlantıyı kaldır',
    "Remove this connection? You will no longer see each other's e-mail.": 'Bu bağlantı kaldırılsın mı? Artık birbirinizin e-postasını görmeyeceksiniz.',
    'Your request was declined.': 'İsteğiniz reddedildi.',
    'You declined their request.': 'Bu kişinin isteğini reddettiniz.',
    'Withdraw request': 'İsteği geri çek',
    'Withdraw your request?': 'İsteğiniz geri çekilsin mi?',
    '{name} asked to connect with you.': '{name} sizinle bağlantı kurmak istiyor.',
    'Accept': 'Kabul et',
    'Decline': 'Reddet',
    'Declined': 'Reddedildi',
    'Say who you are and why you would like to connect (optional).': 'Kim olduğunuzu ve neden bağlantı kurmak istediğinizi yazın (isteğe bağlı).',
    'Send request': 'İstek gönder',
    'Message': 'Mesaj',
    '{name} sees your request and your e-mail address, and can accept or decline it. Their e-mail address is shown to you only if they accept.': '{name} isteğinizi ve e-posta adresinizi görür; kabul edebilir ya da reddedebilir. Onun e-posta adresi size yalnızca kabul ederse gösterilir.',
    'A student': 'Bir öğrenci',
    'A staff member': 'Bir personel',
    'An administrator': 'Bir yönetici',
    'A graduate': 'Bir mezun',
    'Requests to connect, and the people you are connected with. E-mail addresses are shared only between connected people.': 'Bağlantı istekleri ve bağlantıda olduğunuz kişiler. E-posta adresleri yalnızca bağlantıdaki kişiler arasında paylaşılır.',
    'No requests yet. Find an alumnus with the search button and send a request from their page.': 'Henüz istek yok. Arama butonuyla bir mezun bulun ve sayfasından istek gönderin.',
    'Browse the directory': 'Rehbere göz at',
    'Waiting for your answer': 'Yanıtınızı bekleyenler',
    'No requests are waiting.': 'Bekleyen istek yok.',
    'Connected': 'Bağlantıdakiler',
    'No connections yet.': 'Henüz bağlantı yok.',
    'Sent': 'Gönderilenler',
    'No requests sent.': 'Gönderilen istek yok.',
    // the search button next to ☰ (people-search.js)
    'Search alumni': 'Mezun ara',
    'Suggestions': 'Öneriler',
    'Type at least 2 letters.': 'En az 2 harf yazın.',
    'Searching…': 'Aranıyor…',
    'See all results for “{q}”': '“{q}” için tüm sonuçlar',
    '{count} suggestions. Use the arrow keys to choose one.': '{count} öneri. Seçmek için ok tuşlarını kullanın.',
    'No alumni match “{q}”.': '“{q}” ile eşleşen mezun yok.',
    'The search could not be completed. Please try again.': 'Arama tamamlanamadı. Lütfen yeniden deneyin.',
    'graduate': 'mezun',
    'graduates': 'mezun',
    '{count}, newest graduates first': '{count}, en yeni mezunlar önce',
    '{count} match your search': 'Aramanıza uyan {count}',
    'Check the search and try again.': 'Aramayı kontrol edip yeniden deneyin.',
    'Class of {year}': '{year} mezunu',
    '{position} at {company}': '{company} · {position}',
    'No alumni match your search.': 'Aramanıza uyan mezun yok.',
    'No alumni in the directory yet.': 'Rehberde henüz mezun yok.',
    'From {first} to {last}.': '{first} ile {last} arası.',
    'City only, no street address.': 'Sadece şehir; açık adres yazmayın.',
    'I accept the privacy notice: ATS stores my e-mail and role and, for graduates, my name, graduation year and city. No ID number, birth date or home address is collected.':
      'Aydınlatma metnini kabul ediyorum: ATS e-posta adresimi ve rolümü, mezunlar için ayrıca adımı, mezuniyet yılımı ve şehrimi saklar. Kimlik numarası, doğum tarihi veya ev adresi istenmez.',
    'Create account': 'Hesap oluştur',
    'Use another e-mail address.': 'Başka bir e-posta adresi kullanın.',
    'Welcome to the network': 'Ağa hoş geldiniz',
    'Your account is saved and waiting for approval by an ATS administrator. You can log in once it is approved.':
      'Hesabınız kaydedildi ve bir ATS yöneticisinin onayını bekliyor. Onaylandıktan sonra giriş yapabilirsiniz.',
    'Password': 'Şifre',
    'At least 8 characters.': 'En az 8 karakter.',
    'Repeat password': 'Şifre (tekrar)',
    'The passwords do not match.': 'Şifreler aynı değil.',
    'Already registered?': 'Zaten kayıtlı mısınız?',

    // Login and logout
    'Log in': 'Giriş yap',
    'Log out': 'Çıkış yap',
    'Logged in as {email}': '{email} olarak giriş yapıldı',
    'Welcome back': 'Tekrar hoş geldiniz',
    'Log in to the': 'Mezun ağına',
    'alumni network.': 'giriş yapın.',
    'Use the e-mail and password you registered with. Only approved (ACTIVE) accounts can log in.':
      'Kayıt olurken kullandığınız e-posta ve şifreyle giriş yapın. Yalnızca onaylanmış (ACTIVE) hesaplar giriş yapabilir.',
    'Log in to your account': 'Hesabınıza giriş yapın',
    'No account yet?': 'Henüz hesabınız yok mu?',
    // Forgot my password (week 10)
    'Forgot your password?': 'Şifrenizi mi unuttunuz?',
    'The robot check could not be loaded. Check your connection and reload the page.': 'Robot kontrolü yüklenemedi. Bağlantınızı kontrol edip sayfayı yenileyin.',
    'Password help': 'Şifre yardımı',
    'Reset your password': 'Şifrenizi sıfırlayın',
    'Enter the e-mail you registered with. We will send you a link to choose a new password.': 'Kayıt olduğunuz e-postayı yazın. Yeni şifre seçmeniz için bir bağlantı göndereceğiz.',
    'Send reset link': 'Sıfırlama bağlantısı gönder',
    'Back to log in': 'Girişe dön',
    'Check your e-mail': 'E-postanızı kontrol edin',
    'If an account uses this e-mail, we sent it a link to reset the password. The link works for 60 minutes.': 'Bu e-postayla bir hesap varsa, şifre sıfırlama bağlantısı gönderdik. Bağlantı 60 dakika geçerlidir.',
    'Choose a new password': 'Yeni şifre seçin',
    'Choose a new password. After the change you are logged out everywhere and log in again with the new password.': 'Yeni bir şifre seçin. Değişiklikten sonra her yerde oturumunuz kapanır ve yeni şifreyle tekrar giriş yaparsınız.',
    'This link is not complete': 'Bu bağlantı eksik',
    'Open the link from the e-mail again, or ask for a new one.': 'E-postadaki bağlantıyı yeniden açın ya da yeni bir bağlantı isteyin.',
    'Ask for a new link': 'Yeni bağlantı iste',
    'New password': 'Yeni şifre',
    'Save new password': 'Yeni şifreyi kaydet',
    'Your password was changed': 'Şifreniz değiştirildi',
    'Log in with your new password.': 'Yeni şifrenizle giriş yapın.',
    'E-mail or password is incorrect.': 'E-posta veya şifre hatalı.',
    'You are logged in': 'Giriş yaptınız',
    'Log in to open this page.': 'Bu sayfayı açmak için giriş yapın.',

    // Admin panel
    'Admin': 'Yönetim',
    '{count} waiting for approval': '{count} hesap onay bekliyor',
    'Admin panel': 'Yönetim paneli',

    // The ☰ panel (account.js)
    'Open menu': 'Menüyü aç',
    'Close menu': 'Menüyü kapat',
    'Logged in as': 'Giriş yapan',
    'Settings': 'Ayarlar',
    'Language': 'Dil',
    'Theme': 'Tema',
    'Light': 'Açık',
    'Dark': 'Koyu',
    'Approve accounts, assign roles and manage the records.': 'Hesapları onaylayın, rol atayın ve kayıtları yönetin.',
    'Waiting for approval': 'Onay bekleyenler',
    'No accounts are waiting for approval.': 'Onay bekleyen hesap yok.',
    'Approve': 'Onayla',
    'Reject': 'Reddet',
    'You': 'Siz',
    'Role for {email}': '{email} için rol',
    'Status for {email}': '{email} için durum',
    'Delete {email} and their applications?': '{email} ve başvuruları silinsin mi?',
    'Manage content': 'İçerik yönetimi',
    'Manage announcements': 'Duyuruları yönet',
    'Manage job postings': 'İş ilanlarını yönet',
    'Review applications': 'Başvuruları incele',
    'Mail test': 'Mail testi',
    // Admin dashboard
    '{n} waiting for approval': '{n} onay bekliyor',
    '{n} in the last 30 days': 'son 30 günde {n}',
    'Upcoming events': 'Yaklaşan etkinlikler',
    '{n} events in all': 'toplam {n} etkinlik',
    'Open job postings': 'Açık iş ilanları',
    '{n} past the deadline': '{n} ilanın süresi doldu',
    '{n} not reviewed yet': '{n} henüz incelenmedi',
    '{n} registered · no limit': '{n} kayıt · sınırsız',
    'Full': 'Dolu',
    'Almost full': 'Neredeyse dolu',
    '{upcoming} upcoming, {past} past · {n} registrations in all': '{upcoming} yaklaşan, {past} geçmiş · toplam {n} kayıt',
    'Announcements per month': 'Aylara göre duyurular',
    'Users by role and status': 'Rol ve duruma göre kullanıcılar',
    'Total': 'Toplam',
    'Applications by status': 'Duruma göre başvurular',
    '{n} applications in all': 'toplam {n} başvuru',
    'Sends one e-mail through Mailtrap. It lands in the Mailtrap sandbox, never at a real address.': 'Mailtrap üzerinden bir e-posta gönderir. E-posta gerçek bir adrese değil, Mailtrap test kutusuna düşer.',
    'Send to': 'Alıcı',
    'Send test e-mail': 'Test e-postası gönder',
    'Sent to {email}. Open your Mailtrap sandbox to read it.': '{email} adresine gönderildi. Okumak için Mailtrap test kutunuzu açın.',
    'Only admins can open this page': 'Bu sayfayı yalnızca yöneticiler açabilir',
    'Your account is {role}. Ask an admin to give you the ADMIN role.': 'Hesabınızın rolü {role}. ADMIN rolü için bir yöneticiye başvurun.',
    'Joining as': 'Katılım türü',
    'Account': 'Hesap',
    'Name': 'Ad',
    'Graduated': 'Mezuniyet',

    // My account (task 7)
    'My account': 'Hesabım',
    'Member since': 'Üyelik tarihi',
    'Alumni profile': 'Mezun profili',
    'My applications': 'Başvurularım',
    'Shortcuts': 'Kısa yollar',
    'Open the admin panel': 'Yönetim panelini aç',

    // Error pages
    'Page not found — IU ATS': 'Sayfa bulunamadı — İÜ ATS',
    'Page not found': 'Sayfa bulunamadı',
    'The page you requested could not be found.': 'İstediğiniz sayfa bulunamadı.',
    'No page was found at {path}.': '{path} adresinde bir sayfa bulunamadı.',
    'Back to the home page': 'Ana sayfaya dön',
    'Open workspace': 'Çalışma alanını aç',
    'Something went wrong — IU ATS': 'Bir sorun oluştu — İÜ ATS',
    'Service error': 'Servis hatası',
    'Something went wrong': 'Bir sorun oluştu',
    'Something went wrong on our side. Please try again later.': 'Bizim tarafımızda bir sorun oluştu. Lütfen daha sonra tekrar deneyin.'
  };

  let lang = 'en';
  try {
    const saved = localStorage.getItem('lang');
    lang = saved === 'tr' || saved === 'en' ? saved : (navigator.language || '').toLowerCase().startsWith('tr') ? 'tr' : 'en';
  } catch {}
  document.documentElement.lang = lang;

  // t('User #{id}', { id: 5 }) → 'Kullanıcı #5' in Turkish, 'User #5' in English
  function t(text, values = {}) {
    const result = (lang === 'tr' && tr[text]) || text;
    return result.replace(/\{(\w+)\}/g, (match, name) => (name in values ? values[name] : match));
  }

  // "3 users" in English, "3 kullanıcı" in Turkish (no plural after a number)
  function count(n, one, many) {
    return n + ' ' + t(n === 1 ? one : many);
  }

  // Translates the text and the labels (aria-label, alt, title, placeholder) inside root.
  function translate(root) {
    if (lang === 'en') return;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      const text = node.nodeValue.trim();
      if (tr[text]) node.nodeValue = node.nodeValue.replace(text, tr[text]);
    }
    for (const element of root.querySelectorAll('[aria-label], [alt], [title], [placeholder]')) {
      for (const name of ['aria-label', 'alt', 'title', 'placeholder']) {
        const value = element.getAttribute(name);
        if (value && tr[value]) element.setAttribute(name, tr[value]);
      }
    }
  }

  // The landing headline animates word by word, so its words are rebuilt
  // for the chosen language: "Hikâye | burada bitmiyor." (the last word in italics).
  function translateHeadline() {
    const headline = document.querySelector('[data-headline]');
    if (!headline || lang === 'en') return;
    const lines = t(headline.dataset.headline).split('|');
    headline.replaceChildren(...lines.map((line, lineIndex) => {
      const lineNode = document.createElement('span');
      lineNode.className = 'headline-line';
      lineNode.setAttribute('aria-hidden', 'true');
      const words = line.split(' ');
      words.forEach((word, wordIndex) => {
        const clip = document.createElement('span');
        clip.className = 'clip';
        const last = lineIndex === lines.length - 1 && wordIndex === words.length - 1;
        const inner = document.createElement(last ? 'em' : 'span');
        inner.textContent = word;
        clip.append(inner);
        lineNode.append(clip, wordIndex < words.length - 1 ? ' ' : '');
      });
      return lineNode;
    }));
  }

  // Saves the chosen language and reloads the page in it (the ☰ panel calls this, account.js).
  function setLanguage(next) {
    if (next === lang) return;
    try { localStorage.setItem('lang', next); } catch {}
    location.reload();
  }

  function translatePage() {
    document.title = t(document.title);
    translateHeadline();
    translate(document.body);
  }

  window.i18n = {
    lang,
    locale: lang === 'tr' ? 'tr-TR' : 'en-GB',
    t,
    count,
    translate,
    translatePage,
    setLanguage
  };
})();
