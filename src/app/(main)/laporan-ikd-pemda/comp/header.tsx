'use client'

import { Table } from './Table';
import Select from "react-select";
import { useEffect, useState } from 'react';
import { getPeriode, setCookie } from '@/components/lib/Cookie';
import { Periode, OptionTypeString } from '@/types';
import { useBrandingContext } from '@/context/BrandingContext';
import { getOpdOptions, getPeriodeOption } from '../actions';
import { AlertNotification } from '@/components/global/Alert';

export const HeaderIkd = () => {

    const { branding } = useBrandingContext();

    const [Periode, setPeriode] = useState<Periode | null>(null);
    const [PeriodeOption, setPeriodeOption] = useState<Periode[]>([]);

    const [SelectedOpd, setSelectedOpd] = useState<OptionTypeString | null>(null);
    const [OpdOption, setOpdOption] = useState<OptionTypeString[]>([]);

    const [LoadingOpd, setLoadingOpd] = useState<boolean>(false);
    const [LoadingPeriode, setLoadingPeriode] = useState<boolean>(false);

    useEffect(() => {
        const fetchPeriode = getPeriode();
        if (fetchPeriode.periode) {
            const data = {
                value: fetchPeriode.periode.value,
                label: fetchPeriode.periode.label,
                id: fetchPeriode.periode.value,
                tahun_awal: fetchPeriode.periode.tahun_awal,
                tahun_akhir: fetchPeriode.periode.tahun_akhir,
                jenis_periode: fetchPeriode.periode.jenis_periode,
                tahun_list: fetchPeriode.periode.tahun_list
            }
            setPeriode(data);
        }
    }, []);

    const fetchOpd = async () => {
        try {
            setLoadingOpd(true);
            const result = await getOpdOptions();
            setOpdOption(result);
        } catch (err) {
            AlertNotification("Gagal", "Error mendapatkan data OPD", "error", 2000);
            console.log(err);
        } finally {
            setLoadingOpd(false);
        }
    }
    const fetchPeriode = async () => {
        try {
            setLoadingPeriode(true);
            const result = await getPeriodeOption();
            setPeriodeOption(result);
        } catch (err) {
            AlertNotification("Gagal", "Error mendapatkan data Periode", "error", 2000);
            console.log(err);
        } finally {
            setLoadingPeriode(false);
        }
    }

    return (
        <div className='p-2 flex flex-col gap-2'>
            <div className="flex flex-wrap gap-2 items-center justify-between">
                <Select
                    styles={{
                        control: (baseStyles) => ({
                            ...baseStyles,
                            borderRadius: '8px',
                            minWidth: '200.562px',
                            minHeight: '38px'
                        })
                    }}
                    onChange={(option) => {
                        setSelectedOpd(option);
                    }}
                    options={OpdOption}
                    isClearable
                    isLoading={LoadingOpd}
                    placeholder="Pilih OPD..."
                    value={SelectedOpd}
                    isSearchable
                    onMenuOpen={fetchOpd}
                />
                <Select
                    styles={{
                        control: (baseStyles) => ({
                            ...baseStyles,
                            borderRadius: '8px',
                            minWidth: '200.562px',
                            minHeight: '38px'
                        })
                    }}
                    onChange={(option) => {
                        setPeriode(option);
                        setCookie("periode", JSON.stringify(option));
                    }}
                    options={PeriodeOption}
                    isClearable
                    isLoading={LoadingPeriode}
                    placeholder="Pilih Periode ..."
                    value={Periode}
                    isSearchable
                    onMenuOpen={fetchPeriode}
                />
            </div>
            <Table opd={SelectedOpd} periode={Periode} />
        </div>
    )
}