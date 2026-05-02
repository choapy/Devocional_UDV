'use client';

import { motion } from 'framer-motion';
import { DayData, WeekData } from '@/types';
import { useStore } from '@/store/useStore';
import { ArrowLeft, CheckCircle2, Circle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface WeekDetailProps {
  week: WeekData;
  onBack: () => void;
  onSelectDay: (dayId: number) => void;
}

export function WeekDetail({ week, onBack, onSelectDay }: WeekDetailProps) {
  const { isDayCompleted } = useStore();

  // Find the first uncompleted day to highlight as "current"
  const firstUncompletedIndex = week.dias.findIndex(
    (day) => !isDayCompleted(week.semana, day.dia_id, day)
  );
  
  const currentDayIndex = firstUncompletedIndex === -1 ? week.dias.length - 1 : firstUncompletedIndex;

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="min-h-screen bg-gray-50 max-w-md mx-auto"
    >
      <header className="sticky top-0 z-10 bg-gray-50/80 backdrop-blur-md px-4 py-4 flex items-center border-b border-gray-200">
        <button 
          onClick={onBack}
          className="p-2 -ml-2 rounded-full hover:bg-gray-200 transition-colors text-gray-700"
        >
          <ArrowLeft size={24} />
        </button>
        <div className="ml-2">
          <h2 className="text-xs font-semibold text-emerald-600 uppercase tracking-widest">Semana {week.semana}</h2>
          <h1 className="text-lg font-black text-gray-900 leading-tight truncate max-w-[250px]">{week.titulo_semana || week.titulo}</h1>
        </div>
      </header>

      <div className="p-4 flex flex-col gap-4 pb-24">
        {week.dias.map((day, idx) => {
          const completed = isDayCompleted(week.semana, day.dia_id, day);
          const isCurrent = idx === currentDayIndex;

          return (
            <motion.button
              key={day.dia_id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              onClick={() => onSelectDay(day.dia_id)}
              className={cn(
                "card p-5 flex items-center gap-4 text-left border-2 transition-all",
                completed ? "border-transparent opacity-75 bg-gray-50" : 
                isCurrent ? "border-emerald-500 shadow-md ring-4 ring-emerald-50" : "border-transparent"
              )}
            >
              <div className={cn(
                "flex-shrink-0 w-12 h-12 rounded-2xl flex items-center justify-center text-sm font-black transition-colors",
                completed ? "bg-emerald-100 text-emerald-600" :
                isCurrent ? "bg-emerald-500 text-white shadow-lg" : "bg-gray-100 text-gray-400"
              )}>
                {day.dia_id}
              </div>
              
              <div className="flex-grow">
                {typeof day.titulo_enriquecido === 'string' ? (
                  <h3 
                    className={cn(
                      "font-bold text-base leading-snug",
                      completed ? "text-gray-400 line-through decoration-gray-300 [&>span]:!text-gray-400" : "text-gray-900"
                    )}
                    dangerouslySetInnerHTML={{ __html: day.titulo_enriquecido }}
                  />
                ) : (
                  <>
                    <p className="text-[9px] font-bold text-gray-400 uppercase tracking-[0.2em] mb-0.5">
                      {day.titulo_enriquecido.prefijo}
                    </p>
                    <h3 className={cn(
                      "font-bold text-base leading-snug",
                      completed ? "text-gray-400 line-through decoration-gray-300" : "text-gray-900"
                    )}>
                      {day.titulo_enriquecido.texto_negro_inicio}
                      <span className={completed ? "" : "text-emerald-600"}>
                        {day.titulo_enriquecido.texto_color}
                      </span>
                      {day.titulo_enriquecido.texto_negro_fin}
                    </h3>
                  </>
                )}
                {isCurrent && !completed && (
                  <p className="text-xs text-emerald-600 font-medium mt-1">Día actual</p>
                )}
              </div>

              <div className="flex-shrink-0 text-gray-400">
                {completed ? (
                  <CheckCircle2 className="text-lime-500" size={24} />
                ) : (
                  <Circle size={24} className={isCurrent ? "text-emerald-300" : "text-gray-300"} />
                )}
              </div>
            </motion.button>
          );
        })}
      </div>
    </motion.div>
  );
}
