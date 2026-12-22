import { prisma } from "@/lib/prisma";
import { runAssignment } from "@/lib/request-utils";
import { NextResponse } from "next/server";

export async function POST() {
  try {
    const result = await prisma.$transaction(
      async (tx) => runAssignment(tx),
      {
        isolationLevel: "Serializable",
      }
    );

    return NextResponse.json({
      success: true,
      data: result,
      totalCount: 1,
    });
  }catch (error) {
    console.error("Error assigning requests:", error);
    return NextResponse.json({ error: "Failed to run assignment" }, { status: 500 });
  }
}