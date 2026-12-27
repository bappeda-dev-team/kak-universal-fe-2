
'use client'

import React, { useState } from "react";
import { LoadingClip } from "@/components/global/Loading";
import { OpdNull, TahunNull } from "@/components/global/OpdTahunNull";
import { useBrandingContext } from "@/context/BrandingContext";
import Select from "react-select";
import { OptionTypeString } from "@/types";

const data = [
    { level: "reviewer", total: 2 },
    { level: "Admin OPD", total: 1 },
    { level: "Level 1", total: 2 },
    { level: "Level 2", total: 9 },
    { level: "Level 3", total: 18 },
    { level: "Level 4", total: 9 },
];

const Table = () => {
    const [Opd, setOpd] = useState<OptionTypeString | null>(null);
    const [Error, setError] = useState<boolean | null>(null);
    const [Loading, setLoading] = useState<boolean | null>(null);
    const [LoadingOpd, setLoadingOpd] = useState(false);

    const { branding } = useBrandingContext();

    if (Loading) {
        return (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
                <LoadingClip className="mx-5 py-5" />
            </div>
        );
    }

    if (Error) {
        return (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
                <p className="font-semibold text-red-600">
                    Periksa koneksi internet atau database server
                </p>
            </div>
        );
    }

    if (branding?.tahun?.value === undefined) return <TahunNull />;

    if (
        branding?.user?.roles === "super_admin" &&
        (branding?.opd?.value === null || branding?.opd?.value === undefined)
    ) {
        return <OpdNull />;
    }

    return (
        <div className="w-full space-y-5 p-2 md:p-4">
            <div className="max-w-xl">
                <Select
                    styles={{
                        control: (baseStyles, state) => ({
                            ...baseStyles,
                            minHeight: "44px",
                            borderRadius: "10px",
                            borderColor: state.isFocused ? "#0ea5e9" : "#e2e8f0",
                            boxShadow: state.isFocused
                                ? "0 0 0 3px rgba(14,165,233,0.12)"
                                : "none",
                            "&:hover": {
                                borderColor: "#38bdf8",
                            },
                        }),
                        menu: (baseStyles) => ({
                            ...baseStyles,
                            zIndex: 20,
                        }),
                    }}
                    onChange={(option) => setOpd(option)}
                    options={[]}
                    placeholder="Pilih OPD Untuk Filter..."
                    isClearable
                    value={Opd}
                    isLoading={LoadingOpd}
                    isSearchable
                />
            </div>
            <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
                    <div>
                        <h3 className="font-bold text-slate-800">
                            Rincian Pengguna
                        </h3>
                        <p className="mt-1 text-xs text-slate-500">
                            Distribusi berdasarkan level akses
                        </p>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full min-w-[500px] text-sm">
                        <thead>
                            <tr className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                                <th className="w-20 px-5 py-4 text-center font-semibold">
                                    No
                                </th>
                                <th className="px-5 py-4 text-left font-semibold">
                                    Level Pengguna
                                </th>
                                <th className="w-40 px-5 py-4 text-center font-semibold">
                                    Total
                                </th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-slate-100">
                            {!Opd ? (
                                <tr>
                                    <td colSpan={3} className="px-5 py-12 text-center">
                                        <div className="flex flex-col items-center gap-2">
                                            <span className="text-3xl text-slate-300">
                                                <i className="bi bi-building"></i>
                                            </span>
                                            <p className="font-medium text-slate-600">
                                                Pilih OPD terlebih dahulu
                                            </p>
                                            <p className="text-xs text-slate-400">
                                                Data akan ditampilkan setelah OPD dipilih
                                            </p>
                                        </div>
                                    </td>
                                </tr>
                            ) : (
                                <>
                                    {data.map((item, index) => (
                                        <tr
                                            key={item.level}
                                            className="transition-colors hover:bg-sky-50/60"
                                        >
                                            <td className="px-5 py-4 text-center text-slate-400">
                                                {index + 1}
                                            </td>

                                            <td className="px-5 py-4 font-medium text-slate-700">
                                                <div className="flex items-center gap-3">
                                                    {item.level}
                                                </div>
                                            </td>

                                            <td className="px-5 py-4 text-center">
                                                <span className="inline-flex min-w-12 items-center justify-center rounded-lg bg-slate-100 px-3 py-1.5 font-bold text-slate-700">
                                                    {item.total}
                                                </span>
                                            </td>
                                        </tr>
                                    ))}

                                    <tr className="bg-sky-50">
                                        <td colSpan={2} className="px-5 py-4 font-bold text-sky-800">
                                            Total Keseluruhan
                                        </td>
                                        <td className="px-5 py-4 text-center">
                                            <span className="inline-flex min-w-12 items-center justify-center rounded-lg bg-sky-600 px-3 py-1.5 font-bold text-white shadow-sm">
                                                41
                                            </span>
                                        </td>
                                    </tr>
                                </>
                            )}
                        </tbody>
                    </table>
                </div>

                <div className="border-t border-slate-100 bg-slate-50/70 px-5 py-3">
                    <p className="text-xs text-slate-400">
                        Data statistik pengguna berdasarkan level akses.
                    </p>
                </div>
            </div>
        </div>
    );
};

export default Table;
