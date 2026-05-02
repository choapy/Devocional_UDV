'use client';

import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Search, X, ChevronLeft, ChevronRight, Book, ArrowLeft, Type } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { FontSizeControl } from './FontSizeControl';

// ─── Types ────────────────────────────────────────────────────────────────────
interface BibleItem {
  type: 'verse' | 'heading1' | 'heading2' | string;
  verse_numbers: number[];
  lines: string[];
}

interface Chapter {
  chapter_usfm: string;
  is_chapter: boolean;
  current: { usfm: string; human: string };
  items: BibleItem[];
}

interface BibleBook {
  book_usfm: string;
  name: string;
  chapters: Chapter[];
}

interface BibleData {
  version_id: string;
  local_abbreviation: string;
  local_title: string;
  books: BibleBook[];
}

type BibleVersion = 'RVR1960_vid_149' | 'NVI_vid_128';

// ─── Search Result ─────────────────────────────────────────────────────────────
interface SearchHit {
  bookIndex: number;
  bookName: string;
  chapterIndex: number;
  chapterHuman: string;
  item: BibleItem;
  snippet: string;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────
function getChapterNumber(chapter: Chapter): number | null {
  const parts = chapter.chapter_usfm.split('.');
  const num = parseInt(parts[parts.length - 1]);
  return isNaN(num) ? null : num;
}

function getOnlyChapters(book: BibleBook): { chapter: Chapter; index: number }[] {
  return book.chapters
    .map((ch, idx) => ({ chapter: ch, index: idx }))
    .filter(({ chapter }) => chapter.is_chapter);
}

function normalize(s: string | undefined | null) {
  if (!s) return '';
  return s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // strip accents
    .replace(/^s\.\s*/, '') // strip "S. " prefix
    .trim();
}

// ─── Book aliases ─────────────────────────────────────────────────────────────
const BOOK_ALIASES: Record<string, string[]> = {
  'S. Mateo': ['mateo', 'mat', 'mt'],
  'S. Marcos': ['marcos', 'marc', 'mr', 'mc'],
  'S. Lucas': ['lucas', 'luc', 'lc'],
  'S. Juan': ['juan', 'jn', 'jua'],
  'Génesis': ['genesis', 'gen', 'gn'],
  'Éxodo': ['exodo', 'exo', 'ex'],
  'Salmos': ['salmos', 'sal', 'ps', 'psa'],
  'Proverbios': ['proverbios', 'prov', 'pr'],
  'Apocalipsis': ['apocalipsis', 'apoc', 'ap', 'rev'],
  'Hechos': ['hechos', 'hech', 'act'],
  'Romanos': ['romanos', 'rom', 'ro'],
  '1 Corintios': ['1 corintios', '1cor', '1co'],
  '2 Corintios': ['2 corintios', '2cor', '2co'],
  '1 Juan': ['1 juan', '1jn', '1jua'],
  '2 Juan': ['2 juan', '2jn'],
  '3 Juan': ['3 juan', '3jn'],
  'Isaías': ['isaias', 'isa', 'is'],
  'Jeremías': ['jeremias', 'jer'],
  'Ezequiel': ['ezequiel', 'ezeq', 'ez'],
  'Daniel': ['daniel', 'dan'],
  'Hebreos': ['hebreos', 'heb'],
  'Santiago': ['santiago', 'stg', 'sant'],
  'Filipenses': ['filipenses', 'fil', 'php'],
  'Efesios': ['efesios', 'ef', 'eph'],
  'Gálatas': ['galatas', 'gal'],
  'Colosenses': ['colosenses', 'col'],
  '1 Tesalonicenses': ['1 tesalonicenses', '1tes', '1th'],
  '2 Tesalonicenses': ['2 tesalonicenses', '2tes', '2th'],
  '1 Timoteo': ['1 timoteo', '1tim', '1ti'],
  '2 Timoteo': ['2 timoteo', '2tim', '2ti'],
  '1 Samuel': ['1 samuel', '1sam', '1sa'],
  '2 Samuel': ['2 samuel', '2sam', '2sa'],
  '1 Reyes': ['1 reyes', '1re', '1rey'],
  '2 Reyes': ['2 reyes', '2re', '2rey'],
  '1 Crónicas': ['1 cronicas', '1cr', '1ch'],
  '2 Crónicas': ['2 cronicas', '2cr', '2ch'],
  '1 Pedro': ['1 pedro', '1pe', '1p'],
  '2 Pedro': ['2 pedro', '2pe', '2p'],
};

function findBookIndex(rawBook: string, books: BibleBook[]): number {
  const norm = normalize(rawBook);
  
  // 1) Exact normalized match
  let idx = books.findIndex(b => normalize(b.name) === norm);
  if (idx !== -1) return idx;

  // 2) Check alias table
  for (const [canonical, aliases] of Object.entries(BOOK_ALIASES)) {
    if (aliases.some(a => norm === a || norm.startsWith(a))) {
      const found = books.findIndex(b => b.name === canonical);
      if (found !== -1) return found;
    }
  }

  // 3) starts-with
  idx = books.findIndex(b => normalize(b.name).startsWith(norm));
  if (idx !== -1) return idx;

  return -1;
}

// ─── Smart Reference Parser ────────────────────────────────────────────────────
function parseReference(query: string, books: BibleBook[]) {
  const q = query.trim();
  const match = q.match(/^(\d\s+)?([A-Za-záéíóúÁÉÍÓÚüÜñÑ.]+(?:\s[A-Za-záéíóúÁÉÍÓÚüÜñÑ.]+)?)(?:\s+(\d+))?(?::(\d+)(?:-(\d+))?)?$/);
  if (!match) return null;

  const rawBook = ((match[1] || '') + match[2]).trim();
  const chapterNum = match[3] ? parseInt(match[3]) : null;
  const startVerse = match[4] ? parseInt(match[4]) : null;
  const endVerse = match[5] ? parseInt(match[5]) : startVerse;

  const bookIndex = findBookIndex(rawBook, books);
  if (bookIndex === -1) return null;

  const book = books[bookIndex];
  let chapterIndex: number | null = null;
  if (chapterNum !== null) {
    const found = book.chapters.findIndex(
      (ch) => ch.is_chapter && getChapterNumber(ch) === chapterNum
    );
    chapterIndex = found !== -1 ? found : null;
  } else {
    chapterIndex = book.chapters.findIndex((ch) => ch.is_chapter);
  }

  return { bookIndex, chapterIndex, startVerse, endVerse };
}

// ─── Full-text search ─────────────────────────────────────────────────────────
function fullTextSearch(query: string, data: BibleData): SearchHit[] {
  const lq = query.toLowerCase();
  const hits: SearchHit[] = [];

  for (let bi = 0; bi < data.books.length && hits.length < 40; bi++) {
    const book = data.books[bi];
    for (let ci = 0; ci < book.chapters.length && hits.length < 40; ci++) {
      const chapter = book.chapters[ci];
      if (!chapter.is_chapter) continue;
      for (const item of chapter.items) {
        if (item.type !== 'verse') continue;
        const text = item.lines.join(' ').toLowerCase();
        if (text.includes(lq)) {
          hits.push({
            bookIndex: bi,
            bookName: book.name,
            chapterIndex: ci,
            chapterHuman: chapter.current.human,
            item,
            snippet: item.lines.join(' '),
          });
          if (hits.length >= 40) break;
        }
      }
    }
  }
  return hits;
}

// ─── Main Component ────────────────────────────────────────────────────────────
export function BibleView() {
  const { bibleData, setBibleData, fontSize, biblePosition, setBiblePosition } = useStore();

  const [version, setVersion] = useState<BibleVersion>(biblePosition.version as BibleVersion || 'RVR1960_vid_149');
  const [loading, setLoading] = useState(false);
  const [showFontSize, setShowFontSize] = useState(false);

  // Search
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchHit[]>([]);
  const [searchMode, setSearchMode] = useState<'reference' | 'text' | null>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const readingRef = useRef<HTMLDivElement>(null);

  // ── Derived Book/Chapter Indices from Canonical Position ───────────────────
  const books: BibleBook[] = (bibleData as BibleData | null)?.books ?? [];
  
  const bookIndex = useMemo(() => {
    if (!books.length) return 0;
    const normStored = normalize(biblePosition.bookName || 'Génesis');
    const found = books.findIndex(b => normalize(b.name) === normStored);
    return found !== -1 ? found : 0;
  }, [books, biblePosition.bookName]);

  const currentBook = books[bookIndex];
  
  const chapterIndex = useMemo(() => {
    if (!currentBook) return 0;
    const targetChapter = biblePosition.chapterNum || 1;
    const found = currentBook.chapters.findIndex(
      ch => ch.is_chapter && getChapterNumber(ch) === targetChapter
    );
    // Fallback to first chapter if not found
    if (found !== -1) return found;
    const first = currentBook.chapters.findIndex(ch => ch.is_chapter);
    return first !== -1 ? first : 0;
  }, [currentBook, biblePosition.chapterNum]);

  const currentChapters = currentBook ? getOnlyChapters(currentBook) : [];
  const currentChapter = currentBook?.chapters[chapterIndex];
  const currentChapterNum = currentChapter ? getChapterNumber(currentChapter) : biblePosition.chapterNum;

  // ── Load Bible ──────────────────────────────────────────────────────────────
  useEffect(() => {
    const alreadyLoaded = bibleData && (bibleData as any)._version === version;
    if (alreadyLoaded) return;

    setLoading(true);
    fetch(`/biblia/${version}.json`)
      .then((r) => r.json())
      .then((data) => {
        data._version = version;
        setBibleData(data);
      })
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [version]);

  // Sync version to store
  useEffect(() => {
    setBiblePosition({ version });
  }, [version]);

  // ── Navigation Handlers ────────────────────────────────────────────────────
  const navigateTo = (bIdx: number, cIdx: number) => {
    const book = books[bIdx];
    if (!book) return;
    const chap = book.chapters[cIdx];
    const chNum = chap ? getChapterNumber(chap) : 1;

    setBiblePosition({
      bookName: book.name,
      chapterNum: chNum || 1,
    });

    setShowSearch(false);
    setSearchQuery('');
    setSearchResults([]);
    setSearchMode(null);
    
    // Smooth scroll to top
    window.scrollTo({ top: 0, behavior: 'smooth' });
    readingRef.current?.scrollTo({ top: 0 });
  };

  const handleVersionSwitch = (v: BibleVersion) => {
    setVersion(v);
  };

  const goPrevChapter = () => {
    const prevIdx = currentChapters.findIndex((c) => c.index === chapterIndex);
    if (prevIdx > 0) {
      const prevCh = currentChapters[prevIdx - 1];
      setBiblePosition({ chapterNum: getChapterNumber(prevCh.chapter) || 1 });
      window.scrollTo(0, 0);
    }
  };

  const goNextChapter = () => {
    const nextIdx = currentChapters.findIndex((c) => c.index === chapterIndex);
    if (nextIdx < currentChapters.length - 1) {
      const nextCh = currentChapters[nextIdx + 1];
      setBiblePosition({ chapterNum: getChapterNumber(nextCh.chapter) || 1 });
      window.scrollTo(0, 0);
    }
  };

  const isFirstChapter = currentChapters.findIndex((c) => c.index === chapterIndex) === 0;
  const isLastChapter =
    currentChapters.findIndex((c) => c.index === chapterIndex) === currentChapters.length - 1;

  // ── Search handler ─────────────────────────────────────────────────────────
  const handleSearch = useCallback(
    (q: string) => {
      setSearchQuery(q);
      if (!q.trim() || !bibleData) {
        setSearchResults([]);
        setSearchMode(null);
        return;
      }

      const ref = parseReference(q, books);
      if (ref && ref.bookIndex !== null) {
        setSearchMode('reference');
        setSearchResults([]);
        return;
      }

      if (q.trim().length >= 3) {
        setSearchMode('text');
        setSearchResults(fullTextSearch(q, bibleData as BibleData));
      } else {
        setSearchMode(null);
        setSearchResults([]);
      }
    },
    [bibleData, books]
  );

  const goToReference = () => {
    if (!bibleData) return;
    const ref = parseReference(searchQuery, books);
    if (ref && ref.bookIndex !== null && ref.chapterIndex !== null) {
      navigateTo(ref.bookIndex, ref.chapterIndex);
    }
  };

  // ── Loading state ──────────────────────────────────────────────────────────
  if (loading || !bibleData) {
    return (
      <div className="min-h-screen bg-white flex flex-col items-center justify-center gap-4">
        <motion.div animate={{ scale: [1, 1.1, 1] }} transition={{ repeat: Infinity, duration: 1.5 }}>
          <Book className="w-14 h-14 text-emerald-200" />
        </motion.div>
        <p className="text-gray-400 font-medium">Cargando la Biblia...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white flex flex-col text-gray-900">
      {/* ── Top Bar ─────────────────────────────────────────────────────────── */}
      <div className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-gray-100 px-3 py-2 flex items-center gap-2">
        
        {/* Book Dropdown */}
        <div className="relative flex-1 min-w-0">
          <select
            value={currentBook?.book_usfm || ''}
            onChange={(e) => {
              const usfm = e.target.value;
              const book = books.find(b => b.book_usfm === usfm);
              if (book) {
                const firstCh = book.chapters.find(ch => ch.is_chapter);
                setBiblePosition({
                  bookName: book.name,
                  chapterNum: firstCh ? getChapterNumber(firstCh) || 1 : 1
                });
              }
            }}
            className="w-full bg-gray-100 rounded-xl px-3 py-2 text-sm font-bold text-gray-900 appearance-none cursor-pointer outline-none pr-6"
          >
            {books.map((book) => (
              <option key={book.book_usfm} value={book.book_usfm}>
                {book.name}
              </option>
            ))}
          </select>
          <ChevronLeft size={12} className="absolute right-2 top-1/2 -translate-y-1/2 -rotate-90 text-gray-400 pointer-events-none" />
        </div>

        {/* Chapter Dropdown */}
        <div className="relative">
          <select
            value={currentChapter?.chapter_usfm || ''}
            onChange={(e) => {
              const usfm = e.target.value;
              const chap = currentBook?.chapters.find(c => c.chapter_usfm === usfm);
              if (chap) {
                setBiblePosition({ chapterNum: getChapterNumber(chap) || 1 });
              }
            }}
            className="bg-gray-100 rounded-xl px-3 py-2 text-sm font-bold text-gray-900 appearance-none cursor-pointer outline-none pr-6 w-20"
          >
            {currentChapters.map(({ chapter }) => (
              <option key={chapter.chapter_usfm} value={chapter.chapter_usfm}>
                {getChapterNumber(chapter) ?? '—'}
              </option>
            ))}
          </select>
          <ChevronLeft size={12} className="absolute right-2 top-1/2 -translate-y-1/2 -rotate-90 text-gray-400 pointer-events-none" />
        </div>

        {/* Version Toggle */}
        <div className="flex rounded-xl overflow-hidden border border-gray-200">
          {(['RVR1960_vid_149', 'NVI_vid_128'] as BibleVersion[]).map((v) => (
            <button
              key={v}
              onClick={() => handleVersionSwitch(v)}
              className={`px-2.5 py-2 text-xs font-bold transition-colors ${
                version === v ? 'bg-emerald-500 text-white' : 'bg-white text-gray-500 hover:bg-gray-50'
              }`}
            >
              {v === 'RVR1960_vid_149' ? 'RVR60' : 'NVI'}
            </button>
          ))}
        </div>

        <button onClick={() => setShowFontSize(true)} className="bg-gray-100 hover:bg-gray-200 transition-colors p-2 rounded-xl">
          <Type size={18} className="text-gray-600" />
        </button>

        <button onClick={() => setShowSearch(true)} className="bg-gray-100 hover:bg-gray-200 transition-colors p-2 rounded-xl">
          <Search size={18} className="text-gray-600" />
        </button>
      </div>

      {/* ── Search Panel ────────────────────────────────────────────────────── */}
      <AnimatePresence>
        {showSearch && (
          <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -20 }} className="fixed inset-0 z-50 bg-white flex flex-col">
            <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-100">
              <button onClick={() => { setShowSearch(false); setSearchQuery(''); setSearchResults([]); }} className="p-2 rounded-xl hover:bg-gray-100 transition-colors">
                <ArrowLeft size={20} />
              </button>
              <div className="flex-1 relative">
                <input
                  ref={searchRef}
                  type="text"
                  value={searchQuery}
                  onChange={(e) => handleSearch(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && goToReference()}
                  placeholder='Buscar: "Juan 3:16", "amor", "Génesis 1"...'
                  className="w-full bg-gray-100 rounded-xl px-4 py-2.5 text-sm outline-none placeholder-gray-400"
                />
              </div>
              {searchMode === 'reference' && (
                <button onClick={goToReference} className="bg-emerald-500 text-white px-4 py-2 rounded-xl text-sm font-bold">Ir</button>
              )}
            </div>
            <div className="flex-1 overflow-y-auto pb-10">
              {searchMode === 'reference' && (() => {
                const ref = parseReference(searchQuery, books);
                if (!ref || ref.bookIndex === null) return <p className="text-center text-gray-400 py-10 text-sm">Referencia no encontrada</p>;
                const book = books[ref.bookIndex];
                const chapIdx = ref.chapterIndex ?? book.chapters.findIndex(c => c.is_chapter);
                const chapter = book.chapters[chapIdx];
                const chNum = chapter ? getChapterNumber(chapter) : null;
                let verses = chapter?.items.filter(i => i.type === 'verse') ?? [];
                if (ref.startVerse !== null) {
                  verses = verses.filter(v => v.verse_numbers[0] >= ref.startVerse! && v.verse_numbers[0] <= (ref.endVerse ?? ref.startVerse!));
                }
                return (
                  <div className="px-6 py-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="font-black text-lg text-gray-900">{book.name} {chNum}{ref.startVerse ? `:${ref.startVerse}${ref.endVerse && ref.endVerse !== ref.startVerse ? `-${ref.endVerse}` : ''}` : ''}</h3>
                      <button onClick={() => navigateTo(ref.bookIndex!, chapIdx)} className="text-emerald-500 font-bold text-sm">Abrir capítulo →</button>
                    </div>
                    {verses.slice(0, 20).map((v, i) => (
                      <span key={i} className="block text-gray-800 leading-relaxed mb-3 text-base">
                        <sup className="text-xs font-bold text-gray-400 mr-1">{v.verse_numbers[0]}</sup>
                        {v.lines.join(' ')}
                      </span>
                    ))}
                  </div>
                );
              })()}
              {searchMode === 'text' && (
                <div>
                  <p className="px-4 py-3 text-xs text-gray-400 font-bold uppercase tracking-widest">{searchResults.length} resultados</p>
                  {searchResults.map((hit, i) => (
                    <button key={i} onClick={() => navigateTo(hit.bookIndex, hit.chapterIndex)} className="w-full text-left px-4 py-4 border-b border-gray-50 hover:bg-gray-50 transition-colors">
                      <p className="text-xs font-bold text-emerald-600 mb-1">{hit.chapterHuman}:{hit.item.verse_numbers[0]}</p>
                      <p className="text-sm text-gray-700 leading-relaxed line-clamp-2">{hit.snippet}</p>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ── Reading Area ─────────────────────────────────────────────────────── */}
      <div ref={readingRef} className="px-5 py-6 pb-40 max-w-2xl mx-auto w-full">
        <p className="text-xs font-bold text-gray-300 uppercase tracking-widest mb-6">
          {currentBook?.name} · Capítulo {currentChapterNum}
        </p>
        <motion.div key={`${bookIndex}-${chapterIndex}-${version}`} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.35 }}>
          {currentChapter?.items?.map((item, idx) => {
            if (item.type === 'heading1' || item.type === 'heading2') return <h2 key={idx} className="text-xl font-black mb-5 mt-8 text-gray-900 leading-snug first:mt-0">{item.lines.join(' ')}</h2>;
            if (item.type === 'verse') return (
              <p key={idx} className={`text-gray-800 leading-[1.9] mb-3 ${fontSize === 'sm' ? 'text-sm' : fontSize === 'md' ? 'text-[17px]' : fontSize === 'lg' ? 'text-xl' : 'text-2xl'}`}>
                <sup className="text-[10px] font-black text-gray-400 mr-1.5 select-none">{item.verse_numbers[0]}</sup>
                {item.lines.join(' ')}
              </p>
            );
            return null;
          })}
          <div className="flex justify-between items-center mt-12 pt-8 border-t border-gray-100">
            <button disabled={isFirstChapter} onClick={goPrevChapter} className="flex items-center gap-1.5 text-sm font-bold text-gray-400 hover:text-emerald-500 transition-colors disabled:opacity-25">
              <ChevronLeft size={16} /> Anterior
            </button>
            <span className="text-xs text-gray-300 font-medium">{currentBook?.name} {currentChapterNum}</span>
            <button disabled={isLastChapter} onClick={goNextChapter} className="flex items-center gap-1.5 text-sm font-bold text-gray-400 hover:text-emerald-500 transition-colors disabled:opacity-25">
              Siguiente <ChevronRight size={16} />
            </button>
          </div>
        </motion.div>
      </div>

      <div className="fixed bottom-24 right-4 z-30 flex flex-col gap-2 pointer-events-none">
        <motion.button onClick={goPrevChapter} disabled={isFirstChapter} whileTap={{ scale: 0.9 }} className="pointer-events-auto w-12 h-12 bg-white border border-gray-200 shadow-lg rounded-2xl flex items-center justify-center text-gray-600 hover:bg-gray-50 hover:text-emerald-500 transition-colors disabled:opacity-25 disabled:pointer-events-none">
          <ChevronLeft size={20} />
        </motion.button>
        <motion.button onClick={goNextChapter} disabled={isLastChapter} whileTap={{ scale: 0.9 }} className="pointer-events-auto w-12 h-12 bg-white border border-gray-200 shadow-lg rounded-2xl flex items-center justify-center text-gray-600 hover:bg-gray-50 hover:text-emerald-500 transition-colors disabled:opacity-25 disabled:pointer-events-none">
          <ChevronRight size={20} />
        </motion.button>
      </div>

      <FontSizeControl isOpen={showFontSize} onClose={() => setShowFontSize(false)} />
    </div>
  );
}
