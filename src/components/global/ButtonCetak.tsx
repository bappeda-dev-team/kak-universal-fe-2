"use client";

import { useState } from "react";
import { TbPrinter } from "react-icons/tb";
import { toast } from "react-toastify";
import { LoadingButtonClip2 } from "./Loading";

interface ButtonCetak {
    text: string;
    jenis: "opd" | "pemda";
    disabled?: boolean;
    tahun: number;
    kode_opd?: string;
    pokin_id?: number;
}

export const ButtonCetak: React.FC<ButtonCetak> = ({
    jenis,
    disabled,
    tahun,
    kode_opd,
    pokin_id,
    text
}) => {

    const [Loading, setLoading] = useState<boolean>(false);

    const handleCetak = async () => {
        const bodyPemda = {
            pokin_id: pokin_id,
        };

        const bodyOpd = {
            kode_opd: kode_opd,
            tahun: tahun,
        };

        const getBody = () => {
            if (jenis === "opd") return bodyOpd;
            if (jenis === "pemda") return bodyPemda;
            return {};
        };

        try {
            setLoading(true);

            const response = await fetch(`/api/cetak/pokin/${jenis}`, {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify(getBody())
            });

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.message || "Generate PDF gagal");
            }

            if (typeof result.data !== "string" || !result.data) {
                throw new Error("URL dokumen tidak valid");
            }

            window.open(result.data, "_blank", "noopener,noreferrer");

        } catch (err) {
            console.error("Cetak dokumen gagal:", err);
            toast.error("❌ Gagal membuat dokumen. Silakan coba beberapa saat lagi.");
        } finally {
            setLoading(false);
        }
    };

    return (
        <button
            className={`px-3 flex gap-1 justify-center items-center py-1 bg-gradient-to-r border-2 border-[#60241E] hover:bg-[#60241E] text-[#60241E] hover:text-white rounded-lg`}
            disabled={disabled || Loading}
            type="button"
            onClick={handleCetak}
        >
            {Loading ? (
                <>
                    <LoadingButtonClip2 />
                    Menyiapkan...
                </>
            ) : (
                <>
                    <TbPrinter />
                    {text ?? "Cetak"}
                </>
            )}
        </button>
    );
};
