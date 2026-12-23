'use client'

import { useState, useEffect } from "react";
import { getToken } from "@/components/lib/Cookie";
import { ButtonSkyBorder } from "@/components/global/Button";
import { LoadingSync } from "@/components/global/Loading";
import { TbFileDescription } from "react-icons/tb";
import { ModalManualIk } from "../ManualIk/ModalManualIk";

interface SakipBawahanProps {
    pokinid: number;
    kode_opd: string;
    tahun: string;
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

interface RencanaKinerja {
    id_rencana_kinerja: string;
    id_pohon: number;
    nama_pohon: string;
    nama_rencana_kinerja: string;
    nama_pegawai: string;
    pegawai_id: string;
    tahun: string;
    status_rencana_kinerja: string;
    indikator: Indikator[];
}

const SakipBawahan: React.FC<SakipBawahanProps> = ({
    pokinid,
    kode_opd,
    tahun
}) => {
    const token = getToken();

    const [Sakip, setSakip] = useState<RencanaKinerja[]>([]);
    const [Loading, setLoading] = useState<boolean>(true);
    const [ErrorMessage, setErrorMessage] = useState<string>("");
    const [SelectedManualIk, setSelectedManualIk] = useState<{
        id_indikator: string;
        nama_pegawai: string;
    } | null>(null);

    useEffect(() => {
        const API_URL = process.env.NEXT_PUBLIC_API_URL;
        const controller = new AbortController();

        const fetchSakipBawahan = async () => {
            setLoading(true);
            setErrorMessage("");
            setSakip([]);

            try {
                const response = await fetch(
                    `${API_URL}/rencana_kinerja_level3_by_pokin_atasan/${pokinid}/${kode_opd}/${tahun}`,
                    {
                        headers: {
                            Authorization: `${token}`,
                            "Content-Type": "application/json",
                        },
                        signal: controller.signal,
                    }
                );

                if (!response.ok) {
                    console.log("RESPONSE: ", response)
                    throw new Error("Gagal mendapatkan rencana kinerja bawahan");
                }

                const result = await response.json();

                setSakip(result.data ?? []);

            } catch (err) {
                if (!controller.signal.aborted) {
                    console.error(err);
                    setErrorMessage("Gagal mendapatkan data sasaran kinerja bawahan");
                }
            } finally {
                if (!controller.signal.aborted) {
                    setLoading(false);
                }
            }
        };

        if (pokinid && kode_opd && tahun && token) {
            fetchSakipBawahan();
        } else {
            setLoading(false);
        }

        return () => controller.abort();

    }, [pokinid, kode_opd, tahun, token]);

    const handleModalManualIk = (
        id_indikator: string,
        nama_pegawai: string
    ) => {
        setSelectedManualIk({
            id_indikator,
            nama_pegawai
        });
    };

    const handleCloseManualIk = () => {
        setSelectedManualIk(null);
    };

    return (
        <div className="mt-3 rounded-xl border px-5 py-3">
            <div className="flex justify-between items-center py-2">
                <h1 className="font-bold">
                    Sasaran Kinerja Bawahan
                </h1>

                {!Loading && !Error && (
                    <span className="text-sm text-gray-500">
                        {Sakip.length} Rencana Kinerja
                    </span>
                )}
            </div>

            {Loading ? (
                <LoadingSync />
            ) : ErrorMessage ? (
                <div className="p-3 text-red-500 text-sm">
                    {ErrorMessage}
                </div>
            ) : (
                <>
                    <div className="overflow-auto my-3 rounded-lg border">
                        <table className="w-full text-sm">
                            <thead className="bg-slate-100">
                                <tr>
                                    <th className="border p-3">No</th>
                                    <th className="border p-3 min-w-[200px]">
                                        Pegawai
                                    </th>
                                    <th className="border p-3 min-w-[250px]">
                                        Pohon Kinerja
                                    </th>
                                    <th className="border p-3 min-w-[250px]">
                                        Sasaran Kinerja
                                    </th>
                                    <th className="border p-3 min-w-[200px]">
                                        Indikator Kinerja
                                    </th>
                                    <th className="border p-3 min-w-[100px]">
                                        Target
                                    </th>
                                    <th className="border p-3">
                                        Aksi
                                    </th>
                                </tr>
                            </thead>

                            <tbody>
                                {Sakip.length === 0 ? (
                                    <tr>
                                        <td
                                            colSpan={6}
                                            className="p-5 text-center text-gray-500"
                                        >
                                            Belum ada rencana kinerja bawahan
                                        </td>
                                    </tr>
                                ) : (
                                    Sakip.map((data, index) => {
                                        const indikators = data.indikator ?? [];
                                        const rowSpan = Math.max(indikators.length, 1);

                                        const informasiPegawai = (
                                            <>
                                                <td
                                                    rowSpan={rowSpan}
                                                    className="border p-3 text-center align-top"
                                                >
                                                    {index + 1}
                                                </td>

                                                <td
                                                    rowSpan={rowSpan}
                                                    className="border p-3 align-top"
                                                >
                                                    <div className="flex flex-col gap-1">
                                                        <span className="font-semibold">
                                                            {data.nama_pegawai || "-"}
                                                        </span>
                                                        <span className="text-xs text-gray-500">
                                                            {data.pegawai_id}
                                                        </span>
                                                    </div>
                                                </td>

                                                <td
                                                    rowSpan={rowSpan}
                                                    className="border p-3 align-top"
                                                >
                                                    {data.nama_pohon || "-"} <span className="ms-1">({data.id_pohon || ""})</span>
                                                </td>

                                                <td
                                                    rowSpan={rowSpan}
                                                    className="border p-3 align-top"
                                                >
                                                    {data.nama_rencana_kinerja || "-"}
                                                </td>
                                            </>
                                        );

                                        if (indikators.length === 0) {
                                            return (
                                                <tr key={data.id_rencana_kinerja}>
                                                    {informasiPegawai}
                                                    <td className="border p-3">-</td>
                                                    <td className="border p-3">-</td>
                                                    <td className="border p-3 text-center">-</td>
                                                </tr>
                                            );
                                        }

                                        return indikators.map((indikator, i) => (
                                            <tr
                                                key={`${data.id_rencana_kinerja}-${indikator.id_indikator}`}
                                                className="hover:bg-slate-50 align-top"
                                            >
                                                {i === 0 && informasiPegawai}

                                                {/* INDIKATOR */}
                                                <td className="border p-3">
                                                    {indikator.nama_indikator || "-"}
                                                </td>

                                                {/* TARGET */}
                                                <td className="border p-3">
                                                    {indikator.targets?.length ? (
                                                        indikator.targets.map((target) => (
                                                            <div key={target.id_target}>
                                                                {target.target} {target.satuan}
                                                            </div>
                                                        ))
                                                    ) : "-"}
                                                </td>

                                                {/* MANUAL IK */}
                                                <td className="border p-3">
                                                    <ButtonSkyBorder
                                                        type="button"
                                                        className="w-full flex gap-1 whitespace-nowrap"
                                                        disabled={!indikator.id_indikator}
                                                        onClick={() => handleModalManualIk(
                                                            indikator.id_indikator,
                                                            data.nama_pegawai
                                                        )}
                                                    >
                                                        <TbFileDescription />
                                                        Manual IK
                                                    </ButtonSkyBorder>
                                                </td>
                                            </tr>
                                        ));
                                    })
                                )}
                            </tbody>
                        </table>
                    </div>
                    {SelectedManualIk && (
                        <ModalManualIk
                            key={SelectedManualIk.id_indikator}
                            isOpen={true}
                            id_indikator={SelectedManualIk.id_indikator}
                            nama_pegawai={SelectedManualIk.nama_pegawai}
                            onClose={handleCloseManualIk}
                        />
                    )}
                </>
            )}
        </div>
    );
};

export default SakipBawahan;
