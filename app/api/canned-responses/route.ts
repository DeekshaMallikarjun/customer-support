import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const responses = await prisma.cannedResponse.findMany();
    return NextResponse.json(responses);
  } catch (error) {
    console.error("Error fetching canned responses:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}
