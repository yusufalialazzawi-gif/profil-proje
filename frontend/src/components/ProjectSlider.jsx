import React, { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight, Play, Pause } from 'lucide-react';
import ProjectCard from './ProjectCard';

export default function ProjectSlider({ projects = [] }) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlay, setIsAutoPlay] = useState(true);
  const autoPlayRef = useRef(null);

  const nextSlide = () => {
    if (projects.length === 0) return;
    setCurrentIndex((prev) => (prev + 1) % projects.length);
  };

  const prevSlide = () => {
    if (projects.length === 0) return;
    setCurrentIndex((prev) => (prev === 0 ? projects.length - 1 : prev - 1));
  };

  useEffect(() => {
    if (isAutoPlay && projects.length > 0) {
      autoPlayRef.current = setInterval(() => {
        nextSlide();
      }, 4000);
    }
    return () => clearInterval(autoPlayRef.current);
  }, [currentIndex, isAutoPlay, projects.length]);

  if (projects.length === 0) return null;

  return (
    <div className="relative group/slider">
      
      {/* Slider Controls Top */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setIsAutoPlay(!isAutoPlay)}
            className="px-3 py-1.5 rounded-lg bg-surface border border-border text-xs font-semibold text-textSecondary hover:text-text flex items-center space-x-1"
            title="Toggle Auto Slide"
          >
            {isAutoPlay ? <Pause className="w-3.5 h-3.5 text-primary" /> : <Play className="w-3.5 h-3.5 text-emerald-500" />}
            <span>{isAutoPlay ? 'Auto Sliding' : 'Paused'}</span>
          </button>
        </div>

        {/* Arrow Navigation Buttons */}
        <div className="flex items-center space-x-2">
          <button
            onClick={prevSlide}
            className="w-10 h-10 rounded-xl bg-surface border border-border text-textSecondary hover:text-text hover:border-primary flex items-center justify-center shadow-sm transition-all hover:scale-105 active:scale-95"
            title="Previous Project"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            onClick={nextSlide}
            className="w-10 h-10 rounded-xl bg-primary text-white shadow-md shadow-primary/20 flex items-center justify-center transition-all hover:scale-105 active:scale-95"
            title="Next Project"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Horizontal Sliding Track */}
      <div className="overflow-hidden rounded-2xl">
        <div
          className="flex transition-transform duration-700 ease-out gap-6"
          style={{
            transform: `translateX(-${currentIndex * 100}%)`,
          }}
        >
          {projects.map((proj) => (
            <div
              key={proj.id}
              className="w-full sm:w-[calc(50%-0.75rem)] lg:w-[calc(33.333%-1rem)] shrink-0 transition-all duration-500 hover:-translate-y-2"
            >
              <ProjectCard project={proj} />
            </div>
          ))}
        </div>
      </div>

      {/* Pagination Dots */}
      <div className="flex justify-center items-center space-x-2 mt-6">
        {projects.map((_, idx) => (
          <button
            key={idx}
            onClick={() => setCurrentIndex(idx)}
            className={`h-2 rounded-full transition-all duration-300 ${
              currentIndex === idx
                ? 'w-8 bg-primary shadow-md shadow-primary/30'
                : 'w-2 bg-border hover:bg-textSecondary'
            }`}
          />
        ))}
      </div>

    </div>
  );
}
