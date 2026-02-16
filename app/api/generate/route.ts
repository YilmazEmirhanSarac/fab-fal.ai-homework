import { fal } from "@fal-ai/client";
import { NextRequest, NextResponse } from "next/server";

fal.config({
    credentials: process.env.FAL_KEY,
});

interface FalImageOutput {
    images: { url: string; content_type: string }[];
}

export async function POST(request: NextRequest) {
    try {
        const { imageBase64, prompt, aspectRatio } = await request.json();

        if (!imageBase64 || !prompt) {
            return NextResponse.json(
                { error: "Missing imageBase64 or prompt" },
                { status: 400 }
            );
        }

        if (!process.env.FAL_KEY) {
            return NextResponse.json(
                { error: "FAL_KEY is not configured on the server." },
                { status: 500 }
            );
        }

        const enhancedPrompt = prompt;

        // Generate 1 image with Flux Pro Kontext
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const result = await fal.subscribe("fal-ai/flux-pro/kontext" as any, {
            input: {
                image_url: imageBase64,
                prompt: enhancedPrompt,
                output_format: "jpeg",
                aspect_ratio: aspectRatio || "16:9",
            },
        });

        const images: string[] = [];

        const data = result.data as FalImageOutput;

        if (data?.images) {
            images.push(...data.images.map((img) => img.url));
        }

        return NextResponse.json({ images });
    } catch (error: unknown) {
        console.error("Fal.ai API Error:", error);
        const message =
            error instanceof Error ? error.message : "An unknown error occurred";
        return NextResponse.json({ error: message }, { status: 500 });
    }
}

