import React, { useEffect, useState, useContext } from 'react';
import VideoCard from '../components/VideoCard';
import { Film } from 'lucide-react';
import { LanguageContext } from '../contexts/LanguageContext';
import API from '../services/api';

export default function Videos() {
  const { language } = useContext(LanguageContext);
  const [videos, setVideos] = useState([]);
  const [classification, setClassification] = useState('All');

  useEffect(() => {
    API.post('/analytics/track', { path: '/videos' }).catch(() => {});
    fetchVideos();
  }, [classification]);

  const fetchVideos = () => {
    const url = classification === 'All' ? '/videos/public' : `/videos/public?classification=${classification}`;
    API.get(url).then((res) => setVideos(res.data)).catch(() => {});
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      <div className="text-center max-w-2xl mx-auto space-y-2">
        <span className="text-xs font-bold text-accent uppercase tracking-wider">
          {language === 'tr' ? 'Kurgu Vitrini' : 'Video Showcase'}
        </span>
        <h1 className="text-3xl font-extrabold text-text">
          {language === 'tr' ? 'Müziksiz Video Çalışmaları' : 'Video Editing Portfolio (No Music)'}
        </h1>
        <p className="text-xs text-textSecondary">
          {language === 'tr'
            ? 'Akademik, eğitici ve kurumsal içerikler için müziksiz hazırlanmış profesyonel kurgular.'
            : 'Clean voice clarity and crisp pacing without background audio distractions.'}
        </p>
      </div>

      {/* Filter */}
      <div className="flex justify-center gap-3">
        {['All', 'short', 'long'].map((cls) => (
          <button
            key={cls}
            onClick={() => setClassification(cls)}
            className={`px-4 py-2 rounded-xl text-xs font-bold capitalize transition-all ${
              classification === cls
                ? 'bg-accent text-white shadow-md'
                : 'bg-surface border border-border text-textSecondary hover:text-text'
            }`}
          >
            {cls === 'short' ? 'Short Videos' : cls === 'long' ? 'Long Videos' : 'All Videos'}
          </button>
        ))}
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {videos.map((v) => (
          <VideoCard key={v.id} video={v} />
        ))}
      </div>
    </div>
  );
}
