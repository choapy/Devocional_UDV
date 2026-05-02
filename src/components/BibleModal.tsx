'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X, ChevronDown } from 'lucide-react';
import { useEffect, useState, useRef, useCallback } from 'react';
import { useStore } from '@/store/useStore';

function BibleTextDisplay({ verseRef, onLoaded }: { verseRef: string; onLoaded?: (count: number) => void }) {
  const { bibleData, setBibleData, fontSize } = useStore();
  const [versesText, setVersesText] = useState<any[]>([]);
  
  useEffect(() => {
    if (!bibleData) {
      // Fetch bibleData if it hasn't been loaded yet (e.g. user clicked a verse before visiting the Biblia tab)
      fetch(`/biblia/RVR1960_vid_149.json`)
        .then(r => r.json())
        .then(data => setBibleData(data))
        .catch(console.error);
      return;
    }
    
    // Very simple heuristic parser: "Salmos 103:1-5" or "1 Juan 1:3-4"
    try {
      const match = verseRef.match(/^(\d?\s*[a-zA-ZáéíóúÁÉÍÓÚñÑ.]+)\s+(\d+)(?::(\d+)(?:-(\d+))?)?/);
      if (match) {
        let bookName = match[1].trim().toLowerCase();
        // Handle common abbreviations or partial matches (including "S. Juan" -> "juan")
        const normalizeForMatch = (s: string) => 
          s.toLowerCase()
           .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
           .replace(/^s\.\s*/, '') // strip "S. " prefix from RVR1960 names
           .trim();
        
        const normInput = normalizeForMatch(bookName);
        const book = bibleData.books.find((b: any) => {
          const normName = normalizeForMatch(b.name);
          return normName === normInput || normName.includes(normInput) || normInput.includes(normName);
        });
        
        if (book) {
          const chapterNum = match[2];
          const startVerse = match[3] ? parseInt(match[3]) : 1;
          const endVerse = match[4] ? parseInt(match[4]) : (match[3] ? parseInt(match[3]) : 999);
          
          const chapter = book.chapters.find((c: any) => c.current?.human?.endsWith(` ${chapterNum}`));
          
          if (chapter) {
            const foundVerses = chapter.items.filter((item: any) => {
              if (item.type === 'verse') {
                const vNum = item.verse_numbers[0];
                return vNum >= startVerse && vNum <= endVerse;
              }
              return false;
            });
            setVersesText(foundVerses);
            onLoaded?.(foundVerses.length);
            return;
          }
        }
      }
    } catch(e) {}
    
    setVersesText([]); // not found or error
    onLoaded?.(0);
  }, [verseRef, bibleData]);

  const textClass = fontSize === 'sm' ? 'text-sm' :
    fontSize === 'md' ? 'text-lg' :
    fontSize === 'lg' ? 'text-xl' : 'text-2xl';

  if (!bibleData) {
    return <p className="text-gray-400 italic">Cargando Biblia...</p>;
  }

  if (versesText.length === 0) {
    return (
      <div className="prose prose-emerald">
        <p className={`text-gray-700 leading-loose italic ${textClass}`}>
          No se pudo cargar el texto para <strong className="font-semibold text-emerald-600">{verseRef}</strong>. 
          Por favor, abre la pestaña de Biblia para leerlo manualmente.
        </p>
      </div>
    );
  }

  return (
    <div className="prose prose-emerald">
      <h4 className="text-emerald-600 font-bold mb-4">{verseRef}</h4>
      {versesText.map((v, idx) => (
        <span key={idx} className={`text-gray-800 leading-relaxed block mb-3 ${textClass}`}>
          <sup className="text-xs font-bold text-gray-400 mr-1.5">{v.verse_numbers[0]}</sup>
          {v.lines.join(' ')}
        </span>
      ))}
    </div>
  );
}

interface BibleModalProps {
  isOpen: boolean;
  verseRef: string;
  onClose: () => void;
}

export function BibleModal({ isOpen, verseRef, onClose }: BibleModalProps) {
  const { incrementChaptersRead } = useStore();
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const [hasScrolledToBottom, setHasScrolledToBottom] = useState(false);
  const [contentLoaded, setContentLoaded] = useState(false);
  const [verseCount, setVerseCount] = useState(0);

  // Reset scroll state when opening or changing verse
  useEffect(() => {
    setHasScrolledToBottom(false);
    setContentLoaded(false);
    setVerseCount(0);
  }, [verseRef, isOpen]);

  // Auto-enable button if content fits without scrolling
  useEffect(() => {
    if (!isOpen || !contentLoaded) return;
    const el = scrollContainerRef.current;
    if (!el) return;
    
    const timer = setTimeout(() => {
      // If content doesn't overflow, enable the button immediately
      if (el.scrollHeight <= el.clientHeight + 5) {
        setHasScrolledToBottom(true);
      }
    }, 300);
    return () => clearTimeout(timer);
  }, [isOpen, contentLoaded, verseCount]);

  const handleScroll = useCallback(() => {
    const el = scrollContainerRef.current;
    if (!el || hasScrolledToBottom) return;
    
    const threshold = 30;
    if (el.scrollTop + el.clientHeight >= el.scrollHeight - threshold) {
      setHasScrolledToBottom(true);
    }
  }, [hasScrolledToBottom]);

  const handleComplete = () => {
    incrementChaptersRead();
    onClose();
  };

  const scrollToBottom = () => {
    scrollContainerRef.current?.scrollTo({
      top: scrollContainerRef.current.scrollHeight,
      behavior: 'smooth',
    });
  };

  // Lock body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 glass-modal"
          />
          <motion.div
            initial={{ opacity: 0, y: 100, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 100, scale: 0.95 }}
            transition={{ type: "spring", bounce: 0.25, duration: 0.5 }}
            className="relative w-full max-w-md bg-white rounded-3xl shadow-xl overflow-hidden flex flex-col max-h-[85vh]"
          >
            <div className="flex items-center justify-between p-4 border-b border-gray-100 bg-gray-50/50">
              <h3 className="font-bold text-gray-900 ml-2">{verseRef}</h3>
              <button
                onClick={onClose}
                className="p-2 rounded-full hover:bg-gray-200 transition-colors bg-gray-100 text-gray-600"
              >
                <X size={20} />
              </button>
            </div>
            
            <div
              ref={scrollContainerRef}
              onScroll={handleScroll}
              className="p-6 overflow-y-auto overscroll-contain flex-grow relative"
            >
              <BibleTextDisplay
                verseRef={verseRef}
                onLoaded={(count) => {
                  setVerseCount(count);
                  setContentLoaded(true);
                }}
              />
            </div>

            {/* Scroll-down hint when not scrolled to bottom */}
            {!hasScrolledToBottom && contentLoaded && (
              <div className="absolute bottom-[72px] left-0 right-0 flex justify-center pointer-events-none">
                <motion.button
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  onClick={scrollToBottom}
                  className="pointer-events-auto bg-emerald-500/90 text-white p-2 rounded-full shadow-lg backdrop-blur-sm"
                >
                  <ChevronDown size={20} />
                </motion.button>
              </div>
            )}
            
            <div className="p-4 border-t border-gray-100 bg-gray-50">
              <button 
                onClick={handleComplete}
                disabled={!hasScrolledToBottom}
                className={`w-full py-3 font-semibold rounded-xl transition-all active:scale-[0.98] ${
                  hasScrolledToBottom
                    ? 'bg-emerald-500 hover:bg-emerald-600 text-white'
                    : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                }`}
              >
                {hasScrolledToBottom ? 'He terminado de leer' : 'Lee todo el pasaje...'}
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
