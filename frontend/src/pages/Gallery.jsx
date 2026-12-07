import React, { useEffect, useState, useContext } from 'react';
import { X, Image as ImageIcon } from 'lucide-react';
import { LanguageContext } from '../contexts/LanguageContext';
import API from '../services/api';

export default function Gallery() {
  const { language } = useContext(LanguageContext);
  const [items, setItems] = useState([]);
  const [selectedMedia, setSelectedMedia] = useState(null);

  useEffect(() => {
    API.post('/analytics/track', { path: '/gallery' }).catch(() => {});
    API.get('/meta/gallery/public').then((res) => setItems(res.data)).catch(() => {});
  }, []);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <span className="text-xs font-bold text-primary uppercase tracking-wider">
          {language === 'tr' ? 'Görsel Galeri' : 'Visual Gallery'}
        </span>
        <h1 className="text-3xl font-extrabold text-text">
          {language === 'tr' ? 'Çalışma & Sunum Galerisi' : 'Work & Presentation Gallery'}
        </h1>
      </div>

      {items.length === 0 ? (
        <div className="text-center py-16 text-textSecondary text-xs">
          No gallery media uploaded yet.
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
                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity p-4 flex flex-col justify-end">
                <span className="text-xs font-bold text-white">{item.title}</span>
                <span className="text-[10px] text-white/70 uppercase">{item.category}</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Lightbox Modal */}
      {selectedMedia && (
        <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-4">
          <div className="relative max-w-4xl w-full bg-surface rounded-2xl overflow-hidden border border-border p-4">
            <button
              onClick={() => setSelectedMedia(null)}
              className="absolute top-4 right-4 p-2 rounded-full bg-black/50 text-white hover:bg-black"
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
