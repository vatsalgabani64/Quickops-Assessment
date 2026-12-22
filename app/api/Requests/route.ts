import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const requests = await prisma.request.findMany({
      include: {
        assignedAgent: true,
      },
      orderBy: {
        createdAt: "asc",
      },
    });
    return NextResponse.json({
      success: true,
      data: requests,
      totalCount: requests.length,
    });
  }catch (error) {
    console.error("Error fetching requests:", error);
    return NextResponse.json({ error: "Failed to fetch requests" }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { title, priority, skill, effortPoints } = body;

    //Validation
    if(typeof title !== 'string' || title.trim().length <3 || title.trim().length > 120){
      return NextResponse.json({success: false,message: "Invalid Title. Title must be a string between 3 and 120 characters.",data: null,totalCount: 1,});
    }
    
    if(typeof priority !== 'number' || priority < 1 || priority > 3){
      return NextResponse.json({success: false,message: "Invalid priority value.",data: null,totalCount: 1,});
    }
    
    if(["api", "ui", "data", "security"].indexOf(skill) === -1){
      return NextResponse.json({success: false,message: "Invalid skill value.",data: null,totalCount: 1,});
    }
    
    if(typeof effortPoints !== 'number' || effortPoints < 1 || effortPoints > 5){
      return NextResponse.json({success: false,message: "Invalid effort value.",data: null,totalCount: 1,});
    }

    //Generate new request ID
    const lastRequest = await prisma.request.findFirst({
      where: {
        id: {
          startsWith: "R",
        },
      },
      orderBy: {
        id: "desc",
      },
      select: {
        id: true,
      },
    });
    const nextNumber = lastRequest ? Number(lastRequest.id.substring(1)) + 1 : 101;
    const newRequestId = `R${nextNumber}`;

    const requestData = {
      id: newRequestId,
      title: title.trim(),
      priority,
      skill,
      effortPoints,
      createdAt: new Date(),
    };


    const newRequest = await prisma.request.create({
      data: requestData,
    });
    return NextResponse.json({
      success: true,
      message: "Request created successfully",
      data: newRequest,
      totalCount: 1,
    });
  }catch (error) {
    console.error("Error creating request:", error);
    return NextResponse.json({
      success: false,
      message: "Failed to create request",
      data: null,
      totalCount: 1,
    });
  }
}