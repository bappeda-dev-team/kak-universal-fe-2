
'use client'

import React from "react";
import { TbUserCircle, TbId, TbMail, TbBuilding, TbShieldCheck, TbPencil } from "react-icons/tb";
import { ButtonBlackBorder } from "@/components/global/Button";

interface UserInfoProps {
    id: string;
}

export const CardUser: React.FC<UserInfoProps> = ({ id }) => {

    return (
        <div className="w-full rounded-2xl bg-white shadow-sm overflow-hidden">
            {/* HEADER */}
            <div className="flex items-center gap-4 p-5 border-b">
                <div className="w-14 h-14 rounded-full bg-emerald-100 flex items-center justify-center shrink-0">
                    <TbUserCircle className="text-4xl text-emerald-600" />
                </div>
                <div className="min-w-0">
                    <h2 className="text-lg font-bold text-gray-800 truncate">
                        Nama
                    </h2>
                    <p className="text-sm text-gray-500">
                        Informasi Pengguna
                    </p>
                </div>
                <div className="ml-auto shrink-0">
                    <span className="px-3 py-1.5 rounded-full bg-emerald-100 text-emerald-700 text-xs font-semibold">
                        Level
                    </span>
                </div>
            </div>

            {/* USER DETAILS */}
            <div className="p-5 grid grid-cols-1 md:grid-cols-2 gap-5">

                {/* NIP */}
                <div className="flex items-start gap-3">
                    <TbId className="text-xl text-gray-400 mt-0.5 shrink-0" />
                    <div className="min-w-0">
                        <p className="text-xs text-gray-500 mb-1">
                            NIP
                        </p>
                        <p className="text-sm font-semibold text-gray-800 break-all">
                            Nip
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
                            email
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
                            opd
                        </p>
                    </div>
                </div>

                {/* LEVEL */}
                <div className="flex items-center justify-between gap-3 md:col-span-2 p-3 rounded-xl bg-gray-50 border">
                    <div className="flex items-center gap-2">
                        <TbShieldCheck className="text-2xl text-emerald-600 shrink-0" />
                        <div>
                            <p className="text-xs text-gray-500">
                                Hak Akses Pengguna
                            </p>
                            <p className="text-sm font-bold text-gray-800">
                                Super Admin
                            </p>
                        </div>
                    </div>
                    <ButtonBlackBorder>
                        <TbPencil />
                        Edit
                    </ButtonBlackBorder>
                </div>

            </div>
        </div>
    );
};
