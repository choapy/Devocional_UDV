'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { WeekData } from '@/types';
import { useStore } from '@/store/useStore';
import { Book, BookOpen, Home, ChevronRight } from 'lucide-react';
import { cn } from '@/lib/utils';

interface DashboardProps {
  weeks: WeekData[];
  onSelectWeek: (weekId: number) => void;
  onNavChange?: (view: 'dashboard' | 'week' | 'lesson' | 'biblia') => void;
  currentView?: string;
}

export function Dashboard({ weeks, onSelectWeek, onNavChange, currentView = 'dashboard' }: DashboardProps) {
  const [hasMounted, setHasMounted] = useState(false);
  const { isDayCompleted, chaptersRead } = useStore();

  useEffect(() => {
    setHasMounted(true);
  }, []);

  const getWeekProgress = (week: WeekData) => {
    let completedDays = 0;
    week.dias.forEach(day => {
      if (isDayCompleted(week.semana, day.dia_id, day)) {
        completedDays++;
      }
    });
    return completedDays;
  };

  const totalProgress = weeks.reduce((acc, week) => acc + getWeekProgress(week), 0);
  const totalDays = weeks.reduce((acc, week) => acc + week.dias.length, 0);
  const totalPercentage = Math.round((totalProgress / totalDays) * 100);

  if (!hasMounted) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-emerald-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col">
      {/* Top Header */}
      <header className="px-6 pt-8 pb-4">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h1 className="text-2xl font-extrabold text-gray-900 tracking-tight">Devocional UDV</h1>
            <p className="text-gray-500 text-sm font-medium">9 semanas de crecimiento</p>
          </div>
        </div>

        {/* Global Progress Card (Bento Style) */}
        <div className="card p-5 bg-white border border-gray-100 mb-8">
          <div className="flex justify-between items-end mb-3">
            <div>
              <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">Tu Progreso Total</p>
              <h2 className="text-3xl font-black text-gray-900">{totalPercentage}%</h2>
            </div>
            <p className="text-xs font-semibold text-emerald-600 bg-emerald-50 px-2 py-1 rounded-md">
              {totalProgress} / {totalDays} días
            </p>
          </div>
          <div className="w-full bg-gray-100 rounded-full h-3 overflow-hidden">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${totalPercentage}%` }}
              className="bg-emerald-500 h-full rounded-full"
            />
          </div>
        </div>

        <h2 className="text-lg font-bold text-gray-900 mb-4 px-1">Semanas</h2>
      </header>

      {/* Horizontal Weeks Scroll */}
      <div className="flex overflow-x-auto gap-4 px-6 pb-8 no-scrollbar snap-x snap-mandatory">
        {weeks.map((week, idx) => {
          const completedDays = getWeekProgress(week);
          const weekTotal = week.dias.length;
          const weekPerc = Math.round((completedDays / weekTotal) * 100);

          return (
            <motion.button
              key={week.semana}
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.05 }}
              onClick={() => onSelectWeek(week.semana)}
              className="flex-shrink-0 w-[280px] snap-start"
            >
              <div className="card h-[320px] p-6 flex flex-col relative overflow-hidden border border-gray-100 bg-white group shadow-lg">
                {/* Background Image */}
                <div
                  className="absolute inset-0 bg-cover bg-center transition-transform duration-700 group-hover:scale-110 opacity-40"
                  style={{ backgroundImage: `url(/portadas/S${week.semana}.jpg)` }}
                />

                {/* Simplified Light Gradient Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-white via-white/10 to-transparent z-0" />

                <div className="relative z-20 flex flex-col h-full">
                  <div className="mb-4">
                    <span className="bg-emerald-100 text-emerald-700 text-[10px] font-black uppercase tracking-widest px-2 py-1 rounded-full border border-emerald-200">
                      Semana {week.semana}
                    </span>
                  </div>

                  <h3 className="text-2xl font-black text-gray-900 leading-tight mb-4 group-hover:text-emerald-600 transition-colors">
                    {week.titulo_semana || week.titulo}
                  </h3>

                  <div className="mt-auto">
                    <div className="flex justify-between items-center text-sm mb-2">
                      <span className="text-gray-500 font-bold">{weekPerc}%</span>
                      <span className="text-gray-900 font-bold">{completedDays}/{weekTotal}</span>
                    </div>
                    <div className="w-full bg-gray-100 rounded-full h-1.5 overflow-hidden mb-4 shadow-inner">
                      <div
                        className="bg-emerald-500 h-full rounded-full transition-all duration-500"
                        style={{ width: `${weekPerc}%` }}
                      />
                    </div>
                    <div className="flex items-center text-emerald-600 font-bold text-xs uppercase tracking-wider group-hover:translate-x-1 transition-transform">
                      Continuar <ChevronRight size={14} className="ml-1" />
                    </div>
                  </div>
                </div>
              </div>
            </motion.button>
          );
        })}
        {/* Spacer for scroll padding */}
        <div className="flex-shrink-0 w-2" />
      </div>

      {/* Quick Stats (Chapters Read in Estudia) */}
      <div className="px-6 mb-24">
        <div className="card p-5 bg-white border border-gray-100 flex items-center gap-4">
          <div className="w-12 h-12 bg-emerald-50 rounded-2xl flex items-center justify-center flex-shrink-0">
            <BookOpen className="text-emerald-500" size={24} />
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase text-gray-400 tracking-widest">Capítulos Estudiados</p>
            <p className="text-2xl font-black text-gray-900">{chaptersRead}</p>
          </div>
        </div>
      </div>

      {/* Bottom Navigation Menu (2 tabs only: Inicio, Biblia) */}
      <nav className="fixed bottom-0 left-0 right-0 z-50 px-6 pb-6">
        <div className="max-w-md mx-auto bg-white/80 backdrop-blur-xl border border-gray-100 shadow-2xl rounded-3xl h-16 flex items-center justify-around px-4">
          <button
            onClick={() => onNavChange?.('dashboard')}
            className={cn("flex flex-col items-center gap-1 transition-colors", currentView === 'dashboard' ? "text-emerald-500" : "text-gray-400 hover:text-gray-600")}
          >
            <Home size={22} />
            <span className="text-[10px] font-bold uppercase">Inicio</span>
          </button>
          <button
            onClick={() => onNavChange?.('biblia')}
            className={cn("flex flex-col items-center gap-1 transition-colors", currentView === 'biblia' ? "text-emerald-500" : "text-gray-400 hover:text-gray-600")}
          >
            <Book size={22} />
            <span className="text-[10px] font-bold uppercase">Biblia</span>
          </button>
        </div>
      </nav>

      <style jsx global>{`
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}
      </style>
    </div>
  );
}
