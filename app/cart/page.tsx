"use client";

import {
  ArrowLeft,
  Trash2,
  ShoppingCart,
  CheckCircle,
  Moon,
  Sun,
} from "lucide-react";
import { useCart } from "@/lib/cart-context";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import Link from "next/link";

const formatPrice = (price: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(price);

export default function CartPage() {
  const { cartItems, removeFromCart, updateQuantity, totalPrice, loading } =
    useCart();
  const router = useRouter();
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    if (isDarkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [isDarkMode]);

  if (!mounted) return null;

  console.log("Cart page - cartItems:", cartItems, "loading:", loading);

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
                CART
              </span>
              <span className="text-[10px] tracking-[0.3em] text-lux-gold uppercase leading-none mt-1">
                SPORTS GARAGE
              </span>
            </div>
          </Link>

          <div className="flex items-center gap-2 md:gap-4">
            <button
              onClick={() => setIsDarkMode(!isDarkMode)}
              className="p-2 text-black dark:text-white hover:text-lux-gold transition"
              aria-label="Toggle Theme"
            >
              {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <Link
              href="/"
              className="flex items-center gap-1 md:gap-2 px-3 md:px-6 py-2 bg-lux-gold text-lux-black text-[10px] md:text-xs font-bold tracking-widest uppercase hover:bg-lux-gold-hover transition whitespace-nowrap"
            >
              <ArrowLeft size={14} className="md:w-4 md:h-4" />
              <span className="hidden sm:inline">Continue Shopping</span>
              <span className="sm:hidden">Back</span>
            </Link>
          </div>
        </nav>
      </header>

      <div className="mx-auto max-w-7xl px-6 lg:px-8 py-12">
        <h1 className="text-4xl font-serif mb-12">Shopping Cart</h1>

        {cartItems.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20">
            <ShoppingCart size={64} className="text-lux-gold/50 mb-4" />
            <h2 className="text-2xl font-serif mb-2">Keranjang Kosong</h2>
            <p className="text-gray-500 dark:text-lux-gray mb-8">
              Anda belum menambahkan mobil ke keranjang
            </p>
            <Link
              href="/"
              className="px-8 py-3 bg-lux-gold text-lux-black font-bold tracking-widest uppercase hover:bg-lux-gold-hover transition"
            >
              Jelajahi Koleksi
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Cart Items */}
            <div className="lg:col-span-2">
              <div className="space-y-6">
                {cartItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col sm:flex-row gap-4 sm:gap-6 bg-white dark:bg-lux-dark p-4 sm:p-6 border border-black/5 dark:border-white/5 rounded-lg"
                  >
                    <div className="w-full sm:w-32 h-48 sm:h-32 flex-shrink-0 overflow-hidden rounded-lg">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover"
                      />
                    </div>

                    <div className="flex-1">
                      <h3 className="text-lg font-serif mb-2">
                        {item.brand} {item.name}
                      </h3>
                      <p className="text-sm text-gray-500 dark:text-lux-gray mb-1">
                        {item.category} • {item.hp} HP
                      </p>
                      <p className="text-xs text-lux-gold mb-4">
                        Sisa Stok: {item.stock ?? 0} Unit
                      </p>
                      <p className="text-lux-gold font-serif text-xl mb-4">
                        {formatPrice(item.price)}
                      </p>

                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2 border border-black/10 dark:border-white/10 rounded">
                          <button
                            onClick={() =>
                              updateQuantity(item.carId, item.quantity - 1)
                            }
                            className="px-3 py-1 hover:bg-lux-gold/10 transition"
                          >
                            −
                          </button>
                          <span className="w-8 text-center">
                            {item.quantity}
                          </span>
                          <button
                            onClick={() =>
                              updateQuantity(item.carId, item.quantity + 1)
                            }
                            disabled={item.quantity >= (item.stock ?? 0)}
                            className="px-3 py-1 hover:bg-lux-gold/10 transition disabled:opacity-30 disabled:cursor-not-allowed"
                          >
                            +
                          </button>
                        </div>

                        <button
                          onClick={() => removeFromCart(item.carId)}
                          className="flex items-center gap-2 text-red-500 hover:text-red-600 transition ml-auto"
                        >
                          <Trash2 size={18} />
                          <span className="text-xs font-semibold">Remove</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <div className="bg-white dark:bg-lux-dark p-8 border border-black/5 dark:border-white/5 rounded-lg sticky top-24">
                <h2 className="text-2xl font-serif mb-6">Order Summary</h2>

                <div className="space-y-4 mb-6 pb-6 border-b border-black/10 dark:border-white/10">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600 dark:text-lux-gray">
                      Subtotal
                    </span>
                    <span>{formatPrice(totalPrice)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600 dark:text-lux-gray">
                      Tax (10%)
                    </span>
                    <span>{formatPrice(totalPrice * 0.1)}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600 dark:text-lux-gray">
                      Shipping
                    </span>
                    <span className="text-lux-gold">FREE</span>
                  </div>
                </div>

                <div className="flex justify-between items-center mb-8 text-xl font-serif">
                  <span>Total</span>
                  <span className="text-lux-gold">
                    {formatPrice(totalPrice * 1.1)}
                  </span>
                </div>

                <Link
                  href="/checkout"
                  className="w-full block text-center bg-lux-gold text-lux-black font-bold tracking-widest uppercase py-4 hover:bg-lux-gold-hover transition mb-4"
                >
                  Proceed to Checkout
                </Link>

                <Link
                  href="/"
                  className="w-full block text-center border border-lux-gold text-lux-gold font-bold tracking-widest uppercase py-4 hover:bg-lux-gold/10 transition"
                >
                  Continue Shopping
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
