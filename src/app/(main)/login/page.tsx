'use client'

import Image from "next/image";
import { useForm, SubmitHandler } from "react-hook-form";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { TbEye, TbEyeClosed } from "react-icons/tb";
import { ButtonSky } from "@/components/global/Button";
import { LoadingButtonClip } from "@/components/global/Loading";
import { login } from "@/components/lib/Cookie";
import { useBrandingContext } from "@/context/BrandingContext";
import { AlertNotification } from "@/components/global/Alert";

interface FormValues {
    username: string;
    password: string;
}

const LOGIN_LOCK_KEY = "login_locked_until";

const LoginPage = () => {

    const { register, handleSubmit, formState: { errors } } = useForm<FormValues>();
    const [showPassword, setShowPassword] = useState<boolean>(false);
    const [Proses, setProses] = useState<boolean>(false);
    const [TimeLeft, setTimeLeft] = useState(0);
    const router = useRouter();

    const { refreshBranding, branding } = useBrandingContext();

    const onSubmit: SubmitHandler<FormValues> = async (data) => {
        if (TimeLeft > 0 || Proses) {
            return;
        }

        //   console.log(data.username, data.password);
        setProses(true);
        try {
            const result = await login(
                data.username,
                data.password,
            );

            if (result.success) {
                localStorage.removeItem(LOGIN_LOCK_KEY);

                router.push("/");
                return;
            }

            if (result.isLocked && result.remainingTime > 0) {
                const lockedUntil = new Date(
                    Date.now() + result.remainingTime * 1000
                ).toISOString();

                localStorage.setItem(
                    LOGIN_LOCK_KEY,
                    lockedUntil
                );

                setTimeLeft(result.remainingTime);

                AlertNotification(
                    "Akun Dikunci",
                    result.message ??
                    "Terlalu banyak percobaan login gagal",
                    "error",
                    3000
                );

                return;
            }

            AlertNotification(
                "Login Gagal",
                result.message ?? "NIP atau password salah",
                "error",
                1500
            );
        } catch (error) {
            console.error("Login error:", error);
        } finally {
            setProses(false);
        }
    };


    // login lock timer
    useEffect(() => {
        const lockedUntil = localStorage.getItem(LOGIN_LOCK_KEY);

        if (!lockedUntil) {
            return;
        }

        const remainingTime = Math.max(
            0,
            Math.ceil(
                (new Date(lockedUntil).getTime() - Date.now()) / 1000
            )
        );

        if (remainingTime > 0) {
            setTimeLeft(remainingTime);
        } else {
            localStorage.removeItem(LOGIN_LOCK_KEY);
        }
    }, []);

    /**
     * Countdown login lock
     */
    useEffect(() => {
        if (TimeLeft <= 0) {
            localStorage.removeItem(LOGIN_LOCK_KEY);
            return;
        }

        const timer = setInterval(() => {
            setTimeLeft((prev) => {
                if (prev <= 1) {
                    return 0;
                }

                return prev - 1;
            });
        }, 1000);

        return () => clearInterval(timer);
    }, [TimeLeft]);

    const minutes = Math.floor(TimeLeft / 60);
    const seconds = TimeLeft % 60;

    const TimerText = `${String(minutes).padStart(2, "0")}:${String(
        seconds
    ).padStart(2, "0")}`;

    return (
        <>
            <div className="flex items-center justify-center w-full h-screen bg-gray-100">
                <form onSubmit={handleSubmit(onSubmit)} className="bg-white p-8 rounded-lg shadow-md w-96">
                    <div className="flex flex-col items-center">
                        <Image
                            src={branding.logo}
                            // src="/universal.png"
                            alt="logo"
                            width={90}
                            height={90}
                        />
                        <h1 className="text-2xl font-bold mt-3 text-center uppercase">{branding.title}</h1>
                        <h1 className="text-lg font-thin mb-6 text-center">{branding.client}</h1>
                    </div>
                    {/* NIP */}
                    <div className="mb-4">
                        <label htmlFor="username" className="block text-sm font-medium text-gray-700 mb-1">
                            NIP
                        </label>
                        <input
                            type="text"
                            id="username"
                            {...register('username', { required: 'nip harus terisi' })}
                            disabled={TimeLeft > 0}
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-sky-500 focus:border-sky-500 sm:text-sm disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed"
                        />
                        {errors.username && <span className="text-red-500 text-sm">{errors.username.message}</span>}
                    </div>

                    {/* PW */}
                    <div className="mb-6">
                        <label htmlFor="password" className="block text-sm font-medium text-gray-700 mb-1">
                            Password
                        </label>
                        <div className="flex items-center justify-end">
                            <input
                                type={!showPassword ? 'password' : 'text'}
                                id="password"
                                {...register('password', { required: 'password harus terisi' })}
                                disabled={TimeLeft > 0}
                                className="mt-1 block w-full pl-3 pr-10 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-sky-500 focus:border-sky-500 sm:text-sm disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed"
                            />
                            <button
                                type="button"
                                disabled={TimeLeft > 0}
                                className="absolute mt-1 mr-3 text-sm disabled:text-gray-400 disabled:cursor-not-allowed"
                                onClick={() => setShowPassword(!showPassword)}
                            >
                                {showPassword ? <TbEye /> : <TbEyeClosed />}
                            </button>
                        </div>
                        {errors.password && <span className="text-red-500 text-sm">{errors.password.message}</span>}
                    </div>
                    {/* Login Button */}
                    <ButtonSky
                        type="submit"
                        className="w-full"
                        disabled={Proses || TimeLeft > 0}
                    >
                        {Proses ? (
                            <span className="flex items-center justify-center gap-1">
                                <LoadingButtonClip />
                                Login...
                            </span>
                        ) : (
                            "Login"
                        )}
                    </ButtonSky>

                    {/* Login Cooldown */}
                    {TimeLeft > 0 && (
                        <div className="mt-3 rounded-lg border border-red-200 bg-red-50 p-3 text-center">
                            <p className="text-sm font-medium text-red-600">
                                Terlalu banyak percobaan login
                            </p>

                            <p className="mt-1 text-sm text-gray-600">
                                Silakan coba lagi dalam
                            </p>

                            <p className="mt-1 text-2xl font-bold text-red-600">
                                {TimerText}
                            </p>
                        </div>
                    )}
                </form>
            </div>


        </>
    )
}

export default LoginPage;
