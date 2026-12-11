// Tipos del dominio de ajedrez (historias H2.1 y H2.4)

export type BandoAjedrez = 'w' | 'b';

export type TipoPiezaAjedrez = 'k' | 'q' | 'r' | 'b' | 'n' | 'p';

export interface PartidaAjedrez {
    id: number;
    usuario_id: number;
    tablero_json: Record<string, unknown>;
    jugadas_total: number;
    en_curso: boolean;
    actualizado_en: string;
}

export interface MovimientoAjedrez {
    id: number;
    partida_id: number;
    turno_numero: number;
    bando: BandoAjedrez;
    origen: string;
    destino: string;
    captura: boolean;
    creado_en: string;
}

export interface CrearPartidaInput {
    usuario_id: number;
    tablero_json: Record<string, unknown>;
}

export interface RegistrarMovimientoInput {
    turno_numero: number;
    bando: BandoAjedrez;
    origen: string;
    destino: string;
    captura?: boolean;
}