import React, { useContext } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Play, Trash2, ListVideo } from 'lucide-react';
import { LanguageContext } from '../../contexts/LanguageContext';
import { formatDuration, getVideoTitle } from '../../utils/videoFormatters';
import { pickLang, translateVideoCategory } from '../../utils/i18n';

export default function PlaylistDrawer({
  isOpen,
  queueVideos = [],
  onClose,
  onPlayVideo,
  onRemoveFromQueue,
  onClearQueue,
}) {
  const { language } = useContext(LanguageContext);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex justify-end"
        >
          <motion.div
            initial={{ x: language === 'ar' ? '-100%' : '100%' }}
            animate={{ x: 0 }}
            exit={{ x: language === 'ar' ? '-100%' : '100%' }}
            transition={{ type: 'tween', duration: 0.25 }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-surface h-full border-s border-border shadow-2xl flex flex-col"
          >
            <div className="p-4 border-b border-border flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ListVideo className="w-5 h-5 text-primary" />
                <h3 className="text-base font-extrabold text-text">
                  {pickLang(language, 'قائمة التشغيل', 'Up-Next Queue', 'Oynatma Sırası')}
                </h3>
                <span className="text-xs text-textSecondary tabular-nums">({queueVideos.length})</span>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="min-h-[38px] min-w-[38px] rounded-xl bg-card border border-border text-textSecondary hover:text-text flex items-center justify-center"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-2.5">
              {queueVideos.length === 0 ? (
                <div className="py-16 text-center space-y-2">
                  <ListVideo className="w-10 h-10 text-textSecondary/40 mx-auto" />
                  <p className="text-sm font-bold text-text">
                    {pickLang(language, 'قائمة التشغيل فارغة', 'Queue is empty', 'Oynatma sırası boş')}
                  </p>
                  <p className="text-xs text-textSecondary max-w-xs mx-auto">
                    {pickLang(
                      language,
                      'اضغط على زر الإضافة في أي بطاقة فيديو لتشغيلها تلقائياً بالتتابع.',
                      'Click the queue button on any video card to build your playback queue.',
                      'Oynatma sırası oluşturmak için herhangi bir video kartındaki ekle düğmesine tıklayın.'
                    )}
                  </p>
                </div>
              ) : (
                queueVideos.map((vid, idx) => {
                  const title = getVideoTitle(vid, language);
                  return (
                    <div
                      key={vid.id}
                      className="flex items-center gap-3 p-2.5 rounded-xl bg-bg border border-border hover:border-primary/40 transition-colors"
                    >
                      <span className="text-xs font-bold text-textSecondary w-5 text-center tabular-nums">
                        {idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          onPlayVideo(vid);
                          onClose();
                        }}
                        className="flex-1 min-w-0 flex items-center gap-3 text-start group"
                      >
                        <div className="relative w-14 h-18 shrink-0 rounded-lg overflow-hidden bg-black">
                          <img
                            src={vid.thumbnailUrl}
                            alt={title}
                            loading="lazy"
                            className="w-full h-full object-cover"
                          />
                          <span className="absolute bottom-0.5 end-0.5 px-1 rounded bg-black/80 text-white text-[9px] font-bold tabular-nums">
                            {formatDuration(vid.duration)}
                          </span>
                        </div>
                        <div className="min-w-0">
                          <h4 className="text-xs font-bold text-text group-hover:text-primary line-clamp-2">
                            {title}
                          </h4>
                          <p className="text-[10px] text-textSecondary truncate mt-0.5">
                            {translateVideoCategory(vid.category, language)}
                          </p>
                        </div>
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveFromQueue(vid.id)}
                        aria-label="Remove from queue"
                        className="p-2 rounded-lg text-textSecondary hover:text-rose-500 hover:bg-rose-500/10"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  );
                })
              )}
            </div>

            {queueVideos.length > 0 && (
              <div className="p-4 border-t border-border flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    onPlayVideo(queueVideos[0]);
                    onClose();
                  }}
                  className="flex-1 min-h-[44px] rounded-xl bg-primary text-white text-xs font-bold flex items-center justify-center gap-2 hover:opacity-95"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>{pickLang(language, 'تشغيل القائمة', 'Play Queue', 'Sırayı Oynat')}</span>
                </button>
                <button
                  type="button"
                  onClick={onClearQueue}
                  className="min-h-[44px] px-4 rounded-xl bg-card border border-border text-xs font-bold text-rose-500 hover:bg-rose-500/10"
                >
                  {pickLang(language, 'مسح الكل', 'Clear', 'Temizle')}
                </button>
              </div>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
