import React, { useEffect, useState, useContext } from 'react';
import { X, Image as ImageIcon } from 'lucide-react';
import { LanguageContext } from '../contexts/LanguageContext';
import API from '../services/api';
import { pickLang } from '../utils/i18n';

export default function Gallery() {
  const { language } = useContext(LanguageContext);
  const [items, setItems] = useState([]);
  const [selectedMedia, setSelectedMedia] = useState(null);

  useEffect(() => {
    API.post('/analytics/track', { path: '/gallery' }).catch(() => {});
    API.get('/meta/gallery/public').then((res) => setItems(res.data)).catch(() => {});
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14 space-y-10">
      <header className="border-b border-border pb-7 space-y-2 max-w-2xl">
        <h1 className="text-3xl sm:text-4xl font-extrabold text-text tracking-tight">
          {pickLang(language, 'المعرض البصري والتصاميم', 'Visual & Slide Gallery', 'Görsel & Sunum Galerisi')}
        </h1>
        <p className="text-sm sm:text-base text-textSecondary">
          {pickLang(
            language,
            'لقطات مختارة من واجهات المشاريع والعروض التقديمية والتصاميم البصرية.',
            'Selected snapshots from web interfaces, presentations, and visual designs.',
            'Web arayüzleri, sunum slaytları ve görsel tasarımlardan seçilmiş kareler.'
          )}
        </p>
      </header>

      {items.length === 0 ? (
        <div className="rounded-2xl bg-surface border border-border p-12 text-center space-y-2">
          <ImageIcon className="w-10 h-10 text-primary mx-auto opacity-70" />
          <p className="text-sm font-bold text-text">
            {pickLang(
              language,
              'لا توجد صور مرفوعة في المعرض حالياً.',
              'No gallery items uploaded yet.',
              'Henüz galeri görseli yüklenmedi.'
            )}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {items.map((item) => (
            <div
              key={item.id}
              onClick={() => setSelectedMedia(item)}
              className="group relative h-48 rounded-2xl overflow-hidden border border-border bg-black cursor-pointer shadow-sm hover:shadow-xl"
            >
              <img
                src={item.mediaUrl}
                alt={item.title}
                loading="lazy"
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity p-4 flex flex-col justify-end">
                <span className="text-xs font-bold text-white">{item.title}</span>
                <span className="text-[10px] text-white/70">{item.category}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {selectedMedia && (
        <div
          onClick={() => setSelectedMedia(null)}
          className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-4xl w-full bg-surface rounded-2xl overflow-hidden border border-border p-4"
          >
            <button
              type="button"
              onClick={() => setSelectedMedia(null)}
              className="absolute top-4 end-4 p-2 rounded-full bg-black/60 text-white hover:bg-black"
            >
              <X className="w-5 h-5" />
            </button>
            <img
              src={selectedMedia.mediaUrl}
              alt={selectedMedia.title}
              className="max-h-[80vh] w-full object-contain rounded-xl"
            />
            <div className="pt-3 text-center">
              <h4 className="font-bold text-text text-sm">{selectedMedia.title}</h4>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
