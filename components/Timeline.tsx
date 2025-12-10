import React from 'react';
import { DailyPlan, TimelineEvent } from '../types';
import { Clock, BookOpen, Coffee, AlertCircle, CheckCircle2 } from 'lucide-react';

interface TimelineProps {
  plans: DailyPlan[];
}

const EventCard: React.FC<{ event: TimelineEvent; isLast: boolean }> = ({ event, isLast }) => {
  const getStyles = () => {
    switch (event.type) {
      case 'class':
        return 'bg-indigo-50 dark:bg-indigo-900/10 border-indigo-200 dark:border-indigo-800 text-indigo-900 dark:text-indigo-100';
      case 'study':
        return 'bg-emerald-50 dark:bg-emerald-900/10 border-emerald-200 dark:border-emerald-800 text-emerald-900 dark:text-emerald-100';
      case 'break':
        return 'bg-amber-50 dark:bg-amber-900/10 border-amber-200 dark:border-amber-800 text-amber-900 dark:text-amber-100 border-dashed';
      case 'deadline':
        return 'bg-rose-50 dark:bg-rose-900/10 border-rose-200 dark:border-rose-800 text-rose-900 dark:text-rose-100';
      default:
        return 'bg-slate-50 dark:bg-slate-800 border-slate-200';
    }
  };

  const getIcon = () => {
    switch (event.type) {
      case 'break': return <Coffee className="w-5 h-5 text-amber-500" />;
      case 'deadline': return <AlertCircle className="w-5 h-5 text-rose-500" />;
      case 'class': return <BookOpen className="w-5 h-5 text-indigo-500" />;
      default: return <CheckCircle2 className="w-5 h-5 text-emerald-500" />;
    }
  };

  return (
    <div className="relative pl-8 md:pl-10 pb-8">
      {/* Connector Line */}
      {!isLast && (
        <div className="absolute left-[11px] md:left-[15px] top-8 bottom-0 w-0.5 bg-slate-200 dark:bg-slate-700"></div>
      )}
      
      {/* Dot */}
      <div className={`absolute left-0 top-1 w-6 h-6 md:w-8 md:h-8 rounded-full border-4 border-white dark:border-slate-900 bg-slate-100 dark:bg-slate-700 flex items-center justify-center z-10 shadow-sm`}>
        <div className={`w-2 h-2 md:w-3 md:h-3 rounded-full ${
            event.type === 'break' ? 'bg-amber-400' :
            event.type === 'deadline' ? 'bg-rose-500' :
            event.type === 'class' ? 'bg-indigo-500' : 'bg-emerald-500'
        }`}></div>
      </div>

      {/* Content */}
      <div className={`p-4 md:p-5 rounded-2xl border ${getStyles()} transition-transform hover:scale-[1.01] hover:shadow-md`}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-2 mb-2">
            <div className="flex items-center gap-3">
                {getIcon()}
                <span className="font-bold text-base md:text-lg">{event.activity}</span>
            </div>
            <div className="flex items-center gap-2 text-sm font-mono opacity-70">
                <Clock size={14} />
                {event.time} ({event.duration}p)
            </div>
        </div>
        <p className="text-sm opacity-80 leading-relaxed">{event.description}</p>
      </div>
    </div>
  );
};

const Timeline: React.FC<TimelineProps> = ({ plans }) => {
  return (
    <div className="max-w-3xl mx-auto space-y-12 pb-20">
      {plans.map((dayPlan, idx) => (
        <div key={idx} className="relative animate-in slide-in-from-bottom-8 duration-700" style={{animationDelay: `${idx * 100}ms`}}>
          {/* Day Header */}
          <div className="flex items-center gap-4 mb-8 sticky top-0 bg-white/90 dark:bg-slate-950/90 backdrop-blur z-20 py-4 border-b border-slate-100 dark:border-slate-800">
            <h3 className="text-2xl font-bold text-slate-800 dark:text-white">{dayPlan.day}</h3>
            <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800"></div>
            <div className="flex flex-col items-end">
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Điểm tập trung</span>
                <span className="text-emerald-600 dark:text-emerald-400 font-bold font-mono">{dayPlan.focusScore}/100</span>
            </div>
          </div>
          
          <div className="mt-4">
            {dayPlan.events.map((evt, i) => (
              <EventCard key={i} event={evt} isLast={i === dayPlan.events.length - 1} />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
};

export default Timeline;