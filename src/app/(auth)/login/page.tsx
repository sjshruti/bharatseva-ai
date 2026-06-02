"use client";
import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowLeft, LogIn, Eye, EyeOff } from "lucide-react";
import { motion } from "framer-motion";
import toast from "react-hot-toast";
import { getSupabaseClient } from "@/lib/supabase/client";

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;
    setLoading(true);
    try {
      const supabase = getSupabaseClient();
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      toast.success("Welcome back!");
      router.push("/dashboard");
    } catch (err: unknown) {
      toast.error((err as Error).message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-bharat-navy flex flex-col">
      <div className="india-stripe" />
      <header className="px-4 py-4">
        <Link href="/" className="btn-ghost inline-flex items-center gap-2 text-sm"><ArrowLeft size={16} /> Back</Link>
      </header>

      <div className="flex-1 flex items-center justify-center px-4 py-12">
        <motion.div
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md"
        >
          <div className="text-center mb-8">
            <div className="text-4xl mb-3">🇮🇳</div>
            <h1 className="font-display text-3xl text-gradient-saffron mb-2">Welcome Back</h1>
            <p className="text-white/40 text-sm">Sign in to access your saved schemes and profile</p>
          </div>

          <div className="glass rounded-2xl p-8">
            <form onSubmit={handleLogin} className="space-y-5">
              <div>
                <label className="block text-xs text-white/50 mb-1.5">Email Address</label>
                <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="your@email.com" className="input-field text-sm" required />
              </div>
              <div>
                <label className="block text-xs text-white/50 mb-1.5">Password</label>
                <div className="relative">
                  <input type={showPass ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" className="input-field text-sm pr-10" required />
                  <button type="button" onClick={() => setShowPass(!showPass)} className="absolute right-3 top-1/2 -translate-y-1/2 text-white/30 hover:text-white">
                    {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <button type="submit" disabled={loading} className="btn-primary w-full flex items-center justify-center gap-2 py-3 disabled:opacity-70">
                <LogIn size={16} />
                {loading ? "Signing in..." : "Sign In"}
              </button>
            </form>

            <div className="mt-6 text-center">
              <p className="text-white/40 text-sm">
                Don't have an account?{" "}
                <Link href="/signup" className="text-saffron-400 hover:text-saffron-300 font-medium">Sign up free</Link>
              </p>
            </div>

            <div className="mt-4 pt-4 border-t border-white/5 text-center">
              <p className="text-white/30 text-xs">Or continue without account —{" "}
                <Link href="/chat" className="text-saffron-400/70 hover:text-saffron-400">Try the AI chat free</Link>
              </p>
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
