'use client';

import { motion, AnimatePresence } from 'framer-motion';
import { X } from 'lucide-react';
import { useStore, FontSize } from '@/store/useStore';

const SIZES: { key: FontSize; label: string; preview: string }[] = [
  { key: 'sm', label: 'Pequeño', preview: 'text-sm' },
  { key: 'md', label: 'Normal',  preview: 'text-base' },
  { key: 'lg', label: 'Grande',  preview: 'text-lg' },
  { key: 'xl', label: 'Extra',   preview: 'text-xl' },
];

interface FontSizeControlProps {
  isOpen: boolean;
  onClose: () => void;
}

export function FontSizeControl({ isOpen, onClose }: FontSizeControlProps) {
  const { fontSize, setFontSize } = useStore();

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 z-[60] bg-black/20 backdrop-blur-sm"
          />
          {/* Sheet */}
          <motion.div
            initial={{ opacity: 0, y: 80 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 80 }}
            transition={{ type: 'spring', bounce: 0.2, duration: 0.45 }}
            className="fixed bottom-0 left-0 right-0 z-[70] bg-white rounded-t-3xl shadow-2xl px-6 pt-5 pb-10"
          >
            <div className="flex items-center justify-between mb-6">
              <h3 className="font-black text-gray-900 text-lg">Tamaño del texto</h3>
              <button
                onClick={onClose}
                className="p-2 rounded-full bg-gray-100 hover:bg-gray-200 transition-colors"
              >
                <X size={18} />
              </button>
            </div>

            {/* Live preview */}
            <div className="bg-gray-50 rounded-2xl p-4 mb-6 min-h-[72px] flex items-center">
              <p
                className={`text-gray-800 leading-relaxed transition-all duration-200 ${
                  fontSize === 'sm' ? 'text-sm' :
                  fontSize === 'md' ? 'text-base' :
                  fontSize === 'lg' ? 'text-lg' : 'text-xl'
                }`}
              >
                "Jehová es mi pastor; nada me faltará."
              </p>
            </div>

            {/* Size buttons */}
            <div className="grid grid-cols-4 gap-3">
              {SIZES.map(({ key, label, preview }) => (
                <button
                  key={key}
                  onClick={() => setFontSize(key)}
                  className={`flex flex-col items-center justify-center gap-2 py-4 rounded-2xl border-2 transition-all ${
                    fontSize === key
                      ? 'border-emerald-500 bg-emerald-50'
                      : 'border-gray-100 bg-white hover:border-gray-200'
                  }`}
                >
                  <span className={`font-bold text-gray-900 ${preview}`}>Aa</span>
                  <span className="text-[10px] text-gray-500 font-medium">{label}</span>
                </button>
              ))}
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
