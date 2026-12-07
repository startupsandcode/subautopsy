"use client";

import { signOut, signIn } from "next-auth/react";
import { useEffect, useState } from "react";

export default function DashboardClient({ user }: { user: any }) {
  const [subs, setSubs] = useState<any[]>([]);
  const [scanning, setScanning] = useState(false);
  const [accounts, setAccounts] = useState<any[]>([]);

  useEffect(() => {
    fetch("/api/subscriptions").then(r => r.json()).then(setSubs).catch(() => {});
    fetch("/api/accounts").then(r => r.json()).then(setAccounts).catch(() => {});
  }, []);

  async function scan() {
    setScanning(true);
    await fetch("/api/scan", { method: "POST" });
    const res = await fetch("/api/subscriptions");
    setSubs(await res.json());
    setScanning(false);
  }

  function connectAnother() {
    signIn("google", { callbackUrl: "/dashboard" }, { prompt: "select_account" });
  }

  const monthly = subs.filter(s => !s.cancelled).reduce((sum, s) => {
    const cost = (s.cost || 0) / 100;
    return sum + (s.cycle === "yearly" ? cost / 12 : s.cycle === "weekly" ? cost * 4.33 : cost);
  }, 0);

  return (
    <div className="min-h-screen bg-slate-950 text-white p-6">
      <div className="max-w-5xl mx-auto">
        <header className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-rose-400 to-orange-400 bg-clip-text text-transparent">SubAutopsy</h1>
            <p className="text-slate-400">Welcome, {user.name || user.email}</p>
          </div>
          <button onClick={() => signOut()} className="text-sm text-slate-400 hover:text-white">Sign out</button>
        </header>

        <div className="grid grid-cols-3 gap-4 mb-8">
          <div className="bg-slate-900 rounded-xl p-4 border border-slate-800">
            <div className="text-slate-400 text-sm">Monthly</div>
            <div className="text-2xl font-bold">${monthly.toFixed(2)}</div>
          </div>
          <div className="bg-slate-900 rounded-xl p-4 border border-slate-800">
            <div className="text-slate-400 text-sm">Connected accounts</div>
            <div className="text-2xl font-bold">{accounts.length}</div>
          </div>
          <div className="bg-slate-900 rounded-xl p-4 border border-slate-800">
            <div className="text-slate-400 text-sm">Subscriptions</div>
            <div className="text-2xl font-bold">{subs.filter(s => !s.cancelled).length}</div>
          </div>
        </div>

        <div className="flex gap-3 mb-6">
          <button onClick={scan} disabled={scanning} className="bg-rose-500 hover:bg-rose-600 px-4 py-2 rounded-lg font-medium disabled:opacity-50">
            {scanning ? "Scanning..." : "Scan emails now"}
          </button>
          <button onClick={connectAnother} className="bg-slate-800 hover:bg-slate-700 px-4 py-2 rounded-lg">
            Connect another email
          </button>
        </div>

        <div className="space-y-3">
          {subs.length === 0 && <p className="text-slate-500">No subscriptions found yet. Click “Scan emails now”.</p>}
          {subs.map(s => (
            <div key={s.id} className="bg-slate-900 rounded-xl p-4 border border-slate-800 flex justify-between items-center">
              <div>
                <div className="font-medium">{s.name}</div>
                <div className="text-sm text-slate-400">
                  ${((s.cost || 0) / 100).toFixed(2)} / {s.cycle}
                  {s.source && ` • from ${s.source}`}
                </div>
              </div>
              <div className="text-xs px-2 py-1 rounded bg-slate-800">{s.usage || "unknown"}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
