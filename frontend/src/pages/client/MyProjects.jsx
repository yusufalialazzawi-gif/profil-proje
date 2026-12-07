import React, { useContext } from 'react';
import ProjectTimeline from '../../components/ProjectTimeline';
import { Layers, Download, CheckCircle2 } from 'lucide-react';
import { LanguageContext } from '../../contexts/LanguageContext';

export default function MyProjects() {
  const { language } = useContext(LanguageContext);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-extrabold text-text">My Active Projects</h1>
        <p className="text-xs text-textSecondary">Monitor stage timelines and project deliverables</p>
      </div>

      <div className="p-6 rounded-2xl bg-card border border-border space-y-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-border pb-4">
          <div>
            <span className="text-[10px] font-bold text-primary uppercase">Full-Stack Development</span>
            <h2 className="text-xl font-bold text-text">E-Learning Student Platform</h2>
          </div>
          <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-500 border border-emerald-500/20 text-xs font-bold self-start">
            Stage 3: Development
          </span>
        </div>

        {/* Visual Timeline Progress */}
        <ProjectTimeline />

        {/* Project Files */}
        <div className="pt-4 border-t border-border space-y-3">
          <h4 className="text-xs font-bold text-text uppercase tracking-wider">Project Files & Deliverables</h4>
          <div className="p-4 rounded-xl bg-bg border border-border flex items-center justify-between text-xs">
            <div className="flex items-center space-x-3">
              <Layers className="w-5 h-5 text-primary" />
              <div>
                <span className="font-bold text-text block">Software Architecture Spec.pdf</span>
                <span className="text-textSecondary text-[10px]">Updated 2 days ago</span>
              </div>
            </div>
            <button className="px-3 py-1.5 rounded-lg bg-primary text-white text-xs font-semibold hover:opacity-90 flex items-center space-x-1">
              <Download className="w-3.5 h-3.5" />
              <span>Download</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
