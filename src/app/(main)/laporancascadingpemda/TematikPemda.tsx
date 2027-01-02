'use client'

import { useState, useEffect, useRef, useCallback } from 'react';
import Select from 'react-select'
import { TahunNull } from '@/components/global/OpdTahunNull';
import { useRouter, useSearchParams } from 'next/navigation';
import { ButtonBlackBorder } from '@/components/global/Button';
import { TbEye } from 'react-icons/tb';
import { useBrandingContext } from '@/context/BrandingContext';
import { PohonLaporan } from '@/components/lib/Pohon/Cascading/PohonLaporan';
import { getCascadingPemda, getTematik, CascadingPemda } from './actions';
import { LoadingBeat } from '@/components/global/Loading';

interface OptionType {
    value: number;
    label: string;
}

const TematikPemda = () => {
    const router = useRouter();
    const searchParams = useSearchParams();
    const [TematikOption, setTematikOption] = useState<OptionType[]>([]);
    const [Tematik, setTematik] = useState<OptionType | null>(null);
    const [Pokin, setPokin] = useState<CascadingPemda | null>(null);
    const [IsLoadingTematik, setIsLoadingTematik] = useState(false);
    const [IsLoadingPokin, setIsLoadingPokin] = useState(false);

    const { branding } = useBrandingContext();
    const Tahun = branding?.tahun ? branding?.tahun?.value : 0;
    const containerRef = useRef<HTMLDivElement | null>(null);

    // SHOW ALL
    const [ShowAll, setShowAll] = useState<boolean>(false);

    useEffect(() => {
        // Ambil parameter dari URL saat komponen dimuat
        const temaFromUrl = searchParams.get('tema');
        const idFromUrl = searchParams.get('id');

        if (temaFromUrl && idFromUrl) {
            // Set Tematik berdasarkan parameter URL jika ada
            setTematik({ label: temaFromUrl, value: Number(idFromUrl) });
        }
    }, [searchParams]);

    useEffect(() => {
        if (!Tematik || !Tahun) {
            setPokin(null);
            return;
        }

        const fetchData = async () => {
            setIsLoadingPokin(true);

            try {
                const response = await getCascadingPemda(Tematik.value, Tahun);
                setPokin(response);
            } catch (err) {
                setPokin(null);
            } finally {
                setIsLoadingPokin(false);
            }
        };

        fetchData();
    }, [Tematik, Tahun]);

    const fetchTematik = useCallback(async () => {
        if (!Tahun) {
            setTematikOption([]);
            return;
        }
        setIsLoadingTematik(true);
        try {
            const response = await getTematik(Tahun);
            const tema = response.map((item: any) => ({
                value: item.id,
                label: item.nama_pohon,
            }));
            setTematikOption(tema);
        } catch (err) {
            console.error("ERROR GET LIST TEMA: ", err)
            setTematikOption([]);
        } finally {
            setIsLoadingTematik(false);
        }
    }, [Tahun]);

    const handleSetTematik = (tema: any) => {
        if (!tema) {
            setTematik(null); // Jika tema dihapus, reset Tematik
            router.push(`/laporancascadingpemda`);
            return;
        }
        setTematik(tema);
        router.push(`/laporancascadingpemda?tema=${tema.label}&id=${tema.value}`);
    };

    if (!Tahun) {
        return <TahunNull />
    }

    return (
        <>
            <div className="flex flex-col p-5 border-2 rounded-xl mt-3">
                <div className="flex flex-col">
                    <label
                        className="uppercase text-xs font-bold mb-2"
                        htmlFor="tematik"
                    >
                        Tema :
                    </label>
                    <Select
                        isSearchable
                        isClearable
                        options={TematikOption}
                        isLoading={IsLoadingTematik}
                        onChange={(option) => {
                            handleSetTematik(option)
                            setShowAll(false);
                        }}
                        placeholder="Masukkan Tema"
                        value={Tematik}
                        onMenuOpen={() => {
                            if (TematikOption.length == 0) {
                                fetchTematik();
                            }
                        }}
                        styles={{
                            control: (baseStyles) => ({
                                ...baseStyles,
                                borderRadius: '8px',
                            })
                        }}
                    />
                </div>
            </div>
            {/* Toolbar */}
            <div className="flex flex-wrap items-center justify-between gap-3 p-5 border-2 rounded-t-xl mt-2">
                {!Tematik ? (
                    <h1 className="font-semibold">
                        Pilih Tematik terlebih dahulu
                    </h1>
                ) : (
                    <ButtonBlackBorder
                        onClick={() => setShowAll((prev) => !prev)}
                    >
                        <TbEye className="mr-1" />
                        {ShowAll
                            ? 'Sembunyikan Semua Pohon'
                            : 'Tampilkan Semua Pohon'
                        }
                    </ButtonBlackBorder>
                )}
            </div>

            {/* Content */}
            {Tematik && (
                <div className="relative w-full h-[calc(100vh-50px)] max-h-screen overflow-auto border-b-2 border-x-2 rounded-b-xl px-3 py-3">
                    {IsLoadingPokin ? (
                        <div className="flex justify-center items-center py-10">
                            <LoadingBeat className="mx-5 py-5" />
                        </div>
                    ) : Pokin ? (
                        <div className="flex flex-col p-2">
                            <div className="tf-tree text-center mt-3">
                                <ul>
                                    <PohonLaporan
                                        tema={Pokin}
                                        show_all={ShowAll}
                                        set_show_all={() => setShowAll((prev) => !prev)}
                                    />
                                </ul>
                            </div>
                        </div>
                    ) : (
                        <div className="flex justify-center items-center py-10 text-gray-500">
                            Tidak ada data pohon kinerja.
                        </div>
                    )}
                </div>
            )}
        </>
    )
}

export default TematikPemda;
