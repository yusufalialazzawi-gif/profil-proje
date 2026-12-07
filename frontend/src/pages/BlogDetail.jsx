import React, { useEffect, useState, useContext } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Calendar, Eye, Tag } from 'lucide-react';
import { LanguageContext } from '../contexts/LanguageContext';
import API from '../services/api';

export default function BlogDetail() {
  const { slug } = useParams();
  const { t } = useContext(LanguageContext);
  const [post, setPost] = useState(null);

  useEffect(() => {
    API.post('/analytics/track', { path: `/blog/${slug}` }).catch(() => {});
    API.get(`/blog/public/${slug}`).then((res) => setPost(res.data)).catch(() => {});
  }, [slug]);

  if (!post) {
    return <div className="py-20 text-center text-textSecondary text-xs">Loading article...</div>;
  }

  let tags = [];
  try { tags = typeof post.tags === 'string' ? JSON.parse(post.tags) : post.tags; } catch (e) {}

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <Link to="/blog" className="inline-flex items-center space-x-2 text-xs font-bold text-primary hover:underline">
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Blog</span>
      </Link>

      <div className="space-y-4">
        <span className="px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold uppercase tracking-wider">
          {post.category}
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-text leading-tight">
          {t(post, 'titleEn', 'titleTr')}
        </h1>

        <div className="flex items-center space-x-4 text-xs text-textSecondary pt-1 border-b border-border pb-4">
          <span className="flex items-center gap-1"><Calendar className="w-3.5 h-3.5" /> Published {new Date(post.publishDate).toLocaleDateString()}</span>
          <span className="flex items-center gap-1"><Eye className="w-3.5 h-3.5" /> {post.viewsCount} Views</span>
        </div>
      </div>

      {post.featuredImage && (
        <div className="rounded-2xl overflow-hidden border border-border h-80 sm:h-96 bg-black">
          <img
            src={post.featuredImage}
            alt={t(post, 'titleEn', 'titleTr')}
            className="w-full h-full object-cover"
          />
        </div>
      )}

      {/* Content */}
      <article className="prose dark:prose-invert max-w-none text-text text-sm sm:text-base leading-relaxed space-y-4">
        <p className="font-semibold text-textSecondary text-base border-l-4 border-primary pl-4 py-1 italic">
          {t(post, 'summaryEn', 'summaryTr')}
        </p>

        <div className="whitespace-pre-line">
          {t(post, 'contentEn', 'contentTr')}
        </div>
      </article>

      {/* Tags */}
      {tags.length > 0 && (
        <div className="pt-6 border-t border-border flex items-center space-x-2">
          <Tag className="w-4 h-4 text-primary" />
          <div className="flex flex-wrap gap-2">
            {tags.map((tg, idx) => (
              <span key={idx} className="px-2.5 py-1 rounded-lg bg-surface border border-border text-xs text-textSecondary">
                #{tg}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
