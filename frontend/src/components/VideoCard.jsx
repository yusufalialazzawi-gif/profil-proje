import React, { useState, useContext } from 'react';
import { Play, Film, X } from 'lucide-react';
import { LanguageContext } from '../contexts/LanguageContext';

export default function VideoCard({ video }) {
  const { t } = useContext(LanguageContext);
  const [modalOpen, setModalOpen] = useState(false);

  return (
    <>
      <div className="group rounded-2xl bg-card border border-border overflow-hidden hover:border-primary/50 transition-all duration-300 shadow-sm hover:shadow-xl flex flex-col h-full">
        
        {/* Video Thumbnail with Play Overlay */}
        <div
          onClick={() => setModalOpen(true)}
          className="relative h-48 sm:h-52 overflow-hidden bg-black cursor-pointer"
        >
          <img
            src={video.thumbnailUrl || 'https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=800&q=80'}
            alt={t(video, 'titleEn', 'titleTr')}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-90"
          />

          {/* Classification Tag */}
          <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/70 backdrop-blur text-white text-[10px] font-bold uppercase tracking-wider flex items-center space-x-1 border border-white/20">
            <Film className="w-3 h-3 text-accent" />
            <span>{video.classification === 'short' ? 'Short Video' : 'Long Video'}</span>
          </div>

          {/* Play Button Overlay */}
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-12 h-12 rounded-full bg-primary/90 text-white flex items-center justify-center shadow-lg group-hover:scale-110 transition-transform duration-300">
              <Play className="w-5 h-5 fill-current ml-0.5" />
            </div>
          </div>
        </div>

        {/* Info */}
        <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
          <div>
            <h3 className="text-base font-bold text-text group-hover:text-primary transition-colors line-clamp-1">
              {t(video, 'titleEn', 'titleTr')}
            </h3>
            <p className="text-xs text-textSecondary line-clamp-2 leading-relaxed mt-1">
              {t(video, 'descriptionEn', 'descriptionTr')}
            </p>
          </div>

          <button
            onClick={() => setModalOpen(true)}
            className="w-full py-2 rounded-xl bg-surface border border-border text-xs font-semibold text-text hover:bg-primary hover:text-white transition-all duration-200"
          >
            Watch Video
          </button>
        </div>
      </div>

      {/* Default Browser Video Player Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="relative max-w-4xl w-full bg-surface rounded-2xl border border-border overflow-hidden shadow-2xl">
            <div className="p-4 border-b border-border flex items-center justify-between">
              <h3 className="font-bold text-text text-sm sm:text-base">
                {t(video, 'titleEn', 'titleTr')}
              </h3>
              <button
                onClick={() => setModalOpen(false)}
                className="p-1 rounded-lg text-textSecondary hover:text-text hover:bg-bg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-4 bg-black flex justify-center">
              {/* Using Browser Default Video Player */}
              <video
                src={video.videoUrl}
                controls
                autoPlay={false}
                className="max-h-[70vh] w-full rounded-xl"
              >
                Your browser does not support the video tag.
              </video>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
