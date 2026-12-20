import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db/mongoose";
import {
  TranscriptModel,
  serializeTranscript,
} from "@/models/transcript.model";
import { requireAuth } from "@/lib/auth/require-auth";
import { updateTranscriptSchema } from "@/lib/validations/transcript";

function invalidIdResponse() {
  return NextResponse.json(
    {
      success: false,
      error: {
        code: "INVALID_ID",
        message: "Invalid transcript ID.",
      },
    },
    { status: 400 }
  );
}

function notFoundResponse() {
  return NextResponse.json(
    {
      success: false,
      error: {
        code: "NOT_FOUND",
        message: "Transcript not found.",
      },
    },
    { status: 404 }
  );
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const authResult = await requireAuth();
    if (!authResult.ok) return authResult.response;

    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) return invalidIdResponse();

    await connectToDatabase();
    const doc = await TranscriptModel.findOne({
      _id: id,
      userId: authResult.user.id,
    });

    if (!doc) return notFoundResponse();

    return NextResponse.json({
      success: true,
      data: serializeTranscript(doc),
    });
  } catch {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "FETCH_FAILED",
          message: "Unable to load transcript.",
        },
      },
      { status: 500 }
    );
  }
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const authResult = await requireAuth();
    if (!authResult.ok) return authResult.response;

    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) return invalidIdResponse();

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

    const parsed = updateTranscriptSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        {
          success: false,
          error: {
            code: "VALIDATION_ERROR",
            message:
              parsed.error.issues[0]?.message ?? "Invalid update payload.",
            details: parsed.error.flatten().fieldErrors,
          },
        },
        { status: 400 }
      );
    }

    await connectToDatabase();
    const updated = await TranscriptModel.findOneAndUpdate(
      { _id: id, userId: authResult.user.id },
      { $set: parsed.data },
      { returnDocument: "after", runValidators: true }
    );

    if (!updated) return notFoundResponse();

    return NextResponse.json({
      success: true,
      data: serializeTranscript(updated),
    });
  } catch {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "UPDATE_FAILED",
          message: "Unable to update transcript.",
        },
      },
      { status: 500 }
    );
  }
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const authResult = await requireAuth();
    if (!authResult.ok) return authResult.response;

    const { id } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(id)) return invalidIdResponse();

    await connectToDatabase();
    const deleted = await TranscriptModel.findOneAndDelete({
      _id: id,
      userId: authResult.user.id,
    });

    if (!deleted) return notFoundResponse();

    return NextResponse.json({
      success: true,
      data: { deleted: true, id },
    });
  } catch {
    return NextResponse.json(
      {
        success: false,
        error: {
          code: "DELETE_FAILED",
          message: "Unable to delete transcript.",
        },
      },
      { status: 500 }
    );
  }
}
