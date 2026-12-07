import React, { useEffect, useState, useContext } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Eye, ArrowRight, Search } from 'lucide-react';
import { LanguageContext } from '../contexts/LanguageContext';
import API from '../services/api';

export default function Blog() {
  const { language, t } = useContext(LanguageContext);
  const [posts, setPosts] = useState([]);
  const [search, setSearch] = useState('');

  useEffect(() => {
    API.post('/analytics/track', { path: '/blog' }).catch(() => {});
    fetchPosts();
  }, [search]);

  const fetchPosts = () => {
    let url = '/blog/public';
    if (search) url += `?search=${encodeURIComponent(search)}`;
    API.get(url).then((res) => setPosts(res.data)).catch(() => {});
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <span className="text-xs font-bold text-primary uppercase tracking-wider">
          {language === 'tr' ? 'Makaleler & Rehberler' : 'Articles & Tutorials'}
        </span>
        <h1 className="text-3xl font-extrabold text-text">Blog</h1>
      </div>

      {/* Search */}
      <div className="max-w-md mx-auto relative">
        <Search className="w-4 h-4 text-textSecondary absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          placeholder="Search articles..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-surface border border-border rounded-xl pl-10 pr-4 py-2 text-xs text-text focus:outline-none focus:border-primary"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {posts.map((post) => (
          <div key={post.id} className="group rounded-2xl bg-card border border-border overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 flex flex-col justify-between">
            <div>
              <div className="h-48 overflow-hidden bg-surface relative">
                <img
                  src={post.featuredImage || 'https://images.unsplash.com/photo-1516321318423-f06f85e504b3?w=800&q=80'}
                  alt={t(post, 'titleEn', 'titleTr')}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-primary text-white text-[10px] font-bold uppercase">
                  {post.category}
                </span>
              </div>

              <div className="p-5 space-y-2">
                <div className="flex items-center space-x-3 text-[10px] text-textSecondary">
                  <span className="flex items-center gap-1"><Calendar className="w-3 h-3" /> {new Date(post.publishDate).toLocaleDateString()}</span>
                  <span className="flex items-center gap-1"><Eye className="w-3 h-3" /> {post.viewsCount} Views</span>
                </div>

                <h3 className="font-bold text-text text-base group-hover:text-primary transition-colors line-clamp-2">
                  {t(post, 'titleEn', 'titleTr')}
                </h3>

                <p className="text-xs text-textSecondary line-clamp-3 leading-relaxed">
                  {t(post, 'summaryEn', 'summaryTr')}
                </p>
              </div>
            </div>

            <div className="p-5 pt-0">
              <Link
                to={`/blog/${post.slugEn || post.id}`}
                className="inline-flex items-center space-x-1 text-xs font-bold text-primary hover:underline"
              >
                <span>Read Full Article</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
