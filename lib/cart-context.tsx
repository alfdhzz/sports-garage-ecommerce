"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  ReactNode,
} from "react";
import { useAuth } from "@/lib/auth-context";
import { supabase } from "@/lib/supabase";

export type CartItem = {
  id: string;
  carId: number;
  name: string;
  brand: string;
  price: number;
  image: string;
  quantity: number;
  hp: number;
  category: string;
  stock: number;
};

type CartContextType = {
  cartItems: CartItem[];
  addToCart: (car: any) => void;
  removeFromCart: (carId: number) => void;
  updateQuantity: (carId: number, quantity: number) => void;
  clearCart: () => void;
  cartCount: number;
  totalPrice: number;
  loading: boolean;
};

const CartContext = createContext<CartContextType | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [isInitialized, setIsInitialized] = useState(false);

  // Load cart from localStorage on mount
  useEffect(() => {
    const loadCart = () => {
      try {
        if (typeof window !== "undefined" && localStorage) {
          const savedCart = localStorage.getItem("cart");
          console.log("Loading cart from localStorage:", savedCart);
          if (savedCart) {
            const parsed = JSON.parse(savedCart);
            console.log("Parsed cart items:", parsed);
            setCartItems(parsed);
          }
        }
      } catch (error) {
        console.error("Error loading cart from localStorage:", error);
      } finally {
        setLoading(false);
        setIsInitialized(true);
      }
    };

    loadCart();
  }, []);

  // Save cart to localStorage whenever it changes (but only after initial load)
  useEffect(() => {
    if (isInitialized) {
      console.log("Saving cart to localStorage:", cartItems);
      if (typeof window !== "undefined" && localStorage) {
        localStorage.setItem("cart", JSON.stringify(cartItems));
      }
    }
  }, [cartItems, isInitialized]);

  const addToCart = (car: any) => {
    console.log("Adding to cart:", car);
    const newItem: CartItem = {
      id: `${Date.now()}-${car.id}`,
      carId: car.id,
      name: car.name,
      brand: car.brand,
      price: car.price,
      image: car.image,
      quantity: 1,
      hp: car.hp,
      category: car.category,
      stock: car.stock || 0,
    };

    setCartItems((prev) => {
      console.log("Previous cart items:", prev);
      const existing = prev.find((item) => item.carId === car.id);
      if (existing) {
        const updated = prev.map((item) =>
          item.carId === car.id
            ? { ...item, quantity: item.quantity + 1, stock: car.stock || 0 }
            : item,
        );
        console.log("Updated existing item, new cart:", updated);
        return updated;
      }
      const newCart = [...prev, newItem];
      console.log("Added new item, new cart:", newCart);
      return newCart;
    });
  };

  const removeFromCart = (carId: number) => {
    setCartItems((prev) => prev.filter((item) => item.carId !== carId));
  };

  const updateQuantity = (carId: number, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(carId);
      return;
    }

    setCartItems((prev) =>
      prev.map((item) => (item.carId === carId ? { ...item, quantity } : item)),
    );
  };

  const clearCart = () => {
    setCartItems([]);
  };

  const cartCount = cartItems.length;
  const totalPrice = cartItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0,
  );

  return (
    <CartContext.Provider
      value={{
        cartItems,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        cartCount,
        totalPrice,
        loading,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error("useCart must be used within CartProvider");
  }
  return context;
}
