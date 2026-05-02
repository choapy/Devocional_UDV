export interface WeekData {
  semana: number;
  titulo?: string;
  titulo_semana?: string;
  dias: DayData[];
}

export interface EnrichedTitle {
  prefijo?: string;
  texto_negro_inicio?: string;
  texto_color?: string;
  texto_negro_fin?: string;
}

export interface EnrichedBlock {
  tipo: string;
  alineacion?: 'justify' | 'center' | 'center_emerald' | string;
  contenido: string | string[];
  estilo?: string;
}

export interface DayData {
  dia_id: number;
  titulo_enriquecido: string | EnrichedTitle;
  cuerpo_enriquecido: EnrichedBlock[];
  vive_la_leccion: string[];
  recuerda: string;
  estudia: string[];
  config?: {
    alineacion_titulo?: string;
    sangria_parrafos?: boolean;
  };
}

export interface DayProgress {
  vive: Record<number, string> | string; // Supporting both legacy string and new Record format
  estudia: boolean[]; // Array of booleans matching the length of estudiaLaPalabra
}

export interface AppState {
  progress: Record<number, Record<number, DayProgress>>; // semana -> dia -> progress
  setVive: (semana: number, dia: number, index: number, text: string) => void;
  toggleEstudia: (semana: number, dia: number, index: number) => void;
  isDayCompleted: (semana: number, dia: number, dayData: DayData) => boolean;
}
