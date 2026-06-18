"use client";

import {
  ArrowRight,
  CheckCircle,
  ChevronRight,
  Crown,
  Gauge,
  Globe,
  Heart,
  Menu,
  ShieldCheck,
  Star,
  Users,
  Wrench,
  Zap,
  Moon,
  Sun,
  Mail,
  Phone,
  MapPin,
  Search,
  LogOut,
  ShoppingCart,
  Wallet,
  X,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { useCart } from "@/lib/cart-context";
import { useRouter } from "next/navigation";

export type CarCategory =
  | "Jepang (JDM)"
  | "Italia (Exotic)"
  | "Jerman (Performance)"
  | "Inggris (Sleek & Light)"
  | "Amerika (Muscle)";

type Car = {
  id: number;
  name: string;
  brand: string;
  category: CarCategory;
  price: number;
  stock: number;
  image: string;
  hp: number;
  acceleration: string;
  badge: string;
};

const filterBrands = [
  { name: "Semua" },
  { name: "Favorit" },
  { name: "Porsche" },
  { name: "Ferrari" },
  { name: "Lamborghini" },
  { name: "McLaren" },
  { name: "Toyota" },
];

const formatPrice = (price: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(price);

const formatCompactPrice = (price: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(price);

export default function Home() {
  const { user, logout, topUpBalance, loading: authLoading } = useAuth();
  const { cartCount, addToCart } = useCart();
  const router = useRouter();
  const [cars, setCars] = useState<Car[]>([]);
  const [activeFilter, setActiveFilter] = useState<string>("Semua");
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [toastMessage, setToastMessage] = useState("");
  const [toastType, setToastType] = useState<"success" | "info">("success");

  const [welcomeVisible, setWelcomeVisible] = useState(false);
  const [isTopUpModalOpen, setIsTopUpModalOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [topUpAmount, setTopUpAmount] = useState<string>("");
  const [isToppingUp, setIsToppingUp] = useState(false);
  const [favorites, setFavorites] = useState<number[]>([]);

  useEffect(() => {
    const storedFavs = localStorage.getItem("sportsGarageFavs");
    if (storedFavs) {
      try {
        setFavorites(JSON.parse(storedFavs));
      } catch (e) {
        console.error("Failed to parse favorites", e);
      }
    }
  }, []);

  const toggleFavorite = (carId: number) => {
    setFavorites(prev => {
      const newFavs = prev.includes(carId) 
        ? prev.filter(id => id !== carId)
        : [...prev, carId];
      
      localStorage.setItem("sportsGarageFavs", JSON.stringify(newFavs));
      return newFavs;
    });
  };

  const [contactForm, setContactForm] = useState({
    firstName: "",
    lastName: "",
    email: "",
    message: "",
  });

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);

    if (params.get("login") === "success") {
      setToastMessage("Login berhasil. Selamat datang kembali.");
      window.history.replaceState({}, "", "/");

      const timer = setTimeout(() => setToastMessage(""), 3200);
      return () => clearTimeout(timer);
    }
  }, []);

  // Trigger welcome animation on mount (show on refresh, not on back button)
  useEffect(() => {
    const lastWelcomeTime = sessionStorage.getItem("lastWelcomeTime");
    const currentTime = Date.now();
    const timeDiff = lastWelcomeTime
      ? currentTime - parseInt(lastWelcomeTime)
      : Infinity;

    // Show animation if:
    // 1. Never shown before (timeDiff = Infinity)
    // 2. More than 3 seconds since last show (page refresh, not back button)
    if (timeDiff === Infinity || timeDiff > 3000) {
      setWelcomeVisible(true);
      sessionStorage.setItem("lastWelcomeTime", currentTime.toString());
      const timer = setTimeout(() => setWelcomeVisible(false), 2400);
      return () => clearTimeout(timer);
    }
  }, []);

  // Fetch cars from database
  useEffect(() => {
    const fetchCars = async () => {
      try {
        const response = await fetch("/api/cars");
        const data = await response.json();

        if (!response.ok) {
          throw new Error(data?.error || "Failed to fetch cars");
        }

        setCars(Array.isArray(data) ? data : []);
      } catch (error) {
        console.error("Error fetching cars:", error);
        setCars([]);
      } finally {
        setLoading(false);
      }
    };

    fetchCars();
  }, []);

  // Sync dark mode
  useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add("dark");
    } else {
      document.documentElement.classList.remove("dark");
    }
  }, [isDarkMode]);

  const handleLogout = async () => {
    await logout();
    router.push("/");
  };

  const handleTopUp = async (e: React.FormEvent) => {
    e.preventDefault();
    const rawAmount = topUpAmount.replace(/\./g, "");
    if (!rawAmount || isNaN(Number(rawAmount))) return;

    setIsToppingUp(true);
    try {
      await topUpBalance(Number(rawAmount));
      setToastType("success");
      setToastMessage(`Berhasil top up ${formatPrice(Number(rawAmount))}`);
      const timer = setTimeout(() => setToastMessage(""), 3000);
      setIsTopUpModalOpen(false);
      setTopUpAmount("");
    } catch (error) {
      console.error("Error topping up:", error);
      setToastType("info");
      setToastMessage("Gagal top up saldo");
      const timer = setTimeout(() => setToastMessage(""), 3000);
    } finally {
      setIsToppingUp(false);
    }
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    const { firstName, lastName, email, message } = contactForm;
    const subject = encodeURIComponent(`Inquiry from ${firstName} ${lastName}`);
    const body = encodeURIComponent(
      `Name: ${firstName} ${lastName}\nEmail: ${email}\n\nMessage:\n${message}`
    );
    // Membuka Gmail langsung di tab baru
    const gmailUrl = `https://mail.google.com/mail/?view=cm&fs=1&to=liipp1017@gmail.com&su=${subject}&body=${body}`;
    window.open(gmailUrl, '_blank');
    
    // Reset form after sending
    setContactForm({ firstName: "", lastName: "", email: "", message: "" });
  };

  const filteredCars = useMemo(() => {
    let result = cars;

    if (activeFilter === "Favorit") {
      result = result.filter((car) => favorites.includes(car.id));
    } else if (activeFilter !== "Semua") {
      result = result.filter((car) => car.brand === activeFilter);
    }

    if (searchQuery.trim() !== "") {
      const lowerQuery = searchQuery.toLowerCase();
      result = result.filter(
        (car) =>
          car.name.toLowerCase().includes(lowerQuery) ||
          car.brand.toLowerCase().includes(lowerQuery) ||
          car.category.toLowerCase().includes(lowerQuery),
      );
    }

    if (activeFilter === "Semua" && searchQuery.trim() === "") {
      return result.slice(0, 15);
    }

    return result;
  }, [cars, activeFilter, searchQuery, favorites]);

  return (
    <main className="min-h-screen overflow-x-hidden">
      {toastMessage && (
        <div className="fixed right-4 top-4 z-[70] flex max-w-sm items-start gap-3 rounded border border-green-500/40 bg-green-950/90 px-4 py-3 text-sm text-green-100 shadow-soft">
          <CheckCircle size={18} className="mt-0.5 shrink-0 text-green-300" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Welcome overlay */}
      {welcomeVisible && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black backdrop-blur-sm welcome-animate pointer-events-none">
          <div className="text-center p-6">
            <div className="flex h-20 w-20 items-center justify-center mx-auto mb-4 welcome-icon">
              <img src="/logo.png" alt="Sports Garage" className="w-full h-full object-contain" />
            </div>
            <h1 className="text-4xl sm:text-6xl md:text-7xl font-serif text-lux-gold mb-4 tracking-widest welcome-title">
              Sports Garage
            </h1>
            <p className="text-white/70 text-sm tracking-widest uppercase welcome-subtitle">
              Welcome to Excellence
            </p>
          </div>
        </div>
      )}

      {/* Top Up Modal */}
      {isTopUpModalOpen && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
          <div className="bg-white dark:bg-lux-dark border border-black/10 dark:border-white/10 p-8 w-full max-w-md relative shadow-2xl rounded-sm">
            <button
              onClick={() => setIsTopUpModalOpen(false)}
              className="absolute top-4 right-4 text-gray-400 hover:text-lux-gold transition"
            >
              <X size={24} />
            </button>
            <div className="mb-6 text-center">
              <div className="mx-auto w-12 h-12 flex items-center justify-center bg-lux-gold/10 text-lux-gold rounded-full mb-4">
                <Wallet size={24} />
              </div>
              <h3 className="text-2xl font-serif mb-1">Top Up Saldo</h3>
              <p className="text-gray-500 dark:text-lux-gray text-sm">
                Tambahkan dana ke akun Sports Garage Anda.
              </p>
            </div>

            <div className="mb-6 p-4 bg-gray-50 dark:bg-lux-black border border-black/5 dark:border-white/5 text-center">
              <p className="text-xs text-gray-500 dark:text-lux-gray uppercase tracking-widest mb-1">
                Saldo Saat Ini
              </p>
              <p className="text-xl font-serif text-lux-gold">
                {formatPrice(user?.balance || 0)}
              </p>
            </div>

            <form onSubmit={handleTopUp}>
              <div className="space-y-4 mb-6">
                <div className="grid grid-cols-2 gap-3">
                  {[100000000, 500000000, 1000000000, 5000000000].map((amount) => (
                    <button
                      key={amount}
                      type="button"
                      onClick={() => setTopUpAmount(amount.toString().replace(/\B(?=(\d{3})+(?!\d))/g, "."))}
                      className="py-2 border border-black/10 dark:border-white/10 text-xs font-bold tracking-wider hover:border-lux-gold hover:text-lux-gold transition"
                    >
                      {formatPrice(amount)}
                    </button>
                  ))}
                </div>
                <div>
                  <label className="text-xs font-bold tracking-widest uppercase text-gray-500 dark:text-lux-gray block mb-2">
                    Nominal Kustom (IDR)
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={topUpAmount}
                    onChange={(e) => {
                      const rawValue = e.target.value.replace(/\D/g, "");
                      const formattedValue = rawValue.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
                      setTopUpAmount(formattedValue);
                    }}
                    placeholder="Contoh: 1.000.000"
                    className="w-full bg-gray-50 dark:bg-lux-black border border-black/10 dark:border-white/10 px-4 py-3 text-sm focus:outline-none focus:border-lux-gold transition-colors text-lux-black dark:text-white"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isToppingUp || !topUpAmount}
                className="w-full bg-lux-gold text-lux-black font-bold uppercase tracking-widest text-sm py-4 hover:bg-lux-gold-hover transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isToppingUp ? "Memproses..." : "Konfirmasi Top Up"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Navbar */}
      <header className="absolute top-0 w-full z-40 bg-transparent">
        <nav className="mx-auto flex h-24 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <a className="flex items-center gap-2 sm:gap-3 text-white shrink-0" href="#">
            <div className="flex h-8 w-8 sm:h-10 sm:w-10 items-center justify-center">
              <img src="/logo.png" alt="SG Logo" className="w-full h-full object-contain" />
            </div>
            <div className="flex flex-col">
              <span className="text-lg font-serif tracking-widest leading-none">
                SPORTS
              </span>
              <span className="text-[10px] tracking-[0.3em] text-lux-gold uppercase leading-none mt-1">
                Garage
              </span>
            </div>
          </a>

          <div className="hidden lg:flex items-center gap-10 text-xs font-semibold tracking-widest text-white/80 uppercase">
            <a className="transition hover:text-lux-gold" href="#">
              Home
            </a>
            <a className="transition hover:text-lux-gold" href="#inventory">
              Inventory
            </a>
            <a className="transition hover:text-lux-gold" href="#services">
              Services
            </a>
            <a className="transition hover:text-lux-gold" href="#about">
              About Us
            </a>
            <a className="transition hover:text-lux-gold" href="#contact">
              Contact
            </a>
            {user?.role === "admin" && (
              <a className="transition hover:text-lux-gold" href="/admin">
                Admin
              </a>
            )}
          </div>

          <div className="flex items-center gap-2 lg:gap-4">
            <button
              onClick={() => setIsDarkMode(!isDarkMode)}
              className="p-1 lg:p-2 text-white hover:text-lux-gold transition"
              aria-label="Toggle Theme"
            >
              {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <a
              href="/cart"
              className="relative p-1 lg:p-2 text-white hover:text-lux-gold transition"
              aria-label="Shopping Cart"
            >
              <ShoppingCart size={20} />
              {cartCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-lux-gold text-lux-black text-xs font-bold">
                  {cartCount}
                </span>
              )}
            </a>
            {!authLoading && (
              <>
                {user ? (
                  <div className="flex items-center gap-1 lg:gap-3">
                    <div className="hidden lg:flex flex-col items-end">
                      <span className="text-xs text-white/80">
                        {user.email}
                      </span>
                      <span className="text-[10px] text-lux-gold font-bold tracking-widest">
                        {formatPrice(user.balance || 0)}
                      </span>
                    </div>
                    <button
                      onClick={() => setIsTopUpModalOpen(true)}
                      className="flex items-center gap-1 px-1.5 py-1.5 lg:px-3 border border-lux-gold/50 text-lux-gold hover:bg-lux-gold hover:text-lux-black text-[10px] font-bold tracking-widest uppercase transition"
                      aria-label="Top Up Saldo"
                    >
                      <Wallet size={14} className="lg:w-3 lg:h-3 shrink-0" />
                      <span className="hidden lg:inline">Top Up</span>
                      <span className="lg:hidden whitespace-nowrap">
                        {formatCompactPrice(user.balance || 0)}
                      </span>
                    </button>
                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-1 px-1.5 py-2 lg:px-4 text-white/80 hover:text-lux-gold text-[10px] lg:text-xs font-semibold tracking-widest uppercase transition"
                      aria-label="Logout"
                    >
                      <LogOut size={18} className="lg:w-4 lg:h-4" />
                      <span className="hidden lg:inline">Logout</span>
                    </button>
                  </div>
                ) : (
                  <>
                    <a
                      href="/login"
                      className="flex items-center justify-center px-4 py-2 text-white/80 hover:text-lux-gold text-xs font-semibold tracking-widest uppercase transition"
                    >
                      Log In
                    </a>
                    <a
                      href="/register"
                      className="flex items-center justify-center px-6 py-2 border border-lux-gold text-lux-gold text-xs font-semibold tracking-widest uppercase transition hover:bg-lux-gold hover:text-lux-black"
                    >
                      Sign Up
                    </a>
                  </>
                )}
              </>
            )}
            <button
              onClick={() => setIsMobileMenuOpen(true)}
              aria-label="Menu"
              className="lg:hidden text-white hover:text-lux-gold transition"
            >
              <Menu size={28} />
            </button>
          </div>
        </nav>
      </header>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/80 backdrop-blur-sm" onClick={() => setIsMobileMenuOpen(false)} />
          <div className="relative w-3/4 max-w-sm bg-lux-black h-full shadow-2xl p-6 border-r border-lux-gold/20 flex flex-col z-50">
            <button onClick={() => setIsMobileMenuOpen(false)} className="absolute top-8 right-6 text-white hover:text-lux-gold transition">
              <X size={28} />
            </button>
            <div className="flex items-center gap-3 text-white mb-12 mt-2">
              <div className="flex h-10 w-10 items-center justify-center">
                <img src="/logo.png" alt="SG Logo" className="w-full h-full object-contain" />
              </div>
              <div className="flex flex-col">
                <span className="text-lg font-serif tracking-widest leading-none">SPORTS</span>
                <span className="text-[10px] tracking-[0.3em] text-lux-gold uppercase leading-none mt-1">Garage</span>
              </div>
            </div>
            <nav className="flex flex-col gap-8 text-sm font-bold tracking-widest text-white uppercase">
              <a onClick={() => setIsMobileMenuOpen(false)} className="hover:text-lux-gold transition" href="#">Home</a>
              <a onClick={() => setIsMobileMenuOpen(false)} className="hover:text-lux-gold transition" href="#inventory">Inventory</a>
              <a onClick={() => setIsMobileMenuOpen(false)} className="hover:text-lux-gold transition" href="#services">Services</a>
              <a onClick={() => setIsMobileMenuOpen(false)} className="hover:text-lux-gold transition" href="#about">About Us</a>
              <a onClick={() => setIsMobileMenuOpen(false)} className="hover:text-lux-gold transition" href="#contact">Contact</a>
              {user?.role === "admin" && (
                <a onClick={() => setIsMobileMenuOpen(false)} className="text-lux-gold hover:text-white transition" href="/admin">Admin Dashboard</a>
              )}
            </nav>
          </div>
        </div>
      )}

      {/* Hero Section */}
      <section className="relative min-h-[90vh] flex items-center pt-24 pb-12 overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-lux-black via-lux-black/80 to-transparent z-10" />
        <div className="absolute inset-0 bg-gradient-to-t from-lux-black via-transparent to-transparent z-10" />

        <img
          alt="Luxury Porsche"
          className="absolute inset-0 h-full w-full object-cover object-center"
          src="https://images.unsplash.com/photo-1503376780353-7e6692767b70?auto=format&fit=crop&w=2400&q=90"
        />

        <div className="relative z-20 mx-auto w-full max-w-7xl px-6 lg:px-8">
          <div className="max-w-2xl text-white">
            <p className="text-lux-gold text-[10px] sm:text-xs font-bold tracking-wider sm:tracking-[0.25em] uppercase mb-4 break-words">
              Drive The Extraordinary
            </p>
            <h1 className="text-3xl sm:text-5xl lg:text-7xl font-serif font-medium leading-[1.1] mb-6 break-words">
              Luxury <br />
              Redefined.
            </h1>
            <p className="text-white/80 text-base sm:text-lg mb-10 max-w-lg leading-relaxed">
              Discover elite performance, unmatched comfort, and timeless
              design. Your dream car awaits.
            </p>

            <div className="flex flex-wrap items-center gap-4">
              <a
                href="#inventory"
                className="flex items-center justify-center px-8 py-4 bg-lux-gold text-lux-black text-sm font-bold tracking-widest uppercase transition hover:bg-lux-gold-hover"
              >
                Explore Inventory
                <ArrowRight size={18} className="ml-2" />
              </a>
            </div>

            <div className="mt-16 flex flex-wrap items-center gap-8 sm:gap-16">
              <div className="flex items-center gap-3">
                <Crown className="text-lux-gold" size={24} />
                <div>
                  <p className="text-xs text-white/60 uppercase tracking-wider mb-1">
                    Premium Brands
                  </p>
                  <p className="text-2xl font-serif">50+</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Gauge className="text-lux-gold" size={24} />
                <div>
                  <p className="text-xs text-white/60 uppercase tracking-wider mb-1">
                    Luxury Models
                  </p>
                  <p className="text-2xl font-serif">100+</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Heart className="text-lux-gold" size={24} />
                <div>
                  <p className="text-xs text-white/60 uppercase tracking-wider mb-1">
                    Happy Clients
                  </p>
                  <p className="text-2xl font-serif">10K+</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section
        id="services"
        className="py-24 bg-gray-50 dark:bg-[#080808] transition-colors duration-500"
      >
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="text-center mb-16">
            <p className="text-lux-gold text-xs font-bold tracking-[0.25em] uppercase mb-3">
              Experience Excellence
            </p>
            <h2 className="text-4xl font-serif mb-4">Premium Services</h2>
            <p className="text-gray-500 dark:text-lux-gray max-w-xl mx-auto">
              Every detail is crafted to deliver the ultimate luxury car
              ownership experience.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <ServiceCard
              icon={<Star />}
              title="Premium Collection"
              desc="Handpicked luxury cars from the world's most prestigious brands."
            />
            <ServiceCard
              icon={<CheckCircle />}
              title="Certified Quality"
              desc="All vehicles undergo a rigorous inspection for uncompromised quality."
            />
            <ServiceCard
              icon={<Users />}
              title="Concierge Service"
              desc="Personalized assistance for a seamless and luxurious journey."
            />
            <ServiceCard
              icon={<Wrench />}
              title="Aftercare Support"
              desc="Reliable maintenance and support long after you drive away."
            />
          </div>
        </div>
      </section>

      {/* Inventory Section */}
      <section
        id="inventory"
        className="py-24 bg-white dark:bg-lux-black border-t border-black/5 dark:border-white/5 transition-colors duration-500"
      >
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between mb-12 gap-6">
            <div>
              <p className="text-lux-gold text-xs font-bold tracking-[0.25em] uppercase mb-3">
                Our Collection
              </p>
              <h2 className="text-4xl font-serif">Featured Luxury Cars</h2>
            </div>

            <div className="relative w-full md:w-72">
              <input
                type="text"
                placeholder="Search brand, name, or category..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-white dark:bg-lux-dark border border-black/10 dark:border-white/10 px-4 py-3 pl-10 text-sm focus:outline-none focus:border-lux-gold transition-colors text-lux-black dark:text-white rounded-sm"
              />
              <Search
                size={18}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-lux-gray"
              />
            </div>
          </div>

          {/* Filters */}
          <div className="flex items-center gap-4 overflow-x-auto pb-6 mb-8 scrollbar-hide">
            {filterBrands.map((brand) => (
              <button
                key={brand.name}
                onClick={() => setActiveFilter(brand.name)}
                className={`flex items-center gap-2 whitespace-nowrap px-6 py-2 border rounded-full text-xs font-bold tracking-widest uppercase transition ${
                  activeFilter === brand.name
                    ? "border-lux-gold bg-lux-gold text-lux-black"
                    : "border-black/10 dark:border-white/10 text-gray-600 dark:text-lux-gray hover:border-lux-gold/50"
                }`}
              >
                {brand.name}
              </button>
            ))}
          </div>

          {/* Cars Grid */}
          {loading ? (
            <div className="text-center py-12">
              <p className="text-gray-500 dark:text-lux-gray">
                Loading cars...
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCars.map((car) => (
                <article
                  key={car.id}
                  className="group bg-white dark:bg-lux-dark rounded-lg overflow-hidden border border-black/5 dark:border-white/5 shadow-sm dark:shadow-none transition hover:border-lux-gold/30 dark:hover:border-lux-gold/30"
                >
                  <div className="relative aspect-[16/10] overflow-hidden">
                    <img
                      alt={car.name}
                      src={car.image}
                      onError={(e) =>
                        (e.currentTarget.src =
                          'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800"><rect width="100%" height="100%" fill="%23f3f4f6"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-size="48" fill="%23909090">No Image</text></svg>')
                      }
                      className="h-full w-full object-cover transition duration-700 group-hover:scale-110"
                    />
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        e.preventDefault();
                        toggleFavorite(car.id);
                        if (!favorites.includes(car.id)) {
                          setToastType("success");
                          setToastMessage(`${car.brand} ${car.name} ditambahkan ke favorit!`);
                          setTimeout(() => setToastMessage(""), 2000);
                        }
                      }}
                      className="absolute top-4 right-4 p-2 bg-black/40 backdrop-blur rounded-full text-white/70 hover:text-red-500 transition focus:outline-none"
                    >
                      <Heart 
                        size={20} 
                        fill={favorites.includes(car.id) ? "#ef4444" : "none"} 
                        color={favorites.includes(car.id) ? "#ef4444" : "currentColor"} 
                      />
                    </button>
                  </div>

                  <div className="p-6">
                    <div className="flex flex-col sm:flex-row sm:justify-between sm:items-start mb-4 gap-1 sm:gap-2">
                      <div>
                        <p className="text-lg font-serif font-medium">
                          {car.brand} {car.name}
                        </p>
                      </div>
                      <p className="text-lux-gold font-serif text-lg sm:text-right shrink-0">
                        {formatPrice(car.price)}
                      </p>
                    </div>

                    <div className="flex items-center justify-between text-xs text-gray-500 dark:text-lux-gray mb-6">
                      <div className="flex items-center gap-1">
                        <Gauge size={14} /> {car.hp} HP
                      </div>
                      <div className="flex items-center gap-1">
                        <Zap size={14} /> {car.acceleration}
                      </div>
                      <div className="flex items-center gap-1">
                        <Crown size={14} /> {car.badge}
                      </div>
                    </div>

                    <div className="pt-4 border-t border-black/5 dark:border-white/10 flex flex-col gap-3">
                      <div className="flex justify-between items-center">
                        <span
                          className={`text-xs font-bold tracking-widest uppercase ${
                            car.stock > 0
                              ? "text-green-600 dark:text-green-400"
                              : "text-red-600 dark:text-red-400"
                          }`}
                        >
                          {car.stock > 0 ? `Stock: ${car.stock} Unit` : "Sold Out"}
                        </span>
                      </div>
                      <div className="flex justify-between items-center gap-2">
                        <button
                          disabled={car.stock <= 0}
                          onClick={() => {
                            addToCart(car);
                            setToastType("success");
                            setToastMessage(
                              `${car.brand} ${car.name} ditambahkan ke keranjang!`,
                            );
                            const timer = setTimeout(
                              () => setToastMessage(""),
                              3000,
                            );
                          }}
                          className="flex items-center gap-2 text-[10px] sm:text-xs font-bold tracking-widest uppercase text-lux-black dark:text-white hover:text-lux-gold transition disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          <ShoppingCart size={16} />
                          Add to Cart
                        </button>
                        <button
                          disabled={car.stock <= 0}
                          onClick={() => {
                            addToCart(car);
                            router.push("/cart");
                          }}
                          className="bg-lux-gold text-lux-black px-4 py-2 text-[10px] sm:text-xs font-bold tracking-widest uppercase hover:bg-lux-gold-hover transition rounded-sm disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          Buy Now
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* About Us Section */}
      <section
        id="about"
        className="py-24 bg-gray-50 dark:bg-lux-black overflow-hidden relative transition-colors duration-500"
      >
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="text-center mb-16">
            <p className="text-lux-gold text-xs font-bold tracking-[0.25em] uppercase mb-4">
              Our Legacy
            </p>
            <h2 className="text-2xl sm:text-4xl lg:text-5xl font-serif leading-[1.2] mb-6 max-w-3xl mx-auto break-words">
              Driven by Passion,
              <br />
              Defined by Excellence.
            </h2>
            <p className="text-gray-600 dark:text-lux-gray text-base leading-relaxed max-w-2xl mx-auto">
              Sejak awal berdiri, Sports Garage bukan sekadar dealer mobil; kami
              adalah tempat berkumpulnya para antusias otomotif sejati.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
            <div className="bg-white dark:bg-lux-dark p-8 border border-black/5 dark:border-white/5 rounded-sm text-center">
              <div className="text-4xl font-serif text-lux-gold mb-2">2010</div>
              <h4 className="font-serif text-lg mb-2">Founded</h4>
              <p className="text-sm text-gray-500 dark:text-lux-gray">
                Memulai perjalanan dengan visi menyediakan mobil mewah terbaik
              </p>
            </div>
            <div className="bg-white dark:bg-lux-dark p-8 border border-black/5 dark:border-white/5 rounded-sm text-center">
              <div className="text-4xl font-serif text-lux-gold mb-2">500+</div>
              <h4 className="font-serif text-lg mb-2">Vehicles Sold</h4>
              <p className="text-sm text-gray-500 dark:text-lux-gray">
                Kepercayaan dari ribuan pelanggan di seluruh Indonesia
              </p>
            </div>
            <div className="bg-white dark:bg-lux-dark p-8 border border-black/5 dark:border-white/5 rounded-sm text-center">
              <div className="text-4xl font-serif text-lux-gold mb-2">24/7</div>
              <h4 className="font-serif text-lg mb-2">Support</h4>
              <p className="text-sm text-gray-500 dark:text-lux-gray">
                Tim profesional siap melayani Anda kapan saja
              </p>
            </div>
          </div>

          <div className="bg-white dark:bg-lux-dark border border-black/5 dark:border-white/5 rounded-sm p-10 mb-12">
            <p className="text-gray-600 dark:text-lux-gray text-base leading-relaxed mb-6">
              Tim ahli kami yang berdedikasi memiliki{" "}
              <span className="text-lux-gold font-semibold">passion</span> yang
              sama dengan Anda. Kami memberikan pengalaman akuisisi yang
              dipersonalisasi, menawarkan privasi, transparansi, serta
              perjalanan mulus hingga mobil impian Anda tiba di garasi.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-8 pt-8 border-t border-black/10 dark:border-white/10">
            <img
              src="/founder.jpg"
              alt="Founder Alif Fajdhan"
              className="w-16 h-16 rounded-full object-cover border border-lux-gold/50"
            />
            <div className="text-center sm:text-left">
              <p className="font-serif text-xl">Alif Fajdhan</p>
              <p className="text-lux-gold text-xs font-bold tracking-widest uppercase mt-1">
                Founder & CEO
              </p>
              <p className="text-gray-500 dark:text-lux-gray text-sm mt-2">
                Visioner di industri otomotif mewah dengan dedikasi penuh
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Section */}
      <section className="py-24 bg-white dark:bg-[#080808] border-t border-black/5 dark:border-white/5 text-center transition-colors duration-500">
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <h2 className="text-3xl font-serif mb-16">
            Why Choose Sports Garage?
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
            <FeatureBlock
              icon={<Crown size={32} />}
              title="Exclusive Selection"
              desc="Access the rarest and most exclusive luxury vehicles."
            />
            <FeatureBlock
              icon={<Star size={32} />}
              title="Unmatched Quality"
              desc="Every car meets our highest standards of excellence."
            />
            <FeatureBlock
              icon={<Users size={32} />}
              title="Client First"
              desc="Your satisfaction and privacy are our top priorities."
            />
            <FeatureBlock
              icon={<Globe size={32} />}
              title="Worldwide Delivery"
              desc="Delivering luxury cars to your doorstep."
            />
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section
        id="contact"
        className="py-24 bg-gray-50 dark:bg-lux-black border-t border-black/5 dark:border-white/5 transition-colors duration-500"
      >
        <div className="mx-auto max-w-7xl px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
            <div>
              <p className="text-lux-gold text-xs font-bold tracking-[0.25em] uppercase mb-4">
                Get In Touch
              </p>
              <h2 className="text-4xl font-serif mb-6">Contact Concierge</h2>
              <p className="text-gray-600 dark:text-lux-gray mb-10 max-w-md">
                Kirimkan pesan kepada kami untuk mengatur jadwal kunjungan
                eksklusif, private viewing, atau konsultasi kepemilikan.
              </p>

              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="mt-1 p-3 bg-white dark:bg-lux-dark border border-black/10 dark:border-white/10 rounded-full text-lux-gold">
                    <MapPin size={20} />
                  </div>
                  <div>
                    <h4 className="font-serif text-lg mb-1">
                      Showroom Location
                    </h4>
                    <p className="text-gray-500 dark:text-lux-gray text-sm leading-relaxed">
                      120 Luxury Avenue, Sudirman CBD
                      <br />
                      Jakarta Selatan, Indonesia 12190
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="mt-1 p-3 bg-white dark:bg-lux-dark border border-black/10 dark:border-white/10 rounded-full text-lux-gold">
                    <Phone size={20} />
                  </div>
                  <div>
                    <h4 className="font-serif text-lg mb-1">Direct Line</h4>
                    <p className="text-gray-500 dark:text-lux-gray text-sm">
                      +62 811 888 9999
                      <br />
                      Mon - Sat, 09:00 - 18:00
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="mt-1 p-3 bg-white dark:bg-lux-dark border border-black/10 dark:border-white/10 rounded-full text-lux-gold">
                    <Mail size={20} />
                  </div>
                  <div>
                    <h4 className="font-serif text-lg mb-1">Email Inquiry</h4>
                    <p className="text-gray-500 dark:text-lux-gray text-sm">
                      concierge@sportsgarage.id
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-lux-dark p-8 md:p-10 border border-black/5 dark:border-white/5 rounded-sm shadow-sm dark:shadow-none">
              <form className="space-y-6" onSubmit={handleSendMessage}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="text-xs font-bold tracking-widest uppercase text-gray-500 dark:text-lux-gray">
                      First Name
                    </label>
                    <input
                      type="text"
                      required
                      value={contactForm.firstName}
                      onChange={(e) => setContactForm({...contactForm, firstName: e.target.value})}
                      className="w-full bg-gray-50 dark:bg-lux-black border border-black/10 dark:border-white/10 px-4 py-3 text-sm focus:outline-none focus:border-lux-gold transition-colors text-lux-black dark:text-white"
                      placeholder="John"
                    />
                  </div>
                  <div className="space-y-2">
                    <label className="text-xs font-bold tracking-widest uppercase text-gray-500 dark:text-lux-gray">
                      Last Name
                    </label>
                    <input
                      type="text"
                      required
                      value={contactForm.lastName}
                      onChange={(e) => setContactForm({...contactForm, lastName: e.target.value})}
                      className="w-full bg-gray-50 dark:bg-lux-black border border-black/10 dark:border-white/10 px-4 py-3 text-sm focus:outline-none focus:border-lux-gold transition-colors text-lux-black dark:text-white"
                      placeholder="Doe"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold tracking-widest uppercase text-gray-500 dark:text-lux-gray">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={contactForm.email}
                    onChange={(e) => setContactForm({...contactForm, email: e.target.value})}
                    className="w-full bg-gray-50 dark:bg-lux-black border border-black/10 dark:border-white/10 px-4 py-3 text-sm focus:outline-none focus:border-lux-gold transition-colors text-lux-black dark:text-white"
                    placeholder="john@example.com"
                  />
                </div>

                <div className="space-y-2">
                  <label className="text-xs font-bold tracking-widest uppercase text-gray-500 dark:text-lux-gray">
                    Message
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={contactForm.message}
                    onChange={(e) => setContactForm({...contactForm, message: e.target.value})}
                    className="w-full bg-gray-50 dark:bg-lux-black border border-black/10 dark:border-white/10 px-4 py-3 text-sm focus:outline-none focus:border-lux-gold transition-colors text-lux-black dark:text-white resize-none"
                    placeholder="I am interested in..."
                  />
                </div>

                <button type="submit" className="w-full bg-lux-gold text-lux-black font-bold uppercase tracking-widest text-sm py-4 hover:bg-lux-gold-hover transition-colors">
                  Send Message
                </button>
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 text-center text-gray-500 dark:text-lux-gray text-xs border-t border-black/10 dark:border-white/10">
        <p>
          &copy; {new Date().getFullYear()} Sports Garage. All rights reserved.
        </p>
      </footer>
    </main>
  );
}

function ServiceCard({
  icon,
  title,
  desc,
}: {
  icon: React.ReactNode;
  title: string;
  desc: string;
}) {
  return (
    <div className="bg-white dark:bg-lux-dark p-8 border border-black/5 dark:border-white/5 hover:border-lux-gold/30 dark:hover:border-lux-gold/30 shadow-sm dark:shadow-none transition group">
      <div className="text-lux-gold mb-6 opacity-80 group-hover:opacity-100 transition">
        {icon}
      </div>
      <h3 className="text-xl font-serif mb-3">{title}</h3>
      <p className="text-gray-500 dark:text-lux-gray text-sm leading-relaxed">
        {desc}
      </p>
    </div>
  );
}

function FeatureBlock({
  icon,
  title,
  desc,
}: {
  icon: React.ReactNode;
  title: string;
  desc: string;
}) {
  return (
    <div className="flex flex-col items-center group">
      <div className="text-lux-gold mb-5 opacity-80 group-hover:opacity-100 transition group-hover:-translate-y-1 duration-300">
        {icon}
      </div>
      <h3 className="text-lg font-serif mb-2">{title}</h3>
      <p className="text-gray-500 dark:text-lux-gray text-sm">{desc}</p>
    </div>
  );
}
