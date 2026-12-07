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

  // 6. Default Services
  const services = [
    {
      titleEn: 'Website Development',
      titleTr: 'Web Sitesi Geliştirme',
      descriptionEn: 'High-performance, responsive, and SEO-optimized custom web applications built with modern frontend frameworks.',
      descriptionTr: 'Modern ön yüz teknolojileri ile oluşturulmuş yüksek performanslı, duyarlı ve SEO uyumlu özel web uygulamaları.',
      icon: 'Code',
      order: 1,
    },
    {
      titleEn: 'Full-Stack Development',
      titleTr: 'Full-Stack Geliştirme',
      descriptionEn: 'Complete web solutions combining modern React frontend with robust Node.js/Express APIs and secure relational database architecture.',
      descriptionTr: 'Modern React ön yüzünü güçlü Node.js/Express API\'leri ve güvenli ilişkisel veritabanı mimarisiyle birleştiren uçtan uca web çözümleri.',
      icon: 'Layers',
      order: 2,
    },
    {
      titleEn: 'Video Editing (No Music)',
      titleTr: 'Müziksiz Video Editörlüğü',
      descriptionEn: 'Professional video editing without music for YouTube, short-form reels/TikToks, course content, and corporate clips.',
      descriptionTr: 'YouTube, dikey video/Reels, ders içerikleri ve kurumsal videolar için müziksiz profesyonel video kurgu ve montajı.',
      icon: 'Video',
      order: 3,
    },
    {
      titleEn: 'Presentation & Slide Design',
      titleTr: 'Sunum & Slayt Tasarımı',
      descriptionEn: 'Creative, structured, and stunning school or business presentation slides that capture attention and clearly communicate ideas.',
      descriptionTr: 'Dikkat çeken ve fikirleri net bir şekilde ileten yaratıcı, yapılandırılmış ve etkileyici okul veya iş sunum slaytları.',
      icon: 'Presentation',
      order: 4,
    },
  ];

  for (const service of services) {
    const existing = await prisma.service.findFirst({ where: { titleEn: service.titleEn } });
    if (!existing) {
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

  // 8. Default Projects
  const projects = [
    {
      titleEn: 'Interactive Learning Platform',
      titleTr: 'Etkileşimli Eğitim Platformu',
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
      titleEn: 'Educational Video Editing Suite Showcase',
      titleTr: 'Eğitici Video Kurgu Vitrini',
      descriptionEn: 'A high-impact short & long-form video editing portfolio tailored for academic, tutorial, and technical presentations without background music.',
      descriptionTr: 'Arka plan müziği olmadan akademik, eğitici ve teknik sunumlar için hazırlanmış yüksek etkili kısa ve uzun formatlı video kurgu portföyü.',
      category: 'Video',
      featuredImage: 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?w=800&q=80',
      technologies: JSON.stringify(['Video Editing (No Music)', 'Premiere Pro', 'After Effects', 'Pacing & Transitions']),
      features: JSON.stringify(['Clean voice clarity focus', 'Dynamic motion graphic callouts', 'Noise removal', 'Short & long form variants']),
      isFeatured: true,
      order: 2,
    },
    {
      titleEn: 'Interactive School Slide Presentation',
      titleTr: 'Etkileşimli Okul Sunum Slaytları',
      descriptionEn: 'Custom animated presentation slides designed for complex science and software architecture topics.',
      descriptionTr: 'Karmaşık bilim ve yazılım mimarisi konuları için tasarlanmış özel animasyonlu sunum slaytları.',
      category: 'Presentation',
      featuredImage: 'https://images.unsplash.com/photo-1542744094-3a317272018a?w=800&q=80',
      technologies: JSON.stringify(['Slide Design', 'Visual Hierarchy', 'Infographics', 'Typography']),
      features: JSON.stringify(['Vector illustrations', 'High contrast light/dark slides', 'Structured content flow']),
      isFeatured: true,
      order: 3,
    },
  ];

  for (const project of projects) {
    const existing = await prisma.project.findFirst({ where: { titleEn: project.titleEn } });
    if (!existing) {
      await prisma.project.create({ data: project });
    }
  }

  // 9. Default Videos
  const videos = [
    {
      titleEn: 'Full-Stack Architecture Deep Dive (No Music)',
      titleTr: 'Full-Stack Mimari Detaylı Anlatım (Müziksiz)',
      descriptionEn: 'A clean, crisp educational video walking through modern Node.js and React client-server communication without music background.',
      descriptionTr: 'Arka plan müziği olmadan modern Node.js ve React istemci-sunucu iletişimini anlatan temiz, net eğitici video.',
      classification: 'long',
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
      thumbnailUrl: 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&q=80',
      order: 1,
    },
    {
      titleEn: 'Quick React Tip: Custom Hooks in 60s',
      titleTr: 'Hızlı React İpucu: 60 Saniyede Özel Hook\'lar',
      descriptionEn: 'Short-form vertical video focusing on clean code practices for custom hooks.',
      descriptionTr: 'Özel hook\'lar için temiz kod pratiklerine odaklanan dikey kısa formatlı video.',
      classification: 'short',
      videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
      thumbnailUrl: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?w=800&q=80',
      order: 2,
    },
  ];

  for (const vid of videos) {
    const existing = await prisma.video.findFirst({ where: { titleEn: vid.titleEn } });
    if (!existing) {
      await prisma.video.create({ data: vid });
    }
  }

  // 10. Default Testimonials
  const testimonials = [
    {
      clientName: 'David Miller',
      clientTitle: 'Project Lead',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=200&q=80',
      rating: 5,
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
      reviewEn: 'The video editing work without background audio made our educational content sound super clean and easy to follow. Highly recommended!',
      reviewTr: 'Arka plan sesi olmadan yapılan video kurgu çalışması, eğitici içeriğimizin süper temiz duyulmasını ve takip edilmesini sağladı. Şiddetle tavsiye ederim!',
      serviceName: 'Video Editing (No Music)',
      isApproved: true,
      isFeatured: true,
    },
  ];

  for (const t of testimonials) {
    const existing = await prisma.testimonial.findFirst({ where: { clientName: t.clientName } });
    if (!existing) {
      await prisma.testimonial.create({ data: t });
    }
  }

  // 11. Default Site Settings (Texts, Colors, Theme, SEO, Customization)
  const defaultSettings = [
    {
      key: 'hero_content',
      value: JSON.stringify({
        name: 'Sayif',
        titleEn: 'Full-Stack Developer & Video Editor',
        titleTr: 'Full-Stack Geliştirici & Video Editörü',
        bioEn: 'Driven developer and creative video editor who started programming in 2025. Focused on mastering software craftsmanship, building robust full-stack applications, and delivering high-quality work to clients.',
        bioTr: '2025 yılında yazılıma başlayan istekli geliştirici ve yaratıcı video editörü. Yazılım ustalığında uzmanlaşmaya, sağlam full-stack uygulamalar inşa etmeye ve danışanlarına yüksek kaliteli işler sunmaya odaklanmaktadır.',
        programmingStartYear: '2025',
        primaryCtaEn: 'View Projects',
        primaryCtaTr: 'Projeleri İncele',
        secondaryCtaEn: 'Request Service',
        secondaryCtaTr: 'Hizmet Talebi Oluştur',
        profileImage: '/profile.jpg',
      }),
    },
    {
      key: 'about_content',
      value: JSON.stringify({
        titleEn: 'About Sayif',
        titleTr: 'Sayif Hakkında',
        subtitleEn: 'Passionate about Clean Code & Sharp Video Storytelling',
        subtitleTr: 'Temiz Kod & Net Video Anlatıcılığı Tutkusu',
        bioEn: 'I started learning software development in 2025 with a clear goal: to become a highly competent full-stack developer who crafts sleek web tools and delivers flawless video edits without distracting music. My focus is on total client satisfaction, clear communication, and continual self-improvement.',
        bioTr: '2025 yılında yazılım geliştirmeyi öğrenmeye net bir hedefle başladım: Şık web araçları hazırlayan, dikkat dağıtıcı müzikler olmadan kusursuz video kurguları teslim eden yetkin bir full-stack geliştirici olmak. Odak noktam tam müşteri memnuniyeti, net iletişim ve sürekli kendini geliştirmedir.',
        approachEn: 'Modular, maintainable code paired with clean visual storytelling.',
        approachTr: 'Modüler, sürdürülebilir kod ile net görsel anlatımın birleşimi.',
        goalsEn: 'To constantly expand software architectures and build intuitive products that solve real-world problems.',
        goalsTr: 'Yazılım mimarilerini sürekli genişletmek ve gerçek dünya sorunlarını çözen sezgisel ürünler inşa etmek.',
      }),
    },
    {
      key: 'color_theme',
      value: JSON.stringify({
        light: {
          primary: '#2563eb', // Professional blue
          secondary: '#7c3aed',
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
          primary: '#00f2fe',
          secondary: '#4facfe',
          background: '#030303',
          surface: '#0a0a0a',
          text: '#ffffff',
          textSecondary: '#a1a1aa',
          border: '#1f1f1f',
          accent: '#f093fb',
          card: '#111111',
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
        { id: 'hero', nameEn: 'Hero', nameTr: 'Ana Karşılama', isVisible: true, order: 1 },
        { id: 'about', nameEn: 'About', nameTr: 'Hakkımda', isVisible: true, order: 2 },
        { id: 'skills', nameEn: 'Skills', nameTr: 'Yetenekler', isVisible: true, order: 3 },
        { id: 'services', nameEn: 'Services', nameTr: 'Hizmetler', isVisible: true, order: 4 },
        { id: 'projects', nameEn: 'Projects', nameTr: 'Projeler', isVisible: true, order: 5 },
        { id: 'videos', nameEn: 'Videos', nameTr: 'Videolar', isVisible: true, order: 6 },
        { id: 'certificates', nameEn: 'Certificates', nameTr: 'Sertifikalar', isVisible: true, order: 7 },
        { id: 'testimonials', nameEn: 'Testimonials', nameTr: 'Referanslar', isVisible: true, order: 8 },
        { id: 'blog', nameEn: 'Blog', nameTr: 'Blog', isVisible: true, order: 9 },
        { id: 'contact', nameEn: 'Contact', nameTr: 'İletişim', isVisible: true, order: 10 },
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
