import React, { useContext } from 'react';
import { CheckCircle2, Clock, Circle } from 'lucide-react';
import { LanguageContext } from '../contexts/LanguageContext';

export default function ProjectTimeline({ stages = [] }) {
  const { t } = useContext(LanguageContext);

  const defaultStages = [
    { id: '1', nameEn: 'Planning', nameTr: 'Planlama', status: 'completed' },
    { id: '2', nameEn: 'Design', nameTr: 'Tasarım', status: 'completed' },
    { id: '3', nameEn: 'Development', nameTr: 'Geliştirme', status: 'in_progress' },
    { id: '4', nameEn: 'Testing', nameTr: 'Test', status: 'pending' },
    { id: '5', nameEn: 'Review', nameTr: 'İnceleme', status: 'pending' },
    { id: '6', nameEn: 'Completed', nameTr: 'Tamamlandı', status: 'pending' },
  ];

  const displayStages = stages.length > 0 ? stages : defaultStages;

  return (
    <div className="w-full py-4">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative">
        {displayStages.map((stage, index) => {
          const isCompleted = stage.status === 'completed';
          const isInProgress = stage.status === 'in_progress';

          return (
            <div key={stage.id || index} className="flex-1 flex flex-row md:flex-col items-center gap-3 w-full">
              
              {/* Icon & Connector line */}
              <div className="flex items-center w-full">
                <div
                  className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs shrink-0 transition-all ${
                    isCompleted
                      ? 'bg-emerald-500 text-white shadow-md shadow-emerald-500/20'
                      : isInProgress
                      ? 'bg-amber-500 text-white ring-4 ring-amber-500/20 animate-pulse'
                      : 'bg-surface border border-border text-textSecondary'
                  }`}
                >
                  {isCompleted ? (
                    <CheckCircle2 className="w-5 h-5" />
                  ) : isInProgress ? (
                    <Clock className="w-4 h-4 animate-spin-slow" />
                  ) : (
                    <span>{index + 1}</span>
                  )}
                </div>

                {index < displayStages.length - 1 && (
                  <div
                    className={`hidden md:block h-1 flex-1 mx-2 rounded-full ${
                      isCompleted ? 'bg-emerald-500' : 'bg-border'
                    }`}
                  />
                )}
              </div>

              {/* Text */}
              <div className="text-left md:text-center">
                <span className="block text-xs font-bold text-text">
                  {t(stage, 'nameEn', 'nameTr')}
                </span>
                <span className="text-[10px] text-textSecondary capitalize">
                  {stage.status.replace('_', ' ')}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
