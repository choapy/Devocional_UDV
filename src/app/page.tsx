'use client';

import { useState, useMemo } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { allWeeks } from '@/data';
import { Dashboard } from '@/components/Dashboard';
import { WeekDetail } from '@/components/WeekDetail';
import { Lesson } from '@/components/Lesson';
import { BibleView } from '@/components/BibleView';

export default function Home() {
  const [view, setView] = useState<'dashboard' | 'week' | 'lesson' | 'biblia'>('dashboard');
  const [activeWeekId, setActiveWeekId] = useState<number | null>(null);
  const [activeDayId, setActiveDayId] = useState<number | null>(null);

  const activeWeek = useMemo(
    () => allWeeks.find((w) => w.semana === activeWeekId),
    [activeWeekId]
  );

  const activeDay = useMemo(
    () => activeWeek?.dias.find((d) => d.dia_id === activeDayId),
    [activeWeek, activeDayId]
  );

  const handleSelectWeek = (weekId: number) => {
    setActiveWeekId(weekId);
    setView('week');
  };

  const handleSelectDay = (dayId: number) => {
    setActiveDayId(dayId);
    setView('lesson');
  };

  const handleBackToDashboard = () => {
    setView('dashboard');
  };

  const handleBackToWeek = () => {
    setView('week');
  };

  return (
    <div className="min-h-screen bg-gray-50 font-sans selection:bg-emerald-200 selection:text-emerald-900">
      <AnimatePresence mode="wait">
        {view === 'dashboard' && (
          <Dashboard
            key="dashboard"
            weeks={allWeeks}
            onSelectWeek={handleSelectWeek}
            onNavChange={setView}
            currentView={view}
          />
        )}
        
        {view === 'biblia' && (
          <motion.div key="biblia" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 20 }}>
            <BibleView />
            <button 
              onClick={handleBackToDashboard}
              className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-black/80 backdrop-blur-md text-white px-6 py-3 rounded-full font-bold shadow-2xl"
            >
              Volver a Inicio
            </button>
          </motion.div>
        )}

        {view === 'week' && activeWeek && (
          <WeekDetail
            key="week"
            week={activeWeek}
            onBack={handleBackToDashboard}
            onSelectDay={handleSelectDay}
          />
        )}

        {view === 'lesson' && activeWeek && activeDay && (
          <Lesson
            key="lesson"
            week={activeWeek}
            day={activeDay}
            onBack={handleBackToWeek}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
