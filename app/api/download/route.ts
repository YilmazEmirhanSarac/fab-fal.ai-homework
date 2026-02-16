import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
    const url = request.nextUrl.searchParams.get("url");
    const name = request.nextUrl.searchParams.get("name") || "diecast-studio.jpg";

    if (!url) {
        return NextResponse.json({ error: "Missing url parameter" }, { status: 400 });
    }

    try {
        const response = await fetch(url);
        const blob = await response.blob();
        const headers = new Headers();
        headers.set("Content-Type", "image/jpeg");
        headers.set("Content-Disposition", `attachment; filename="${name}"`);

        return new NextResponse(blob, { status: 200, headers });
    } catch {
        return NextResponse.json({ error: "Failed to download image" }, { status: 500 });
    }
}

