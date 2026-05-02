'use client';

import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { DayData, WeekData } from '@/types';
import { useStore } from '@/store/useStore';
import { ArrowLeft, CheckCircle2, Circle, Lightbulb, BookOpen, Pencil, Type } from 'lucide-react';
import { BibleModal } from './BibleModal';
import { FontSizeControl } from './FontSizeControl';
import { cn } from '@/lib/utils';

interface LessonProps {
  week: WeekData;
  day: DayData;
  onBack: () => void;
}

export function Lesson({ week, day, onBack }: LessonProps) {
  const { progress, setVive, toggleEstudia, fontSize } = useStore();
  const dayProgress = progress[week.semana]?.[day.dia_id] || { vive: '', estudia: [] };
  
  const getViveInitialState = () => {
    const v = progress[week.semana]?.[day.dia_id]?.vive;
    return typeof v === 'string' ? { 0: v } : (v || {});
  };
  
  const [viveText, setViveText] = useState<Record<number, string>>(getViveInitialState());
  const [activeVerseIndex, setActiveVerseIndex] = useState<number | null>(null);
  const [showFontSize, setShowFontSize] = useState(false);

  // Dynamic font class used across all lesson content
  const textClass = fontSize === 'sm' ? 'text-sm' :
    fontSize === 'md' ? 'text-base' :
    fontSize === 'lg' ? 'text-lg' : 'text-xl';

  const titleClass = fontSize === 'sm' ? 'text-xl' :
    fontSize === 'md' ? 'text-2xl' :
    fontSize === 'lg' ? 'text-3xl' : 'text-4xl';

  // Sync local state when changing days
  useEffect(() => {
    setViveText(getViveInitialState());
  }, [week.semana, day.dia_id, progress]);

  const handleViveBlur = (idx: number, text: string) => {
    setVive(week.semana, day.dia_id, idx, text);
  };

  const openBibleModal = (index: number) => {
    setActiveVerseIndex(index);
  };

  const closeBibleModal = () => {
    if (activeVerseIndex !== null) {
      if (!dayProgress.estudia[activeVerseIndex]) {
        toggleEstudia(week.semana, day.dia_id, activeVerseIndex);
      }
      setActiveVerseIndex(null);
    }
  };

  const renderBlock = (block: any, idx: number) => {
    const baseStyles = "leading-[1.8]";
    const typeStyles = {
      p_italica: "italic text-justify mb-6 text-gray-600",
      p_normal: "text-justify mb-4 text-gray-800",
      cita_biblica_inicial: "italic text-center mb-6 text-gray-600 font-medium",
      cita_resaltada: "text-center text-[#10B981] font-bold py-6 text-xl bg-emerald-50 rounded-xl my-6 px-4",
      pregunta_central: "text-center font-bold my-6 text-gray-900 bg-gray-50 p-4 rounded-xl text-lg",
      pregunta_reflexion: "text-center font-bold my-6 text-gray-900 bg-gray-50 p-4 rounded-xl text-lg",
      oracion_final: "bg-gray-100 p-6 rounded-2xl italic text-gray-800 font-medium my-6",
    };

    if (block.tipo === 'lista_bullets' || block.tipo === 'lista_pasos') {
      const isOrdered = block.tipo === 'lista_pasos';
      const ListTag = isOrdered ? 'ol' : 'ul';
      return (
        <ListTag key={idx} className={cn("pl-6 mb-6 text-gray-800 space-y-2", isOrdered ? "list-decimal" : "list-disc", textClass, baseStyles)}>
          {Array.isArray(block.contenido) ? block.contenido.map((item: string, i: number) => (
            <li key={i} dangerouslySetInnerHTML={{ __html: item }} />
          )) : <li dangerouslySetInnerHTML={{ __html: block.contenido }} />}
        </ListTag>
      );
    }

    return (
      <div
        key={idx} 
        className={cn(
          baseStyles, 
          day.config?.sangria_parrafos && block.tipo === 'p_normal' ? 'text-indent-6' : '',
          typeStyles[block.tipo as keyof typeof typeStyles] || typeStyles.p_normal,
          textClass
        )}
        dangerouslySetInnerHTML={{ __html: block.contenido }}
      />
    );
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: -20 }}
      className="min-h-screen bg-white max-w-md mx-auto"
    >
      <header className="sticky top-0 z-10 bg-white/90 backdrop-blur-md px-4 py-4 flex items-center border-b border-gray-100">
        <button 
          onClick={onBack}
          className="p-2 -ml-2 rounded-full hover:bg-gray-100 transition-colors text-gray-700"
        >
          <ArrowLeft size={24} />
        </button>
        <div className="ml-2 flex-grow">
          <h2 className="text-[10px] font-bold text-gray-400 uppercase tracking-[0.2em] text-center">
            {typeof day.titulo_enriquecido === 'object' ? day.titulo_enriquecido.prefijo : `DÍA ${day.dia_id}`}
          </h2>
        </div>
        <button
          onClick={() => setShowFontSize(true)}
          className="p-2 rounded-full hover:bg-gray-100 transition-colors text-gray-400"
        >
          <Type size={20} />
        </button>
      </header>

      <main className="p-6 pb-32">
        {/* Enriched Title */}
        {typeof day.titulo_enriquecido === 'string' ? (
          <h1 
            className={cn("font-black tracking-tight leading-tight mb-8 text-gray-900", day.config?.alineacion_titulo === 'center' ? 'text-center' : '', titleClass)}
            dangerouslySetInnerHTML={{ __html: day.titulo_enriquecido }}
          />
        ) : (
          <h1 className={cn("font-black tracking-tight leading-tight mb-8 text-gray-900", titleClass)}>
            {day.titulo_enriquecido.texto_negro_inicio}
            <span className="text-[#10B981]">{day.titulo_enriquecido.texto_color}</span>
            {day.titulo_enriquecido.texto_negro_fin}
          </h1>
        )}

        {/* Enriched Body Blocks */}
        <div className="mb-10">
          {day.cuerpo_enriquecido.map((block, idx) => renderBlock(block, idx))}
        </div>

        <hr className="my-10 border-gray-100" />

        <div className="grid grid-cols-1 gap-6">
          {/* Recuerda */}
          <div className="bg-emerald-50 rounded-2xl p-6 border border-emerald-100">
            <div className="flex items-center gap-2 mb-4 text-emerald-600">
              <Lightbulb size={20} className="fill-emerald-100" />
              <h3 className="font-bold uppercase tracking-widest text-xs">Recuerda</h3>
            </div>
            <p 
              className={cn("text-emerald-900 font-medium leading-relaxed italic", textClass)}
              dangerouslySetInnerHTML={{ __html: `"${day.recuerda}"` }}
            />
          </div>

          {/* Estudia */}
          <div className="card p-6 border border-gray-100 shadow-sm">
            <div className="flex items-center gap-2 mb-6 text-gray-900">
              <BookOpen size={20} className="text-emerald-500" />
              <h3 className="font-bold uppercase tracking-widest text-xs">Estudia</h3>
            </div>
            <div className="flex flex-col gap-3">
              {day.estudia.map((verse, idx) => {
                const isRead = dayProgress.estudia[idx];
                return (
                  <button
                    key={idx}
                    onClick={() => openBibleModal(idx)}
                    className={cn(
                      "flex items-center justify-between p-4 rounded-xl border transition-all text-left",
                      isRead 
                        ? "bg-gray-50 border-gray-100 opacity-60" 
                        : "bg-white border-gray-200 hover:border-emerald-300 shadow-sm"
                    )}
                  >
                    <span className={cn("font-bold", textClass, isRead ? "text-gray-400" : "text-gray-700")}>
                      {verse}
                    </span>
                    {isRead ? (
                      <CheckCircle2 size={20} className="text-emerald-500" />
                    ) : (
                      <div className="w-5 h-5 rounded-full border-2 border-gray-200" />
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Vive */}
          <div className="card p-6 border border-gray-100 shadow-sm bg-white">
            <div className="flex items-center gap-2 mb-4 text-gray-900">
              <Pencil size={20} className="text-emerald-500" />
              <h3 className="font-bold uppercase tracking-widest text-xs">Vive la Lección</h3>
            </div>
            <div className="space-y-6 mb-6">
              {day.vive_la_leccion.map((q, idx) => (
                <div key={idx} className="flex flex-col gap-3">
                  <p className={cn("text-gray-600 leading-relaxed font-medium", textClass)} dangerouslySetInnerHTML={{ __html: q }} />
                  <textarea
                    value={viveText[idx] || ''}
                    onChange={(e) => setViveText({ ...viveText, [idx]: e.target.value })}
                    onBlur={() => handleViveBlur(idx, viveText[idx] || '')}
                    placeholder="Escribe tu reflexión aquí..."
                    className={cn(
                      "w-full bg-gray-50 border border-gray-100 rounded-2xl p-5 min-h-[120px] text-gray-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-all resize-none",
                      textClass
                    )}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>

      {/* Render Bible Modal */}
      <BibleModal
        isOpen={activeVerseIndex !== null}
        verseRef={activeVerseIndex !== null ? day.estudia[activeVerseIndex] : ''}
        onClose={closeBibleModal}
      />

      {/* Font Size Sheet */}
      <FontSizeControl isOpen={showFontSize} onClose={() => setShowFontSize(false)} />
    </motion.div>
  );
}
