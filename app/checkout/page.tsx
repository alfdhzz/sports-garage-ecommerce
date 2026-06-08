"use client";

import {
  ArrowLeft,
  CheckCircle,
  Lock,
  Moon,
  Sun,
  MapPin,
  Phone,
  Mail,
} from "lucide-react";
import { useCart } from "@/lib/cart-context";
import { useAuth } from "@/lib/auth-context";
import { supabase } from "@/lib/supabase";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";

const formatPrice = (price: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(price);

interface FormData {
  fullName: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  province: string;
  postalCode: string;
  paymentMethod: "bank_transfer" | "credit_card" | "e_wallet" | "balance";
}

export default function CheckoutPage() {
  const { cartItems, totalPrice, clearCart } = useCart();
  const { user, topUpBalance } = useAuth();
  const router = useRouter();
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [mounted, setMounted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [paidAmount, setPaidAmount] = useState(0);
  const [formData, setFormData] = useState<FormData>({
    fullName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    province: "",
    postalCode: "",
    paymentMethod: "balance",
  });

  useEffect(() => {
    setMounted(true);
    if (isDarkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [isDarkMode]);

  useEffect(() => {
    if (mounted && cartItems.length === 0 && !orderPlaced) {
      router.push("/cart");
    }
  }, [cartItems, mounted, orderPlaced, router]);

  if (!mounted) return null;
  if (cartItems.length === 0 && !orderPlaced) return null;

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>,
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const finalTotal = totalPrice * 1.1;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (formData.paymentMethod === "balance") {
      if (!user) {
        alert("Anda harus login untuk menggunakan Saldo Sports Garage.");
        return;
      }
      if (user.balance < finalTotal) {
        alert("Saldo Anda tidak mencukupi!");
        return;
      }
    }

    setIsSubmitting(true);

    try {
      // 1. Kurangi stok mobil dan catat penjualan
      for (const item of cartItems) {
        const itemTotal = item.price * item.quantity * 1.1; // termaksuk pajak
        const { error } = await supabase.rpc("process_checkout", {
          p_car_id: item.carId,
          p_quantity: item.quantity,
          p_total_price: itemTotal,
          p_user_email: formData.email,
          p_payment_method: formData.paymentMethod
        });
        if (error) {
          console.error("Gagal memproses checkout:", error);
          
          // Jika function belum diupdate oleh user (fallback ke fungsi lama)
          const fallback = await supabase.rpc("decrease_car_stock", {
            p_car_id: item.carId,
            p_quantity: item.quantity,
          });
          
          if (fallback.error) {
             throw new Error("Gagal memproses stok, silakan coba lagi.");
          }
        }
      }

      // 2. Kurangi saldo jika menggunakan metode Saldo
      if (formData.paymentMethod === "balance" && user) {
        await topUpBalance(-finalTotal);
      }

      setPaidAmount(finalTotal);

      // Simulate network delay for realistic feel
      setTimeout(() => {
        setOrderPlaced(true);
        clearCart();
        setIsSubmitting(false);
      }, 1000);
    } catch (error: any) {
      alert(error.message);
      setIsSubmitting(false);
    }
  };

  if (orderPlaced) {
    return (
      <main className="min-h-screen bg-white dark:bg-lux-black text-lux-black dark:text-white transition-colors duration-500 flex items-center justify-center p-6">
        <div className="text-center w-full max-w-2xl">
          <div className="flex justify-center mb-6">
            <CheckCircle className="text-green-500 w-16 h-16 md:w-20 md:h-20" />
          </div>
          <h1 className="text-3xl md:text-4xl font-serif mb-4">Pesanan Dikonfirmasi!</h1>
          <p className="text-sm md:text-base text-gray-600 dark:text-lux-gray mb-8 mx-auto px-4 md:px-0">
            Terima kasih telah berbelanja di Sports Garage. Kami telah menerima
            pesanan Anda dan akan menghubungi Anda segera dengan detail
            pengiriman.
          </p>

          <div className="bg-lux-gold/10 p-6 rounded-lg mb-8 mx-auto w-full md:max-w-md">
            <p className="text-xs md:text-sm text-gray-600 dark:text-lux-gray mb-2">
              Total Pembayaran
            </p>
            <p className="text-2xl md:text-3xl font-serif text-lux-gold">
              {formatPrice(paidAmount)}
            </p>
          </div>

          <div className="space-y-3">
            <p className="text-sm text-gray-600 dark:text-lux-gray">
              Email konfirmasi telah dikirim ke:{" "}
              <strong>{formData.email}</strong>
            </p>
            <p className="text-sm text-gray-600 dark:text-lux-gray">
              Nomor Telepon: <strong>{formData.phone}</strong>
            </p>
          </div>

          <div className="mt-12 flex flex-col sm:flex-row gap-4 justify-center">
            <Link
              href="/"
              className="px-8 py-3 bg-lux-gold text-lux-black font-bold tracking-widest uppercase hover:bg-lux-gold-hover transition"
            >
              Kembali ke Beranda
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-white dark:bg-lux-black text-lux-black dark:text-white transition-colors duration-500">
      {/* Navbar */}
      <header className="sticky top-0 z-40 bg-white/95 dark:bg-lux-black/95 backdrop-blur border-b border-black/10 dark:border-white/10">
        <nav className="mx-auto flex h-20 max-w-7xl items-center justify-between px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-3 text-white">
            <div className="flex h-10 w-10 items-center justify-center">
              <img src="/logo.png" alt="SG Logo" className="w-full h-full object-contain" />
            </div>
            <div className="flex flex-col">
              <span className="text-lg font-serif tracking-widest leading-none">
                CHECKOUT
              </span>
              <span className="text-[10px] tracking-[0.3em] text-lux-gold uppercase leading-none mt-1">
                SECURE
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsDarkMode(!isDarkMode)}
              className="p-2 text-black dark:text-white hover:text-lux-gold transition"
              aria-label="Toggle Theme"
            >
              {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <Link
              href="/cart"
              className="flex items-center gap-2 px-6 py-2 border border-lux-gold text-lux-gold text-xs font-bold tracking-widest uppercase hover:bg-lux-gold/10 transition"
            >
              <ArrowLeft size={16} />
              Back to Cart
            </Link>
          </div>
        </nav>
      </header>

      <div className="mx-auto max-w-7xl px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Checkout Form */}
          <div className="lg:col-span-2">
            <form onSubmit={handleSubmit} className="space-y-8">
              {/* Delivery Information */}
              <div>
                <h2 className="text-2xl font-serif mb-6 flex items-center gap-3">
                  <MapPin className="text-lux-gold" />
                  Informasi Pengiriman
                </h2>

                <div className="space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <input
                      type="text"
                      name="fullName"
                      placeholder="Nama Lengkap"
                      value={formData.fullName}
                      onChange={handleInputChange}
                      required
                      className="w-full bg-white dark:bg-lux-dark border border-black/10 dark:border-white/10 px-4 py-3 text-sm focus:outline-none focus:border-lux-gold transition-colors text-lux-black dark:text-white rounded"
                    />
                    <input
                      type="email"
                      name="email"
                      placeholder="Email"
                      value={formData.email}
                      onChange={handleInputChange}
                      required
                      className="w-full bg-white dark:bg-lux-dark border border-black/10 dark:border-white/10 px-4 py-3 text-sm focus:outline-none focus:border-lux-gold transition-colors text-lux-black dark:text-white rounded"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <input
                      type="tel"
                      name="phone"
                      placeholder="Nomor Telepon"
                      value={formData.phone}
                      onChange={handleInputChange}
                      required
                      className="w-full bg-white dark:bg-lux-dark border border-black/10 dark:border-white/10 px-4 py-3 text-sm focus:outline-none focus:border-lux-gold transition-colors text-lux-black dark:text-white rounded"
                    />
                    <input
                      type="text"
                      name="postalCode"
                      placeholder="Kode Pos"
                      value={formData.postalCode}
                      onChange={handleInputChange}
                      required
                      className="w-full bg-white dark:bg-lux-dark border border-black/10 dark:border-white/10 px-4 py-3 text-sm focus:outline-none focus:border-lux-gold transition-colors text-lux-black dark:text-white rounded"
                    />
                  </div>

                  <input
                    type="text"
                    name="address"
                    placeholder="Alamat Lengkap"
                    value={formData.address}
                    onChange={handleInputChange}
                    required
                    className="w-full bg-white dark:bg-lux-dark border border-black/10 dark:border-white/10 px-4 py-3 text-sm focus:outline-none focus:border-lux-gold transition-colors text-lux-black dark:text-white rounded"
                  />

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <input
                      type="text"
                      name="city"
                      placeholder="Kota"
                      value={formData.city}
                      onChange={handleInputChange}
                      required
                      className="w-full bg-white dark:bg-lux-dark border border-black/10 dark:border-white/10 px-4 py-3 text-sm focus:outline-none focus:border-lux-gold transition-colors text-lux-black dark:text-white rounded"
                    />
                    <input
                      type="text"
                      name="province"
                      placeholder="Provinsi"
                      value={formData.province}
                      onChange={handleInputChange}
                      required
                      className="w-full bg-white dark:bg-lux-dark border border-black/10 dark:border-white/10 px-4 py-3 text-sm focus:outline-none focus:border-lux-gold transition-colors text-lux-black dark:text-white rounded"
                    />
                  </div>
                </div>
              </div>

              {/* Payment Method */}
              <div>
                <h2 className="text-2xl font-serif mb-6">Metode Pembayaran</h2>

                <div className="space-y-3">
                  {[
                    {
                      value: "balance",
                      label: "Saldo Sports Garage",
                      desc: user 
                        ? `Saldo saat ini: ${formatPrice(user.balance || 0)}` 
                        : "Login untuk menggunakan Saldo",
                    },
                  ].map((method) => (
                    <label
                      key={method.value}
                      className="flex items-start p-4 border border-black/10 dark:border-white/10 rounded cursor-pointer hover:border-lux-gold/50 transition"
                    >
                      <input
                        type="radio"
                        name="paymentMethod"
                        value={method.value}
                        checked={formData.paymentMethod === method.value}
                        onChange={handleInputChange}
                        className="mt-1 mr-4 accent-lux-gold"
                      />
                      <div>
                        <p className="font-semibold">{method.label}</p>
                        <p className="text-sm text-gray-500 dark:text-lux-gray">
                          {method.desc}
                        </p>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full bg-lux-gold text-lux-black font-bold tracking-widest uppercase py-4 hover:bg-lux-gold-hover transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting
                  ? "Memproses Pesanan..."
                  : `Konfirmasi Pesanan - ${formatPrice(finalTotal)}`}
              </button>
            </form>
          </div>

          {/* Order Summary */}
          <div className="lg:col-span-1">
            <div className="bg-white dark:bg-lux-dark p-8 border border-black/5 dark:border-white/5 rounded-lg sticky top-24">
              <h2 className="text-2xl font-serif mb-6">Ringkasan Pesanan</h2>

              <div className="space-y-4 mb-6 pb-6 border-b border-black/10 dark:border-white/10">
                {cartItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex justify-between items-center text-sm"
                  >
                    <div>
                      <p className="font-semibold">
                        {item.brand} {item.name}
                      </p>
                      <p className="text-xs text-gray-500 dark:text-lux-gray">
                        Qty: {item.quantity}
                      </p>
                    </div>
                    <p className="text-lux-gold font-semibold">
                      {formatPrice(item.price * item.quantity)}
                    </p>
                  </div>
                ))}
              </div>

              <div className="space-y-3 mb-6 pb-6 border-b border-black/10 dark:border-white/10">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600 dark:text-lux-gray">
                    Subtotal
                  </span>
                  <span>{formatPrice(totalPrice)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600 dark:text-lux-gray">
                    Pajak (10%)
                  </span>
                  <span>{formatPrice(totalPrice * 0.1)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600 dark:text-lux-gray">
                    Pengiriman
                  </span>
                  <span className="text-lux-gold">GRATIS</span>
                </div>
              </div>

              <div className="flex justify-between items-center text-xl font-serif">
                <span>Total</span>
                <span className="text-lux-gold">{formatPrice(finalTotal)}</span>
              </div>

              <div className="mt-6 p-4 bg-lux-gold/10 rounded flex items-start gap-3">
                <Lock
                  size={20}
                  className="text-lux-gold flex-shrink-0 mt-0.5"
                />
                <p className="text-xs text-gray-600 dark:text-lux-gray">
                  Transaksi Anda dilindungi dengan enkripsi SSL 256-bit
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
