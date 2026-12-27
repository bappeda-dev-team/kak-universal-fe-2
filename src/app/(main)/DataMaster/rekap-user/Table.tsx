'use client';

import React, { useCallback, useEffect, useState } from "react";
import Select from "react-select";

import { LoadingClip } from "@/components/global/Loading";
import { OpdNull } from "@/components/global/OpdTahunNull";
import { useBrandingContext } from "@/context/BrandingContext";
import { OptionTypeString } from "@/types";

import {
    getLaporanUserRole,
    getOpdOptions,
    LaporanUserRoleResponse,
} from "./actions";

const Table = () => {
    const { branding } = useBrandingContext();

    const [Opd, setOpd] = useState<OptionTypeString | null>(null);
    const [Data, setData] = useState<LaporanUserRoleResponse | null>(null);

    const [Loading, setLoading] = useState(false);
    const [LoadingOpd, setLoadingOpd] = useState(false);

    const [ErrorMessage, setErrorMessage] = useState("");
    const [OpdOption, setOpdOption] = useState<OptionTypeString[]>([]);

    // Default OPD dari branding
    const selectedOpd = Opd ?? (
        branding?.opd?.value
            ? {
                value: branding.opd.value,
                label: branding.opd.label ?? branding.opd.value,
            }
            : null
    );

    const kodeOpd = selectedOpd?.value;

    const fetchData = useCallback(async () => {
        if (!kodeOpd) {
            setData(null);
            return;
        }

        setLoading(true);
        setErrorMessage("");

        try {
            const result = await getLaporanUserRole(kodeOpd);
            setData(result);
        } catch (error) {
            setErrorMessage(
                error instanceof Error
                    ? error.message
                    : "Gagal mengambil data"
            );
            setData(null);
        } finally {
            setLoading(false);
        }
    }, [kodeOpd]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const fetchOpd = async () => {
        if (LoadingOpd || OpdOption.length > 0) return;

        setLoadingOpd(true);

        try {
            const result = await getOpdOptions();
            setOpdOption(result);
        } catch (error) {
            console.error("Gagal mendapatkan data OPD:", error);
        } finally {
            setLoadingOpd(false);
        }
    };

    const allowedRole = branding?.user?.roles.some((r: string) => ['super_admin'].includes(r))

    if (
        allowedRole &&
        !branding?.opd?.value &&
        !Opd
    ) {
        return <OpdNull />;
    }

    return (
        <div className="w-full space-y-5 p-2 md:p-4">

            {/* FILTER OPD */}
            <div className="max-w-xl">
                <Select
                    onChange={(option) => setOpd(option)}
                    onMenuOpen={fetchOpd}
                    options={OpdOption}
                    placeholder="Pilih OPD"
                    isClearable
                    value={selectedOpd}
                    isLoading={LoadingOpd}
                    isSearchable
                />
            </div>

            {/* LOADING */}
            {Loading && (
                <div className="rounded-2xl border bg-white p-8">
                    <LoadingClip className="mx-5 py-5" />
                </div>
            )}

            {/* ERROR */}
            {!Loading && ErrorMessage && (
                <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
                    <p className="font-semibold text-red-600">
                        {ErrorMessage}
                    </p>
                </div>
            )}

            {/* TABLE */}
            {!Loading && !ErrorMessage && Data && (
                <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

                    <div className="border-b px-5 py-4">
                        <h3 className="font-bold text-slate-800">
                            Rincian Pengguna
                        </h3>
                        <p className="mt-1 text-xs text-slate-500">
                            Kode OPD: {Data.kode_opd}
                        </p>
                    </div>

                    <div className="overflow-x-auto">
                        <table className="w-full min-w-[500px] text-sm">
                            <thead>
                                <tr className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                                    <th className="w-20 px-5 py-4 text-center">
                                        No
                                    </th>
                                    <th className="px-5 py-4 text-left">
                                        Level Pengguna
                                    </th>
                                    <th className="w-40 px-5 py-4 text-center">
                                        Total
                                    </th>
                                </tr>
                            </thead>

                            <tbody className="divide-y divide-slate-100">
                                {Data.roles.map((item, index) => (
                                    <tr
                                        key={item.role_id}
                                        className="hover:bg-sky-50/60"
                                    >
                                        <td className="px-5 py-4 text-center text-slate-400">
                                            {index + 1}
                                        </td>

                                        <td className="px-5 py-4 font-medium text-slate-700">
                                            {item.role}
                                        </td>

                                        <td className="px-5 py-4 text-center">
                                            <span className="inline-flex min-w-12 items-center justify-center rounded-lg bg-slate-100 px-3 py-1.5 font-bold text-slate-700">
                                                {item.jumlah_pengguna}
                                            </span>
                                        </td>
                                    </tr>
                                ))}

                                <tr className="bg-sky-50">
                                    <td colSpan={2} className="px-5 py-4 font-bold text-sky-800">
                                        Total Keseluruhan
                                    </td>
                                    <td className="px-5 py-4 text-center">
                                        <span className="inline-flex min-w-12 items-center justify-center rounded-lg bg-sky-600 px-3 py-1.5 font-bold text-white">
                                            {Data.total_user}
                                        </span>
                                    </td>
                                </tr>
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Table;
