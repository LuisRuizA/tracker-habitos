// Tipos del dominio de hábitos (historias H2.1 y H2.4)

export type AvatarPieza = 'king' | 'queen' | 'rook' | 'bishop' | 'knight' | 'pawn';
export type BandoAjedrez = 'w' | 'b';

export interface Etiqueta {
    id: number;
    nombre: string;
    color_hex: string;
}

export interface Habito {
    id: number;
    usuario_id: number;
    titulo: string;
    completado_hoy: boolean;
    ultima_fecha: string | null;
    creado_en: string;
    etiquetas?: Etiqueta[];
}

export interface CrearHabitoInput {
    usuario_id: number;
    titulo: string;
    etiqueta_ids?: number[];
}

export interface ActualizarHabitoInput {
    titulo?: string;
    completado_hoy?: boolean;
    ultima_fecha?: string | null;
    etiqueta_ids?: number[];
}