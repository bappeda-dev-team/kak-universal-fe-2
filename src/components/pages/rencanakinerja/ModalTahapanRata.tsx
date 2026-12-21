'use client'

import { useState, useEffect } from "react";
import { ButtonSky, ButtonRed } from "@/components/global/Button";
import { LoadingButtonClip } from "@/components/global/Loading";
import { AlertNotification } from "@/components/global/Alert";
import { getToken } from "@/components/lib/Cookie";
import {
    TbCopyCheckFilled,
    TbXboxX,
    TbAlertTriangle
} from "react-icons/tb";

interface ModalTahapanRataProps {
    isOpen: boolean;
    onClose: () => void;
    renaksi_id: string;
    nama_renaksi: string;
    total_bobot?: number;
    onSuccess: () => void;
}

const DAFTAR_BULAN = [
    "Januari", "Februari", "Maret",
    "April", "Mei", "Juni",
    "Juli", "Agustus", "September",
    "Oktober", "November", "Desember"
];

export const ModalTahapanRata: React.FC<ModalTahapanRataProps> = ({
    isOpen,
    onClose,
    renaksi_id,
    nama_renaksi,
    total_bobot,
    onSuccess
}) => {
    const token = getToken();

    const [Bobot, setBobot] = useState<number>(0);
    const [Proses, setProses] = useState<boolean>(false);

    const bobotTersedia = Math.max(0, 100 - (total_bobot ?? 0));

    const isBobotValid =
        Number.isInteger(Bobot) &&
        Bobot > 0 &&
        Bobot <= bobotTersedia;

    // Reset ketika modal dibuka
    useEffect(() => {
        if (isOpen) {
            setBobot(0);
        }
    }, [isOpen, renaksi_id]);

    // Preview distribusi, mengikuti algoritma backend
    const bobotPerBulan = Math.floor(Bobot / 12);
    const sisaBobot = Bobot % 12;

    const previewBobot = DAFTAR_BULAN.map((nama, index) => ({
        bulan: index + 1,
        nama: nama,
        bobot: bobotPerBulan + (index < sisaBobot ? 1 : 0)
    }));

    const handleClose = () => {
        if (Proses) return;

        setBobot(0);
        onClose();
    };

    const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        if (Proses) return;

        if (!isBobotValid) {
            AlertNotification(
                "Bobot tidak valid",
                "Periksa kembali bobot yang tersedia",
                "error",
                1000
            );
            return;
        }

        const API_URL = process.env.NEXT_PUBLIC_API_URL;

        const formData = {
            rencana_aksi_id: renaksi_id,
            bobot: Bobot
        };

        try {
            setProses(true);

            const response = await fetch(
                `${API_URL}/pelaksanaan_rencana_aksi/create_rata/${renaksi_id}`,
                {
                    method: "POST",
                    headers: {
                        Authorization: `${token}`,
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(formData)
                }
            );

            if (!response.ok) {
                const result = await response.json().catch(() => null);

                AlertNotification(
                    "Gagal",
                    result?.message || "Gagal menyimpan bobot tahapan",
                    "error",
                    2000
                );
                return;
            }

            AlertNotification(
                "Berhasil",
                "Bobot berhasil didistribusikan ke 12 bulan",
                "success",
                1000
            );

            setBobot(0);
            onClose();
            onSuccess();

        } catch (err) {
            AlertNotification(
                "Gagal",
                "Cek koneksi internet atau database server",
                "error",
                2000
            );
        } finally {
            setProses(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 flex items-center justify-center z-50">
            <div
                className="fixed inset-0 bg-black opacity-30"
                onClick={handleClose}
            />

            <div className="bg-white rounded-lg p-6 z-10 w-3/5 max-h-[90vh] overflow-y-auto">
                <div className="py-2 border-b">
                    <h1 className="text-xl uppercase text-center">
                        Target Bulanan Merata
                    </h1>
                </div>

                <form
                    onSubmit={onSubmit}
                    className="flex flex-col mx-5 py-5"
                >
                    <table className="w-full">
                        <tbody>
                            <tr className="border">
                                <td className="p-2">Nama Tahapan</td>
                                <td className="p-2">:</td>
                                <td className="p-2">{nama_renaksi}</td>
                            </tr>
                            <tr className="border">
                                <td className="p-2">Periode</td>
                                <td className="p-2">:</td>
                                <td className="p-2">Januari - Desember</td>
                            </tr>
                            <tr className="border">
                                <td className="p-2">Bobot Tersedia</td>
                                <td className="p-2">:</td>
                                <td className="p-2 font-bold">
                                    {bobotTersedia}
                                </td>
                            </tr>
                        </tbody>
                    </table>

                    {/* Input Bobot */}
                    <div className="flex flex-col py-3">
                        <label
                            htmlFor="bobot"
                            className="uppercase text-xs font-bold text-gray-700 mt-2"
                        >
                            Total Bobot
                        </label>

                        <input
                            id="bobot"
                            type="number"
                            min={1}
                            max={bobotTersedia}
                            step={1}
                            value={Bobot}
                            disabled={Proses || bobotTersedia === 0}
                            onChange={(e) => setBobot(Number(e.target.value))}
                            className="border-2 text-center rounded-2xl px-5 py-2 my-3 font-bold hover:border-sky-500 focus:outline-none focus:border-blue-500 disabled:bg-gray-100 disabled:cursor-not-allowed"
                        />

                        <input
                            type="range"
                            min={0}
                            max={bobotTersedia}
                            step={1}
                            value={Bobot}
                            disabled={Proses || bobotTersedia === 0}
                            onChange={(e) => setBobot(Number(e.target.value))}
                            className="w-full accent-sky-500 cursor-pointer disabled:cursor-not-allowed"
                        />

                        {Bobot > bobotTersedia && (
                            <div className="flex items-center gap-2 text-red-600 text-sm mt-2">
                                <TbAlertTriangle />
                                Bobot melebihi yang tersedia
                            </div>
                        )}
                    </div>

                    {/* Preview Distribusi */}
                    <div className="border rounded-lg p-4 my-3">
                        <h2 className="text-sm font-bold uppercase mb-3">
                            Preview Distribusi Bobot
                        </h2>

                        <div className="grid grid-cols-3 sm:grid-cols-4 lg:grid-cols-6 gap-2">
                            {previewBobot.map((item) => (
                                <div
                                    key={item.bulan}
                                    className={`border rounded-lg p-3 text-center ${!isBobotValid || item.bobot === 0
                                        ? "bg-gray-50 text-gray-400"
                                        : "bg-sky-50 border-sky-200 text-sky-700"
                                        }`}
                                >
                                    <p className="text-xs">
                                        {item.nama}
                                    </p>
                                    <p className="text-xl font-bold">
                                        {isBobotValid ? item.bobot : 0}
                                    </p>
                                </div>
                            ))}
                        </div>

                        <div className="border-t mt-4 pt-3 flex flex-col gap-2 text-sm">
                            <div className="flex justify-between">
                                <span>Total Bobot</span>
                                <span className="font-bold">
                                    {isBobotValid ? Bobot : 0}
                                </span>
                            </div>

                            <div className="flex justify-between">
                                <span>Sisa Bobot Setelah Disimpan</span>
                                <span className="font-bold">
                                    {isBobotValid
                                        ? bobotTersedia - Bobot
                                        : bobotTersedia}
                                </span>
                            </div>
                        </div>
                    </div>

                    {/* Action */}
                    <ButtonSky
                        type="submit"
                        className="w-full mt-3 flex gap-1"
                        disabled={Proses || !isBobotValid}
                    >
                        <TbCopyCheckFilled />

                        {Proses ? (
                            <span className="flex">
                                <LoadingButtonClip />
                                Menyimpan...
                            </span>
                        ) : (
                            "Simpan Bobot Merata"
                        )}
                    </ButtonSky>

                    <ButtonRed
                        type="button"
                        className="w-full my-3 flex gap-1"
                        onClick={handleClose}
                        disabled={Proses}
                    >
                        <TbXboxX />
                        Batal
                    </ButtonRed>
                </form>
            </div>
        </div>
    );
};
