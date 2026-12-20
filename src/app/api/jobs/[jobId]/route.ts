import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db/mongoose";
import { JobModel, serializeJob } from "@/models/job.model";
import { requireAuth } from "@/lib/auth/require-auth";

export async function GET(
  _request: Request,
  context: { params: Promise<{ jobId: string }> }
) {
  const authResult = await requireAuth();
  if (!authResult.ok) return authResult.response;

  const { jobId } = await context.params;
  if (!mongoose.Types.ObjectId.isValid(jobId)) {
    return NextResponse.json(
      {
        success: false,
        error: { code: "INVALID_ID", message: "Invalid job ID." },
      },
      { status: 400 }
    );
  }

  await connectToDatabase();
  const job = await JobModel.findOne({
    _id: jobId,
    userId: authResult.user.id,
  });

  if (!job) {
    return NextResponse.json(
      {
        success: false,
        error: { code: "NOT_FOUND", message: "Job not found." },
      },
      { status: 404 }
    );
  }

  return NextResponse.json({
    success: true,
    data: serializeJob(job),
  });
}
