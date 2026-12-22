import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const agents = await prisma.agent.findMany({
      include: {
        skills: true,
      },
      orderBy: {
        id: "asc",
      }
    });
    return NextResponse.json({
      success: true,
      data: agents,
      totalCount: agents.length,
    });
  }catch (error) {
    console.error("Error fetching agents:", error);
    return NextResponse.json({ error: "Failed to fetch agents" }, { status: 500 });
  }
}