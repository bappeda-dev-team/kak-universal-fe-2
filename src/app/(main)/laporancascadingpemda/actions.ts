'use server';

import { cookies } from "next/headers";

const API_PERENCANAAN = process.env.API_PERENCANAAN;
const API_CASCADING_PEMDA = process.env.API_CASCADING_PEMDA;

export interface ListTematik {
    id: number;
    nama_pohon: string;
}

export async function getTematik(tahun: number): Promise<ListTematik[]> {
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;
    if (!token) {
        throw new Error("Access not allowed");
    }

    if (!API_PERENCANAAN) {
        throw new Error("API_PERENCANAAN belum dikonfigurasi");
    }

    const response = await fetch(`${API_PERENCANAAN}/pohon_kinerja/list_tematik?tahun=${encodeURIComponent(tahun)}`, {
        method: 'GET',
        headers: {
            Authorization: `${token}`,
            'Content-Type': 'application/json',
        },
    });
    if (!response.ok) {
        throw new Error("Gagal mengambil list tematik");
    }

    const result = await response.json();
    if (result.code !== 200) {
        throw new Error(result.error)
    }

    return result.data;
}

export interface CascadingPemda {
    id_pohon: number;
    parent: number;
    tahun: number;
    nama_pohon: string;
    kode_opd: string;
    level_pohon: number;
    jenis_pohon: string;
    keterangan: string;
    tujuan_pemda: string;
    sasaran_pemda: string;
    urusan: string;
    bidang_urusan: string;
    program: string;
    pagu: number;
    tagging: TaggingPokin[];
    rencana_kinerja: RencanaKinerjaAsn[];
    indikator: Indikator[];
    childs: CascadingPemda[];
}

interface TaggingPokin {
    id: number;
    id_pokin: number;
    nama_tagging: string;
    keterangan_tagging: string;
    clone_from: number;
}

interface RencanaKinerjaAsn {
    id_rencana_kinerja: string;
    id_pohon: number;
    nama_pohon: string;
    nama_rencana_kinerja: string;
    tahun: string; // Tahun dalam JSON adalah string
    indikator: Indikator[]; // Array yang berisi objek IndikatorItem
    pegawai_id: string;
    nip: string;
    nama_pegawai: string;
    kode_subkegiatan: string;
    nama_subkegiatan: string;
    anggaran: number;
    pagu: number;
    indikator_subkegiatan: Indikator[]; // Secara eksplisit null
    kode_kegiatan: string;
    nama_kegiatan: string;
    indikator_kegiatan: Indikator[]; // Secara eksplisit null
}

interface Indikator {
    id_indikator: string;
    id_rekin: string;
    kode: string;
    nama_indikator: string;
    targets: Target[];
}
interface Target {
    id_target: string;
    indikator_id: string;
    target: string;
    satuan: string;
}

export async function getCascadingPemda(tematikId: number, tahun: number): Promise<CascadingPemda> {
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;
    if (!token) {
        throw new Error("Access not allowed");
    }


    if (!API_CASCADING_PEMDA) {
        throw new Error("API_CASCADING_PEMDA belum dikonfigurasi");
    }

    const response = await fetch(`${API_CASCADING_PEMDA}/laporan/cascading_pemda?tematikId=${encodeURIComponent(tematikId)}&tahun=${encodeURIComponent(tahun)}`, {
        headers: {
            Authorization: `${token}`,
            'Content-Type': 'application/json',
        },
    });

    if (!response.ok) {
        throw new Error("Gagal mendapatkan data cascading pemda")
    }

    const result = await response.json();
    if (result.code !== 200) {
        throw new Error(result.error)
    }
    return result.data;
}
