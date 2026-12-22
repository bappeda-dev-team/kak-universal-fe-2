'use client'

import { useEffect, useState } from "react";
import { ButtonRed } from "@/components/global/Button";
import { LoadingSync } from "@/components/global/Loading";
import { getToken } from "@/components/lib/Cookie";
import { TbXboxX } from "react-icons/tb";

interface ModalManualIkProps {
    isOpen: boolean;
    onClose: () => void;
    id_indikator: string;
    nama_pegawai?: string;
}

interface Target {
    id_target: string;
    target: string;
    satuan: string;
}

interface Indikator {
    id_indikator: string;
    nama_indikator: string;
    targets: Target[];
}

interface ManualIk {
    perspektif: string;
    tujuan_rekin: string;
    nama_parent?: string;
    definisi: string;
    key_activities: string;
    formula: string;
    jenis_indikator: string;
    output_data: {
        kinerja: boolean;
        penduduk: boolean;
        spatial: boolean;
    };
    unit_penanggung_jawab: string;
    unit_penyedia_data: string;
    sumber_data: string;
    jangka_waktu_awal: string;
    jangka_waktu_akhir: string;
    periode_pelaporan: string;
    rencana_kinerja?: {
        Nama_rencana_kinerja: string;
        indikator: Indikator[];
    };
}

const ManualIkRow = ({
    label,
    children
}: {
    label: string;
    children: React.ReactNode;
}) => (
    <tr className="align-top">
        <td className="border px-4 py-3 w-[250px] bg-slate-50 font-medium">
            {label}
        </td>
        <td className="border px-4 py-3 whitespace-pre-wrap break-words">
            {children}
        </td>
    </tr>
);

export const ModalManualIk: React.FC<ModalManualIkProps> = ({
    isOpen,
    onClose,
    id_indikator,
    nama_pegawai
}) => {
    const token = getToken();

    const [Manual, setManual] = useState<ManualIk | null>(null);
    const [Loading, setLoading] = useState<boolean>(true);
    const [ErrorMessage, setErrorMessage] = useState<string>("");

    useEffect(() => {
        if (!isOpen || !id_indikator) return;

        const controller = new AbortController();
        const API_URL = process.env.NEXT_PUBLIC_API_URL;

        const fetchManualIk = async () => {
            setLoading(true);
            setManual(null);
            setErrorMessage("");

            try {
                const response = await fetch(
                    `${API_URL}/manual_ik/detail/${id_indikator}`,
                    {
                        headers: {
                            Authorization: `${token}`,
                            "Content-Type": "application/json",
                        },
                        signal: controller.signal
                    }
                );

                if (!response.ok) {
                    throw new Error("Gagal mendapatkan Manual IK");
                }

                const result = await response.json();

                setManual(result.data ?? null);

            } catch (err) {
                if (!controller.signal.aborted) {
                    console.error(err);
                    setErrorMessage("Gagal mendapatkan data Manual IK");
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        fetchManualIk();

        return () => controller.abort();

    }, [isOpen, id_indikator, token]);

    if (!isOpen) return null;

    const indikator = Manual?.rencana_kinerja?.indikator?.find(
        (item) => item.id_indikator === id_indikator
    );

    const targets = indikator?.targets ?? [];

    const outputData = [
        Manual?.output_data?.kinerja ? "Kinerja" : null,
        Manual?.output_data?.penduduk ? "Penduduk" : null,
        Manual?.output_data?.spatial ? "Spatial" : null
    ].filter(Boolean).join(", ");

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">

            {/* BACKDROP */}
            <div
                className="absolute inset-0 bg-black/40"
                onClick={onClose}
            />

            {/* MODAL */}
            <div className="relative bg-white rounded-xl shadow-xl w-full max-w-5xl max-h-[90vh] flex flex-col">

                {/* HEADER */}
                <div className="flex justify-between items-center border-b px-6 py-4">
                    <div>
                        <h1 className="text-lg font-bold">
                            Manual Indikator Kinerja
                        </h1>

                        {nama_pegawai && (
                            <p className="text-sm text-gray-500 mt-1">
                                {nama_pegawai}
                            </p>
                        )}
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Tutup modal"
                        className="text-gray-500 hover:text-red-500"
                    >
                        <TbXboxX size={26} />
                    </button>
                </div>

                {/* CONTENT */}
                <div className="overflow-y-auto p-6">

                    {Loading ? (
                        <LoadingSync />
                    ) : ErrorMessage ? (
                        <div className="text-red-500 text-center py-5">
                            {ErrorMessage}
                        </div>
                    ) : !Manual ? (
                        <div className="text-gray-500 text-center py-5">
                            Manual IK belum tersedia
                        </div>
                    ) : (
                        <table className="w-full border-collapse text-sm">
                            <tbody>
                                <ManualIkRow label="Perspektif">
                                    {Manual.perspektif || "-"}
                                </ManualIkRow>

                                <ManualIkRow label="Rencana Hasil Kinerja">
                                    {Manual.rencana_kinerja?.Nama_rencana_kinerja || "-"}
                                </ManualIkRow>

                                <ManualIkRow label="Tujuan Rencana Hasil Kinerja">
                                    {Manual.tujuan_rekin || Manual.nama_parent || "-"}
                                </ManualIkRow>

                                <ManualIkRow label="Indikator Kinerja">
                                    {indikator?.nama_indikator || "-"}
                                </ManualIkRow>

                                <ManualIkRow label="Target / Satuan">
                                    {targets.length > 0 ? (
                                        targets.map((target) => (
                                            <div key={target.id_target}>
                                                {target.target} / {target.satuan}
                                            </div>
                                        ))
                                    ) : "-"}
                                </ManualIkRow>

                                <ManualIkRow label="Definisi">
                                    {Manual.definisi || "-"}
                                </ManualIkRow>

                                <ManualIkRow label="Key Activities">
                                    {Manual.key_activities || "-"}
                                </ManualIkRow>

                                <ManualIkRow label="Formula">
                                    {Manual.formula || "-"}
                                </ManualIkRow>

                                <ManualIkRow label="Metode Pengukuran">
                                    {targets.map((t) => t.satuan).filter(Boolean).join(", ") || "-"}
                                </ManualIkRow>

                                <ManualIkRow label="Jenis Indikator Kinerja">
                                    {Manual.jenis_indikator || "-"}
                                </ManualIkRow>

                                <ManualIkRow label="Output Data">
                                    {outputData || "-"}
                                </ManualIkRow>

                                <ManualIkRow label="Unit Penanggung Jawab">
                                    {Manual.unit_penanggung_jawab || "-"}
                                </ManualIkRow>

                                <ManualIkRow label="Unit Penyedia Data">
                                    {Manual.unit_penyedia_data || "-"}
                                </ManualIkRow>

                                <ManualIkRow label="Sumber Data">
                                    {Manual.sumber_data || "-"}
                                </ManualIkRow>

                                <ManualIkRow label="Jangka Waktu">
                                    {Manual.jangka_waktu_awal || "-"}
                                    {" - "}
                                    {Manual.jangka_waktu_akhir || "-"}
                                </ManualIkRow>

                                <ManualIkRow label="Periode Pelaporan">
                                    {Manual.periode_pelaporan || "-"}
                                </ManualIkRow>

                                <ManualIkRow label="Budget">
                                    <span className="text-gray-400 italic">
                                        Otomatis setelah menyusun Anggaran
                                    </span>
                                </ManualIkRow>
                            </tbody>
                        </table>
                    )}
                </div>

                {/* FOOTER */}
                <div className="border-t px-6 py-4">
                    <ButtonRed
                        type="button"
                        className="w-full flex gap-2"
                        onClick={onClose}
                    >
                        <TbXboxX />
                        Tutup
                    </ButtonRed>
                </div>
            </div>
        </div>
    );
};
