'use client'

import React, { useState } from "react";
import { TbTrash } from "react-icons/tb";
import { Controller, SubmitHandler, useForm, useFieldArray } from "react-hook-form";
import { ButtonSky, ButtonRed } from '@/components/global/Button';
import { getToken } from "@/components/lib/Cookie";
import { LoadingButtonClip, LoadingClip } from "@/components/global/Loading";
import { AlertNotification, AlertQuestion } from "@/components/global/Alert";
import { useBrandingContext } from "@/context/BrandingContext";

interface Indikator {
    kode_indikator: string;
    kode: string;
    kode_opd: string;
    indikator: string;
    tahun: string;
    target_id: number;
    target: string;
    satuan: string;
    target_ranwal: Target[];
    target_rankhir: Target[];
    target_penetapan: Target[];
}

interface Target {
    id: string;
    indikator_id: string;
    target: string;
    satuan: string;
    tahun: string;
    jenis: string;
}

interface modal {
    isOpen: boolean;
    onClose(): void;
    menu: "ranwal" | "rankhir" | "penetapan";
    Data: Indikator | null;
    onSuccess(): void;
}

export const ModalTargetSatuanMatrixRenja: React.FC<modal> = ({ isOpen, onClose, Data, menu, onSuccess }) => {

    const { branding } = useBrandingContext();

    const target_kiri = menu === "rankhir" ?
        Data?.target_ranwal ?? [] : Data?.target_rankhir ?? [];
    const target_kanan = menu === "rankhir" ?
        Data?.target_rankhir ?? [] : Data?.target_penetapan ?? [];

    const { control, handleSubmit, reset } = useForm<Indikator>({
        defaultValues: {
            indikator: Data?.indikator || "indikator kosong / tidak terbaca",
            kode_indikator: Data?.kode_indikator || "",
            target: target_kanan[0]?.target || "0",
            satuan: target_kanan[0]?.satuan || "",
            tahun: target_kanan[0]?.tahun || String(branding?.tahun?.value),
        }
    });

    const token = getToken();

    const [IsLoading, setIsLoading] = useState<boolean>(false);
    const [Proses, setProses] = useState<boolean>(false);

    console.log("DATA MODAL :", Data)

    const onSubmit: SubmitHandler<Indikator> = async (data) => {
        const payload = {
            kode_indikator: data.kode_indikator,
            tahun: data.tahun,
            target: data.target,
            satuan: data.satuan,
        }
        try {
            let url = `matrix_renja/target/${menu}`;
            setProses(true);
            const response = await fetch(`${branding?.api_perencanaan}/${url}`, {
                method: "PUT",
                headers: {
                    Authorization: `${token}`,
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(payload),
            });
            const result = await response.json();
            if (result.code === 201 || result.code === 200) {
                AlertNotification("Berhasil", `Berhasil Mengubah Target Satuan dalam Indikator`, "success", 1000);
                onClose();
                onSuccess();
                reset();
            } else if (result.code === 500) {
                AlertNotification("Gagal", `${result.data}`, "error", 2000);
            } else {
                AlertNotification("Gagal", "terdapat kesalahan pada backend / database server dengan response !ok", "error", 2000);
                console.error(result);
            }
        } catch (err) {
            AlertNotification("Gagal", `${err}`, "error", 2000);
        } finally {
            setProses(false);
        }
    };

    const handleClose = () => {
        onClose();
        reset();
    }

    if (!isOpen) return null;
    return (
        <div className="fixed inset-0 flex items-center justify-center z-50">
            <div className="fixed inset-0 bg-black opacity-30" onClick={handleClose}></div>
            <div className={`bg-white rounded-lg p-8 z-10 w-5/6 max-h-[80%] overflow-auto`}>
                <div className="w-max-[500px] py-2 border-b">
                    <h1 className="text-xl uppercase text-center">Ubah Target Satuan dalam Indikator Matrix</h1>
                </div>
                <form
                    onSubmit={handleSubmit(onSubmit)}
                    className="flex flex-col mx-5 py-5"
                >
                    <div className="flex flex-col my-2 py-2 px-5 border border-sky-700 rounded-lg">
                        <div className="flex flex-col py-3">
                            <label
                                className="uppercase text-xs font-bold text-gray-700 my-2"
                                htmlFor="indikator"
                            >
                                Indikator:
                            </label>
                            <Controller
                                name={`indikator`}
                                control={control}
                                render={({ field }) => (
                                    <input
                                        {...field}
                                        className="border px-4 py-2 rounded-lg"
                                        id="indikator"
                                        disabled
                                        placeholder="masukkan Indikator"
                                    />
                                )}
                            />
                        </div>
                        {target_kiri.length === 0 ?
                            <h1 className="p-2 border rounded-lg border-red-500 text-red-600 mb-3">Target Satuan {menu === "rankhir" ? "Ranwal" : "Rankhir"} Masih Kosong</h1>
                            :
                            target_kiri.map((ta: Target, index: number) => (
                                <div key={index} className="flex flex-col gap-1 my-1 border border-emerald-500 p-2 rounded-lg">
                                    <h1 className={`font-bold text-xl uppercase ${menu === "rankhir" ? "text-red-600" : "text-yellow-600"}`}>
                                        {menu === "rankhir" ? "Target Ranwal" : "Target Rankir"}
                                    </h1>
                                    <div className="flex items-center gap-1">
                                        <div className="flex flex-col py-3 w-full">
                                            <label className="uppercase text-xs font-bold text-gray-700 my-2">
                                                Target:
                                            </label>
                                            <h1 className="border border-gray-700 bg-gray-200 rounded-lg p-2">{ta.target || "-"}</h1>
                                        </div>
                                        <div className="flex flex-col py-3 w-full">
                                            <label className="uppercase text-xs font-bold text-gray-700 my-2">
                                                Satuan:
                                            </label>
                                            <h1 className="border border-gray-700 bg-gray-200 rounded-lg p-2">{ta.satuan || "-"}</h1>
                                        </div>
                                    </div>
                                </div>
                            ))
                        }
                        <div className="flex flex-col gap-1 my-1 border border-emerald-500 p-2 rounded-lg">
                            <h1 className={`font-bold text-xl uppercase ${menu === "rankhir" ? "text-yellow-600" : "text-blue-600"}`}>
                                Target {menu}
                            </h1>
                            <div className="flex items-center gap-1">
                                <Controller
                                    name={`target`}
                                    control={control}
                                    render={({ field }) => (
                                        <div className="flex flex-col py-1 w-full">
                                            <label className="uppercase text-xs font-bold text-gray-700 mb-2">
                                                Target :
                                            </label>
                                            <input
                                                {...field}
                                                type="text"
                                                inputMode="decimal"
                                                className="border px-4 py-2 rounded-lg"
                                                placeholder="Masukkan target"
                                                onChange={(e) => {
                                                    const value = e.target.value;

                                                    if (/^[0-9.,-]*$/.test(value)) {
                                                        field.onChange(value);
                                                    }
                                                }}
                                            />
                                        </div>
                                    )}
                                />
                                <Controller
                                    name={`satuan`}
                                    control={control}
                                    render={({ field }) => (
                                        <div className="flex flex-col py-1 w-full">
                                            <label className="uppercase text-xs font-bold text-gray-700 mb-2">
                                                Satuan :
                                            </label>
                                            <input
                                                {...field}
                                                className="border px-4 py-2 rounded-lg"
                                                placeholder="Masukkan satuan"
                                            />
                                        </div>
                                    )}
                                />
                            </div>
                        </div>
                    </div>
                    <ButtonSky className="w-full mt-3" type="submit" disabled={Proses}>
                        {Proses ?
                            <span className="flex">
                                <LoadingButtonClip />
                                Menyimpan...
                            </span>
                            :
                            "Simpan"
                        }
                    </ButtonSky>
                    <ButtonRed type="button" className="w-full my-2" onClick={handleClose}>
                        Batal
                    </ButtonRed>
                </form>
            </div>
        </div>
    )
}