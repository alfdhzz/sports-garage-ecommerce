"use client";

import { useEffect, useMemo, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { useRouter } from "next/navigation";
import { supabase } from "@/lib/supabase";
import {
  BadgeDollarSign,
  CarFront,
  Edit,
  Gauge,
  LayoutDashboard,
  LogOut,
  Plus,
  RefreshCw,
  Search,
  Tags,
  Trash2,
  X,
  BarChart3,
  TrendingUp,
  ShoppingCart,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";

type Car = {
  id: number;
  name: string;
  brand: string;
  category: string;
  price: number;
  stock: number;
  image: string;
  hp: number;
  acceleration: string;
  badge: string;
};

const defaultCategories = [
  "Jepang (JDM)",
  "Italia (Exotic)",
  "Jerman (Performance)",
  "Inggris (Sleek & Light)",
  "Amerika (Muscle)",
];

const fallbackImage =
  'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="800"><rect width="100%" height="100%" fill="%23151515"/><text x="50%" y="50%" dominant-baseline="middle" text-anchor="middle" font-size="48" fill="%238a8a8a">No Image</text></svg>';

const emptyForm: Partial<Car> = {
  brand: "",
  name: "",
  category: defaultCategories[0],
  price: undefined,
  stock: 1,
  image: "",
  hp: undefined,
  acceleration: "",
  badge: "",
};

const formatRupiah = (value: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);

export default function AdminDashboard() {
  const { user, loading: authLoading, logout } = useAuth();
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<"inventory" | "sales">("inventory");
  const [salesData, setSalesData] = useState<any[]>([]);
  const [salesLoading, setSalesLoading] = useState(false);
  const [salesError, setSalesError] = useState("");
  const [cars, setCars] = useState<Car[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [formData, setFormData] = useState<Partial<Car>>(emptyForm);
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("Semua");
  const [brandFilter, setBrandFilter] = useState("Semua");
  const [errorMessage, setErrorMessage] = useState("");
  const [timeFilter, setTimeFilter] = useState("Custom");

  useEffect(() => {
    if (!authLoading && (!user || user.role !== "admin")) {
      router.push("/login");
    }
  }, [user, authLoading, router]);

  useEffect(() => {
    if (user?.role === "admin") {
      fetchCars();
      fetchSales();
    }
  }, [user]);

  const categories = useMemo(() => {
    const fromCars = cars.map((car) => car.category).filter(Boolean);
    return Array.from(new Set([...defaultCategories, ...fromCars]));
  }, [cars]);

  const brands = useMemo(() => {
    return Array.from(new Set(cars.map((car) => car.brand).filter(Boolean)));
  }, [cars]);

  const filteredCars = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();

    return cars.filter((car) => {
      const matchesSearch =
        query === "" ||
        car.name.toLowerCase().includes(query) ||
        car.brand.toLowerCase().includes(query) ||
        car.category.toLowerCase().includes(query);
      const matchesCategory =
        categoryFilter === "Semua" || car.category === categoryFilter;
      const matchesBrand = brandFilter === "Semua" || car.brand === brandFilter;

      return matchesSearch && matchesCategory && matchesBrand;
    });
  }, [cars, searchQuery, categoryFilter, brandFilter]);

  const stats = useMemo(() => {
    const totalPrice = cars.reduce((sum, car) => sum + Number(car.price || 0), 0);
    const totalHp = cars.reduce((sum, car) => sum + Number(car.hp || 0), 0);
    const totalStock = cars.reduce(
      (sum, car) => sum + Number(car.stock || 0),
      0,
    );

    return {
      totalCars: cars.length,
      totalBrands: brands.length,
      totalCategories: new Set(cars.map((car) => car.category)).size,
      totalStock,
      averageHp: cars.length ? Math.round(totalHp / cars.length) : 0,
      inventoryValue: totalPrice,
    };
  }, [cars, brands.length]);

  const fetchCars = async () => {
    try {
      setLoading(true);
      setErrorMessage("");

      const { data, error } = await supabase
        .from("cars")
        .select("*")
        .order("id", { ascending: true });

      if (error) throw error;
      setCars(data || []);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Gagal mengambil data mobil";
      console.error("Error fetching cars:", error);
      setErrorMessage(message);
      setCars([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchSales = async () => {
    try {
      setSalesLoading(true);
      setSalesError("");

      const { data, error } = await supabase
        .from("sales")
        .select("*, cars(name, brand)")
        .order("created_at", { ascending: true });

      if (error) {
        throw error;
      }
      setSalesData(data || []);
    } catch (error: any) {
      console.error("Error fetching sales:", error);
      setSalesError(error.message);
    } finally {
      setSalesLoading(false);
    }
  };

  const salesStats = useMemo(() => {
    const now = new Date();
    
    const filteredSales = salesData.filter(sale => {
      if (timeFilter === "Custom") return true;
      
      const saleDate = new Date(sale.created_at);
      if (timeFilter === "Today") {
        return saleDate.toDateString() === now.toDateString();
      } else if (timeFilter === "This Week") {
        const startOfWeek = new Date(now);
        startOfWeek.setDate(now.getDate() - now.getDay());
        startOfWeek.setHours(0,0,0,0);
        return saleDate >= startOfWeek;
      } else if (timeFilter === "This Month") {
        return saleDate.getMonth() === now.getMonth() && saleDate.getFullYear() === now.getFullYear();
      }
      return true;
    });

    const totalRevenue = filteredSales.reduce((sum, sale) => sum + Number(sale.total_price || 0), 0);
    const totalSold = filteredSales.reduce((sum, sale) => sum + Number(sale.quantity || 0), 0);
    
    // Group by date for chart
    const dailyData: Record<string, number> = {};
    filteredSales.forEach(sale => {
      const date = new Date(sale.created_at).toLocaleDateString("id-ID");
      if (!dailyData[date]) dailyData[date] = 0;
      dailyData[date] += Number(sale.total_price || 0);
    });
    
    const chartData = Object.keys(dailyData).map(date => ({
      name: date,
      Total: dailyData[date],
    }));

    return { totalRevenue, totalSold, totalTransactions: filteredSales.length, chartData };
  }, [salesData, timeFilter]);

  const handleLogout = async () => {
    await logout();
    router.push("/");
  };

  const openCreateForm = () => {
    setEditingId(null);
    setFormData(emptyForm);
    setShowForm(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const payload = {
        brand: formData.brand,
        name: formData.name,
        category: formData.category,
        price: Number(formData.price),
        stock: Number(formData.stock),
        image: formData.image,
        hp: Number(formData.hp),
        acceleration: formData.acceleration,
        badge: formData.badge,
      };

      if (editingId) {
        const { error } = await supabase
          .from("cars")
          .update(payload)
          .eq("id", editingId);

        if (error) throw error;
      } else {
        const { error } = await supabase.from("cars").insert([payload]);

        if (error) throw error;
      }

      setFormData(emptyForm);
      setEditingId(null);
      setShowForm(false);
      fetchCars();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Gagal menyimpan mobil";
      console.error("Error saving car:", error);
      alert(message);
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (car: Car) => {
    setFormData(car);
    setEditingId(car.id);
    setShowForm(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Yakin ingin menghapus mobil ini?")) return;

    try {
      const { error } = await supabase.from("cars").delete().eq("id", id);

      if (error) throw error;
      fetchCars();
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Gagal menghapus mobil";
      console.error("Error deleting car:", error);
      alert(message);
    }
  };

  const handleCancel = () => {
    setFormData(emptyForm);
    setEditingId(null);
    setShowForm(false);
  };

  if (authLoading) {
    return (
      <div className="min-h-screen bg-lux-black text-white flex items-center justify-center">
        <p>Loading...</p>
      </div>
    );
  }

  if (!user || user.role !== "admin") {
    return null;
  }

  return (
    <div className="min-h-screen bg-lux-black text-white">
      <aside className="fixed inset-y-0 left-0 hidden w-64 border-r border-white/10 bg-[#080808] px-5 py-6 lg:block">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center">
            <img src="/logo.png" alt="SG Logo" className="w-full h-full object-contain" />
          </div>
          <div>
            <p className="font-serif text-xl">Admin</p>
            <p className="text-xs text-lux-gray">Sports Garage</p>
          </div>
        </div>

        <nav className="mt-10 space-y-2">
          <button
            onClick={() => setActiveTab("inventory")}
            className={`w-full flex items-center gap-3 rounded px-4 py-3 text-sm transition ${
              activeTab === "inventory"
                ? "bg-white/10 font-semibold text-white"
                : "text-lux-gray hover:bg-white/5 hover:text-white"
            }`}
          >
            <CarFront size={18} />
            Dashboard Mobil
          </button>
          <button
            onClick={() => setActiveTab("sales")}
            className={`w-full flex items-center gap-3 rounded px-4 py-3 text-sm transition ${
              activeTab === "sales"
                ? "bg-white/10 font-semibold text-white"
                : "text-lux-gray hover:bg-white/5 hover:text-white"
            }`}
          >
            <BarChart3 size={18} />
            Analisa Penjualan
          </button>
          <a
            href="/"
            className="flex items-center gap-3 rounded px-4 py-3 text-sm text-lux-gray transition hover:bg-white/5 hover:text-white"
          >
            <Gauge size={18} />
            Halaman Website
          </a>
        </nav>

        <div className="absolute bottom-6 left-5 right-5 rounded border border-white/10 bg-white/[0.03] p-4">
          <p className="truncate text-sm font-semibold">{user.email}</p>
          <p className="mt-1 text-xs uppercase tracking-widest text-lux-gold">
            {user.role}
          </p>
        </div>
      </aside>

      <main className="lg:pl-64">
        <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
          <header className="flex flex-col gap-4 border-b border-white/10 pb-6 md:flex-row md:items-center md:justify-between">
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-lux-gold">
                Dashboard Admin
              </p>
              <h1 className="mt-2 font-serif text-3xl sm:text-4xl">
                {activeTab === "inventory" ? "Kelola Inventori Mobil" : "Analisa Penjualan"}
              </h1>
              <p className="mt-2 text-sm text-lux-gray">
                Logged in as {user.email}
              </p>
            </div>

            <div className="flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => {
                  fetchCars();
                  fetchSales();
                }}
                className="flex items-center gap-2 rounded border border-white/10 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                <RefreshCw size={18} />
                Refresh
              </button>
            </div>
          </header>

          {activeTab === "inventory" ? (
            <>
              <section className="grid gap-4 py-6 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard
              icon={<CarFront size={22} />}
              label="Total Mobil"
              value={stats.totalCars.toString()}
            />
            <StatCard
              icon={<Tags size={22} />}
              label="Stok Tersedia"
              value={stats.totalStock.toString()}
            />
            <StatCard
              icon={<Gauge size={22} />}
              label="Rata-rata HP"
              value={`${stats.averageHp} HP`}
            />
            <StatCard
              icon={<BadgeDollarSign size={22} />}
              label="Nilai Inventori"
              value={formatRupiah(stats.inventoryValue)}
            />
          </section>

          {showForm && (
            <section className="mb-6 rounded border border-white/10 bg-lux-dark p-5 sm:p-6">
              <div className="mb-5 flex items-center justify-between gap-4">
                <div>
                  <h2 className="font-serif text-2xl">
                    {editingId ? "Edit Mobil" : "Tambah Mobil"}
                  </h2>
                  <p className="mt-1 text-sm text-lux-gray">
                    Pilih jenis mobil dari kategori yang sama dengan data
                    Supabase.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleCancel}
                  className="rounded border border-white/10 p-2 text-lux-gray transition hover:bg-white/10 hover:text-white"
                  aria-label="Tutup form"
                >
                  <X size={20} />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
                  <FormField label="Brand">
                    <input
                      type="text"
                      value={formData.brand || ""}
                      onChange={(e) =>
                        setFormData({ ...formData, brand: e.target.value })
                      }
                      required
                      className="w-full rounded bg-lux-black px-4 py-3 text-sm text-white outline-none ring-1 ring-white/10 transition focus:ring-lux-gold"
                    />
                  </FormField>

                  <FormField label="Nama Mobil">
                    <input
                      type="text"
                      value={formData.name || ""}
                      onChange={(e) =>
                        setFormData({ ...formData, name: e.target.value })
                      }
                      required
                      className="w-full rounded bg-lux-black px-4 py-3 text-sm text-white outline-none ring-1 ring-white/10 transition focus:ring-lux-gold"
                    />
                  </FormField>

                  <FormField label="Jenis Mobil">
                    <select
                      value={formData.category || ""}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          category: e.target.value,
                        })
                      }
                      required
                      className="w-full rounded bg-lux-black px-4 py-3 text-sm text-white outline-none ring-1 ring-white/10 transition focus:ring-lux-gold"
                    >
                      {categories.map((category) => (
                        <option key={category} value={category}>
                          {category}
                        </option>
                      ))}
                    </select>
                  </FormField>

                  <FormField label="Harga">
                    <input
                      type="number"
                      min="0"
                      value={formData.price ?? ""}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          price: Number(e.target.value),
                        })
                      }
                      required
                      className="w-full rounded bg-lux-black px-4 py-3 text-sm text-white outline-none ring-1 ring-white/10 transition focus:ring-lux-gold"
                    />
                  </FormField>

                  <FormField label="Stock">
                    <input
                      type="number"
                      min="0"
                      value={formData.stock ?? ""}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          stock: Number(e.target.value),
                        })
                      }
                      required
                      className="w-full rounded bg-lux-black px-4 py-3 text-sm text-white outline-none ring-1 ring-white/10 transition focus:ring-lux-gold"
                    />
                  </FormField>

                  <FormField label="Horsepower">
                    <input
                      type="number"
                      min="0"
                      value={formData.hp ?? ""}
                      onChange={(e) =>
                        setFormData({ ...formData, hp: Number(e.target.value) })
                      }
                      required
                      className="w-full rounded bg-lux-black px-4 py-3 text-sm text-white outline-none ring-1 ring-white/10 transition focus:ring-lux-gold"
                    />
                  </FormField>

                  <FormField label="Akselerasi">
                    <input
                      type="text"
                      value={formData.acceleration || ""}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          acceleration: e.target.value,
                        })
                      }
                      required
                      className="w-full rounded bg-lux-black px-4 py-3 text-sm text-white outline-none ring-1 ring-white/10 transition focus:ring-lux-gold"
                    />
                  </FormField>

                  <FormField label="Badge">
                    <input
                      type="text"
                      value={formData.badge || ""}
                      onChange={(e) =>
                        setFormData({ ...formData, badge: e.target.value })
                      }
                      required
                      className="w-full rounded bg-lux-black px-4 py-3 text-sm text-white outline-none ring-1 ring-white/10 transition focus:ring-lux-gold"
                    />
                  </FormField>

                  <div className="md:col-span-2">
                    <FormField label="Image URL">
                      <input
                        type="url"
                        value={formData.image || ""}
                        onChange={(e) =>
                          setFormData({ ...formData, image: e.target.value })
                        }
                        required
                        className="w-full rounded bg-lux-black px-4 py-3 text-sm text-white outline-none ring-1 ring-white/10 transition focus:ring-lux-gold"
                      />
                    </FormField>
                  </div>
                </div>

                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={saving}
                    className="rounded bg-lux-gold px-6 py-3 text-sm font-bold text-lux-black transition hover:bg-lux-gold-hover disabled:opacity-60"
                  >
                    {saving ? "Menyimpan..." : editingId ? "Update" : "Save"}
                  </button>
                  <button
                    type="button"
                    onClick={handleCancel}
                    className="rounded bg-white/10 px-6 py-3 text-sm font-bold text-white transition hover:bg-white/15"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </section>
          )}

          <section className="rounded border border-white/10 bg-[#080808]">
            <div className="flex flex-col gap-4 border-b border-white/10 p-4 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <h2 className="font-serif text-2xl">Data Mobil</h2>
                <p className="mt-1 text-sm text-lux-gray">
                  {filteredCars.length} dari {cars.length} mobil ditampilkan
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-[220px_180px_180px]">
                <label className="relative">
                  <Search
                    size={16}
                    className="absolute left-3 top-1/2 -translate-y-1/2 text-lux-gray"
                  />
                  <input
                    type="search"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari mobil"
                    className="w-full rounded bg-lux-black py-3 pl-10 pr-4 text-sm text-white outline-none ring-1 ring-white/10 transition focus:ring-lux-gold"
                  />
                </label>

                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="rounded bg-lux-black px-4 py-3 text-sm text-white outline-none ring-1 ring-white/10 transition focus:ring-lux-gold"
                >
                  <option value="Semua">Semua Jenis</option>
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>

                <select
                  value={brandFilter}
                  onChange={(e) => setBrandFilter(e.target.value)}
                  className="rounded bg-lux-black px-4 py-3 text-sm text-white outline-none ring-1 ring-white/10 transition focus:ring-lux-gold"
                >
                  <option value="Semua">Semua Brand</option>
                  {brands.map((brand) => (
                    <option key={brand} value={brand}>
                      {brand}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {errorMessage && (
              <div className="m-4 rounded border border-red-500/40 bg-red-950/30 p-4 text-sm text-red-100">
                {errorMessage}
              </div>
            )}

            {loading ? (
              <div className="flex min-h-48 items-center justify-center text-sm text-lux-gray">
                Loading...
              </div>
            ) : cars.length === 0 ? (
              <div className="mx-auto flex min-h-64 max-w-xl flex-col items-center justify-center px-6 py-12 text-center">
                <CarFront className="text-lux-gold" size={36} />
                <h3 className="mt-4 font-serif text-2xl">Belum Ada Data</h3>
                <p className="mt-2 text-sm leading-6 text-lux-gray">
                  Jika tabel Supabase `cars` sudah berisi data tetapi dashboard
                  masih kosong, cek RLS policy untuk tabel `cars`. Buat policy
                  SELECT agar user yang login bisa membaca data mobil.
                </p>
                <button
                  type="button"
                  onClick={openCreateForm}
                  className="mt-5 rounded bg-lux-gold px-5 py-3 text-sm font-bold text-lux-black transition hover:bg-lux-gold-hover"
                >
                  Tambah Mobil
                </button>
              </div>
            ) : filteredCars.length === 0 ? (
              <div className="flex min-h-48 items-center justify-center text-sm text-lux-gray">
                Tidak ada mobil yang cocok dengan filter.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[900px] border-collapse">
                  <thead>
                    <tr className="border-b border-white/10 text-xs uppercase tracking-widest text-lux-gray">
                      <th className="p-4 text-left">Mobil</th>
                      <th className="p-4 text-left">Brand</th>
                      <th className="p-4 text-left">Jenis</th>
                      <th className="p-4 text-left">Harga</th>
                      <th className="p-4 text-left">Stock</th>
                      <th className="p-4 text-left">HP</th>
                      <th className="p-4 text-left">Aksi</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredCars.map((car) => (
                      <tr
                        key={car.id}
                        className="border-b border-white/5 transition hover:bg-white/[0.04]"
                      >
                        <td className="p-4">
                          <div className="flex items-center gap-3">
                            <img
                              src={car.image || fallbackImage}
                              alt={car.name}
                              onError={(e) => {
                                e.currentTarget.src = fallbackImage;
                              }}
                              className="h-14 w-20 rounded object-cover"
                            />
                            <div>
                              <p className="font-semibold">{car.name}</p>
                              <p className="mt-1 text-xs text-lux-gray">
                                {car.badge}
                              </p>
                            </div>
                          </div>
                        </td>
                        <td className="p-4 text-sm">{car.brand}</td>
                        <td className="p-4 text-sm">{car.category}</td>
                        <td className="p-4 text-sm">
                          {formatRupiah(car.price)}
                        </td>
                        <td className="p-4 text-sm">
                          <span className="rounded bg-lux-gold/15 px-3 py-1 text-lux-gold">
                            {car.stock ?? 0}
                          </span>
                        </td>
                        <td className="p-4 text-sm">{car.hp} HP</td>
                        <td className="p-4">
                          <div className="flex gap-2">
                            <button
                              type="button"
                              onClick={() => handleEdit(car)}
                              className="rounded bg-blue-600 p-2 text-white transition hover:bg-blue-700"
                              aria-label={`Edit ${car.name}`}
                            >
                              <Edit size={18} />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(car.id)}
                              className="rounded bg-red-600 p-2 text-white transition hover:bg-red-700"
                              aria-label={`Hapus ${car.name}`}
                            >
                              <Trash2 size={18} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>
          </>
          ) : (
            <section className="py-6 space-y-6">
              <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                <StatCard icon={<TrendingUp size={22} />} label="Total Pendapatan" value={formatRupiah(salesStats.totalRevenue)} />
                <StatCard icon={<ShoppingCart size={22} />} label="Mobil Terjual" value={`${salesStats.totalSold} Unit`} />
                <StatCard icon={<BadgeDollarSign size={22} />} label="Total Transaksi" value={`${salesStats.totalTransactions} Transaksi`} />
              </div>
              <div className="rounded border border-white/10 bg-lux-dark p-6 min-h-[400px] flex flex-col">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 gap-4">
                  <h3 className="text-xl font-serif">Grafik Penjualan Harian</h3>
                  <div className="flex flex-wrap items-center gap-1 bg-white/5 p-1 rounded-lg self-start sm:self-auto">
                    {["Today", "This Week", "This Month", "Custom"].map(filter => (
                      <button 
                        key={filter}
                        type="button"
                        onClick={() => setTimeFilter(filter)}
                        className={`px-3 py-1.5 text-xs rounded-md transition ${timeFilter === filter ? 'bg-white/10 text-white shadow-sm' : 'text-lux-gray hover:text-white hover:bg-white/5'}`}
                      >
                        {filter}
                      </button>
                    ))}
                  </div>
                </div>
                {salesLoading ? (
                  <div className="flex-1 flex items-center justify-center text-lux-gray">Loading grafik...</div>
                ) : salesError ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-center">
                    <BarChart3 size={48} className="text-lux-gold/30 mx-auto mb-4" />
                    <p className="text-red-400 mb-2">Gagal mengambil data penjualan</p>
                    <p className="text-sm text-lux-gray max-w-md">Pastikan tabel 'sales' dan function 'process_checkout' sudah dibuat di Supabase dengan menjalankan skrip SQL yang diberikan.</p>
                    <p className="mt-4 text-xs text-red-500/80 max-w-md break-words border border-red-500/20 bg-red-500/5 p-2 rounded">{salesError}</p>
                  </div>
                ) : salesStats.chartData.length === 0 ? (
                  <div className="flex-1 flex flex-col items-center justify-center text-center">
                    <BarChart3 size={48} className="text-lux-gold/30 mx-auto mb-4" />
                    <p className="text-lux-gray">Belum ada data transaksi penjualan yang tercatat.</p>
                  </div>
                ) : (
                  <div className="w-full mt-4">
                    <ResponsiveContainer width="100%" height={350}>
                      <BarChart data={salesStats.chartData} margin={{ top: 10, right: 10, left: 0, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#ffffff0a" vertical={false} />
                        <XAxis dataKey="name" stroke="#555" tick={{ fill: '#888', fontSize: 12 }} axisLine={false} tickLine={false} dy={10} />
                        <YAxis stroke="#555" tick={{ fill: '#888', fontSize: 12 }} axisLine={false} tickLine={false} width={75} tickFormatter={(value) => {
                          if (value >= 1000000000) return `Rp ${(value / 1000000000).toFixed(1)}M`;
                          if (value >= 1000000) return `Rp ${(value / 1000000).toFixed(0)}Jt`;
                          return `Rp ${value}`;
                        }} />
                        <Tooltip 
                          formatter={(value: any) => formatRupiah(Number(value) || 0)}
                          contentStyle={{ backgroundColor: '#111', borderColor: '#333', color: '#fff', borderRadius: '8px' }}
                          itemStyle={{ color: '#D4AF37' }}
                          cursor={{ fill: '#ffffff10' }}
                        />
                        <Bar dataKey="Total" fill="#D4AF37" radius={[4, 4, 0, 0]} maxBarSize={60} />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>
            </section>
          )}
        </div>
      </main>
    </div>
  );
}

function StatCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
}) {
  return (
    <div className="rounded border border-white/10 bg-lux-dark p-5">
      <div className="mb-4 flex h-10 w-10 items-center justify-center rounded bg-lux-gold/15 text-lux-gold">
        {icon}
      </div>
      <p className="text-xs font-bold uppercase tracking-widest text-lux-gray">
        {label}
      </p>
      <p className="mt-2 break-words text-2xl font-bold">{value}</p>
    </div>
  );
}

function FormField({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-xs font-bold uppercase tracking-widest text-lux-gray">
        {label}
      </span>
      {children}
    </label>
  );
}

