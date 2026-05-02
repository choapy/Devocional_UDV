import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import { AppState } from '@/types';

export type FontSize = 'sm' | 'md' | 'lg' | 'xl';

interface BiblePosition {
  bookName: string;
  chapterNum: number;
  version: string;
}

interface StoreState extends AppState {
  bibleData: any | null;
  setBibleData: (data: any) => void;
  fontSize: FontSize;
  setFontSize: (size: FontSize) => void;
  // Persisted bible reading position (Canonical)
  biblePosition: BiblePosition;
  setBiblePosition: (pos: Partial<BiblePosition>) => void;
  // Count of chapters read via Estudia
  chaptersRead: number;
  incrementChaptersRead: () => void;
}

export const useStore = create<StoreState>()(
  persist(
    (set, get) => ({
      progress: {},
      bibleData: null,
      fontSize: 'md',
      biblePosition: { bookName: 'Génesis', chapterNum: 1, version: 'RVR1960_vid_149' },
      chaptersRead: 0,
      
      setVive: (semana, dia, index, text) => set((state) => {
        const weekProgress = state.progress[semana] || {};
        const dayProgress = weekProgress[dia] || { vive: {}, estudia: [] };
        
        // Handle migration from legacy string
        const currentVive = typeof dayProgress.vive === 'string'
          ? { 0: dayProgress.vive }
          : (dayProgress.vive || {});

        return {
          progress: {
            ...state.progress,
            [semana]: {
              ...weekProgress,
              [dia]: {
                ...dayProgress,
                vive: {
                  ...currentVive,
                  [index]: text
                },
              }
            }
          }
        };
      }),

      toggleEstudia: (semana, dia, index) => set((state) => {
        const weekProgress = state.progress[semana] || {};
        const dayProgress = weekProgress[dia] || { vive: '', estudia: [] };
        
        const newEstudia = [...(dayProgress.estudia || [])];
        newEstudia[index] = !newEstudia[index]; // toggle checkbox
        
        return {
          progress: {
            ...state.progress,
            [semana]: {
              ...weekProgress,
              [dia]: {
                ...dayProgress,
                estudia: newEstudia,
              }
            }
          }
        };
      }),

      isDayCompleted: (semana, dia, dayData) => {
        const state = get();
        const dayProgress = state.progress[semana]?.[dia];
        if (!dayProgress) return false;
        
        // Handle legacy string or object Record<number, string>
        const viveData = dayProgress.vive;
        const isLegacyString = typeof viveData === 'string';
        
        // If it's a string and there's text, or if it's an object and every question has some text
        const hasVive = isLegacyString 
          ? viveData.trim().length > 0
          : dayData.vive_la_leccion.every((_, index) => (viveData[index] || '').trim().length > 0);
        
        // Ensure that there is a check for each verse in estudia
        const hasAllEstudia = dayData.estudia.length > 0 
          ? dayData.estudia.every((_, index) => dayProgress.estudia[index] === true)
          : true; // if no estudia, it's ok
        
        return hasVive && hasAllEstudia;
      },
      
      setBibleData: (data: any) => set({ bibleData: data }),
      setFontSize: (size: FontSize) => set({ fontSize: size }),
      setBiblePosition: (pos) => set((state) => ({
        biblePosition: { ...state.biblePosition, ...pos },
      })),
      incrementChaptersRead: () => set((state) => ({
        chaptersRead: state.chaptersRead + 1,
      })),
    }),
    {
      name: 'devocional-storage',
      partialize: (state) => ({
        progress: state.progress,
        fontSize: state.fontSize,
        biblePosition: state.biblePosition,
        chaptersRead: state.chaptersRead,
      }),
    }
  )
);
