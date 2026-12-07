"use client";

import { signIn } from "next-auth/react";

export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-950 text-white">
      <div className="max-w-md w-full p-8 bg-slate-900 rounded-2xl border border-slate-800">
        <h1 className="text-3xl font-bold mb-2 bg-gradient-to-r from-rose-400 to-orange-400 bg-clip-text text-transparent">
          SubAutopsy
        </h1>
        <p className="text-slate-400 mb-8">Connect your email to find unused subscriptions automatically.</p>
        <button
          onClick={() => signIn("google", { callbackUrl: "/dashboard" })}
          className="w-full bg-white text-black font-medium py-3 rounded-lg hover:bg-slate-100 transition"
        >
          Continue with Google
        </button>
        <p className="text-xs text-slate-500 mt-6 text-center">
          Read-only access. We only scan for subscription receipts and renewal emails.
        </p>
      </div>
    </div>
  );
}
