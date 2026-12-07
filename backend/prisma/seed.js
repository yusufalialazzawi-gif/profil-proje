const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // 1. Password hash for initial accounts
  const superAdminPassword = await bcrypt.hash('Admin123!', 10);
  const clientPassword = await bcrypt.hash('Client123!', 10);

  // 2. Create Super Admin User
  const superAdmin = await prisma.user.upsert({
    where: { email: 'admin@sayif.dev' },
    update: {},
    create: {
      email: 'admin@sayif.dev',
      name: 'Sayif (Super Admin)',
      password: superAdminPassword,
      role: 'SUPER_ADMIN',
      isVerified: true,
      language: 'en',
    },
  });

  // 3. Create Sample Client User
  const sampleClient = await prisma.user.upsert({
    where: { email: 'client@sayif.dev' },
    update: {},
    create: {
      email: 'client@sayif.dev',
      name: 'Alex Johnson',
      phone: '+1 555-0192',
      password: clientPassword,
      role: 'CLIENT',
      isVerified: true,
      language: 'en',
    },
  });

  console.log('👤 Users seeded: Super Admin & Client');

  // 4. Default Service Statuses
  const defaultStatuses = [
    { nameEn: 'New', nameTr: 'Yeni', color: '#3b82f6', order: 1, isDefault: true, isFinal: false },
    { nameEn: 'Reviewing', nameTr: 'Inceleniyor', color: '#8b5cf6', order: 2, isDefault: false, isFinal: false },
    { nameEn: 'Accepted', nameTr: 'Kabul Edildi', color: '#06b6d4', order: 3, isDefault: false, isFinal: false },
    { nameEn: 'In Progress', nameTr: 'Devam Ediyor', color: '#f59e0b', order: 4, isDefault: false, isFinal: false },
    { nameEn: 'Testing', nameTr: 'Test Ediliyor', color: '#ec4899', order: 5, isDefault: false, isFinal: false },
    { nameEn: 'Completed', nameTr: 'Tamamlandı', color: '#10b981', order: 6, isDefault: false, isFinal: true },
    { nameEn: 'Rejected', nameTr: 'Reddedildi', color: '#ef4444', order: 7, isDefault: false, isFinal: true },
  ];

  for (const status of defaultStatuses) {
    const existing = await prisma.serviceStatus.findFirst({ where: { nameEn: status.nameEn } });
    if (!existing) {
      await prisma.serviceStatus.create({ data: status });
    }
  }

  // 5. Default Availability (Monday to Friday, 09:00 - 17:00, break 12:00 - 13:00)
  for (let day = 0; day <= 6; day++) {
    const isClosed = day === 0 || day === 6; // Sunday & Saturday closed by default
    const existing = await prisma.availability.findFirst({ where: { dayOfWeek: day } });
    if (!existing) {
      await prisma.availability.create({
        data: {
          dayOfWeek: day,
          startTime: '09:00',
          endTime: '17:00',
          breakStart: '12:00',
          breakEnd: '13:00',
          isClosed: isClosed,
          slotDurationMinutes: 30,
        },
      });
    }
  }

  // 6. Default Services (AR / EN / TR)
  const services = [
    {
      titleAr: 'تطوير المواقع الإلكترونية',
      titleEn: 'Website Development',
      titleTr: 'Web Sitesi Geliştirme',
      descriptionAr: 'تطوير مواقع وتطبيقات ويب سريعة ومتجاوبة مع جميع الشاشات ومتوافقة مع محركات البحث باستخدام أحدث تقنيات الواجهات.',
      descriptionEn: 'High-performance, responsive, and SEO-optimized custom web applications built with modern frontend frameworks.',
      descriptionTr: 'Modern ön yüz teknolojileri ile oluşturulmuş yüksek performanslı, duyarlı ve SEO uyumlu özel web uygulamaları.',
      icon: 'Code',
      order: 1,
    },
    {
      titleAr: 'تطوير الأنظمة المتكاملة (Full-Stack)',
      titleEn: 'Full-Stack Development',
      titleTr: 'Full-Stack Geliştirme',
      descriptionAr: 'حلول ويب متكاملة تجمع بين واجهات React العصرية وخوادم Node.js/Express القوية وبنية قواعد بيانات آمنة وقابلة للتوسع.',
      descriptionEn: 'Complete web solutions combining modern React frontend with robust Node.js/Express APIs and secure relational database architecture.',
      descriptionTr: 'Modern React ön yüzünü güçlü Node.js/Express API\'leri ve güvenli ilişkisel veritabanı mimarisiyle birleştiren uçtan uca web çözümleri.',
      icon: 'Layers',
      order: 2,
    },
    {
      titleAr: 'مونتاج وموشن جرافيك احترافي (بدون موسيقى)',
      titleEn: 'Video Editing & Motion Graphics (No Music)',
      titleTr: 'Müziksiz Video Kurgu & Hareketli Grafik',
      descriptionAr: 'مونتاج فيديوهات وموشن جرافيك احترافي بدون موسيقى لمنصات Reels وYouTube والمحتوى التعليمي والإعلانات التجارية بنقاء صوتي عالٍ.',
      descriptionEn: 'Professional video editing and 60fps motion graphics without music for YouTube, Reels, course content, and corporate clips.',
      descriptionTr: 'YouTube, dikey Reels, ders içerikleri ve kurumsal videolar için 60fps müziksiz profesyonel kurgu ve hareketli grafik.',
      icon: 'Video',
      order: 3,
    },
    {
      titleAr: 'تصميم العروض التقديمية والشرائح',
      titleEn: 'Presentation & Slide Design',
      titleTr: 'Sunum & Slayt Tasarımı',
      descriptionAr: 'تصميم عروض تقديمية أكاديمية وتجارية منظمة وجذابة بصرياً توصل الأفكار التقنية المعقدة بوضوح وأناقة.',
      descriptionEn: 'Creative, structured, and clear academic or business presentation slides that communicate complex ideas with visual precision.',
      descriptionTr: 'Dikkat çeken ve fikirleri net bir şekilde ileten yaratıcı, yapılandırılmış okul veya iş sunum slaytları.',
      icon: 'Presentation',
      order: 4,
    },
  ];

  for (const service of services) {
    const existing = await prisma.service.findFirst({ where: { order: service.order } });
    if (existing) {
      await prisma.service.update({ where: { id: existing.id }, data: service });
    } else {
      await prisma.service.create({ data: service });
    }
  }

  // 7. Default Skills
  const skills = [
    { name: 'React.js', proficiency: 92, category: 'Frontend', order: 1, icon: 'Atom' },
    { name: 'JavaScript / ES6+', proficiency: 90, category: 'Frontend', order: 2, icon: 'FileCode' },
    { name: 'HTML5 & Vanilla CSS', proficiency: 95, category: 'Frontend', order: 3, icon: 'Palette' },
    { name: 'Node.js & Express.js', proficiency: 88, category: 'Backend', order: 4, icon: 'Server' },
    { name: 'REST API & WebSockets', proficiency: 85, category: 'Backend', order: 5, icon: 'Cpu' },
    { name: 'PostgreSQL & SQLite (Prisma)', proficiency: 82, category: 'Database', order: 6, icon: 'Database' },
    { name: 'Video Editing (Shorts & Long)', proficiency: 90, category: 'Video Editing', order: 7, icon: 'Film' },
    { name: 'Video Editing without Music', proficiency: 95, category: 'Video Editing', order: 8, icon: 'Scissors' },
    { name: 'Presentation Slide Design', proficiency: 90, category: 'Tools', order: 9, icon: 'MonitorPlay' },
    { name: 'Git & Version Control', proficiency: 85, category: 'Tools', order: 10, icon: 'GitBranch' },
  ];

  for (const skill of skills) {
    const existing = await prisma.skill.findFirst({ where: { name: skill.name } });
    if (!existing) {
      await prisma.skill.create({ data: skill });
    }
  }

  // 8. Default Projects (AR / EN / TR)
  const projects = [
    {
      titleAr: 'منصة تعليمية تفاعلية متكاملة',
      titleEn: 'Interactive Learning Platform',
      titleTr: 'Etkileşimli Eğitim Platformu',
      descriptionAr: 'تطبيق ويب متكامل (Full-Stack) للتعلم التفاعلي وإجراء الاختبارات الفورية ومتابعة تقدم الطلاب بلوحة تحكم متعددة الصلاحيات.',
      descriptionEn: 'A complete full-stack web application for interactive student learning, quiz execution, and progress tracking.',
      descriptionTr: 'Etkileşimli öğrenci eğitimi, sınav uygulaması ve gelişim takibi sunan eksiksiz full-stack web uygulaması.',
      category: 'Full-Stack',
      featuredImage: 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&q=80',
      technologies: JSON.stringify(['React.js', 'Node.js', 'Express', 'SQLite', 'WebSockets']),
      features: JSON.stringify(['Real-time quizzes', 'Student progress analytics', 'Light/Dark themes', 'Multi-role admin panel']),
      liveUrl: 'https://example.com/demo1',
      githubUrl: 'https://github.com/sayif/learning-platform',
      isFeatured: true,
      order: 1,
    },
    {
      titleAr: 'استوديو المونتاج والموشن جرافيك (بدون موسيقى)',
      titleEn: 'Motion Graphics & Video Editing Showcase',
      titleTr: 'Müziksiz Video & Hareketli Grafik Vitrini',
      descriptionAr: 'معرض أعمال مرئي بدقة 60 إطار/ثانية مخصص للمحتوى التقني والتعليمي والإعلاني مع تصميم صوتي نقي بدون موسيقى خلفية.',
      descriptionEn: 'A high-impact 60fps short & long-form video portfolio tailored for technical, educational, and commercial storytelling without background music.',
      descriptionTr: 'Arka plan müziği olmadan teknik, eğitici ve ticari anlatımlar için hazırlanmış 60fps video portföyü.',
      category: 'Video',
      featuredImage: '/thumbnails/videos/v16_pro_website_jazara_reel_60fps.webp',
      technologies: JSON.stringify(['Motion Graphics 60fps', 'Clean Sound Design', 'Kinetic Typography', 'Visual Storytelling']),
      features: JSON.stringify(['Clean voice clarity focus', 'Dynamic motion graphic callouts', '60fps fluid transitions', '9:16 & 16:9 formats']),
      liveUrl: '/videos',
      isFeatured: true,
      order: 2,
    },
    {
      titleAr: 'تصميم عروض تقديمية تقنية وأكاديمية تفاعلية',
      titleEn: 'Interactive Academic & Tech Presentations',
      titleTr: 'Etkileşimli Akademik & Teknik Sunumlar',
      descriptionAr: 'شرائح عرض احترافية مصممة لتبسيط هندسة البرمجيات والمفاهيم العلمية بتسلسل بصري واضح وتباين مدروس.',
      descriptionEn: 'Custom structured presentation slides designed for software architecture and scientific topics with clear visual hierarchy.',
      descriptionTr: 'Yazılım mimarisi ve bilimsel konular için net görsel hiyerarşiyle tasarlanmış özel sunum slaytları.',
      category: 'Presentation',
      featuredImage: 'https://images.unsplash.com/photo-1542744094-3a317272018a?w=800&q=80',
      technologies: JSON.stringify(['Slide Design', 'Visual Hierarchy', 'Infographics', 'Typography']),
      features: JSON.stringify(['Vector illustrations', 'High contrast light/dark slides', 'Structured content flow']),
      isFeatured: true,
      order: 3,
    },
  ];

  for (const project of projects) {
    const existing = await prisma.project.findFirst({ where: { order: project.order } });
    if (existing) {
      await prisma.project.update({ where: { id: existing.id }, data: project });
    } else {
      await prisma.project.create({ data: project });
    }
  }

  // 9. Real Portfolio Videos from Profile Videos (C:\Users\YUSUF\Desktop\vedeos)
  // Remove legacy placeholder sample videos if present
  await prisma.video.deleteMany({
    where: {
      videoUrl: {
        contains: 'commondatastorage.googleapis.com',
      },
    },
  });

  const videos = [
    {
      titleAr: 'إعلان ريلز سيف للتقنية – هوية بصرية وموشن جرافيك',
      titleEn: 'Saif Tech Reels Ad – Brand Motion Showcase',
      titleTr: 'Saif Tech Reels Reklamı – Marka Hareket Vitrini',
      descriptionAr: 'إعلان تجاري سريع الإيقاع يعرض خدمات سيف التقنية بأسلوب موشن جرافيك نظيف، تباين لوني مدروس، وانتقالات حركية سلسة بدقة 60 إطار/ثانية.',
      descriptionEn: 'Fast-paced commercial reel showcasing Saif Tech services with clean motion graphics, crisp typography, and smooth 60fps transitions.',
      descriptionTr: 'Saif Tech hizmetlerini temiz hareketli grafikler ve akıcı 60fps geçişlerle tanıtan ticari dikey video.',
      classification: 'short',
      category: 'الموشن جرافيك والإعلانات',
      subCategory: 'إعلانات تجارية',
      videoUrl: '/profile-videos/1.%20Video/Saif_Tech_Reels_Ad.mp4',
      thumbnailUrl: '/thumbnails/videos/v1_Saif_Tech_Reels_Ad.webp',
      duration: 34,
      views: 1240,
      isFeatured: true,
      tags: JSON.stringify(['موشن جرافيك', 'إعلان', 'ريلز', 'هوية بصرية', '60fps']),
      fileSizeMB: 15.77,
      resolution: '1080x1920',
      fps: 60,
      aspectRatio: '9:16',
      order: 1,
      createdAt: new Date('2026-11-02T12:00:00Z'),
    },
    {
      titleAr: 'خريطة العراق التفاعلية – موشن جرافيك ثلاثي الأبعاد',
      titleEn: 'Interactive Iraq Map – 2.5D Neon Motion Reel',
      titleTr: 'Etkileşimli Irak Haritası – 2.5D Hareketli Grafik',
      descriptionAr: 'تصميم خريطة جغرافية تفاعلية متوهجة بأسلوب 2.5D مع حركة كاميرا انسيابية وعرض بيانات بصري جذاب بدقة عالية.',
      descriptionEn: '2.5D neon choropleth map animation featuring fluid camera choreography and clean visual storytelling.',
      descriptionTr: 'Akıcı kamera hareketleri ve net görsel anlatımla hazırlanmış 2.5D harita animasyonu.',
      classification: 'short',
      category: 'الموشن جرافيك والإعلانات',
      subCategory: 'خرائط ورسوم بيانات',
      videoUrl: '/profile-videos/2.%20Video/iraq_map_reel_60fps.mp4',
      thumbnailUrl: '/thumbnails/videos/v2_iraq_map_reel_60fps.webp',
      duration: 27,
      views: 1890,
      isFeatured: true,
      tags: JSON.stringify(['خريطة العراق', '2.5D', 'موشن جرافيك', 'إنفوجرافيك', '60fps']),
      fileSizeMB: 24.32,
      resolution: '1080x1920',
      fps: 60,
      aspectRatio: '9:16',
      order: 2,
      createdAt: new Date('2026-11-23T10:00:00Z'),
    },
    {
      titleAr: 'ريلز صقر – مونتاج إبداعي بأسلوب جَزَره',
      titleEn: 'Saqr Showcase – Kinetic Typography Reel',
      titleTr: 'Saqr Vitrini – Kinetik Tipografi Videosu',
      descriptionAr: 'مونتاج حركي مكثف يجمع بين التايبوغرافي العربي المتحرك والانتقالات الفيزيائية السلسة مع توازن صوتي نقي بدون موسيقى.',
      descriptionEn: 'High-craft kinetic Arabic typography and physical whip-pan transitions engineered with crisp music-free sound design.',
      descriptionTr: 'Dinamik tipografi ve fiziksel geçişlerle hazırlanmış müziksiz yüksek kaliteli kurgu.',
      classification: 'short',
      category: 'الموشن جرافيك والإعلانات',
      subCategory: 'مونتاج ريلز',
      videoUrl: '/profile-videos/3.%20Video/saqr_jazara_reel_60fps.mp4',
      thumbnailUrl: '/thumbnails/videos/v3_saqr_jazara_reel_60fps.webp',
      duration: 26,
      views: 1520,
      isFeatured: false,
      tags: JSON.stringify(['مونتاج', 'تايبوغرافي', 'ريلز', 'مؤثرات صوتية', '60fps']),
      fileSizeMB: 16.58,
      resolution: '1080x1920',
      fps: 60,
      aspectRatio: '9:16',
      order: 3,
      createdAt: new Date('2026-11-24T12:00:00Z'),
    },
    {
      titleAr: 'أسرار الخطاف البصري الفيروسي – Viral Hook',
      titleEn: 'Viral Hook Blueprint – First 3 Seconds Mastery',
      titleTr: 'Viral Kanca Stratejisi – İlk 3 Saniye Kurgusu',
      descriptionAr: 'كيف تجذب انتباه المشاهد خلال أول 3 ثوانٍ باستخدام الإيقاع البصري والحركة الموجهة والكتابة المتزامنة مع الصوت.',
      descriptionEn: 'Mastering visual retention in the first 3 seconds using rhythm-synced typography and intentional motion hooks.',
      descriptionTr: 'İlk 3 saniyede izleyici dikkatini yakalamak için görsel ritim ve senkronize metin kurgusu.',
      classification: 'short',
      category: 'استراتيجيات ونصائح',
      subCategory: 'صناعة المحتوى',
      videoUrl: '/profile-videos/4.%20Video/viral_hook_reel_60fps.mp4',
      thumbnailUrl: '/thumbnails/videos/v4_viral_hook_reel_60fps.webp',
      duration: 44,
      views: 2150,
      isFeatured: true,
      tags: JSON.stringify(['Viral Hook', 'صناعة محتوى', 'ريلز', 'تسويق رقمي', '60fps']),
      fileSizeMB: 36.97,
      resolution: '1080x1920',
      fps: 60,
      aspectRatio: '9:16',
      order: 4,
      createdAt: new Date('2026-11-26T12:00:00Z'),
    },
    {
      titleAr: 'عرض ترويجي لتصميم وتطوير المواقع الإلكترونية',
      titleEn: 'Custom Website Development Promo Reel',
      titleTr: 'Özel Web Sitesi Geliştirme Tanıtım Videosu',
      descriptionAr: 'فيديو ترويجي يستعرض جودة تصميم المواقع الحديثة، استجابة الشاشات، والسرعة العالية لبناء حضور رقمي احترافي.',
      descriptionEn: 'Promotional showcase highlighting modern responsive web engineering, UI craft, and high-speed user experiences.',
      descriptionTr: 'Modern duyarlı web geliştirme ve yüksek hızlı kullanıcı deneyimini sergileyen tanıtım videosu.',
      classification: 'short',
      category: 'تطوير المواقع',
      subCategory: 'عروض ومشاريع',
      videoUrl: '/profile-videos/5.%20Video/website-promo-60fps.mp4',
      thumbnailUrl: '/thumbnails/videos/v5_website-promo-60fps.webp',
      duration: 39,
      views: 1410,
      isFeatured: false,
      tags: JSON.stringify(['تطوير مواقع', 'برمجة', 'واجهات مستخدم', 'إعلان', '60fps']),
      fileSizeMB: 28.39,
      resolution: '1080x1920',
      fps: 60,
      aspectRatio: '9:16',
      order: 5,
      createdAt: new Date('2026-11-23T16:00:00Z'),
    },
    {
      titleAr: 'الدليل الشامل لبناء موقع إلكتروني احترافي',
      titleEn: 'Complete Guide to Building a Professional Website',
      titleTr: 'Profesyonel Web Sitesi Kurma Rehberi',
      descriptionAr: 'شرح مرئي متكامل لخطوات إنشاء موقع إلكتروني ناجح من التخطيط وتجربة المستخدم حتى الإطلاق والأداء.',
      descriptionEn: 'End-to-end visual guide walking through planning, UX architecture, development, and launching a professional website.',
      descriptionTr: 'Planlamadan UX tasarımına ve yayına kadar profesyonel bir web sitesi kurmanın kapsamlı görsel rehberi.',
      classification: 'long',
      category: 'تطوير المواقع',
      subCategory: 'أدلة تعليمية',
      videoUrl: '/profile-videos/6.%20Video/website_guide_reel_60fps.mp4',
      thumbnailUrl: '/thumbnails/videos/v6_website_guide_reel_60fps.webp',
      duration: 70,
      views: 2680,
      isFeatured: true,
      tags: JSON.stringify(['دليل المواقع', 'تطوير ويب', 'تعليمي', 'UX/UI', '60fps']),
      fileSizeMB: 60.88,
      resolution: '1080x1920',
      fps: 60,
      aspectRatio: '9:16',
      order: 6,
      createdAt: new Date('2026-11-25T10:00:00Z'),
    },
    {
      titleAr: 'لماذا سرعة الموقع تصنع الفرق؟ تحسين الأداء',
      titleEn: 'Why Website Speed Matters – Performance Optimization',
      titleTr: 'Web Sitesi Hızı Neden Önemlidir? Performans Optimizasyonu',
      descriptionAr: 'توضيح تأثير سرعة التحميل على بقاء الزوار ومعدل التحويل، مع أهم تقنيات تسريع المواقع الحديثة.',
      descriptionEn: 'Visual breakdown of how page load speed impacts retention, SEO, and conversion rates with key optimization practices.',
      descriptionTr: 'Sayfa yükleme hızının kullanıcı tutma ve dönüşüm oranlarına etkisini anlatan performans özeti.',
      classification: 'short',
      category: 'تطوير المواقع',
      subCategory: 'الأداء والسرعة',
      videoUrl: '/profile-videos/7.%20Video/website_speed_reel_60fps.mp4',
      thumbnailUrl: '/thumbnails/videos/v7_website_speed_reel_60fps.webp',
      duration: 34,
      views: 1730,
      isFeatured: false,
      tags: JSON.stringify(['سرعة الموقع', 'أداء', 'SEO', 'تطوير ويب', '60fps']),
      fileSizeMB: 17.18,
      resolution: '1080x1920',
      fps: 60,
      aspectRatio: '9:16',
      order: 7,
      createdAt: new Date('2026-11-25T16:00:00Z'),
    },
    {
      titleAr: 'كيف تبدأ مشروعك الرقمي الجديد بخطوات صحيحة؟',
      titleEn: 'Launching a New Digital Project the Right Way',
      titleTr: 'Yeni Bir Dijital Projeye Doğru Başlangıç',
      descriptionAr: 'خارطة عملية مختصرة لتحويل مشروعك الجديد إلى منتج رقمي متكامل وموثوق دون إضاعة الوقت والميزانية.',
      descriptionEn: 'Practical roadmap for turning a new digital project into a reliable, scalable online product without wasted effort.',
      descriptionTr: 'Yeni bir projeyi zaman ve bütçe kaybetmeden güvenilir bir dijital ürüne dönüştürme yol haritası.',
      classification: 'short',
      category: 'استراتيجيات ونصائح',
      subCategory: 'إطلاق المشاريع',
      videoUrl: '/profile-videos/8.%20Video/new_project_reel_60fps.mp4',
      thumbnailUrl: '/thumbnails/videos/v8_new_project_reel_60fps.webp',
      duration: 29,
      views: 1340,
      isFeatured: false,
      tags: JSON.stringify(['مشروع جديد', 'ريادة أعمال', 'تخطيط', 'تطوير ويب']),
      fileSizeMB: 27.62,
      resolution: '1080x1920',
      fps: 60,
      aspectRatio: '9:16',
      order: 8,
      createdAt: new Date('2026-11-27T10:00:00Z'),
    },
    {
      titleAr: '5 أخطاء شائعة تدمر موقعك الإلكتروني',
      titleEn: '5 Common Mistakes That Hurt Your Website',
      titleTr: 'Web Sitenize Zarar Veren 5 Yaygın Hata',
      descriptionAr: 'رصد سريع لأكثر خمسة أخطاء تقنية وتصميمية تؤثر سلباً على تجربة المستخدم وكيفية تجنبها بذكاء.',
      descriptionEn: 'Fast visual checklist of the top 5 technical and UX mistakes that hurt websites and how to avoid them.',
      descriptionTr: 'Kullanıcı deneyimini olumsuz etkileyen en yaygın 5 teknik ve tasarım hatası ve çözümleri.',
      classification: 'short',
      category: 'استراتيجيات ونصائح',
      subCategory: 'أخطاء شائعة',
      videoUrl: '/profile-videos/9.%20Video/five_mistakes_reel_60fps.mp4',
      thumbnailUrl: '/thumbnails/videos/v9_five_mistakes_reel_60fps.webp',
      duration: 28,
      views: 1960,
      isFeatured: false,
      tags: JSON.stringify(['أخطاء المواقع', 'تجربة المستخدم', 'نصائح تقنية', 'UX']),
      fileSizeMB: 24.86,
      resolution: '1080x1920',
      fps: 60,
      aspectRatio: '9:16',
      order: 9,
      createdAt: new Date('2026-11-27T16:00:00Z'),
    },
    {
      titleAr: 'من مجرد فكرة إلى موقع إلكتروني متكامل',
      titleEn: 'From Raw Idea to Live Website',
      titleTr: 'Fikirden Canlı Web Sitesine Yolculuk',
      descriptionAr: 'رحلة بناء الموقع خطوة بخطوة: تحليل الفكرة، تصميم الواجهة، البرمجة الكاملة، ثم الإطلاق الفعلي.',
      descriptionEn: 'Step-by-step transformation from an initial concept to wireframes, full-stack code, and production launch.',
      descriptionTr: 'İlk fikirden arayüz tasarımına, kodlamaya ve canlı yayına kadar adım adım web sitesi süreci.',
      classification: 'short',
      category: 'تطوير المواقع',
      subCategory: 'عروض ومشاريع',
      videoUrl: '/profile-videos/10.%20Video/idea_to_website_reel_60fps.mp4',
      thumbnailUrl: '/thumbnails/videos/v10_idea_to_website_reel_60fps.webp',
      duration: 35,
      views: 1580,
      isFeatured: false,
      tags: JSON.stringify(['فكرة إلى موقع', 'تطوير ويب', 'مراحل العمل', 'Full-Stack']),
      fileSizeMB: 31.02,
      resolution: '1080x1920',
      fps: 60,
      aspectRatio: '9:16',
      order: 10,
      createdAt: new Date('2026-11-28T10:00:00Z'),
    },
    {
      titleAr: 'الإعلانات الممولة أم الموقع الإلكتروني؟ المقارنة الحاسمة',
      titleEn: 'Paid Ads vs. Your Own Website – Strategic Breakdown',
      titleTr: 'Ücretli Reklamlar mı, Kendi Web Siteniz mi?',
      descriptionAr: 'مقارنة ذكية ومرئية بين الاعتماد على الإعلانات المؤقتة وبين امتلاك موقع إلكتروني يبني أصلاً رقمياً دائماً.',
      descriptionEn: 'Clear visual comparison between temporary paid ads and owning a high-converting website as a lasting digital asset.',
      descriptionTr: 'Geçici reklamlar ile kalıcı dijital varlık oluşturan kendi web sitenize sahip olmanın stratejik karşılaştırması.',
      classification: 'short',
      category: 'استراتيجيات ونصائح',
      subCategory: 'التسويق والنمو',
      videoUrl: '/profile-videos/11.%20Video/ads_vs_website_reel_60fps.mp4',
      thumbnailUrl: '/thumbnails/videos/v11_ads_vs_website_reel_60fps.webp',
      duration: 55,
      views: 2290,
      isFeatured: true,
      tags: JSON.stringify(['إعلانات', 'موقع إلكتروني', 'تسويق', 'مقارنة', 'نمو الأعمال']),
      fileSizeMB: 44.17,
      resolution: '1080x1920',
      fps: 60,
      aspectRatio: '9:16',
      order: 11,
      createdAt: new Date('2026-11-28T16:00:00Z'),
    },
    {
      titleAr: 'دليل اختيار الاستضافة المناسبة لموقعك – Hosting Guide',
      titleEn: 'Web Hosting Guide – Choosing the Right Infrastructure',
      titleTr: 'Web Hosting Rehberi – Doğru Altyapı Seçimi',
      descriptionAr: 'شرح مبسط لأنواع الاستضافات السحابية والمشتركة والخوادم الخاصة وكيف تختار الأنسب لمشروعك.',
      descriptionEn: 'Simple visual guide to shared, VPS, and cloud hosting options so you pick the right infrastructure for your site.',
      descriptionTr: 'Paylaşımlı, VPS ve bulut barındırma seçeneklerini sade bir görsel anlatımla açıklayan rehber.',
      classification: 'short',
      category: 'البنية التحتية والاستضافة',
      subCategory: 'الاستضافة والنطاقات',
      videoUrl: '/profile-videos/12.%20Video/hosting_guide_reel_60fps.mp4',
      thumbnailUrl: '/thumbnails/videos/v12_hosting_guide_reel_60fps.webp',
      duration: 39,
      views: 1470,
      isFeatured: false,
      tags: JSON.stringify(['استضافة', 'Hosting', 'سحابة', 'بنية تحتية', 'خوادم']),
      fileSizeMB: 33.56,
      resolution: '1080x1920',
      fps: 60,
      aspectRatio: '9:16',
      order: 12,
      createdAt: new Date('2026-11-29T12:00:00Z'),
    },
    {
      titleAr: 'خارطة تعلم البرمجة في عصر الذكاء الاصطناعي',
      titleEn: 'AI Coding Roadmap – Learning Programming Today',
      titleTr: 'Yapay Zeka Çağında Programlama Yol Haritası',
      descriptionAr: 'كيف توظف أدوات الذكاء الاصطناعي بذكاء لتسريع تعلم البرمجة وبناء مشاريع حقيقية مع الحفاظ على الأساس الهندسي.',
      descriptionEn: 'How to leverage AI coding tools effectively while building strong computer science and software engineering fundamentals.',
      descriptionTr: 'Güçlü yazılım temellerini koruyarak yapay zeka araçlarıyla programlama öğrenme yol haritası.',
      classification: 'long',
      category: 'الذكاء الاصطناعي والبرمجة',
      subCategory: 'خارطة تعلم',
      videoUrl: '/profile-videos/13.%20Video/ai_coding_map_reel_60fps.mp4',
      thumbnailUrl: '/thumbnails/videos/v13_ai_coding_map_reel_60fps.webp',
      duration: 59,
      views: 2840,
      isFeatured: true,
      tags: JSON.stringify(['الذكاء الاصطناعي', 'برمجة', 'خارطة طريق', 'AI', 'تطوير']),
      fileSizeMB: 39.91,
      resolution: '1080x1920',
      fps: 60,
      aspectRatio: '9:16',
      order: 13,
      createdAt: new Date('2026-12-01T10:00:00Z'),
    },
    {
      titleAr: 'شرح مبسط بالسبورة البيضاء – الذكاء الاصطناعي بأسلوب قصصي',
      titleEn: 'Whiteboard AI Explainer – Visual Storytelling',
      titleTr: 'Beyaz Tahta Yapay Zeka Anlatımı – Görsel Hikaye',
      descriptionAr: 'فيديو تعليمي بأسلوب السبورة البيضاء والرسوم المبسطة لتوضيح مفاهيم الذكاء الاصطناعي بطريقة ممتعة وسهلة الفهم.',
      descriptionEn: 'Engaging whiteboard-style animated explainer simplifying AI concepts with crisp illustrations and clear narration.',
      descriptionTr: 'Yapay zeka kavramlarını sade çizimler ve akıcı anlatımla açıklayan beyaz tahta animasyonu.',
      classification: 'short',
      category: 'الذكاء الاصطناعي والبرمجة',
      subCategory: 'شروحات بصرية',
      videoUrl: '/profile-videos/14.%20Video/whiteboard_ai_chicken_60fps.mp4',
      thumbnailUrl: '/thumbnails/videos/v14_whiteboard_ai_chicken_60fps.webp',
      duration: 50,
      views: 1920,
      isFeatured: false,
      tags: JSON.stringify(['وايت بورد', 'ذكاء اصطناعي', 'شرح مبسط', 'أنيميشن']),
      fileSizeMB: 37.29,
      resolution: '1080x1920',
      fps: 60,
      aspectRatio: '9:16',
      order: 14,
      createdAt: new Date('2026-12-01T14:00:00Z'),
    },
    {
      titleAr: 'كيف تعمل مراكز البيانات والخوادم؟ Data Centers',
      titleEn: 'Inside Data Centers & Servers – How the Web Runs',
      titleTr: 'Veri Merkezleri ve Sunucular Nasıl Çalışır?',
      descriptionAr: 'جولة بصرية تشرح آلية عمل مراكز البيانات والسيرفرات العالمية التي تشغل المواقع والتطبيقات على مدار الساعة.',
      descriptionEn: 'Visual tour explaining how global data centers and servers power modern websites and cloud applications 24/7.',
      descriptionTr: 'Modern web sitelerini ve bulut uygulamalarını 7/24 çalıştıran veri merkezleri ve sunucuların görsel anlatımı.',
      classification: 'short',
      category: 'البنية التحتية والاستضافة',
      subCategory: 'الخوادم ومراكز البيانات',
      videoUrl: '/profile-videos/15.%20Video/data_centers_servers_reel_60fps.mp4',
      thumbnailUrl: '/thumbnails/videos/v15_data_centers_servers_reel_60fps.webp',
      duration: 43,
      views: 2050,
      isFeatured: false,
      tags: JSON.stringify(['مراكز البيانات', 'سيرفرات', 'Cloud', 'شبكات', 'تقنية']),
      fileSizeMB: 36.04,
      resolution: '1080x1920',
      fps: 60,
      aspectRatio: '9:16',
      order: 15,
      createdAt: new Date('2026-12-01T18:00:00Z'),
    },
    {
      titleAr: 'صناعة موقع احترافي بمستوى عالمي – ريلز إبداعي',
      titleEn: 'Crafting a World-Class Website – Studio Showcase Reel',
      titleTr: 'Dünya Standartlarında Web Sitesi Tasarımı – Vitrin',
      descriptionAr: 'أحدث إنتاج بصري يستعرض معايير بناء المواقع الاحترافية بأسلوب جَزَره السينمائي وحركة الكاميرا المتصلة بدقة 60fps.',
      descriptionEn: 'Latest flagship studio reel demonstrating world-class web engineering standards with continuous spatial motion at 60fps.',
      descriptionTr: '60fps kesintisiz hareketli grafiklerle dünya standartlarında web sitesi geliştirme ilkelerini sunan en yeni vitrin.',
      classification: 'long',
      category: 'الموشن جرافيك والإعلانات',
      subCategory: 'مونتاج ريلز',
      videoUrl: '/profile-videos/16.%20Video/pro_website_jazara_reel_60fps.mp4',
      thumbnailUrl: '/thumbnails/videos/v16_pro_website_jazara_reel_60fps.webp',
      duration: 69,
      views: 3120,
      isFeatured: true,
      tags: JSON.stringify(['موقع احترافي', 'موشن جرافيك', 'ريلز', '60fps', 'أحدث عمل']),
      fileSizeMB: 38.44,
      resolution: '1080x1920',
      fps: 60,
      aspectRatio: '9:16',
      order: 16,
      createdAt: new Date('2026-12-07T12:00:00Z'),
    },
  ];

  for (const vid of videos) {
    const existing = await prisma.video.findFirst({ where: { videoUrl: vid.videoUrl } });
    if (existing) {
      await prisma.video.update({ where: { id: existing.id }, data: vid });
    } else {
      await prisma.video.create({ data: vid });
    }
  }

  // 10. Default Testimonials (AR / EN / TR)
  const testimonials = [
    {
      clientName: 'David Miller',
      clientTitle: 'Project Lead',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&q=80',
      rating: 5,
      reviewAr: 'قدّم سيف موقعاً متكاملاً بأداء استثنائي وفي الوقت المحدد تماماً. كما أن أعماله في المونتاج بدون موسيقى كانت نقية ودقيقة واحترافية لأبعد حد!',
      reviewEn: 'Sayif delivered an exceptional full-stack website on time. His video editing skills without music were clear, precise, and highly professional!',
      reviewTr: 'Sayif zamanında olağanüstü bir full-stack web sitesi teslim etti. Müziksiz video kurgu becerileri net, hassas ve son derece profesyoneldi!',
      serviceName: 'Full-Stack Development',
      isApproved: true,
      isFeatured: true,
    },
    {
      clientName: 'Elena Rostova',
      clientTitle: 'Course Creator',
      avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=200&q=80',
      rating: 5,
      reviewAr: 'المونتاج الاحترافي بدون موسيقى خلفية جعل محتوانا التعليمي واضحاً جداً وسهل المتابعة، مع انتقالات بصرية جذابة. أنصح بالتعامل معه بشدة!',
      reviewEn: 'The video editing work without background audio made our educational content sound super clean and easy to follow. Highly recommended!',
      reviewTr: 'Arka plan sesi olmadan yapılan video kurgu çalışması, eğitici içeriğimizin süper temiz duyulmasını ve takip edilmesini sağladı. Şiddetle tavsiye ederim!',
      serviceName: 'Video Editing (No Music)',
      isApproved: true,
      isFeatured: true,
    },
  ];

  for (const t of testimonials) {
    const existing = await prisma.testimonial.findFirst({ where: { clientName: t.clientName } });
    if (existing) {
      await prisma.testimonial.update({ where: { id: existing.id }, data: t });
    } else {
      await prisma.testimonial.create({ data: t });
    }
  }

  // 11. Default Site Settings (Texts, Colors, Theme, SEO, Customization)
  const defaultSettings = [
    {
      key: 'hero_content',
      value: JSON.stringify({
        name: 'Sayif',
        nameAr: 'سيف',
        titleAr: 'مطور مواقع Full-Stack ومصمم موشن جرافيك',
        titleEn: 'Full-Stack Developer & Motion Video Editor',
        titleTr: 'Full-Stack Geliştirici & Video Editörü',
        bioAr: 'مطور ويب متكامل ومونتير موشن جرافيك بدأت رحلتي البرمجية عام 2025 بشغف نحو الإتقان الهندسي؛ أبني تطبيقات ويب سريعة وعصرية وأصنع فيديوهات احترافية بدقة 60fps بدون موسيقى وبسرد بصري واضح.',
        bioEn: 'Full-Stack Web Developer and 60fps Motion Video Editor who started programming in 2025. Focused on clean software architecture, modern responsive web apps, and high-impact music-free visual storytelling.',
        bioTr: '2025 yılında yazılıma başlayan Full-Stack Web Geliştirici ve 60fps Hareketli Grafik / Video Editörü. Temiz yazılım mimarisi, hızlı web uygulamaları ve müziksiz etkileyici görsel anlatım üzerine odaklanıyorum.',
        programmingStartYear: '2025',
        primaryCtaAr: 'استكشف الأعمال',
        primaryCtaEn: 'Explore Projects',
        primaryCtaTr: 'Projeleri İncele',
        secondaryCtaAr: 'اطلب خدمة',
        secondaryCtaEn: 'Request Service',
        secondaryCtaTr: 'Hizmet Talebi Oluştur',
        profileImage: '/profile.webp',
      }),
    },
    {
      key: 'about_content',
      value: JSON.stringify({
        titleAr: 'نبذة عن سيف',
        titleEn: 'About Sayif',
        titleTr: 'Sayif Hakkında',
        subtitleAr: 'هندسة برمجية نظيفة وسرد بصري متقن',
        subtitleEn: 'Clean Software Engineering & Sharp Visual Storytelling',
        subtitleTr: 'Temiz Yazılım Mühendisliği & Net Görsel Anlatım',
        bioAr: 'بدأت رحلتي في تطوير البرمجيات عام 2025 بهدف واضح: بناء تطبيقات ومواقع إلكترونية متكاملة تجمع بين الأداء العالي، وهياكل البيانات السليمة، وتجربة المستخدم الراقية. وإلى جانب البرمجة، أقدّم أعمال مونتاج وموشن جرافيك احترافية خالية من الموسيقى تركز على نقاء الصوت وقوة الرسالة البصرية.',
        bioEn: 'I started software development in 2025 with a clear goal: building reliable, high-speed full-stack web applications engineered with clean architecture and thoughtful UX. Alongside coding, I produce crisp 60fps motion graphics and video edits without distracting background music.',
        bioTr: '2025 yılında yazılım geliştirmeye net bir hedefle başladım: Temiz mimari ve özenli kullanıcı deneyimiyle hızlı, güvenilir full-stack web uygulamaları geliştirmek. Yazılımın yanında, dikkat dağıtıcı müzikler olmadan 60fps profesyonel video kurgu ve hareketli grafikler üretiyorum.',
        approachAr: 'كود منظم وقابل للصيانة يقترن بتصميم حديث وسرد بصري واضح.',
        approachEn: 'Modular, maintainable code paired with clean visual storytelling.',
        approachTr: 'Modüler, sürdürülebilir kod ile net görsel anlatımın birleşimi.',
        goalsAr: 'تطوير حلول رقمية عالية الجودة تضيف قيمة حقيقية ومستدامة لكل عميل ومشروع.',
        goalsEn: 'To deliver high-craft digital products and visual content that create lasting value for clients.',
        goalsTr: 'Danışanlar ve projeler için kalıcı değer üreten yüksek kaliteli dijital ürünler sunmak.',
      }),
    },
    {
      key: 'color_theme',
      value: JSON.stringify({
        light: {
          primary: '#2563eb',
          secondary: '#4f46e5',
          background: '#f8fafc',
          surface: '#ffffff',
          text: '#0f172a',
          textSecondary: '#475569',
          border: '#e2e8f0',
          accent: '#059669',
          card: '#f1f5f9',
          buttonText: '#ffffff',
        },
        dark: {
          primary: '#3b82f6',
          secondary: '#6366f1',
          background: '#07090e',
          surface: '#0d111a',
          text: '#f8fafc',
          textSecondary: '#94a3b8',
          border: '#1e293b',
          accent: '#10b981',
          card: '#131926',
          buttonText: '#ffffff',
        },
      }),
    },
    {
      key: 'typography_settings',
      value: JSON.stringify({
        fontFamily: 'Inter, system-ui, sans-serif',
        headingScale: 'normal',
        bodyFontSize: '16px',
        fontWeightHeading: '700',
        fontWeightBody: '400',
      }),
    },
    {
      key: 'section_config',
      value: JSON.stringify([
        { id: 'hero', nameAr: 'الرئيسية', nameEn: 'Home', nameTr: 'Ana Sayfa', isVisible: true, order: 1 },
        { id: 'about', nameAr: 'عني', nameEn: 'About', nameTr: 'Hakkımda', isVisible: true, order: 2 },
        { id: 'skills', nameAr: 'المهارات', nameEn: 'Skills', nameTr: 'Yetenekler', isVisible: true, order: 3 },
        { id: 'services', nameAr: 'الخدمات', nameEn: 'Services', nameTr: 'Hizmetler', isVisible: true, order: 4 },
        { id: 'projects', nameAr: 'المشاريع', nameEn: 'Projects', nameTr: 'Projeler', isVisible: true, order: 5 },
        { id: 'videos', nameAr: 'الفيديوهات', nameEn: 'Videos', nameTr: 'Videolar', isVisible: true, order: 6 },
        { id: 'certificates', nameAr: 'الشهادات', nameEn: 'Certificates', nameTr: 'Sertifikalar', isVisible: true, order: 7 },
        { id: 'testimonials', nameAr: 'آراء العملاء', nameEn: 'Testimonials', nameTr: 'Referanslar', isVisible: true, order: 8 },
        { id: 'blog', nameAr: 'المدونة', nameEn: 'Blog', nameTr: 'Blog', isVisible: true, order: 9 },
        { id: 'contact', nameAr: 'تواصل معي', nameEn: 'Contact', nameTr: 'İletişim', isVisible: true, order: 10 },
      ]),
    },
    {
      key: 'social_links',
      value: JSON.stringify([
        { platform: 'WhatsApp', url: 'https://wa.me/1234567890', isVisible: true, icon: 'MessageCircle' },
        { platform: 'Telegram', url: 'https://t.me/sayif_dev', isVisible: true, icon: 'Send' },
        { platform: 'GitHub', url: 'https://github.com/sayif', isVisible: true, icon: 'Github' },
        { platform: 'LinkedIn', url: 'https://linkedin.com/in/sayif', isVisible: true, icon: 'Linkedin' },
        { platform: 'Instagram', url: 'https://instagram.com/sayif_dev', isVisible: true, icon: 'Instagram' },
        { platform: 'Email', url: 'mailto:sayif@dev.com', isVisible: true, icon: 'Mail' },
      ]),
    },
    {
      key: 'seo_settings',
      value: JSON.stringify({
        siteTitleEn: 'Sayif — Full-Stack Developer & Video Editor',
        siteTitleTr: 'Sayif — Full-Stack Geliştirici & Video Editörü',
        metaDescriptionEn: 'Official Portfolio of Sayif. Full-Stack Web Developer (React & Node.js) and Video Editor specializing in clean music-free video edits and slides.',
        metaDescriptionTr: 'Sayif Resmi Portföyü. Full-Stack Web Geliştirici (React & Node.js) ve müziksiz kurgu ile sunumlarda uzmanlaşmış Video Editörü.',
        ogImage: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=800&q=80',
        keywords: 'Sayif, Full-Stack Developer, React, Node.js, Video Editor, No Music Video Editing, Presentations',
      }),
    },
    {
      key: 'smtp_config',
      value: JSON.stringify({
        host: 'smtp.gmail.com',
        port: 587,
        username: 'sayif.notifications@gmail.com',
        senderName: 'Sayif Platform',
        senderEmail: 'sayif.notifications@gmail.com',
        enabled: true,
      }),
    },
    {
      key: 'system_flags',
      value: JSON.stringify({
        chatEnabled: true,
        maintenanceMode: false,
        defaultLanguage: 'en',
        maintenanceMessageEn: 'Sayif Portfolio is currently undergoing scheduled maintenance. Please check back shortly!',
        maintenanceMessageTr: 'Sayif Portföyü şu anda planlı bakım aşamasındadır. Lütfen kısa süre sonra tekrar ziyaret edin!',
      }),
    },
    {
      key: 'cv_files',
      value: JSON.stringify({
        cvEnUrl: '',
        cvTrUrl: '',
        isVisible: true,
        buttonTextEn: 'Download Resume / CV',
        buttonTextTr: 'Özgeçmiş / CV İndir',
      }),
    },
  ];

  for (const setting of defaultSettings) {
    await prisma.siteSetting.upsert({
      where: { key: setting.key },
      update: { value: setting.value },
      create: { key: setting.key, value: setting.value },
    });
  }

  console.log('⚙️ Site Settings & Translations seeded');
  console.log('✅ Database seeding finished successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Error seeding database:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
