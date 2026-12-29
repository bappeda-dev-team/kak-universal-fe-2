'use server';

import { cookies } from "next/headers";
import { OptionTypeString, Periode } from "@/types";
import { OpdData } from "./type";

export async function getLaporanIkdPemda(
    kode_opd: string,
    tahun_awal: string,
    tahun_akhir: string,
    jenis_periode: string
): Promise<OpdData[]> {
    const apiUrl = process.env.API_PERENCANAAN;
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;

    if (!apiUrl) {
        throw new Error("API_PERENCANAAN belum dikonfigurasi");
    }

    const response = await fetch(
        `${apiUrl}/ikd?kode_opd=${encodeURIComponent(kode_opd)}&tahun_awal=${encodeURIComponent(tahun_awal)}&tahun_akhir=${encodeURIComponent(tahun_akhir)}&jenis_periode=${encodeURIComponent(jenis_periode)}`,
        {
            method: "GET",
            headers: {
                Authorization: `${token}`,
                'Content-Type': 'application/json',
            },
            cache: "no-store",
        }
    );

    if (!response.ok) {
        throw new Error("Gagal mengambil laporan pengguna karena !ok");
    }

    const result = await response.json();
    if (result.code !== 200) {
        throw new Error(result.message || "Gagal mengambil laporan pengguna karena code !200");
    }

    return result.data;
}

export async function getOpdOptions(): Promise<OptionTypeString[]> {
    const apiUrl = process.env.API_PERENCANAAN;

    if (!apiUrl) {
        throw new Error("API_PERENCANAAN belum dikonfigurasi");
    }

    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;

    if (!token) {
        throw new Error("Token autentikasi tidak ditemukan");
    }

    const response = await fetch(`${apiUrl}/opd/findall`, {
        method: "GET",
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
        },
        cache: "no-store",
    });

    if (!response.ok) {
        throw new Error("Gagal mengambil data OPD");
    }

    const result = await response.json();

    if (result.code !== 200) {
        throw new Error(result.message || "Gagal mengambil data OPD");
    }

    return result.data.map((item: any) => ({
        value: item.kode_opd,
        label: item.nama_opd,
    }));
}

export async function getPeriodeOption(): Promise<Periode[]> {
    const apiUrl = process.env.API_PERENCANAAN;

    if (!apiUrl) {
        throw new Error("API_PERENCANAAN belum dikonfigurasi");
    }

    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;

    if (!token) {
        throw new Error("Token autentikasi tidak ditemukan");
    }

    const response = await fetch(`${apiUrl}/periode/findall`, {
        method: "GET",
        headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
        },
        cache: "no-store",
    });

    if (!response.ok) {
        throw new Error("Gagal mengambil data OPD");
    }

    const result = await response.json();

    if (result.code !== 200) {
        throw new Error(result.message || "Gagal mengambil data OPD");
    }

    return result.data.map((item: Periode) => ({
        value: item.id,
        label: `${item.tahun_awal} - ${item.tahun_akhir} (${item.jenis_periode})`,
        id: item.value,
        tahun_awal: item.tahun_awal,
        tahun_akhir: item.tahun_akhir,
        jenis_periode: item.jenis_periode,
        tahun_list: item.tahun_list
    }));
}
