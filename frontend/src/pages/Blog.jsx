import React, { useEffect, useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Eye, ArrowRight, Search, BookOpen } from 'lucide-react';
import { LanguageContext } from '../contexts/LanguageContext';
import API from '../services/api';
import { pickLang } from '../utils/i18n';

export default function Blog() {
  const { language, t } = useContext(LanguageContext);
  const [posts, setPosts] = useState([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    API.post('/analytics/track', { path: '/blog' }).catch(() => {});
  }, []);

  useEffect(() => {
    let url = '/blog/public';
    if (search) url += `?search=${encodeURIComponent(search)}`;
    API.get(url).then((res) => setPosts(res.data)).catch(() => {});
  }, [search]);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-10">
      <header className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-border pb-7">
        <div className="space-y-2 max-w-xl">
          <h1 className="text-3xl sm:text-4xl font-extrabold text-text tracking-tight">
            {pickLang(language, 'المدونة والمقالات التقنية', 'Technical Blog & Articles', 'Teknik Blog & Makaleler')}
          </h1>
          <p className="text-sm sm:text-base text-textSecondary">
            {pickLang(
              language,
              'مقالات وشروحات في تطوير الويب، الخوارزميات، وصناعة المحتوى المرئي.',
              'Articles and guides covering full-stack development, performance, and visual craft.',
              'Web geliştirme, yazılım mimarisi ve görsel içerik üretimi üzerine yazılar.'
            )}
          </p>
        </div>

        <div className="relative w-full md:w-72">
          <Search className="w-4 h-4 text-textSecondary absolute start-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            placeholder={pickLang(language, 'ابحث في المقالات...', 'Search articles...', 'Makalelerde ara...')}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full bg-surface border border-border rounded-xl ps-10 pe-4 py-2.5 text-xs sm:text-sm text-text focus:outline-none focus:border-primary"
          />
        </div>
      </header>

      {posts.length === 0 ? (
        <div className="rounded-2xl bg-surface border border-border p-12 text-center space-y-2">
          <BookOpen className="w-10 h-10 text-primary mx-auto opacity-70" />
          <p className="text-sm font-bold text-text">
            {pickLang(
              language,
              'لا توجد مقالات منشورة حالياً.',
              'No articles published yet.',
              'Henüz yayınlanmış makale bulunmuyor.'
            )}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {posts.map((post) => (
            <article
              key={post.id}
              className="group rounded-2xl bg-surface border border-border overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between"
            >
              <div>
                <div className="h-48 overflow-hidden bg-card relative">
                  <img
                    src={
                      post.featuredImage ||
                      'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&q=80'
                    }
                    alt={t(post, 'titleEn', 'titleTr')}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <span className="absolute top-3 start-3 px-2.5 py-1 rounded-full bg-primary text-white text-[10px] font-bold">
                    {post.category}
                  </span>
                </div>

                <div className="p-5 space-y-2">
                  <div className="flex items-center gap-3 text-[11px] text-textSecondary">
                    <span className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />{' '}
                      {new Date(post.publishDate).toLocaleDateString()}
                    </span>
                    <span className="flex items-center gap-1 tabular-nums">
                      <Eye className="w-3 h-3" /> {post.viewsCount}
                    </span>
                  </div>

                  <h3 className="font-bold text-text text-base group-hover:text-primary transition-colors line-clamp-2">
                    {t(post, 'titleEn', 'titleTr')}
                  </h3>

                  <p className="text-xs sm:text-sm text-textSecondary line-clamp-3 leading-relaxed">
                    {t(post, 'summaryEn', 'summaryTr')}
                  </p>
                </div>
              </div>

              <div className="p-5 pt-0">
                <Link
                  to={`/blog/${post.slugEn || post.id}`}
                  className="inline-flex items-center gap-1.5 text-xs font-bold text-primary hover:underline"
                >
                  <span>{pickLang(language, 'اقرأ المقال كاملاً', 'Read Article', 'Devamını Oku')}</span>
                  <ArrowRight className="w-3.5 h-3.5 rtl:rotate-180" />
                </Link>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
