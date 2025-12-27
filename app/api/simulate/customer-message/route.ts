import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { z } from "zod";
import { getUrgencyScore } from "@/lib/urgency";

const simulateSchema = z.object({
  customerId: z.string(),
  body: z.string().min(1),
});

export async function POST(request: Request) {
  try {
    const json = await request.json();
    const result = simulateSchema.safeParse(json);

    if (!result.success) {
      return NextResponse.json({ error: result.error.errors }, { status: 400 });
    }

    const { customerId, body } = result.data;

    const customer = await prisma.customer.findUnique({
      where: { id: customerId }
    });

    if (!customer) {
      return NextResponse.json({ error: "Customer not found" }, { status: 404 });
    }

    const urgencyScore = getUrgencyScore(body);

    const message = await prisma.message.create({
      data: {
        body,
        customerId,
        isFromCustomer: true,
        timestamp: new Date(),
      },
    });

    await prisma.customer.update({
      where: { id: customerId },
      data: {
        lastMessageAt: new Date(),
        urgencyScore: urgencyScore > customer.urgencyScore ? urgencyScore : customer.urgencyScore
      },
    });

    return NextResponse.json(message);
  } catch (error) {
    console.error("Error simulating customer message:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}