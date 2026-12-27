import { FiHome } from "react-icons/fi";
import Table from "./Table";

export const dynamic = "force-dynamic";

const RekapUserPage = () => {
    return (
        <>
            <div className="flex items-center">
                <a href="/" className="mr-1"><FiHome /></a>
                <p className="mr-1">/ Data Master</p>
                <p className="mr-1">/ Rekap User</p>
            </div>

            <div className="mt-3 rounded-xl shadow-lg border">
                <div className="flex items-center justify-between border-b px-5 py-5">
                    <h1 className="uppercase font-bold">Rekap User</h1>
                </div>

                <Table />
            </div>
        </>
    );
};

export default RekapUserPage;
