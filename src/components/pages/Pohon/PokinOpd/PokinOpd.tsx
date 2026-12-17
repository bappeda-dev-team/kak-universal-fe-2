'use client'

// @ts-ignore: allow side-effect CSS import without type declarations
import '@/components/pages/Pohon/treeflex.css'
import React, { useState, useEffect, useRef } from 'react';
import { TbPencil, TbCheck, TbCirclePlus, TbHandStop, TbPointer, TbSettings, TbHourglass, TbCopy, TbEye, TbPrinter, TbTrash, TbX } from 'react-icons/tb';
import { ButtonSkyBorder, ButtonGreen, ButtonRedBorder, ButtonBlackBorder, ButtonBlack, ButtonSky } from '@/components/global/Button';
import { LoadingBeat, LoadingButtonClip2 } from '@/components/global/Loading';
import { OpdTahunNull, TahunNull } from '@/components/global/OpdTahunNull';
import { PohonOpd } from '@/components/lib/Pohon/Opd/PohonOpd';
import { FormPohonOpd } from '@/components/lib/Pohon/Opd/FormPohonOpd';
import { getUser, getToken, getOpdTahun } from '@/components/lib/Cookie';
import { ModalPohonPemda, ModalPohonCrosscutting } from './ModalPohonPemda';
import { ModalTujuanOpd } from '../../tujuanopd/ModalTujuanOpd';
import { ModalCatatanTujuanOpd } from './ModalCatatanTujuanOpd';
import { ModalClone } from '../ModalClone';
import Link from 'next/link';
import { useBrandingContext } from '@/context/BrandingContext';
import { AlertNotification, AlertQuestion } from '@/components/global/Alert';
import { ButtonCetak } from '@/components/global/ButtonCetak';

interface PokinPemda {
    value: number;
    label: string;
    jenis: string;
}
interface pokin {
    kode_opd: string;
    nama_opd: string;
    tahun: string;
    tujuan_opd: tujuan[];
    childs: childs[]
}
interface tujuan {
    id: number;
    kode_opd: string;
    tujuan: string;
    review: ReviewTujuan[];
    indikator: IndikatorTujuan[];
}
interface ReviewTujuan {
    id: number;
    id_tujuan_opd: number;
    id_pohon_kinerja: number;
    review: string;
    keterangan: string;
    catatan: string;
    created_by: string;
    nama_pegawai: string;
}
interface IndikatorTujuan {
    indikator: string;
    targets: TargetTujuan[];
}
interface TargetTujuan {
    tahun: string;
    target: string;
    satuan: string;
}
interface childs {
    id: number;
    parent: number;
    strategi: string;
    target: string;
    satuan: string;
    keterangan: string;
    indikators: string;
    childs: childs[];
}

const PokinOpd = () => {
    const { branding } = useBrandingContext();
    const nama_opd = branding?.user?.roles == "super_admin" ? branding?.opd?.label : branding?.user?.nama_opd;
    const kode_opd = branding?.user?.roles == "super_admin" ? branding?.opd?.value : branding?.user?.kode_opd;

    const [User, setUser] = useState<any>(null);
    const [Tahun, setTahun] = useState<any>(null);
    const [SelectedOpd, setSelectedOpd] = useState<any>(null);
    const [Pokin, setPokin] = useState<pokin | null>(null);
    const [Loading, setLoading] = useState<boolean | null>(null);

    const [Kendali, setKendali] = useState<boolean>(true);
    const [OpenModalTujuanOpd, setOpenModalTujuanOpd] = useState<boolean>(false);

    // modal catatan
    const [OpenModalCatatan, setOpenModalCatatan] = useState<boolean>(false);
    const [Validasi, setValidasi] = useState<boolean>(false);
    const [JenisModalCatatan, setJenisModalCatatan] = useState<"tambah" | "edit">("tambah");
    const [DataCatatanTujuan, setDataCatatanTujuan] = useState<any>(null);
    const [NamaTujuan, setNamaTujuan] = useState<string>('');
    const [IdTujuan, setIdTujuan] = useState<number>(0);

    //rekapitulasi jumlah pohon dari pemda
    const [LoadingTotalPending, setLoadingTotalPending] = useState<boolean>(false);
    const [JumlahPemdaStrategic, setJumlahPemdaStrategic] = useState<PokinPemda[]>([]);
    const [JumlahPemdaTactical, setJumlahPemdaTactical] = useState<PokinPemda[]>([]);
    const [JumlahPemdaOperational, setJumlahPemdaOperational] = useState<PokinPemda[]>([]);

    //pohon pemda
    const [PohonPemda, setPohonPemda] = useState<boolean>(false);
    const [TriggerAfterPokinOutside, setTriggerAfterPokinOutside] = useState<boolean>(false);
    const [LevelPemda, setLevelPemda] = useState<number>(0);

    const [LoadingTotalPemda, setLoadingTotalPemda] = useState<boolean>(false);
    const [StrategicPemdaLength, setStrategicPemdaLenght] = useState<number>(0);
    const [TacticalPemdaLength, setTacticalPemdaLenght] = useState<number>(0);
    const [OperationalPemdaLength, setOperationalPemdaLenght] = useState<number>(0);

    //pohon cross opd lain
    const [LoadingTotalCrosscutting, setLoadingTotalCrosscutting] = useState<boolean>(false);
    const [PohonCrosscutting, setPohonCrosscutting] = useState<boolean>(false);
    const [CrossPending, setCrossPending] = useState<number | null>(null);
    const [CrossDitolak, setCrossDitolak] = useState<number | null>(null);

    //clone
    const [Clone, setClone] = useState<boolean>(false);

    //show all
    const [ShowAll, setShowAll] = useState<boolean>(false);
    const [ShowAllDetail, setShowAllDetail] = useState<boolean>(false);

    const [error, setError] = useState<string>('');
    const token = getToken();

    const [formList, setFormList] = useState<number[]>([]); // List of form IDs
    const [Deleted, setDeleted] = useState<boolean>(false);

    const [isDragging, setIsDragging] = useState(false);
    const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
    const [scrollStart, setScrollStart] = useState({ x: 0, y: 0 });
    const [cursorMode, setCursorMode] = useState<"normal" | "hand">("normal");
    const containerRef = useRef<HTMLDivElement | null>(null);
    const rootNodeRef = useRef<HTMLDivElement | null>(null);
    const hasCenteredRef = useRef<boolean>(false);
    const newFormRef = useRef<HTMLLIElement | null>(null);
    const [LastFormId, setLastFormId] = useState<number | null>(null);

    useEffect(() => {
        try{
            setLoading(true);
            const fetchUser = getUser();
            if (fetchUser) {
                setUser(fetchUser.user);
            }
            const data = getOpdTahun();
            if (data.tahun) {
                const tahun = {
                    value: data.tahun.value,
                    label: data.tahun.label,
                }
                setTahun(tahun);
            }
            if (data.opd) {
                const opd = {
                    value: data.opd.value,
                    label: data.opd.label,
                }
                setSelectedOpd(opd);
            }
        } catch(err){
            console.log(err);
        } finally{
            setLoading(false);
        }
    }, [TriggerAfterPokinOutside]);

    const toggleCursorMode = () => {
        setCursorMode((prevMode) => (prevMode === "normal" ? "hand" : "normal"));
    }
    const handleMouseDown = (e: React.MouseEvent) => {
        if (cursorMode === "normal") return; // Ignore if cursor is normal

        setIsDragging(true);
        setDragStart({ x: e.clientX, y: e.clientY });
        if (containerRef.current) {
            setScrollStart({
                x: containerRef.current.scrollLeft,
                y: containerRef.current.scrollTop,
            });
        }
    };

    const handleMouseMove = (e: React.MouseEvent) => {
        if (!isDragging || !containerRef.current) return;
        const dx = dragStart.x - e.clientX;
        const dy = dragStart.y - e.clientY;
        containerRef.current.scrollLeft = scrollStart.x + dx;
        containerRef.current.scrollTop = scrollStart.y + dy;
    };

    const handleMouseUp = () => setIsDragging(false);

    // saat halaman pertama dimuat, kotak pertama (Pohon Kinerja OPD) langsung di tengah viewport,
    // jadi user tidak perlu scroll jauh-jauh ke kanan berapaapun jumlah childs nya
    useEffect(() => {
        if (hasCenteredRef.current) return;
        if (Loading !== false || !Pokin) return;

        const container = containerRef.current;
        const node = rootNodeRef.current;
        if (!container || !node) return;

        hasCenteredRef.current = true;
        const rafId = requestAnimationFrame(() => {
            const offset =
                node.getBoundingClientRect().left
                - container.getBoundingClientRect().left
                + container.scrollLeft
                - (container.clientWidth - node.offsetWidth) / 2;
            container.scrollLeft = Math.max(offset, 0);
        });

        return () => cancelAnimationFrame(rafId);
    }, [Loading, Pokin, TriggerAfterPokinOutside]);

    // ketika form pohon baru dibuka, viewport digeser ke form tersebut
    // supaya user tidak perlu scroll jauh ke kanan untuk melihat/mengisi form
    useEffect(() => {
        if (LastFormId === null) return;

        const rafId = requestAnimationFrame(() => {
            newFormRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center', inline: 'center' });
        });

        return () => cancelAnimationFrame(rafId);
    }, [LastFormId, formList]);

    const handleModalPohonPemda = (level: number) => {
        setPohonPemda((prev) => !prev);
        setLevelPemda(level);
    }
    const handleModalCrosscutting = () => {
        setPohonCrosscutting((prev) => !prev);
    }
    const handleTriggerAfterPokinOutside = () => {
        setTriggerAfterPokinOutside((prev) => !prev);
    }

    // Adds a new form entry
    const newChild = () => {
        const formId = Date.now(); // Using unique IDs
        setFormList((prev) => [...prev, formId]);
        setLastFormId(formId);
    };

    const handleModalNewTujuan = () => {
        if (OpenModalTujuanOpd) {
            setOpenModalTujuanOpd(false);
        } else {
            setOpenModalTujuanOpd(true);
        }
    }
    const handleModalCatatanTujuan = (Data: any, metode: "tambah" | "edit", id_tujuan: number, nama_tujuan: string, validasi: boolean) => {
        if (OpenModalCatatan) {
            setOpenModalCatatan(false);
            setDataCatatanTujuan(Data);
            setJenisModalCatatan(metode);
            setIdTujuan(id_tujuan);
            setNamaTujuan(nama_tujuan);
            setValidasi(validasi);
        } else {
            setOpenModalCatatan(true);
            setDataCatatanTujuan(Data);
            setJenisModalCatatan(metode);
            setIdTujuan(id_tujuan);
            setNamaTujuan(nama_tujuan);
            setValidasi(validasi);
        }
    }
    const hapusReviewTujuan = async (id: number) => {
        try {
            const response = await fetch(`${branding?.api_perencanaan}/review_tujuan_opd/delete/${id}`, {
                headers: {
                    Authorization: `${token}`,
                    'Content-Type': 'application/json',
                },
                method: "DELETE"
            });
            const result = await response.json();
            if (result.code === 200 || result.code === 201) {
                AlertNotification("Berhasil", "", "success", 2000);
                setTriggerAfterPokinOutside((prev) => !prev);
            } else {
                AlertNotification("Gagal", `${result.data}`, "success", 2000);
            }
        } catch (err) {
            console.error(err);
        }
    }

    // FETCH SEMUA POHON OPD
    useEffect(() => {
        const fetchPokinOpd = async (url: string) => {
            const API_URL = process.env.NEXT_PUBLIC_API_URL;
            //FETCH POKIN OPD
            try {
                setLoading(true);
                const response = await fetch(`${API_URL}/${url}`, {
                    headers: {
                        Authorization: `${token}`,
                        'Content-Type': 'application/json',
                    },
                });
                if (!response.ok) {
                    throw new Error('terdapat kesalahan di koneksi backend');
                }
                const result = await response.json();
                const data = result.data || [];
                setPokin(data);
            } catch (err) {
                setError('gagal mendapatkan data, terdapat kesalahan backend/server saat mengambil data pohon kinerja perangkat daerah');
                console.error(err);
            } finally {
                setLoading(false);
            }
        }
        if (User?.roles == 'super_admin' || User?.roles == 'reviewer') {
            if (SelectedOpd?.value != undefined && Tahun?.value != undefined) {
                fetchPokinOpd(`pohon_kinerja_opd/findall/${SelectedOpd?.value}/${Tahun?.value}`);
            }
        } else if (User?.roles != 'super_admin') {
            if (User?.kode_opd != undefined && Tahun?.value != undefined) {
                fetchPokinOpd(`pohon_kinerja_opd/findall/${User?.kode_opd}/${Tahun?.value}`);
            }
        }
    }, [User, SelectedOpd, Tahun, token, TriggerAfterPokinOutside]);

    // FETCH STATUS POHON PEMDA & CROSSCUTTING DI CONTROL POKIN 
    useEffect(() => {
        const API_URL = process.env.NEXT_PUBLIC_API_URL;
        const fetchControlPokin = async () => {
            //FETCH JUMLAH POHON PEMDA YANG DITERIMA
            try {
                setLoadingTotalPending(true);
                const url = (User?.roles == 'super_admin' || User?.roles == 'reviewer') ? `pohon_kinerja_opd/count_pokin_pemda/${SelectedOpd?.value}/${Tahun?.value}` : `pohon_kinerja_opd/count_pokin_pemda/${User?.kode_opd}/${Tahun?.value}`;
                const response = await fetch(`${API_URL}/${url}`, {
                    headers: {
                        Authorization: `${token}`,
                        'Content-Type': 'application/json',
                    },
                });
                if (!response.ok) {
                    throw new Error('terdapat kesalahan di koneksi backend');
                }
                const result = await response.json();
                const data = result.data.detail_level || [];
                if (data.length !== 0) {
                    // console.log('strategic : ', data[0].jumlah_pemda, 'tactical : ', data[0].jumlah_pemda, 'operatiocal : ', data[0].jumlah_pemda);
                    setStrategicPemdaLenght(data[0].jumlah_pemda);
                    setTacticalPemdaLenght(data[1].jumlah_pemda);
                    setOperationalPemdaLenght(data[2].jumlah_pemda);
                } else {
                    return null;
                }
            } catch (err) {
                setError('gagal mendapatkan data pohon pemda yang diterima, terdapat kesalahan backend/server saat mengambil data pohon kinerja perangkat daerah');
                console.error(err);
            } finally {
                setLoadingTotalPending(false);
            }
            //FETCH STATUS POHON PEMDA
            try {
                setLoadingTotalPemda(true);
                const url = (User?.roles == 'super_admin' || User?.roles == 'reviewer') ? `pohon_kinerja/status/${SelectedOpd?.value}/${Tahun?.value}` : `pohon_kinerja/status/${User?.kode_opd}/${Tahun?.value}`;
                const response = await fetch(`${API_URL}/${url}`, {
                    headers: {
                        Authorization: `${token}`,
                        'Content-Type': 'application/json',
                    },
                });
                if (!response.ok) {
                    throw new Error('terdapat kesalahan di koneksi backend');
                }
                const result = await response.json();
                const data = result.data || [];
                if (data) {
                    const Strategic = data.filter((item: any) => item.level_pohon == 4);
                    setJumlahPemdaStrategic(Strategic);
                    const Tactical = data.filter((item: any) => item.level_pohon == 5);
                    setJumlahPemdaTactical(Tactical);
                    const Operational = data.filter((item: any) => item.level_pohon == 6);
                    setJumlahPemdaOperational(Operational);
                }
            } catch (err) {
                setError('gagal mendapatkan data status pohon pemda, terdapat kesalahan backend/server saat mengambil data pohon kinerja perangkat daerah');
                console.error(err);
            } finally {
                setLoadingTotalPemda(false);
            }
            //FETCH STATUS POHON CROSSCUTTING
            try {
                setLoadingTotalCrosscutting(true);
                const url = (User?.roles == 'super_admin' || User?.roles == 'reviewer') ? `crosscutting_menunggu/${SelectedOpd?.value}/${Tahun?.value}` : `crosscutting_menunggu/${User?.kode_opd}/${Tahun?.value}`;
                const response = await fetch(`${API_URL}/${url}`, {
                    headers: {
                        Authorization: `${token}`,
                        'Content-Type': 'application/json',
                    },
                });
                if (!response.ok) {
                    throw new Error('terdapat kesalahan di koneksi backend');
                }
                const result = await response.json();
                const data = result.data || [];
                if (data) {
                    const pending = data.filter((item: any) => item.status === "crosscutting_menunggu");
                    setCrossPending(pending.length);
                    const ditolak = data.filter((item: any) => item.status === "crosscutting_ditolak");
                    setCrossDitolak(ditolak.length);
                }
            } catch (err) {
                setError('gagal mendapatkan data status pohon crosscutting, terdapat kesalahan backend/server saat mengambil data pohon kinerja perangkat daerah');
                console.error(err);
            } finally {
                setLoadingTotalCrosscutting(false);
            }
        }
        fetchControlPokin();
    }, [User, SelectedOpd, Tahun, Deleted, token, TriggerAfterPokinOutside]);

    if (Loading) {
        return (
            <>
                <div className="flex flex-col p-5 border-2 rounded-t-xl mt-2">
                    <h1>Pohon Kinerja {SelectedOpd?.label}</h1>
                </div>
                <div className="flex flex-col p-5 border-b-2 border-x-2 rounded-b-xl">
                    <LoadingBeat />
                </div>
            </>
        )
    }
    if (error) {
        return (
            <>
                <div className="flex flex-col p-5 border-2 rounded-t-xl mt-2">
                    <h1>Pohon Kinerja</h1>
                </div>
                <div className="flex text-red-500 flex-col p-5 border-b-2 border-x-2 rounded-b-xl">
                    {error}
                </div>
            </>
        )
    }
    if (User?.roles == 'super_admin' || User?.roles == 'reviewer') {
        if (SelectedOpd?.value == undefined || Tahun?.value == undefined) {
            return (
                <>
                    <div className="flex flex-col p-5 border-2 rounded-t-xl mt-2">
                        <h1>Pohon Kinerja {SelectedOpd?.label}</h1>
                    </div>
                    <div className="flex flex-col p-5 border-b-2 border-x-2 rounded-b-xl">
                        <OpdTahunNull />
                    </div>
                </>
            )
        }
    }
    if (User?.roles != 'super_admin') {
        if (Tahun?.value == undefined) {
            return (
                <>
                    <div className="flex flex-col p-5 border-2 rounded-t-xl mt-2">
                        <h1>Pohon Kinerja {SelectedOpd?.label}</h1>
                    </div>
                    <div className="flex flex-col p-5 border-b-2 border-x-2 rounded-b-xl">
                        <TahunNull />
                    </div>
                </>
            )
        }
    }

    return (
        <>
            <div className="flex flex-wrap justify-between items-center p-5 border-2 rounded-t-xl mt-2">
                {(User?.roles == 'super_admin' || User?.roles === 'reviewer') ?
                    <h1 className="font-bold">Pohon Kinerja {SelectedOpd?.label}</h1>
                    :
                    User?.roles == 'admin_opd' ?
                        <h1 className="font-bold">Pohon Kinerja {Pokin?.nama_opd}</h1>
                        :
                        <h1 className="font-bold">Pohon Cascading {Pokin?.nama_opd}</h1>
                }
                <div className="flex items-center gap-1">
                    <ButtonCetak text={"Cetak Pokin OPD PDF"} jenis={"opd"} tahun={Tahun.value} kode_opd={kode_opd} />
                    {(User?.roles == 'admin_opd' || User?.roles == 'super_admin') &&
                        <ButtonBlackBorder onClick={() => setKendali((prev) => !prev)}>{Kendali ? <span className='flex gap-1 items-center'><TbSettings />Sembunyikan</span> : <span className='flex gap-1 items-center'><TbSettings />Tampilkan</span>}</ButtonBlackBorder>
                    }
                </div>
            </div>
            <div className="flex flex-col py-3 px-3 border-b-2 border-x-2 rounded-b-xl relative w-full h-[calc(100vh-50px)] max-h-screen overflow-auto">
                {(User?.roles == 'admin_opd' || User?.roles == 'super_admin') &&
                    <div className={`flex flex-wrap justify-between gap-2 transition-all duration-300 ease-in-out ${Kendali ? "max-h-screen opacity-100" : "max-h-0 opacity-0 pointer-events-none"}`}>
                        {/* PEMDA */}
                        <div className="flex flex-col justify-between border-2 max-w-[400px] min-w-[300px] px-3 py-2 rounded-xl">
                            <h1 className="font-semibold border-b-2 py-1 text-center">Pohon Pemda</h1>
                            <div className="flex flex-col py-2 mt-1 justify-between">
                                <table>
                                    <tbody className='flex flex-col gap-2'>
                                        <tr className="flex items-center border border-red-500 text-red-500 cursor-pointer rounded-lg px-2 hover:bg-red-500 hover:text-white"
                                            onClick={() => handleModalPohonPemda(4)}
                                        >
                                            <td className="px-2 py-1 text-start min-w-[130px]">
                                                <button type="button" className="font-semibold">Strategic</button>
                                            </td>
                                            <td className="py-1">
                                                <h1 className="font-semibold">:</h1>
                                            </td>
                                            <td className='flex justify-center px-2 py-1 text-center w-full'>
                                                <h1 className="flex items-center gap-1 font-semibold">
                                                    {LoadingTotalPemda ?
                                                        <LoadingButtonClip2 />
                                                        :
                                                        JumlahPemdaStrategic?.length || 0
                                                    }
                                                    <TbHourglass />
                                                </h1>
                                            </td>
                                            <td className="py-1">
                                                <h1 className="font-semibold">/</h1>
                                            </td>
                                            <td className='flex justify-center px-2 py-1 text-center w-full'>
                                                <h1 className="flex items-center gap-1 font-semibold">
                                                    {LoadingTotalPending ?
                                                        <LoadingButtonClip2 />
                                                        :
                                                        StrategicPemdaLength || 0
                                                    }
                                                    <TbCheck />
                                                </h1>
                                            </td>
                                        </tr>
                                        <tr className="flex items-center border border-blue-500 text-blue-500 cursor-pointer rounded-lg px-2 hover:bg-blue-500 hover:text-white"
                                            onClick={() => handleModalPohonPemda(5)}
                                        >
                                            <td className="px-2 py-1 text-start min-w-[130px]">
                                                <h1 className="font-semibold">Tactical</h1>
                                            </td>
                                            <td className="py-1">
                                                <h1 className="font-semibold">:</h1>
                                            </td>
                                            <td className='flex justify-center px-2 py-1 text-center w-full'>
                                                <h1 className="flex items-center gap-1 font-semibold">
                                                    {LoadingTotalPemda ?
                                                        <LoadingButtonClip2 />
                                                        :
                                                        JumlahPemdaTactical?.length || 0
                                                    }
                                                    <TbHourglass />
                                                </h1>
                                            </td>
                                            <td className="py-1">
                                                <h1 className="font-semibold">/</h1>
                                            </td>
                                            <td className='flex justify-center px-2 py-1 text-center w-full'>
                                                <h1 className="flex items-center gap-1 font-semibold">
                                                    {LoadingTotalPending ?
                                                        <LoadingButtonClip2 />
                                                        :
                                                        TacticalPemdaLength || 0
                                                    }
                                                    <TbCheck />
                                                </h1>
                                            </td>
                                        </tr>
                                        <tr className="flex items-center border border-green-500 text-green-500 cursor-pointer rounded-lg px-2 hover:bg-green-500 hover:text-white"
                                            onClick={() => handleModalPohonPemda(6)}
                                        >
                                            <td className="px-2 py-1 text-start min-w-[130px]">
                                                <h1 className="font-semibold">Operational</h1>
                                            </td>
                                            <td className="py-1">
                                                <h1 className="font-semibold">:</h1>
                                            </td>
                                            <td className='flex justify-center px-2 py-1 text-center w-full'>
                                                <h1 className="flex gap-1 items-center font-semibold">
                                                    {LoadingTotalPemda ?
                                                        <LoadingButtonClip2 />
                                                        :
                                                        JumlahPemdaOperational?.length || 0
                                                    }
                                                    <TbHourglass />
                                                </h1>
                                            </td>
                                            <td className="py-1">
                                                <h1 className="font-semibold">/</h1>
                                            </td>
                                            <td className='flex justify-center px-2 py-1 text-center w-full'>
                                                <h1 className="flex gap-1 items-center font-semibold">
                                                    {LoadingTotalPending ?
                                                        <LoadingButtonClip2 />
                                                        :
                                                        OperationalPemdaLength || 0
                                                    }
                                                    <TbCheck />
                                                </h1>
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                            <ModalPohonPemda
                                isOpen={PohonPemda}
                                isLevel={LevelPemda}
                                onClose={() => { handleModalPohonPemda(4) }}
                                onSuccess={handleTriggerAfterPokinOutside}
                            />
                        </div>
                        {/* CROSS OPD */}
                        <div className="flex flex-col justify-between border-2 max-w-[400px] min-w-[300px] px-3 py-2 rounded-xl">
                            <h1 className="font-semibold border-b-2 py-1 text-center">
                                Crosscutting Pending
                            </h1>
                            <div className="flex flex-col py-2 mt-1">
                                <table>
                                    <tbody>
                                        <tr className="flex items-center">
                                            <td className="border-l border-t px-2 py-1 bg-white text-start rounded-tl-lg min-w-[150px]">
                                                <h1 className="font-semibold">
                                                    Ditolak
                                                </h1>
                                            </td>
                                            <td className="border-t py-1">
                                                <h1 className="font-semibold">
                                                    :
                                                </h1>
                                            </td>
                                            <td className='border-r border-t px-2 py-1 bg-white text-center rounded-tr-lg w-full'>
                                                <h1 className="font-semibold">
                                                    {LoadingTotalCrosscutting ?
                                                        <LoadingButtonClip2 />
                                                        :
                                                        CrossDitolak ? CrossDitolak : 0
                                                    }
                                                </h1>
                                            </td>
                                        </tr>
                                        <tr className="flex items-center">
                                            <td className="border-l border-b px-2 py-1 bg-white text-start rounded-bl-lg min-w-[150px]">
                                                <h1 className="font-semibold">
                                                    Pending
                                                </h1>
                                            </td>
                                            <td className="border-b py-1">
                                                <h1 className="font-semibold">
                                                    :
                                                </h1>
                                            </td>
                                            <td className='border-r border-b px-2 py-1 bg-white text-center rounded-br-lg w-full'>
                                                <h1 className="font-semibold">
                                                    {LoadingTotalCrosscutting ?
                                                        <LoadingButtonClip2 />
                                                        :
                                                        CrossPending ? CrossPending : 0
                                                    }
                                                </h1>
                                            </td>
                                        </tr>
                                    </tbody>
                                </table>
                            </div>
                            <ButtonSkyBorder
                                className="w-full"
                                onClick={handleModalCrosscutting}
                            >
                                <TbSettings className='mr-1' />
                                Edit
                            </ButtonSkyBorder>
                            <ModalPohonCrosscutting
                                isOpen={PohonCrosscutting}
                                onClose={handleModalCrosscutting}
                                onSuccess={handleTriggerAfterPokinOutside}
                            />
                        </div>
                    </div>
                }
                <div
                    className={`tf-tree text-center mt-3 transition-all duration-300 ease-in-out ${cursorMode === 'hand' ? "select-none" : ""}`}
                    ref={containerRef}
                    onMouseDown={handleMouseDown}
                    onMouseMove={handleMouseMove}
                    onMouseUp={handleMouseUp}
                    style={{
                        cursor: cursorMode === "hand" ? (isDragging ? "grabbing" : "grab") : "default", // Cursor style
                    }}
                >
                    <ul>
                        <li>
                            <div className="tf-nc tf flex flex-col w-[600px] rounded-lg" ref={rootNodeRef}>
                                <div className="header flex pt-3 justify-center font-bold text-lg uppercase border my-3 py-3 border-black">
                                    <h1>Pohon Kinerja OPD</h1>
                                </div>
                                <div className="body flex justify-center my-3">
                                    <table className="w-full">
                                        <tbody>
                                            <tr>
                                                <td className="min-w-[100px] border px-2 py-3 border-black text-start">Perangkat Daerah</td>
                                                <td className="min-w-[300px] border px-2 py-3 border-black text-start">{Pokin?.nama_opd}</td>
                                            </tr>
                                            <tr>
                                                <td className="min-w-[100px] border px-2 py-3 border-black text-start">Kode OPD</td>
                                                <td className="min-w-[300px] border px-2 py-3 border-black text-start">{Pokin?.kode_opd}</td>
                                            </tr>
                                            {Pokin?.tujuan_opd ?
                                                Pokin?.tujuan_opd.map((item: tujuan, t_index: number) => {
                                                    const sudahValidasi = item.review.some((item: ReviewTujuan) => item.review === "VALIDASI")
                                                    return (
                                                        <React.Fragment key={item.id || t_index}>
                                                            <tr>
                                                                <td className="min-w-[100px] border px-2 py-3 border-black text-start bg-gray-200">Tujuan OPD</td>
                                                                <td className="min-w-[300px] border px-2 py-3 border-black text-start bg-gray-200">
                                                                    {item.tujuan}
                                                                    {!sudahValidasi &&
                                                                        <button
                                                                            className="flex items-center gap-1 text-sm p-1 rounded-full border text-green-700 border-green-700 hover:bg-green-700 hover:text-white"
                                                                            onClick={() => handleModalCatatanTujuan(null, "tambah", item.id, item.tujuan, true)}
                                                                        >
                                                                            <TbCirclePlus />
                                                                            Beri Review
                                                                        </button>
                                                                    }
                                                                </td>
                                                            </tr>
                                                            {(item.review.length > 0 && sudahValidasi) &&
                                                                item.review.map((r: ReviewTujuan, r_index: number) => {
                                                                    const review = r.review;
                                                                    const keterangan = r.keterangan;
                                                                    return (
                                                                        <React.Fragment key={r_index}>
                                                                            <tr>
                                                                                <td colSpan={2} className="min-w-[300px] border p-2 border-black text-start">
                                                                                    {review === "VALIDASI" ?
                                                                                        <div className="flex flex-wrap items-center justify-between gap-2">
                                                                                            <span 
                                                                                                className={`w-[260px] inline-flex items-center justify-center gap-1 rounded-lg border px-2 py-1 text-sm font-bold text-white
                                                                                                            ${keterangan === "Ideal" ? "border-green-700 bg-green-500" : "border-red-700 bg-red-500"}
                                                                                                        `}
                                                                                            >
                                                                                                {keterangan === "Ideal" ?
                                                                                                    <TbCheck /> : <TbX />
                                                                                                }
                                                                                                {keterangan || "-"}
                                                                                            </span>
                                                                                            {((User?.roles == 'super_admin' || User?.roles == 'admin_opd')) && (
                                                                                                <div className="flex items-center gap-1 hide-on-capture">
                                                                                                    {keterangan != "Ideal" &&
                                                                                                        <button
                                                                                                            className="flex items-center gap-1 rounded-lg border border-green-500 px-2 py-1 text-sm text-green-600 hover:bg-green-500 hover:text-white"
                                                                                                            onClick={() => handleModalCatatanTujuan(null, "tambah", item.id, item.tujuan, false)}
                                                                                                            title="Tambah alasan kenapa tidak ideal"
                                                                                                        >
                                                                                                            <TbCirclePlus /> Tambah Alasan
                                                                                                        </button>
                                                                                                    }
                                                                                                    <button
                                                                                                        className="flex items-center gap-1 rounded-lg border border-blue-500 px-2 py-1 text-sm text-blue-600 hover:bg-blue-500 hover:text-white"
                                                                                                        onClick={() => handleModalCatatanTujuan(r, "edit", item.id, item.tujuan, true)}
                                                                                                        title="Edit Review"
                                                                                                    >
                                                                                                        <TbPencil /> Edit
                                                                                                    </button>
                                                                                                </div>
                                                                                            )}
                                                                                        </div>
                                                                                        :
                                                                                        <div className="flex w-full flex-wrap items-start justify-between gap-2 rounded-lg border border-yellow-300 bg-yellow-50 p-2">
                                                                                            <div className="flex flex-col gap-1">
                                                                                                <span className="inline-flex w-fit items-center rounded-md bg-yellow-200 px-2 py-0.5 text-xs font-semibold uppercase text-yellow-800">
                                                                                                    {review}
                                                                                                </span>
                                                                                                <p className='text-slate-900'>{r.keterangan || "-"}</p>
                                                                                                <p className='italic text-slate-700'>{r.catatan || ""}</p>
                                                                                            </div>
                                                                                            {(User?.roles == 'super_admin' || User?.roles == 'admin_opd') && (
                                                                                                <div className="flex items-center gap-1 hide-on-capture">
                                                                                                    <button
                                                                                                        className="flex items-center gap-1 rounded-lg border border-blue-500 px-2 py-1 text-sm text-blue-600 hover:bg-blue-500 hover:text-white"
                                                                                                        onClick={() => handleModalCatatanTujuan(r, "edit", item.id, item.tujuan, false)}
                                                                                                        title="Edit Review"
                                                                                                    >
                                                                                                        <TbPencil /> Edit
                                                                                                    </button>
                                                                                                    <button
                                                                                                        className="flex items-center gap-1 rounded-lg border border-red-500 px-2 py-1 text-sm text-red-600 hover:bg-red-500 hover:text-white"
                                                                                                        onClick={() => AlertQuestion("Hapus?", "Hapus catatan yang dipilih?", "question", "Hapus", "Batal").then((resp) => {
                                                                                                            if (resp.isConfirmed) {
                                                                                                                hapusReviewTujuan(r.id);
                                                                                                            }
                                                                                                        })}
                                                                                                        title="Hapus Review"
                                                                                                    >
                                                                                                        <TbTrash /> Hapus
                                                                                                    </button>
                                                                                                </div>
                                                                                            )}
                                                                                        </div>
                                                                                    }
                                                                                </td>
                                                                            </tr>
                                                                        </React.Fragment>
                                                                    )
                                                                })
                                                            }
                                                            {item.indikator ?
                                                                <React.Fragment>
                                                                    {item.indikator.map((i: IndikatorTujuan) => (
                                                                        <React.Fragment key={item.id}>
                                                                            <tr>
                                                                                <td className="min-w-[100px] border px-2 py-3 border-black text-start">Indikator</td>
                                                                                <td className="min-w-[300px] border px-2 py-3 border-black text-start">{i.indikator}</td>
                                                                            </tr>
                                                                            {i.targets ?
                                                                                i.targets.map((t: TargetTujuan, t_index: number) => (
                                                                                    <tr key={t_index}>
                                                                                        <td className="min-w-[100px] border px-2 py-3 border-black text-start">Target/Satuan</td>
                                                                                        <td className="min-w-[300px] border px-2 py-3 border-black text-start">{t.target || "-"} / {t.satuan || "-"}</td>
                                                                                    </tr>
                                                                                ))
                                                                                :
                                                                                <tr>
                                                                                    <td className="min-w-[100px] border px-2 py-3 border-black text-start">Target/Satuan</td>
                                                                                    <td className="min-w-[300px] border px-2 py-3 border-black text-start">-</td>
                                                                                </tr>
                                                                            }
                                                                        </React.Fragment>
                                                                    ))}
                                                                </React.Fragment>
                                                                :
                                                                // JIKA TIDAK ADA INDIKATOR
                                                                <tr key={item.id}>
                                                                    <td className="min-w-[100px] border px-2 py-3 border-black text-start">Indikator</td>
                                                                    <td className="min-w-[300px] border px-2 py-3 border-black text-start">-</td>
                                                                </tr>
                                                            }
                                                        </React.Fragment>
                                                    )
                                                })
                                                :
                                                // JIKA TIDAK ADA TUJUAN OPD
                                                <tr>
                                                    <td className="min-w-[100px] border px-2 py-3 border-black text-start">Tujuan OPD</td>
                                                    <td className="min-w-[300px] border px-2 py-3 border-black text-start">-</td>
                                                </tr>
                                            }
                                            <tr>
                                                <td className="min-w-[100px] border px-2 py-3 border-black text-start">Tahun</td>
                                                <td className="min-w-[300px] border px-2 py-3 border-black text-start">{Pokin?.tahun}</td>
                                            </tr>
                                        </tbody>
                                    </table>
                                </div>
                                {(User?.roles == 'super_admin' || User?.roles == 'admin_opd') &&
                                    <div className={`my-3 flex flex-col gap-2 rounded-lg border border-slate-200 bg-white p-3 hide-on-capture`}>
                                        <ButtonSkyBorder className='w-full' onClick={() => handleModalNewTujuan()}>
                                            <TbCirclePlus className="mr-1" />
                                            Tambah Tujuan OPD
                                        </ButtonSkyBorder>
                                        <ButtonBlack
                                            className='flex w-full items-center justify-center gap-1'
                                            onClick={() => setClone(true)}
                                        >
                                            <TbCopy className='mr-1' />
                                            Clone Pohon Kinerja
                                        </ButtonBlack>
                                        <div className="flex items-stretch gap-2">
                                            <Link className="w-full" href="/cetak/pokin-tujuan-opd" target="_blank" rel="noopener noreferrer">
                                                <ButtonSky className='flex w-full items-center justify-center gap-1'>
                                                    <TbPrinter className='mr-1' />
                                                    Cetak Tujuan OPD
                                                </ButtonSky>
                                            </Link>
                                            <div className="w-full">
                                                <ButtonGreen
                                                    className='flex w-full items-center justify-center gap-1'
                                                >
                                                    <TbPrinter className='mr-1' />
                                                    Cetak Review Tujuan
                                                </ButtonGreen>
                                            </div>
                                        </div>
                                        {Clone && (
                                            <ModalClone
                                                isOpen={Clone}
                                                onClose={() => setClone(false)}
                                                jenis='opd'
                                                tahun={Tahun?.value}
                                                nama_opd={nama_opd}
                                                kode_opd={kode_opd}
                                                onSuccess={() => setTriggerAfterPokinOutside((prev) => !prev)}
                                            />
                                        )}
                                    </div>
                                }
                                {/* BUTTON HEADER POKIN */}
                                <div className="my-2 flex flex-wrap items-center justify-center gap-2 hide-on-capture">
                                    <ButtonBlackBorder onClick={() => setShowAll(true)}>
                                        <TbEye className="mr-1" />
                                        Tampilkan Semua
                                    </ButtonBlackBorder>
                                    {(User?.roles == 'admin_opd' || User?.roles == 'super_admin' || User?.roles == 'level_1') &&
                                        <ButtonRedBorder onClick={newChild}>
                                            <TbCirclePlus className="mr-1" />
                                            Tambah Strategic
                                        </ButtonRedBorder>
                                    }
                                </div>
                            </div>
                            {Pokin?.childs ? (
                                <ul>
                                    {Pokin.childs.map((data: any) => (
                                        <React.Fragment key={data.id}>
                                            <PohonOpd
                                                tema={data}
                                                deleteTrigger={() => setDeleted((prev) => !prev)}
                                                fetchTrigger={() => setTriggerAfterPokinOutside((prev) => !prev)}
                                                show_all={ShowAll}
                                                set_show_all={() => setShowAll(false)}
                                                show_detail={ShowAllDetail}
                                                nip={User?.nip}
                                            />
                                        </React.Fragment>
                                    ))}
                                    {formList.map((formId) => (
                                        <React.Fragment key={formId}>
                                            <FormPohonOpd
                                                level={3}
                                                id={null}
                                                key={formId}
                                                formId={formId}
                                                formRef={LastFormId === formId ? newFormRef : undefined}
                                                onCancel={() => setFormList(formList.filter((id) => id !== formId))}
                                                deleteTrigger={() => setDeleted((prev) => !prev)}
                                                fetchTrigger={() => setTriggerAfterPokinOutside((prev) => !prev)}
                                            />
                                        </React.Fragment>
                                    ))}
                                </ul>
                            ) : (
                                <ul>
                                    {formList.map((formId) => (
                                        <React.Fragment key={formId}>
                                            <FormPohonOpd
                                                level={3}
                                                id={null}
                                                key={formId}
                                                formId={formId}
                                                formRef={LastFormId === formId ? newFormRef : undefined}
                                                onCancel={() => setFormList(formList.filter((id) => id !== formId))}
                                                deleteTrigger={() => setDeleted((prev) => !prev)}
                                                fetchTrigger={() => setTriggerAfterPokinOutside((prev) => !prev)}
                                            />
                                        </React.Fragment>
                                    ))}
                                </ul>
                            )}
                        </li>
                    </ul>
                </div>
                {/* BUTTON HAND TOOL */}
                <div className="fixed flex items-center mr-2 mb-2 bottom-0 right-0">
                    <button
                        onClick={toggleCursorMode}
                        className={`p-2 rounded ${cursorMode === "hand" ? "bg-green-500 text-white" : "bg-gray-300 text-black"}`}
                    >
                        {cursorMode === "hand" ? <TbHandStop size={30} /> : <TbPointer size={30} />}
                    </button>
                </div>
                {OpenModalTujuanOpd &&
                    <ModalTujuanOpd
                        metode="baru"
                        kode_opd={User?.roles == 'super_admin' ? SelectedOpd?.value : User?.kode_opd}
                        tahun={Tahun?.value}
                        special={true}
                        isOpen={OpenModalTujuanOpd}
                        onClose={() => handleModalNewTujuan()}
                        onSuccess={() => setTriggerAfterPokinOutside((prev) => !prev)}
                    />
                }
                {OpenModalCatatan &&
                    <ModalCatatanTujuanOpd
                        isOpen={OpenModalCatatan}
                        onClose={() => handleModalCatatanTujuan(null, "tambah", 0, "", false)}
                        nama_tujuan={NamaTujuan}
                        onSuccess={() => setTriggerAfterPokinOutside((prev) => !prev)}
                        id_tujuan={IdTujuan}
                        validasi={Validasi}
                        Data={DataCatatanTujuan}
                        metode={JenisModalCatatan}
                        tahun={branding?.tahun?.value || 0}
                    />
                }
            </div>
        </>
    )
}

export default PokinOpd;
