export interface OpdData {
    kode_opd: string;
    nama_opd: string;
    tujuan_opd: Tujuan[];
}

export interface Target {
    target: string;
    satuan: string;
    tahun: string;
}

export interface Program {
    kode: string;
    kode_opd: string;
    nama_program: string;
    target: Target[];
}

export interface Sasaran {
    id_sasaran_opd: number;
    sasaran_opd: string;
    target_sasaran: Target[];
    program: Program[];
}

export interface Tujuan {
    id_tujuan_opd: number;
    tujuan_opd: string;
    target_tujuan_opd: Target[];
    sasaran_opd: Sasaran[];
}