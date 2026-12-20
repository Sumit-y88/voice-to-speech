import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db/mongoose";
import {
  TranscriptModel,
  serializeTranscript,
} from "@/models/transcript.model";
import { requireAuth } from "@/lib/auth/require-auth";
import { createTranscriptSchema } from "@/lib/validations/transcript";

export async function GET(request: Request) {
  try {
    const authResult = await requireAuth();
    if (!authResult.ok) {
      return authResult.response;
    }

    const { searchParams } = new URL(request.url);
    const search = searchParams.get("search")?.trim() ?? "";
    const language = searchParams.get("language")?.trim().toLowerCase() ?? "";
    const favorite = searchParams.get("favorite");
    const dateRange = searchParams.get("dateRange")?.trim().toLowerCase() ?? "";
    const page = Math.max(1, Number(searchParams.get("page") ?? "1") || 1);
    const limit = Math.min(
      50,
      Math.max(1, Number(searchParams.get("limit") ?? "20") || 20)
    );

    await connectToDatabase();

    const filter: Record<string, unknown> = {
      userId: authResult.user.id,
    };

    if (favorite === "true") {
      filter.isFavorite = true;
    }

    if (language && language !== "all") {
      filter.language = language;
    }

    if (dateRange === "today") {
      const start = new Date();
      start.setHours(0, 0, 0, 0);
      filter.createdAt = { $gte: start };
    } else if (dateRange === "7d") {
      filter.createdAt = {
        $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
      };
    } else if (dateRange === "30d") {
      filter.createdAt = {
        $gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
      };
    }

    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: "i" } },
        { transcriptionText: { $regex: search, $options: "i" } },
      ];
    }

    const skip = (page - 1) * limit;
    const [docs, total] = await Promise.all([
      TranscriptModel.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      TranscriptModel.countDocuments(filter),
    ]);

    return NextResponse.json({
      success: true,
      data: {
        transcripts: docs.map(serializeTranscript),
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      },
    });
  } catch {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "FETCH_FAILED",
          message: "Unable to load transcripts.",
        },
      },
      { status: 500 }
    );
  }
}

export async function POST(request: Request) {
  try {
    const authResult = await requireAuth();
    if (!authResult.ok) {
      return authResult.response;
    }

    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "INVALID_JSON",
            message: "Request body must be valid JSON.",
          },
        },
        { status: 400 }
      );
    }

    const parsed = createTranscriptSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "VALIDATION_ERROR",
            message:
              parsed.error.issues[0]?.message ?? "Invalid transcript payload.",
            details: parsed.error.flatten().fieldErrors,
          },
        },
        { status: 400 }
      );
    }

    await connectToDatabase();

    const defaultTitle =
      parsed.data.originalFileName?.replace(/\.[^/.]+$/, "") ||
      `Voice Note — ${new Date().toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
      })}`;

    const transcriptPayload = {
      userId: authResult.user.id,
      title: parsed.data.title ?? defaultTitle,
      originalFileName: parsed.data.originalFileName,
      originalText: parsed.data.transcriptionText,
      transcriptionText: parsed.data.transcriptionText,
      language: parsed.data.language,
      duration: parsed.data.duration,
      segments: parsed.data.segments,
      status: "completed" as const,
      aiStatus: "idle" as const,
    };

    let created;
    try {
      created = await TranscriptModel.create(transcriptPayload);
    } catch (dbError) {
      const errMsg = dbError instanceof Error ? dbError.message : "";
      if (errMsg.includes("language override unsupported")) {
        // Drop legacy text index created without language_override and rebuild indexes
        await TranscriptModel.collection
          .dropIndex("title_text_transcriptionText_text")
          .catch(() => {});
        await TranscriptModel.syncIndexes();
        created = await TranscriptModel.create(transcriptPayload);
      } else {
        throw dbError;
      }
    }

    return NextResponse.json(
      {
        success: true,
        data: serializeTranscript(created),
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("[Create Transcript Error]", error);
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "CREATE_FAILED",
          message: "Unable to save transcript.",
        },
      },
      { status: 500 }
    );
  }
}
