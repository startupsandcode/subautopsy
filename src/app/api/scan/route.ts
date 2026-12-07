import { auth } from "@/auth";
import { db } from "@/db";
import { accounts, subscriptions } from "@/schema";
import { eq } from "drizzle-orm";
import { google } from "googleapis";
import { NextResponse } from "next/server";

const SERVICE_HINTS = [
  "netflix", "spotify", "amazon", "prime", "apple", "icloud", "google",
  "youtube", "disney", "hulu", "hbo", "max", "adobe", "microsoft",
  "office", "dropbox", "notion", "chatgpt", "openai", "patreon",
  "vpn", "grammarly", "canva", "zoom", "slack", "github"
];

function extractFromText(text: string) {
  const results: any[] = [];
  const money = /\$?\s*(\d{1,4}(?:[.,]\d{2})?)\s*(?:\/|per)?\s*(month|mo|year|yr|annual|week)?/gi;
  let m;
  while ((m = money.exec(text)) !== null) {
    const amount = parseFloat(m[1].replace(",", "."));
    if (amount < 1 || amount > 400) continue;
    const cycleWord = (m[2] || "").toLowerCase();
    let cycle = "monthly";
    if (/year|yr|annual/.test(cycleWord)) cycle = "yearly";
    else if (/week/.test(cycleWord)) cycle = "weekly";

    const start = Math.max(0, m.index - 100);
    const context = text.slice(start, m.index + 100).toLowerCase();
    let name = "Unknown";
    for (const h of SERVICE_HINTS) {
      if (context.includes(h)) {
        name = h.charAt(0).toUpperCase() + h.slice(1);
        break;
      }
    }
    if (name !== "Unknown") {
      results.push({ name, cost: Math.round(amount * 100), cycle });
    }
  }
  return results;
}

export async function POST() {
  const session = await auth();
  if (!session?.user?.id) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userAccounts = await db
    .select()
    .from(accounts)
    .where(eq(accounts.userId, session.user.id));

  let found = 0;

  for (const acc of userAccounts) {
    if (!acc.refresh_token) continue;

    const oauth2 = new google.auth.OAuth2(
      process.env.AUTH_GOOGLE_ID,
      process.env.AUTH_GOOGLE_SECRET
    );
    oauth2.setCredentials({ refresh_token: acc.refresh_token });

    try {
      const gmail = google.gmail({ version: "v1", auth: oauth2 });
      const list = await gmail.users.messages.list({
        userId: "me",
        q: "subject:(receipt OR invoice OR subscription OR renewal OR payment) newer_than:90d",
        maxResults: 20,
      });

      for (const msg of list.data.messages || []) {
        const full = await gmail.users.messages.get({
          userId: "me",
          id: msg.id!,
          format: "full",
        });
        const body = full.data.snippet || "";
        const candidates = extractFromText(body);
        for (const c of candidates) {
          const existing = await db
            .select()
            .from(subscriptions)
            .where(eq(subscriptions.userId, session.user.id));
          if (!existing.some(e => e.name.toLowerCase() === c.name.toLowerCase())) {
            await db.insert(subscriptions).values({
              userId: session.user.id,
              accountId: acc.providerAccountId,
              name: c.name,
              cost: c.cost,
              cycle: c.cycle,
              source: "email",
            });
            found++;
          }
        }
      }
    } catch (e) {
      console.error("Scan failed for account", acc.providerAccountId, e);
    }
  }

  return NextResponse.json({ found });
}
