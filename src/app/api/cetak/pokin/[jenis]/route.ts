import { NextRequest, NextResponse } from "next/server";

export async function POST(
    request: NextRequest,
    { params }: { params: Promise<{ jenis: string }> }
) {
    const { jenis } = await params;

    const API_URL = process.env.API_CETAK;
    const tenantId = process.env.TENANT_ID;

    if (!API_URL || !tenantId) {
        return NextResponse.json(
            { message: "Konfigurasi cetak service belum lengkap" },
            { status: 500 }
        );
    }

    if (!["opd", "pemda"].includes(jenis)) {
        return NextResponse.json(
            { message: "Jenis cetak tidak valid" },
            { status: 400 }
        );
    }

    try {
        const body = await request.json();

        const response = await fetch(
            `${API_URL.replace(/\/$/, "")}/pokin/${jenis}`,
            {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                    "X-KK-Tenant-ID": tenantId,
                },
                body: JSON.stringify(body),
                cache: "no-store",
            }
        );

        const result = await response.json();

        if (response.ok && typeof result.data === "string") {
            result.data = new URL(result.data, API_URL).href;
        }

        return NextResponse.json(result, {
            status: response.status,
        });

    } catch (err) {
        console.error("Cetak service error:", err);

        return NextResponse.json(
            { message: "Generate PDF gagal" },
            { status: 500 }
        );
    }
}
