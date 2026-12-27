'use client'

import { useBrandingContext } from "@/context/BrandingContext";
import { IsLoadingBranding } from "@/components/global/Loading";
import ForbiddenPage from "@/app/forbidden";

interface DataMasterLayout {
    children: React.ReactNode;
}

export default function DataMasterLayout({
    children
}: DataMasterLayout) {

    const { LoadingBranding, branding } = useBrandingContext();

    const allowedRoles = ["super_admin"];

    const userRole: string[] = branding?.user?.roles || [];
    console.log(userRole)
    const isAuthorized = userRole.some(role => allowedRoles.includes(role));

    if (LoadingBranding) {
        return <IsLoadingBranding />;
    } else if (!isAuthorized) {
        return <ForbiddenPage />
    }
    return <>{children}</>
}
