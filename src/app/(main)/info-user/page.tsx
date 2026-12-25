
'use client'

import React from "react";
import { TbUserCircle, TbId, TbMail, TbBuilding, TbShieldCheck, TbPencil, TbKeyFilled } from "react-icons/tb";
import { ButtonBlackBorder } from "@/components/global/Button";
import { useEffect, useState } from "react";
import { getToken } from "@/components/lib/Cookie";
import { useBrandingContext } from "@/context/BrandingContext";
import { UserInfoType } from "./type/type";

interface UserInfoProps {
    id: string;
}

const Info_User: React.FC<UserInfoProps> = ({ id }) => {

    const token = getToken();
    const { branding } = useBrandingContext();

    const [User, setUser] = useState<UserInfoType | null>(null);
    const [Loading, setLoading] = useState<boolean>(false);
    const [Error, setError] = useState<string>("");

    useEffect(() => {
        const fetchUser = async () => {
            setLoading(true);
            try {
                const response = await fetch(`${branding.api_perencanaan}/user/info?userId=${branding?.user.user_id}`, {
                    method: 'GET',
                    headers: {
                        Authorization: `${token}`,
                        'Content-Type': 'application/json',
                    },
                });
                const data = await response.json();
                if (data.code === 200) {
                    setUser(data.data);
                    setError("");
                } else {
                    setError(data.data);
                }
            } catch (err) {
                console.log('gagal mendapatkan data user');
            } finally {
                setLoading(false);
            }
        }
        fetchUser();
    }, [branding, token])

    if (Loading) {
        return <>Loading...</>
    } else if (Error) {
        return <h1 className="text-red-500">{Error}</h1>
    }
    return (
        <div className="w-full border rounded-2xl bg-white shadow-sm overflow-hidden">
            {/* HEADER */}
            <div className="flex items-center gap-4 p-5 border-b">
                <div className="w-14 h-14 rounded-full bg-emerald-100 flex items-center justify-center shrink-0">
                    <TbUserCircle className="text-4xl text-emerald-600" />
                </div>
                <div className="min-w-0">
                    <h2 className="text-lg font-bold text-gray-800 truncate">
                        {User?.nama || "nama tidak diketahui"}
                    </h2>
                    <p className="text-sm text-gray-500">
                        Informasi Pengguna
                    </p>
                </div>
                <div className="ml-auto shrink-0">
                    <span className="px-3 py-1.5 rounded-full bg-emerald-100 text-emerald-700 text-xs font-semibold">
                        {branding?.user?.roles || "no roles"}
                    </span>
                </div>
            </div>

            {/* USER DETAILS */}
            <div className="p-5 flex flex-col gap-5">

                {/* NIP */}
                <div className="flex items-start gap-3">
                    <TbId className="text-xl text-gray-400 mt-0.5 shrink-0" />
                    <div className="min-w-0">
                        <p className="text-xs text-gray-500 mb-1">
                            NIP
                        </p>
                        <p className="text-sm font-semibold text-gray-800 break-all">
                            {User?.nip || "NIP unknown"}
                        </p>
                    </div>
                </div>

                {/* EMAIL */}
                <div className="flex items-start gap-3">
                    <TbMail className="text-xl text-gray-400 mt-0.5 shrink-0" />
                    <div className="min-w-0">
                        <p className="text-xs text-gray-500 mb-1">
                            Email
                        </p>
                        <p className="text-sm font-semibold text-gray-800 break-all">
                            {User?.email || "Email unknown"}
                        </p>
                    </div>
                </div>

                {/* OPD */}
                <div className="flex items-start gap-3 md:col-span-2">
                    <TbBuilding className="text-xl text-gray-400 mt-0.5 shrink-0" />
                    <div className="min-w-0">
                        <p className="text-xs text-gray-500 mb-1">
                            Organisasi Perangkat Daerah (OPD)
                        </p>
                        <p className="text-sm font-semibold text-gray-800">
                            {User?.nama_opd || "OPD unknown"} ({User?.kode_opd || "Kode unknown"})
                        </p>
                    </div>
                </div>

                {/* STATUS PASS DEFAULT */}
                <div className="flex items-center justify-between gap-3 md:col-span-2 p-3 rounded-xl bg-gray-50 border">
                    {User?.password_change_required ?
                        <div className="border border-orange-700 px-2 py-1 rounded-lg flex items-start gap-3 md:col-span-2">
                            <TbKeyFilled className="text-xl text-orange-700 mt-0.5 shrink-0" />
                            <div className="min-w-0">
                                <p className="text-sm font-bold text-orange-800">
                                    Password masih default, disarankan untuk mengganti password terbaru
                                </p>
                            </div>
                        </div>
                        :
                        <div className="flex items-start gap-3 md:col-span-2">
                            <TbKeyFilled className="text-xl text-gray-400 mt-0.5 shrink-0" />
                            <div className="min-w-0">
                                <p className="text-xs text-emerald-500 mb-1">
                                    Password terakhir update pada :
                                </p>
                                <p className="text-sm font-semibold text-gray-800">
                                    {User?.password_udpated_at || "unknown | null"}
                                </p>
                            </div>
                        </div>
                    }
                    <ButtonBlackBorder
                        className="flex items-center gap-1"
                        onClick={() => null}
                    >
                        <TbPencil />
                        Edit Data Diri
                    </ButtonBlackBorder>
                </div>

            </div>
        </div>
    );
};

export default Info_User;