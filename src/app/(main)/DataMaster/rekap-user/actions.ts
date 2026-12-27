'use server';

import { cookies } from "next/headers";
import { OptionTypeString } from "@/types";

export interface JumlahPenggunaResponse {
    role_id: number;
    role: string;
    jumlah_pengguna: number;
}

export interface LaporanUserRoleResponse {
    kode_opd: string;
    total_user: number;
    roles: JumlahPenggunaResponse[];
}

export async function getLaporanUserRole(
    kodeOpd: string
): Promise<LaporanUserRoleResponse> {
    const apiUrl = process.env.API_PERENCANAAN;
    const cookieStore = await cookies();
    const token = cookieStore.get("token")?.value;

    if (!apiUrl) {
        throw new Error("API_PERENCANAAN belum dikonfigurasi");
    }

    const response = await fetch(
        `${apiUrl}/role/laporan_by_opd?kode_opd=${encodeURIComponent(kodeOpd)}`,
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
        throw new Error("Gagal mengambil laporan pengguna");
    }

    const result = await response.json();

    if (result.code !== 200) {
        throw new Error(result.message || "Gagal mengambil laporan pengguna");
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
