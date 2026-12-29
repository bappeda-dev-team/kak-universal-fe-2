'use client'

import React, { useCallback, useEffect, useState } from "react";
import { getLaporanIkdPemda } from "../actions";
import { Periode, OptionTypeString } from "@/types";
import { TbArrowUp } from "react-icons/tb";
import { Target, Program, Sasaran, Tujuan, OpdData } from "../type";
import { LoadingClip } from "@/components/global/Loading";

interface TableRow {
    id: string;
    level: "tujuan" | "sasaran" | "program";
    nomor: string;
    nama: string;
    kode?: string;
    target: Target[];
}

interface PropsTable {
    opd: OptionTypeString | null;
    periode: Periode | null;
}

// const data = {
//     "kode_opd": "1.02.0.00.0.00.01.0000",
//     "nama_opd": "Dinas Kesehatan, Pengendalian Penduduk dan Keluarga Berencana",
//     "tujuan_opd": [
//         {
//             "id_tujuan_opd": 4,
//             "tujuan_opd": "Meningkatkan Pembangunan Keluarga dan Kependudukan  yang berkualitas",
//             "target_tujuan_opd": [
//                 {
//                     "target": "-",
//                     "satuan": "%",
//                     "tahun": "2025"
//                 },
//                 {
//                     "target": "2,12",
//                     "satuan": "%",
//                     "tahun": "2026"
//                 },
//                 {
//                     "target": "2,11",
//                     "satuan": "%",
//                     "tahun": "2027"
//                 },
//                 {
//                     "target": "2,10",
//                     "satuan": "%",
//                     "tahun": "2028"
//                 },
//                 {
//                     "target": "2,10",
//                     "satuan": "%",
//                     "tahun": "2029"
//                 },
//                 {
//                     "target": "2,10",
//                     "satuan": "%",
//                     "tahun": "2030"
//                 }
//             ],
//             "sasaran_opd": [
//                 {
//                     "id_sasaran_opd": 55757,
//                     "sasaran_opd": "Meningkatnya Keberhasilan Pembangunan Keluarga",
//                     "target_sasaran": [],
//                     "program": [
//                         {
//                             "kode": "2.14.02",
//                             "kode_opd": "1.02.0.00.0.00.01.0000",
//                             "nama_program": "PROGRAM PENGENDALIAN PENDUDUK",
//                             "target": []
//                         },
//                         {
//                             "kode": "2.14.03",
//                             "kode_opd": "1.02.0.00.0.00.01.0000",
//                             "nama_program": "PROGRAM PEMBINAAN KELUARGA BERENCANA (KB)",
//                             "target": []
//                         },
//                         {
//                             "kode": "2.14.04",
//                             "kode_opd": "1.02.0.00.0.00.01.0000",
//                             "nama_program": "PROGRAM PEMBERDAYAAN DAN PENINGKATAN KELUARGA SEJAHTERA (KS)",
//                             "target": []
//                         }
//                     ]
//                 }
//             ]
//         },
//         {
//             "id_tujuan_opd": 150,
//             "tujuan_opd": "Meningkatnya derajat kesehatan masyarakat",
//             "target_tujuan_opd": [
//                 {
//                     "target": "73",
//                     "satuan": "Tahun",
//                     "tahun": "2025"
//                 },
//                 {
//                     "target": "73,2",
//                     "satuan": "Tahun",
//                     "tahun": "2026"
//                 },
//                 {
//                     "target": "73,75",
//                     "satuan": "Tahun",
//                     "tahun": "2027"
//                 },
//                 {
//                     "target": "74,3",
//                     "satuan": "Tahun",
//                     "tahun": "2028"
//                 },
//                 {
//                     "target": "74,85",
//                     "satuan": "Tahun",
//                     "tahun": "2029"
//                 },
//                 {
//                     "target": "75,4",
//                     "satuan": "Tahun",
//                     "tahun": "2030"
//                 }
//             ],
//             "sasaran_opd": [
//                 {
//                     "id_sasaran_opd": 31234,
//                     "sasaran_opd": "Meningkatnya Pemerataan Infrastruktur Kesehatan",
//                     "target_sasaran": [
//                         {
//                             "target": "100",
//                             "satuan": "%",
//                             "tahun": "2025"
//                         },
//                         {
//                             "target": "100",
//                             "satuan": "%",
//                             "tahun": "2026"
//                         },
//                         {
//                             "target": "100",
//                             "satuan": "%",
//                             "tahun": "2027"
//                         },
//                         {
//                             "target": "100",
//                             "satuan": "%",
//                             "tahun": "2028"
//                         },
//                         {
//                             "target": "100",
//                             "satuan": "%",
//                             "tahun": "2029"
//                         },
//                         {
//                             "target": "100",
//                             "satuan": "%",
//                             "tahun": "2030"
//                         }
//                     ],
//                     "program": [
//                         {
//                             "kode": "1.02.02",
//                             "kode_opd": "1.02.0.00.0.00.01.0000",
//                             "nama_program": "PROGRAM PEMENUHAN UPAYA KESEHATAN PERORANGAN DAN UPAYA KESEHATAN MASYARAKAT",
//                             "target": []
//                         }
//                     ]
//                 },
//                 {
//                     "id_sasaran_opd": 54117,
//                     "sasaran_opd": "Meningkatnya Kualitas dan Aksesibilitas Pelayanan Kesehatan Masyarakat",
//                     "target_sasaran": [],
//                     "program": []
//                 }
//             ]
//         },
//         {
//             "id_tujuan_opd": 158,
//             "tujuan_opd": "Meningkatnya akuntabilitas dan kinerja internal OPD",
//             "target_tujuan_opd": [
//                 {
//                     "target": "B",
//                     "satuan": "skor",
//                     "tahun": "2025"
//                 },
//                 {
//                     "target": "B",
//                     "satuan": "skor",
//                     "tahun": "2026"
//                 },
//                 {
//                     "target": "B",
//                     "satuan": "skor",
//                     "tahun": "2027"
//                 },
//                 {
//                     "target": "BB",
//                     "satuan": "skor",
//                     "tahun": "2028"
//                 },
//                 {
//                     "target": "BB",
//                     "satuan": "skor",
//                     "tahun": "2029"
//                 },
//                 {
//                     "target": "A",
//                     "satuan": "skor",
//                     "tahun": "2030"
//                 }
//             ],
//             "sasaran_opd": [
//                 {
//                     "id_sasaran_opd": 59470,
//                     "sasaran_opd": "Meningkatnya Tata Kelola Pemerintahan Dinas Kesehatan yang Akuntabel",
//                     "target_sasaran": [],
//                     "program": [
//                         {
//                             "kode": "X.XX.01",
//                             "kode_opd": "1.02.0.00.0.00.01.0000",
//                             "nama_program": "PROGRAM PENUNJANG URUSAN PEMERINTAHAN DAERAH KABUPATEN/KOTA",
//                             "target": []
//                         }
//                     ]
//                 }
//             ]
//         }
//     ]
// }

export const Table: React.FC<PropsTable> = ({ opd, periode }) => {

    const [Data, setData] = useState<OpdData[]>([]);

    const [Loading, setLoading] = useState<boolean>(false);
    const [ErrorMessage, setErrorMessage] = useState<string>("");

    const fetchData = useCallback(async () => {
        setLoading(true);
        setErrorMessage("");
        try {
            const result = await getLaporanIkdPemda(opd?.value || "", periode?.tahun_awal || "", periode?.tahun_akhir || "", periode?.jenis_periode || "");
            setData(result);
        } catch (error) {
            setErrorMessage(error instanceof Error ? error.message : "Gagal mengambil data");
        } finally {
            setLoading(false);
        }
    }, [opd, periode]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    // Mengumpulkan seluruh tahun dari target
    // const years = Array.from(
    //     new Set(
    //         data.tujuan_opd?.flatMap(tujuan => [
    //             ...(tujuan.target_tujuan_opd ?? []),
    //             ...(tujuan.sasaran_opd ?? []).flatMap(sasaran => [
    //                 ...(sasaran.target_sasaran ?? []),
    //                 ...(sasaran.program ?? []).flatMap(program =>
    //                     program.target ?? []
    //                 )
    //             ])
    //         ]).map(item => item.tahun) ?? []
    //     )
    // ).sort((a, b) => Number(a) - Number(b));

    // Membuat data tabel bertingkat menjadi satu daftar baris
    const rows: TableRow[] = (Data[0]?.tujuan_opd ?? []).flatMap(
        (tujuan, i) => [
            {
                id: `tujuan-${tujuan.id_tujuan_opd}`,
                level: "tujuan" as const,
                nomor: `${i + 1}`,
                nama: tujuan.tujuan_opd,
                target: tujuan.target_tujuan_opd ?? [],
            },

            ...(tujuan.sasaran_opd ?? []).flatMap((sasaran, j) => [
                {
                    id: `sasaran-${sasaran.id_sasaran_opd}`,
                    level: "sasaran" as const,
                    nomor: `${i + 1}.${j + 1}`,
                    nama: sasaran.sasaran_opd,
                    target: sasaran.target_sasaran ?? [],
                },

                ...(sasaran.program ?? []).map((program, k) => ({
                    id: `program-${program.kode}-${sasaran.id_sasaran_opd}`,
                    level: "program" as const,
                    nomor: `${i + 1}.${j + 1}.${k + 1}`,
                    nama: program.nama_program,
                    kode: program.kode,
                    target: program.target ?? [],
                }))
            ])
        ]
    );
    const levelStyle = {
        tujuan: {
            label: "TUJUAN",
            badge: "bg-sky-100 text-sky-700",
            background: "bg-sky-50/80",
            text: "font-bold text-slate-800",
        },
        sasaran: {
            label: "SASARAN",
            badge: "bg-emerald-100 text-emerald-700",
            background: "bg-white",
            text: "font-semibold text-slate-700",
        },
        program: {
            label: "PROGRAM",
            badge: "bg-violet-100 text-violet-700",
            background: "bg-white",
            text: "font-medium text-slate-600",
        },
    };

    if (opd === null || periode === null) {
        return (
            <>
                <div className="flex items-center justify-between px-4">
                    <div className="p-1 bg-red-500 text-white rounded-full animate-pulse hidden lg:block">
                        <TbArrowUp size={20} />
                    </div>
                    <h1 className="px-3 py-1 bg-red-600 text-white rounded-xl">
                        ⚠️ Pilih Filter OPD dan Periode ⚠️
                    </h1>
                    <div className="p-1 bg-red-500 text-white rounded-full animate-pulse hidden lg:block">
                        <TbArrowUp size={20} />
                    </div>
                </div>
            </>
        )
    }
    if (Loading) {
        return <LoadingClip />
    }
    if (ErrorMessage) {
        return <h1 className="text-red-500">{ErrorMessage || "Error"}</h1>
    }
    if (!Data || Data.length === 0) {
        return (
            <div className="rounded-xl border bg-white p-8 text-center text-slate-500">
                Data tidak tersedia
            </div>
        );
    }

    return (
        <div className="w-full space-y-4">

            {/* Header OPD */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
                <p className="text-xs font-semibold uppercase tracking-wider text-sky-600">
                    Organisasi Perangkat Daerah
                </p>
                <h2 className="mt-2 text-xl font-bold text-slate-800">{opd.label}</h2>
                <p className="mt-1 text-sm text-slate-500">Kode OPD: {opd.value}</p>
            </div>

            {/* TABEL */}
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="overflow-x-auto">
                    <table className="w-full min-w-max text-sm">
                        {/* THEAD */}
                        <thead>
                            <tr className="bg-blue-600 text-xs font-bold uppercase tracking-wider text-white">
                                <th className="sticky left-0 z-20 w-16 border-b border-r border-slate-200 px-4 py-4 text-center">
                                    No
                                </th>
                                <th className="w-[500px] border-b border-r border-slate-200 px-5 py-4 text-left">
                                    Tujuan / Sasaran / Program
                                </th>
                                <th className="w-[80px] border-b border-r border-slate-200 px-4 py-4 text-center">
                                    Kode
                                </th>
                                {periode.tahun_list.map(year => (
                                    <th
                                        key={year}
                                        className="w-[80px] border-b border-r border-slate-200 px-4 py-4 text-center"
                                    >
                                        {year}
                                    </th>
                                ))}
                            </tr>
                        </thead>

                        {/* TBODY */}
                        <tbody className="divide-y divide-slate-100">
                            {rows.length > 0 ? (
                                rows.map(row => {
                                    const style = levelStyle[row.level];

                                    return (
                                        <tr
                                            key={row.id}
                                            className={`${style.background} transition-colors hover:bg-sky-50/60`}
                                        >
                                            {/* NOMOR */}
                                            <td className="sticky left-0 z-10 border-r border-slate-100 bg-inherit px-4 py-4 text-center text-xs text-slate-400">
                                                {row.nomor}
                                            </td>

                                            {/* NAMA */}
                                            <td className="border-r border-slate-100 px-5 py-4">
                                                <div
                                                    className={`flex items-start gap-2 ${row.level === "sasaran"
                                                        ? "pl-5"
                                                        : row.level === "program"
                                                            ? "pl-10"
                                                            : ""
                                                        }`}
                                                >
                                                    <span className={`shrink-0 rounded-md px-2 py-1 text-[9px] font-bold tracking-wide ${style.badge}`}>
                                                        {style.label}
                                                    </span>
                                                    <span className={`leading-relaxed ${style.text}`}>
                                                        {row.nama}
                                                    </span>
                                                </div>
                                            </td>

                                            {/* KODE */}
                                            <td className="border-r border-slate-100 px-4 py-4 text-center">
                                                {row.kode ? (
                                                    <span className="rounded-md bg-slate-100 px-2 py-1 font-mono text-xs text-slate-600">
                                                        {row.kode}
                                                    </span>
                                                ) : (
                                                    <span className="text-slate-300">-</span>
                                                )}
                                            </td>

                                            {/* TARGET PER TAHUN */}
                                            {periode.tahun_list.map(year => {
                                                const target = row.target.find(
                                                    item => item.tahun === year
                                                );

                                                return (
                                                    <td
                                                        key={year}
                                                        className="border-r border-slate-100 px-4 py-4 text-center"
                                                    >
                                                        {target ? (
                                                            <div className="inline-flex flex-col items-center">
                                                                <span className={`font-bold ${row.level === "tujuan"
                                                                    ? "text-sky-700"
                                                                    : row.level === "sasaran"
                                                                        ? "text-emerald-700"
                                                                        : "text-slate-700"
                                                                    }`}>
                                                                    {target.target}
                                                                </span>

                                                                <span className="mt-0.5 text-[10px] text-slate-400">
                                                                    {target.satuan}
                                                                </span>
                                                            </div>
                                                        ) : (
                                                            <span className="text-slate-300">
                                                                -
                                                            </span>
                                                        )}
                                                    </td>
                                                );
                                            })}
                                        </tr>
                                    );
                                })
                            ) : (
                                <tr>
                                    <td
                                        colSpan={3 + periode.tahun_list.length}
                                        className="px-5 py-12 text-center text-slate-400"
                                    >
                                        Belum ada data perencanaan OPD
                                    </td>
                                </tr>
                            )}

                        </tbody>
                    </table>
                </div>

                {/* FOOTER */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 bg-slate-50/70 px-5 py-3">
                    <p className="text-xs text-slate-400">
                        Total {Data[0].tujuan_opd?.length ?? 0} tujuan OPD
                    </p>
                    <p className="text-xs text-slate-400">
                        Total {rows.length} Data
                    </p>

                    <div className="flex flex-wrap gap-3 text-[10px] font-semibold">
                        <span className="text-sky-700">● Tujuan</span>
                        <span className="text-emerald-700">● Sasaran</span>
                        <span className="text-violet-700">● Program</span>
                    </div>
                </div>
            </div>
        </div>
    );
};