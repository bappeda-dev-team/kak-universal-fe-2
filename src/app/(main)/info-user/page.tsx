
'use client'

import React from "react";
import { TbUserCircle, TbId, TbMail, TbBuilding, TbAlertCircle, TbPencil, TbX } from "react-icons/tb";
import { useEffect, useState } from "react";
import { getToken } from "@/components/lib/Cookie";
import { useBrandingContext } from "@/context/BrandingContext";
import { UserInfoType } from "./type/type";

const InfoUser = () => {

    const token = getToken();
    const { branding } = useBrandingContext();

    const [User, setUser] = useState<UserInfoType | null>(null);
    const [Loading, setLoading] = useState<boolean>(false);
    const [Error, setError] = useState<string>("");
    const [PasswordShouldUpdate, setPasswordShouldUpdate] = useState(false);
    // modal update password state
    const [ShowPasswordModal, setShowPasswordModal] = useState(false);
    const [OldPassword, setOldPassword] = useState("");
    const [NewPassword, setNewPassword] = useState("");
    const [ConfirmPassword, setConfirmPassword] = useState("");
    const [ShowPassword, setShowPassword] = useState(false);
    const [SavingPassword, setSavingPassword] = useState(false);
    const [PasswordError, setPasswordError] = useState("");
    const [PasswordSuccess, setPasswordSuccess] = useState("");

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
                    setPasswordShouldUpdate(data.data.password_change_required);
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

    // handle update password
    const handleUpdatePassword = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        setPasswordError("");
        setPasswordSuccess("");

        if (NewPassword !== ConfirmPassword) {
            setPasswordError("Konfirmasi password tidak sesuai.");
            return;
        }

        if (NewPassword.length < 8) {
            setPasswordError("Password baru minimal 8 karakter.");
            return;
        }

        setSavingPassword(true);

        try {
            const response = await fetch(`${branding.api_perencanaan}/user/password`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    Authorization: `Bearer ${token}`,
                },
                body: JSON.stringify({
                    old_password: OldPassword,
                    password: NewPassword,
                    confirm_password: ConfirmPassword,
                }),
            });

            const data = await response.json();

            if (!response.ok || data.code !== 200) {
                setPasswordError(data.message || data.data || "Gagal memperbarui password.");
                return;
            }

            setPasswordSuccess("Password berhasil diperbarui.");
            setPasswordShouldUpdate(false);
            setOldPassword("");
            setNewPassword("");
            setConfirmPassword("");

            // Tutup modal setelah berhasil
            setTimeout(() => {
                setShowPasswordModal(false);
                setPasswordSuccess("");
            }, 1200);

        } catch (error) {
            setPasswordError("Terjadi kesalahan saat memperbarui password.");
        } finally {
            setSavingPassword(false);
        }
    };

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
                {/* STATUS PASS DEFAULT */}
                {PasswordShouldUpdate && (
                    <div className="flex items-center justify-between gap-2 p-5 rounded-xl border border-red-400">
                        <h1 className="flex items-center gap-2 text-red-600">
                            <TbAlertCircle className="font-bold text-4xl p-1 animate-pulse" />
                            Disarankan mengganti password default sekarang dengan password baru
                        </h1>

                        <button
                            type="button"
                            onClick={() => setShowPasswordModal(true)}
                            className="flex items-center gap-2 px-4 py-2 border border-red-500 text-red-600 rounded-lg hover:bg-red-50 transition"
                        >
                            <TbPencil />
                            Edit Password
                        </button>
                    </div>
                )}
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

            </div>
            {/* MODAL UPDATE PASSWORD*/}
            {ShowPasswordModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="w-full max-w-md bg-white rounded-2xl shadow-xl overflow-hidden">

                        {/* HEADER */}
                        <div className="flex items-center justify-between p-5 border-b">
                            <div>
                                <h2 className="text-lg font-bold text-gray-800">
                                    Update Password
                                </h2>
                                <p className="text-sm text-gray-500">
                                    Masukkan password lama dan password baru.
                                </p>
                            </div>

                            <button
                                type="button"
                                onClick={() => setShowPasswordModal(false)}
                                disabled={SavingPassword}
                                className="text-gray-400 hover:text-gray-700"
                            >
                                <TbX className="text-2xl" />
                            </button>
                        </div>

                        {/* FORM */}
                        <form onSubmit={handleUpdatePassword} className="p-5 space-y-4">

                            {PasswordError && (
                                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-600">
                                    {PasswordError}
                                </div>
                            )}

                            {PasswordSuccess && (
                                <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-600">
                                    {PasswordSuccess}
                                </div>
                            )}

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Password Lama
                                </label>
                                <input
                                    type="password"
                                    value={OldPassword}
                                    onChange={(e) => setOldPassword(e.target.value)}
                                    required
                                    autoComplete="current-password"
                                    className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-emerald-500 outline-none"
                                    placeholder="Masukkan password lama"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Password Baru
                                </label>
                                <input
                                    type={ShowPassword ? "text" : "password"}
                                    value={NewPassword}
                                    onChange={(e) => setNewPassword(e.target.value)}
                                    required
                                    minLength={8}
                                    autoComplete="new-password"
                                    className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-emerald-500 outline-none"
                                    placeholder="Minimal 8 karakter"
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                    Konfirmasi Password Baru
                                </label>
                                <input
                                    type={ShowPassword ? "text" : "password"}
                                    value={ConfirmPassword}
                                    onChange={(e) => setConfirmPassword(e.target.value)}
                                    required
                                    minLength={8}
                                    autoComplete="new-password"
                                    className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-emerald-500 outline-none"
                                    placeholder="Ulangi password baru"
                                />
                            </div>

                            <label className="flex items-center gap-2 text-sm text-gray-600 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={ShowPassword}
                                    onChange={(e) => setShowPassword(e.target.checked)}
                                />
                                Tampilkan password
                            </label>

                            <div className="flex justify-end gap-3 pt-3 border-t">
                                <button
                                    type="button"
                                    onClick={() => setShowPasswordModal(false)}
                                    disabled={SavingPassword}
                                    className="px-4 py-2 border rounded-lg text-gray-600 hover:bg-gray-50"
                                >
                                    Batal
                                </button>

                                <button
                                    type="submit"
                                    disabled={SavingPassword}
                                    className="px-4 py-2 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 disabled:opacity-50"
                                >
                                    {SavingPassword ? "Menyimpan..." : "Simpan Password"}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
};

export default InfoUser;
