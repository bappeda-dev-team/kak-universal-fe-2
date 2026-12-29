import { FiHome } from "react-icons/fi";
import { Table } from "./comp/Table";
import { HeaderIkd } from "./comp/header";

export const dynamic = "force-dynamic";

const RekapUserPage = () => {
    return (
        <>
            <div className="flex items-center">
                <a href="/" className="mr-1"><FiHome /></a>
                <p className="mr-1">/ Perencanaan Pemda</p>
                <p className="mr-1">/ Laporan IKD</p>
            </div>

            <div className="mt-3 rounded-xl shadow-lg border">
                <div className="flex items-center justify-between border-b px-5 py-5">
                    <h1 className="uppercase font-bold">Laporan IKD</h1>
                </div>
                <HeaderIkd />
            </div>
        </>
    );
};

export default RekapUserPage;
