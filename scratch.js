const typesTs = `
export interface EnrichedTitle {
  prefijo?: string;
  texto_negro_inicio?: string;
  texto_color?: string;
  texto_negro_fin?: string;
}

export interface EnrichedBody {
  tipo: string;
  alineacion?: string;
  contenido: string;
}

export interface DayData {
  dia: number;
  titulo?: string;
  titulo_enriquecido?: EnrichedTitle;
  cuerpo?: string[];
  cuerpo_enriquecido?: EnrichedBody[];
  viveLaLeccion: string[];
  recuerdaLaLeccion: string;
  estudiaLaPalabra: string[];
}
`;
