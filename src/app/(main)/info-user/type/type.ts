export interface UserInfoType {
    id: number;
    nip: string;
    nama: string;
    kode_opd: string;
    nama_opd: string;
    email: string;
    is_active: boolean;
    password_udpated_at: any;
    password_change_required: boolean;
}

export interface UserInfoProps {
    id: string;
}
