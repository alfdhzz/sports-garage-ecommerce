"use client";

import { useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { useRouter } from "next/navigation";
import {
  ShieldCheck,
  Mail,
  Lock,
  User,
  ArrowLeft,
  Eye,
  EyeOff,
} from "lucide-react";

export default function RegisterPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const { register } = useAuth();
  const router = useRouter();

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");

    if (password !== confirmPassword) {
      setError("Password tidak cocok");
      return;
    }

    if (password.length < 6) {
      setError("Password minimal 6 karakter");
      return;
    }

    setLoading(true);

    try {
      await register(email, password);
      router.push("/login?registered=success");
    } catch (err: any) {
      setError(err.message || "Pendaftaran gagal");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-lux-black flex items-center justify-center px-4">
      <a
        href="/"
        className="absolute top-6 left-6 text-white hover:text-lux-gold transition"
        aria-label="Kembali"
      >
        <ArrowLeft size={24} />
      </a>
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <div className="flex h-16 w-16 items-center justify-center mx-auto mb-4">
            <img src="/logo.png" alt="SG Logo" className="w-full h-full object-contain" />
          </div>
          <h1 className="text-3xl font-serif text-white mb-2">Sports Garage</h1>
          <p className="text-lux-gray">Buat akun baru</p>
        </div>

        <form onSubmit={handleRegister} className="space-y-4">
          {error && (
            <div className="bg-red-900/30 border border-red-600 text-red-200 px-4 py-3 rounded text-sm">
              {error}
            </div>
          )}

          <div>
            <label className="text-xs font-bold tracking-widest uppercase text-lux-gray mb-2 block">
              Email
            </label>
            <div className="relative">
              <Mail
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-lux-gray"
              />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className="w-full bg-lux-dark border border-white/10 px-4 py-3 pl-10 text-sm focus:outline-none focus:border-lux-gold transition-colors text-white rounded"
                placeholder="your@email.com"
              />
            </div>
          </div>

          <div>
            <label className="text-xs font-bold tracking-widest uppercase text-lux-gray mb-2 block">
              Password
            </label>
            <div className="relative">
              <Lock
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-lux-gray"
              />
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                className="w-full bg-lux-dark border border-white/10 px-4 py-3 pl-10 pr-12 text-sm focus:outline-none focus:border-lux-gold transition-colors text-white rounded"
                placeholder="••••••••"
              />
              <button
                type="button"
                onClick={() => setShowPassword((current) => !current)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-lux-gray transition hover:text-lux-gold"
                aria-label={
                  showPassword ? "Sembunyikan password" : "Lihat password"
                }
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div>
            <label className="text-xs font-bold tracking-widest uppercase text-lux-gray mb-2 block">
              Konfirmasi Password
            </label>
            <div className="relative">
              <Lock
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-lux-gray"
              />
              <input
                type={showConfirmPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                className="w-full bg-lux-dark border border-white/10 px-4 py-3 pl-10 pr-12 text-sm focus:outline-none focus:border-lux-gold transition-colors text-white rounded"
                placeholder="••••••••"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((current) => !current)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-lux-gray transition hover:text-lux-gold"
                aria-label={
                  showConfirmPassword ? "Sembunyikan password" : "Lihat password"
                }
              >
                {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-lux-gold text-lux-black font-bold uppercase tracking-widest text-sm py-3 rounded hover:bg-lux-gold-hover transition-colors disabled:opacity-50"
          >
            {loading ? "Creating Account..." : "Daftar"}
          </button>
        </form>

        <div className="mt-6 text-center">
          <p className="text-lux-gray text-sm">
            Sudah punya akun?{" "}
            <a href="/login" className="text-lux-gold hover:underline">
              Login di sini
            </a>
          </p>
        </div>
      </div>
    </div>
  );
}
