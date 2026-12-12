'use client'

import { getToken } from "@/components/lib/Cookie";
import React, { useEffect, useState } from "react";
import { ButtonSky, ButtonBlackBorder, ButtonSkyBorder } from "@/components/global/Button";
import { TbLockCancel, TbPencil, TbCirclePlus, TbLockOpen, TbLockFilled, TbRefresh, TbPrinter, TbTrash } from "react-icons/tb";
import { LoadingClip } from "@/components/global/Loading";
import { ModalAnggaranMatrixRenja } from "./ModalAnggaranMatrixRenja";
import { AlertNotification, AlertQuestion } from "@/components/global/Alert";
import { useBrandingContext } from "@/context/BrandingContext";
import { formatRupiah } from "@/components/utils/format-rupiah";
import { ModalTargetSatuanMatrixRenja } from "./ModalTargetSatuanMatrixRenja";

interface Renja {
    nama: string;
    kode: string;
    jenis: string;
    indikator: Indikator[];
    indikator_ranwal: Indikator[];
    indikator_rankhir: Indikator[];
    indikator_penetapan: Indikator[];
    pagu_ranwal: number;
    pagu_rankhir: number;
    pagu_penetapan: number;
    bidang_urusan?: Renja[];
    program?: Renja[]
    kegiatan?: Renja[]
    subkegiatan?: Renja[]
}
interface matrix {
    kode_opd: string
    tahun_awal: string;
    tahun_akhir: string;
    pagu_total_ranwal: number;
    pagu_total_rankhir: number;
    pagu_total_penetapan: number;
    urusan: Renja[];
}
interface Indikator {
    kode_indikator: string;
    kode: string;
    kode_opd: string;
    indikator: string;
    tahun: string;
    target_id: number;
    target: string;
    satuan: string;
}
interface table {
    jenis: "laporan" | "opd";
    kode_opd: string;
    menu: "ranwal" | "rankhir" | "penetapan";
    tahun: string;
}

export const TableMatrixRenja: React.FC<table> = ({ jenis, tahun, menu, kode_opd }) => {

    const [Matrix, setMatrix] = useState<matrix[]>([]);

    const [Loading, setLoading] = useState<boolean>(false);
    const [DataNull, setDataNull] = useState<boolean>(false);
    const [FetchTrigger, setFetchTrigger] = useState<boolean>(false);
    const token = getToken();
    const { branding } = useBrandingContext();

    const [Lock, setLock] = useState<boolean>(false);

    useEffect(() => {
        const fetchMatrix = async () => {
            try {
                setLoading(true);
                const response = await fetch(`${branding?.api_perencanaan}/matrix_renja/${menu}/${kode_opd}/${tahun}`, {
                    headers: {
                        Authorization: `${token}`,
                        'Content-Type': 'application/json',
                    },
                });
                const result = await response.json();
                const data = result.data;
                // console.log(data);
                if (result.code === 400) {
                    setDataNull(true);
                    setMatrix([]);
                    console.log(data);
                } else if (result.code === 200) {
                    setDataNull(false);
                    setMatrix(data);
                }
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        }
        fetchMatrix();
    }, [branding, kode_opd, tahun, token, FetchTrigger, menu]);

    if (DataNull) {
        return <h1 className="p-5 text-red-500 font-semibold">Sub Kegiatan OPD belum di pilih pada tahun {tahun || 0}</h1>

    }
    if (Loading) {
        return <LoadingClip />
    }

    return (
        <>
            {menu != "ranwal" &&
                <div className="px-3 py-2 hidden">
                    <div className={`flex items-center justify-between p-2 text-white rounded-lg ${Lock ? "bg-red-500" : "bg-emerald-500"}`}>
                        {Lock ?
                            <div className="flex items-center gap-1">
                                <TbLockFilled />
                                <p>Data {menu} terkunci tidak bisa di ubah</p>
                            </div>
                            :
                            <div className="flex items-center gap-1">
                                <TbLockOpen />
                                <p>Data {menu} terbuka dan bisa di ubah</p>
                            </div>
                        }
                        {Lock ?
                            <div className="flex items-center gap-1">
                                <ButtonSky className="flex items-center gap-1">
                                    <TbPrinter />
                                    Cetak
                                </ButtonSky>
                                <ButtonBlackBorder
                                    className="bg-white flex items-center gap-1"
                                    onClick={() => AlertNotification("Dalam Pengembangan", "", "info")}
                                >
                                    <TbLockOpen />
                                    Buka Kunci
                                </ButtonBlackBorder>
                            </div>
                            :
                            <div className="flex items-center gap-1">
                                <ButtonSkyBorder className="bg-white flex items-center gap-1">
                                    <TbRefresh />
                                    Sync
                                </ButtonSkyBorder>
                                <ButtonBlackBorder
                                    className="bg-white flex items-center gap-1"
                                    onClick={() => AlertNotification("Dalam Pengembangan", "", "info")}
                                >
                                    <TbLockFilled />
                                    Kunci Data
                                </ButtonBlackBorder>
                            </div>
                        }
                    </div>
                </div>
            }
            {Matrix.map((item: matrix, index: number) => (
                <React.Fragment key={index}>
                    <div className="overflow-auto m-2 rounded-xl border border-black">
                        <TableTotalPagu
                            tahun={tahun}
                            menu={menu}
                            pagu_total_ranwal={item.pagu_total_ranwal ?? 0}
                            pagu_total_rankhir={item.pagu_total_rankhir ?? 0}
                            pagu_total_penetapan={item.pagu_total_penetapan ?? 0}
                        />
                    </div>
                    <div className="overflow-auto m-2 rounded-t-xl">
                        {item.urusan.length === 0 ?
                            <h1 className="p-5">Sub Kegiatan di tahun {tahun || 0} belum di gunakan di rencana kinerja</h1>
                            :
                            <table className="w-full border">
                                {item.urusan.map((u: Renja, u_index: number) => (
                                    <React.Fragment key={u_index}>
                                        <TheadMatrix
                                            tahun={String(tahun) || "0"}
                                            jenis="Urusan"
                                            type={jenis}
                                            menu={menu}
                                        />
                                        <tbody>
                                            <TrMatrix
                                                jenis="Urusan"
                                                type={jenis}
                                                indikator={u.indikator}
                                                pagu_ranwal={u.pagu_ranwal || 0}
                                                pagu_rankhir={u.pagu_rankhir || 0}
                                                pagu_penetapan={u.pagu_penetapan || 0}
                                                kode={u.kode}
                                                nama={u.nama}
                                                kode_opd={item.kode_opd}
                                                fetchTrigger={() => setFetchTrigger((prev) => !prev)}
                                                lock={Lock}
                                                menu={menu}
                                            />
                                        </tbody>
                                        {u.bidang_urusan &&
                                            <React.Fragment>
                                                {u.bidang_urusan.map((br: Renja, br_index: number) => (
                                                    <React.Fragment key={br_index}>
                                                        <TheadMatrix
                                                            tahun={String(tahun) || "0"}
                                                            jenis="Bidang Urusan"
                                                            type={jenis}
                                                            menu={menu}
                                                        />
                                                        <tbody>
                                                            <TrMatrix
                                                                jenis="Bidang Urusan"
                                                                type={jenis}
                                                                indikator={br.indikator}
                                                                pagu_ranwal={br.pagu_ranwal || 0}
                                                                pagu_rankhir={br.pagu_rankhir || 0}
                                                                pagu_penetapan={br.pagu_penetapan || 0}
                                                                kode={br.kode}
                                                                nama={br.nama}
                                                                kode_opd={kode_opd}
                                                                fetchTrigger={() => setFetchTrigger((prev) => !prev)}
                                                                lock={Lock}
                                                                menu={menu}
                                                            />
                                                        </tbody>
                                                        {br.program &&
                                                            <React.Fragment>
                                                                {br.program.map((p: Renja, p_index: number) => (
                                                                    <React.Fragment key={p_index}>
                                                                        <TheadMatrix
                                                                            tahun={String(tahun) || "0"}
                                                                            jenis="Program"
                                                                            type={jenis}
                                                                            menu={menu}
                                                                        />
                                                                        <tbody>
                                                                            <TrMatrix
                                                                                jenis="Program"
                                                                                type={jenis}
                                                                                indikator={p.indikator}
                                                                                pagu_ranwal={p.pagu_ranwal || 0}
                                                                                pagu_rankhir={p.pagu_rankhir || 0}
                                                                                pagu_penetapan={p.pagu_penetapan || 0}
                                                                                kode={p.kode}
                                                                                nama={p.nama}
                                                                                kode_opd={kode_opd}
                                                                                fetchTrigger={() => setFetchTrigger((prev) => !prev)}
                                                                                lock={Lock}
                                                                                menu={menu}
                                                                            />
                                                                        </tbody>
                                                                        {p.kegiatan &&
                                                                            <React.Fragment>
                                                                                {p.kegiatan.map((k: Renja, k_index: number) => (
                                                                                    <React.Fragment key={k_index}>
                                                                                        <TheadMatrix
                                                                                            tahun={String(tahun) || "0"}
                                                                                            jenis="Kegiatan"
                                                                                            type={jenis}
                                                                                            menu={menu}
                                                                                        />
                                                                                        <tbody>
                                                                                            <TrMatrix
                                                                                                jenis="Kegiatan"
                                                                                                type={jenis}
                                                                                                indikator={k.indikator}
                                                                                                pagu_ranwal={k.pagu_ranwal || 0}
                                                                                                pagu_rankhir={k.pagu_rankhir || 0}
                                                                                                pagu_penetapan={k.pagu_penetapan || 0}
                                                                                                kode={k.kode}
                                                                                                nama={k.nama}
                                                                                                kode_opd={kode_opd}
                                                                                                fetchTrigger={() => setFetchTrigger((prev) => !prev)}
                                                                                                lock={Lock}
                                                                                                menu={menu}
                                                                                            />
                                                                                        </tbody>
                                                                                        {k.subkegiatan &&
                                                                                            <React.Fragment>
                                                                                                <TheadMatrix
                                                                                                    tahun={String(tahun) || "0"}
                                                                                                    jenis="Sub Kegiatan"
                                                                                                    type={jenis}
                                                                                                    menu={menu}
                                                                                                />
                                                                                                {k.subkegiatan.map((sk: Renja, sk_index: number) => (
                                                                                                    <React.Fragment key={sk_index}>
                                                                                                        <tbody>
                                                                                                            <TrMatrix
                                                                                                                jenis="Sub Kegiatan"
                                                                                                                type={jenis}
                                                                                                                indikator={sk.indikator}
                                                                                                                pagu_ranwal={sk.pagu_ranwal || 0}
                                                                                                                pagu_rankhir={sk.pagu_rankhir || 0}
                                                                                                                pagu_penetapan={sk.pagu_penetapan || 0}
                                                                                                                kode={sk.kode}
                                                                                                                nama={sk.nama}
                                                                                                                kode_opd={kode_opd}
                                                                                                                fetchTrigger={() => setFetchTrigger((prev) => !prev)}
                                                                                                                lock={Lock}
                                                                                                                menu={menu}
                                                                                                            />
                                                                                                        </tbody>
                                                                                                    </React.Fragment>
                                                                                                ))}
                                                                                            </React.Fragment>
                                                                                        }
                                                                                    </React.Fragment>
                                                                                ))}
                                                                            </React.Fragment>
                                                                        }
                                                                    </React.Fragment>
                                                                ))}
                                                            </React.Fragment>
                                                        }
                                                    </React.Fragment>
                                                ))}
                                            </React.Fragment>
                                        }
                                    </React.Fragment>
                                ))}
                            </table>
                        }
                    </div>
                </React.Fragment>
            ))}
        </>
        // <>TEST</>
    )
}

interface Thead {
    jenis: "Urusan" | "Bidang Urusan" | "Program" | "Kegiatan" | "Sub Kegiatan";
    type: "laporan" | "opd";
    menu: "ranwal" | "rankhir" | "penetapan";
    tahun: string;
}
interface TheadMatrixProps {
    jenis: string;
    tahun: string | number;
    menu: string;
    type: string;
}

export const TheadMatrix = ({
    jenis,
    tahun,
    menu,
    type,
}: TheadMatrixProps) => {
    const hasIndikator = !["Urusan", "Bidang Urusan"].includes(jenis);
    const hasComparison = menu !== "ranwal";
    const hasAksi = type === "opd" && hasComparison;

    const firstLabel = menu === "penetapan" ? "rankir" : "ranwal";
    const secondLabel = menu === "penetapan" ? "penetapan" : "rankir";

    const headerColors: Record<string, string> = {
        "Urusan": "bg-white text-black",
        "Bidang Urusan": "bg-red-500 text-white",
        "Program": "bg-blue-500 text-white",
        "Kegiatan": "bg-green-700 text-white",
        "Sub Kegiatan": "bg-emerald-500 text-white",
    };

    const headerClass = headerColors[jenis] ?? "";
    const cellClass = "border-l border-b px-6 py-3 text-center";

    // Jumlah kolom tetap untuk semua jenis
    const firstColSpan = 3;
    const secondColSpan = hasAksi ? 5 : 4;

    const totalColSpan =
        firstColSpan + (hasComparison ? secondColSpan : 0);

    return (
        <thead className={headerClass}>
            {/* HEADER UTAMA */}
            <tr>
                <th
                    rowSpan={3}
                    className="border-r border-b px-6 py-4 w-[200px]"
                >
                    Kode
                </th>

                <th
                    rowSpan={3}
                    className="border-r border-b px-6 py-4 min-w-[200px]"
                >
                    {jenis}
                </th>

                <th
                    rowSpan={3}
                    className={`${cellClass} min-w-[300px]`}
                >
                    Indikator
                </th>

                <th
                    colSpan={totalColSpan}
                    className={cellClass}
                >
                    {tahun || 0}
                </th>
            </tr>

            {/* HEADER TAHAPAN */}
            <tr>
                <th
                    colSpan={firstColSpan}
                    className={`${cellClass} uppercase font-bold`}
                >
                    {firstLabel}
                </th>

                {hasComparison && (
                    <th
                        colSpan={secondColSpan}
                        className={`${cellClass} uppercase font-bold`}
                    >
                        {secondLabel}
                    </th>
                )}
            </tr>

            {/* HEADER DETAIL */}
            <tr>
                {/* TAHAPAN PERTAMA */}
                {hasIndikator ? (
                    <>
                        <th className={`${cellClass} min-w-[50px]`}>
                            Target
                        </th>

                        <th className={`${cellClass} min-w-[50px]`}>
                            Satuan
                        </th>

                        <th className={`${cellClass} min-w-[200px]`}>
                            Pagu
                        </th>
                    </>
                ) : (
                    <th
                        colSpan={firstColSpan}
                        className={cellClass}
                    >
                        Pagu
                    </th>
                )}

                {/* TAHAPAN KEDUA */}
                {hasComparison && (
                    hasIndikator ? (
                        <>
                            <th className={`${cellClass} min-w-[300px]`}>
                                Indikator
                            </th>

                            <th className={`${cellClass} min-w-[50px]`}>
                                Target
                            </th>

                            <th className={`${cellClass} min-w-[50px]`}>
                                Satuan
                            </th>

                            {hasAksi && (
                                <th className={`${cellClass} min-w-[50px]`}>
                                    Aksi
                                </th>
                            )}

                            <th className={`${cellClass} min-w-[200px]`}>
                                Pagu
                            </th>
                        </>
                    ) : (
                        <th
                            colSpan={secondColSpan}
                            className={cellClass}
                        >
                            Pagu
                        </th>
                    )
                )}
            </tr>
        </thead>
    );
};

interface Tr {
    indikator: Indikator[];
    pagu_ranwal?: number;
    pagu_rankhir?: number;
    pagu_penetapan?: number;
    nama: string;
    kode: string;
    kode_opd: string;
    jenis: "Urusan" | "Bidang Urusan" | "Program" | "Kegiatan" | "Sub Kegiatan";
    type: "laporan" | "opd";
    menu: "ranwal" | "rankhir" | "penetapan";
    lock: boolean
    fetchTrigger(): void;
}

export const TrMatrix: React.FC<Tr> = ({
    jenis,
    type,
    kode_opd,
    kode,
    menu,
    nama,
    pagu_ranwal,
    pagu_rankhir,
    pagu_penetapan,
    indikator,
    lock,
    fetchTrigger,
}) => {
    const { branding } = useBrandingContext();

    const [ModalPagu, setModalPagu] = useState<boolean>(false);
    const [Pagu, setPagu] = useState<number>(0);
    const [ModalTarget, setModalTarget] = useState<boolean>(false);
    const [DataModal, setDataModal] = useState<Indikator | null>(null);

    const handleModalTarget = (data: Indikator | null) => {
        setDataModal(data);
        setModalTarget(data !== null);
    };

    const handleModalPagu = (pagu: number) => {
        setPagu(pagu);
        setModalPagu(true);
    };

    const hasIndikator = !["Urusan", "Bidang Urusan"].includes(jenis);
    const hasComparison = menu !== "ranwal";
    const hasAksi = type === "opd" && hasComparison;
    const isLocked = menu === "penetapan" && lock;

    const pagu_kiri =
        menu === "penetapan"
            ? pagu_rankhir ?? 0
            : pagu_ranwal ?? 0;

    const pagu_kanan =
        menu === "penetapan"
            ? pagu_penetapan ?? 0
            : pagu_rankhir ?? 0;

    const cellClass = "border-r border-b px-6 py-4";
    const paguClass = `${cellClass} text-center align-middle`;

    // Minimal satu row meskipun indikator kosong
    const rows = hasIndikator && indikator?.length
        ? indikator
        : [null];

    const maxRows = rows.length;

    return (
        <>
            {rows.map((item, index) => {
                const isFirstRow = index === 0;

                // Target berdasarkan tahapan
                const targetKiri =
                    menu === "penetapan"
                        ? item?.target_rankhir ?? []
                        : item?.target_ranwal ?? [];

                const targetKanan =
                    menu === "penetapan"
                        ? item?.target_penetapan ?? []
                        : item?.target_rankhir ?? [];

                return (
                    <tr key={index}>
                        {/* KODE DAN NAMA */}
                        {isFirstRow && (
                            <>
                                <td
                                    rowSpan={maxRows}
                                    className={`${cellClass} font-semibold`}
                                >
                                    {kode}
                                </td>

                                <td
                                    rowSpan={maxRows}
                                    className={cellClass}
                                >
                                    {nama}
                                </td>
                            </>
                        )}

                        {/* INDIKATOR */}
                        <td className={cellClass}>
                            {hasIndikator
                                ? item?.indikator ?? "-"
                                : ""}
                        </td>

                        {/* TARGET KIRI */}
                        <td className={cellClass}>
                            {hasIndikator && (
                                targetKiri.length > 0
                                    ? targetKiri.map((t, i) => (
                                        <div key={i}>
                                            {t.target ?? "-"}
                                        </div>
                                    ))
                                    : "-"
                            )}
                        </td>

                        {/* SATUAN KIRI */}
                        <td className={cellClass}>
                            {hasIndikator && (
                                targetKiri.length > 0
                                    ? targetKiri.map((t, i) => (
                                        <div key={i}>
                                            {t.satuan ?? "-"}
                                        </div>
                                    ))
                                    : "-"
                            )}
                        </td>

                        {/* PAGU KIRI */}
                        {isFirstRow && (
                            <td
                                rowSpan={maxRows}
                                className={paguClass}
                            >
                                <span className="font-semibold text-sm">
                                    Rp.{formatRupiah(pagu_kiri)}
                                </span>
                            </td>
                        )}

                        {/* TAHAPAN KANAN */}
                        {hasComparison && (
                            <>
                                {/* TARGET KANAN */}
                                <td className={cellClass}>
                                    {hasIndikator && (
                                        targetKanan.length > 0
                                            ? targetKanan.map((t, i) => (
                                                <div key={i}>
                                                    {t.target ?? "-"}
                                                </div>
                                            ))
                                            : "-"
                                    )}
                                </td>

                                {/* SATUAN KANAN */}
                                <td className={cellClass}>
                                    {hasIndikator && (
                                        targetKanan.length > 0
                                            ? targetKanan.map((t, i) => (
                                                <div key={i}>
                                                    {t.satuan ?? "-"}
                                                </div>
                                            ))
                                            : "-"
                                    )}
                                </td>

                                {/* AKSI TARGET */}
                                {hasAksi && (
                                    <td className={paguClass}>
                                        {hasIndikator && item && (
                                            isLocked ? (
                                                <div className="text-red-500 flex justify-center">
                                                    <TbLockCancel size={30} />
                                                </div>
                                            ) : (
                                                <div className="flex justify-center">
                                                    <button
                                                        type="button"
                                                        className="p-1 border border-green-600 text-green-600 hover:bg-green-600 hover:text-white rounded-full"
                                                        title="Edit target satuan"
                                                        onClick={() =>
                                                            handleModalTarget(item)
                                                        }
                                                    >
                                                        <TbPencil />
                                                    </button>
                                                </div>
                                            )
                                        )}
                                    </td>
                                )}

                                {/* PAGU KANAN */}
                                {isFirstRow && (
                                    <td
                                        rowSpan={maxRows}
                                        className={paguClass}
                                    >
                                        <div className="flex flex-col items-center gap-2">
                                            <span className="font-semibold text-sm">
                                                Rp.{formatRupiah(pagu_kanan)}
                                            </span>

                                            {jenis === "Sub Kegiatan" &&
                                                type === "opd" && (
                                                    isLocked ? (
                                                        <div className="text-red-500">
                                                            <TbLockCancel size={20} />
                                                        </div>
                                                    ) : (
                                                        <button
                                                            type="button"
                                                            className="text-sky-400 border border-sky-300 hover:text-sky-600 p-1 rounded-full hover:bg-sky-100 transition-colors"
                                                            title="Edit Pagu Anggaran"
                                                            onClick={() =>
                                                                handleModalPagu(pagu_kanan)
                                                            }
                                                        >
                                                            <TbPencil size={14} />
                                                        </button>
                                                    )
                                                )}
                                        </div>
                                    </td>
                                )}
                            </>
                        )}
                    </tr>
                );
            })}

            {ModalTarget && (
                <ModalTargetSatuanMatrixRenja
                    isOpen={ModalTarget}
                    onClose={() => handleModalTarget(null)}
                    onSuccess={fetchTrigger}
                    Data={DataModal}
                    menu={menu}
                />
            )}

            {ModalPagu && (
                <ModalAnggaranMatrixRenja
                    isOpen={ModalPagu}
                    onClose={() => setModalPagu(false)}
                    onSuccess={fetchTrigger}
                    kode_opd={kode_opd}
                    tahun={String(branding?.tahun?.value)}
                    pagu={Pagu}
                    kode={kode}
                />
            )}
        </>
    );
};

interface TablePagu {
    tahun: string;
    pagu_total_ranwal?: number;
    pagu_total_rankhir?: number;
    pagu_total_penetapan?: number;
    menu: "ranwal" | "rankhir" | "penetapan";
}
export const TableTotalPagu: React.FC<TablePagu> = ({ tahun, menu, pagu_total_ranwal, pagu_total_rankhir, pagu_total_penetapan }) => {

    const total_awal = menu === "penetapan" ? pagu_total_rankhir || 0 : pagu_total_ranwal || 0;
    const total_akhir = menu === "penetapan" ? pagu_total_penetapan || 0 : pagu_total_rankhir || 0;

    return (
        <table className="w-full">
            <tbody>
                <tr>
                    <td rowSpan={4} className={`border-black border-r border-b px-6 py-1 font-bold`}>Total Pagu OPD</td>
                </tr>
                <tr>
                    <td colSpan={2} className="border-black border-r border-b px-6 py-1 font-bold text-center">{tahun || "tahun"}</td>
                </tr>
                <tr>
                    <td className={`
                            ${menu === "ranwal" ? "bg-red-600" : menu === "rankhir" ? "bg-red-600" : "bg-yellow-600"} 
                            border-black border-r border-b px-6 py-1 font-semibold text-center text-white uppercase
                        `}
                    >
                        {menu === "ranwal" ? menu : menu === "rankhir" ? "Ranwal" : "Rankhir"}
                    </td>
                    {menu != "ranwal" &&
                        <td className={`
                                ${menu === "rankhir" ? "bg-yellow-600" : "bg-blue-600"} 
                                border-black border-r border-b px-6 py-1 font-semibold text-center text-white uppercase
                            `}
                        >{menu}</td>
                    }
                </tr>
                <tr>
                    <td className="border-black border-r border-b px-6 py-2 font-semibold text-center">Rp. {formatRupiah(total_awal)}</td>
                    {menu != "ranwal" &&
                        <td className="border-black border-r border-b px-6 py-2 font-semibold text-center">Rp. {formatRupiah(total_akhir)}</td>
                    }
                </tr>
            </tbody>
        </table>
    )
}
