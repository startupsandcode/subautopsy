import { auth } from "@/auth";
import { db } from "@/db";
import { accounts } from "@/schema";
import { eq } from "drizzle-orm";
import { NextResponse } from "next/server";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json([]);

  const list = await db
    .select({
      providerAccountId: accounts.providerAccountId,
      provider: accounts.provider,
    })
    .from(accounts)
    .where(eq(accounts.userId, session.user.id));

  return NextResponse.json(list);
}
