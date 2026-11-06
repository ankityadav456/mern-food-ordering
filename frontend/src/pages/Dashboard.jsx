import React, { useEffect, useState, useMemo } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";
import { useCart } from "../context/CartContext";
import { useWishlist } from "../context/WishlistContext";
import axiosInstance from "../utils/axiosInstance";
import { showToast } from "../utils/showToast.jsx";
import { motion } from "framer-motion";
import {
  Utensils,
  ShoppingBag,
  Heart,
  User,
  Shield,
  ShieldCheck,
  BadgeCheck,
  ArrowRight,
  ChevronRight,
  Plus,
  Bike,
  Truck,
  Flame,
  CheckCircle2,
  PackageCheck,
  Clock,
  History,
  MapPin,
  Calendar,
  CalendarDays,
  Coins,
  ReceiptText,
  AlertCircle,
  Package,
  RotateCw,
  Navigation,
  Coffee,
  SunMedium,
  Sunset,
  MoonStar,
  Pizza,
  Sandwich,
  Soup,
  Salad,
  CupSoda,
  Cake,
  BookOpen,
} from "lucide-react";

/**
 * Maps dish name or category to a relatable food icon
 * avoids showing the identical icon everywhere.
 */
const getRelatableFoodIcon = (name = "", category = "") => {
  const query = `${name} ${category}`.toLowerCase();
  if (query.includes("pizza")) return Pizza;
  if (query.includes("burger") || query.includes("sandwich") || query.includes("roll") || query.includes("wrap")) return Sandwich;
  if (query.includes("biryani") || query.includes("rice") || query.includes("soup") || query.includes("curry") || query.includes("bowl")) return Soup;
  if (query.includes("salad") || query.includes("green") || query.includes("healthy") || query.includes("veg")) return Salad;
  if (query.includes("drink") || query.includes("beverage") || query.includes("shake") || query.includes("soda") || query.includes("juice") || query.includes("tea")) return CupSoda;
  if (query.includes("cake") || query.includes("dessert") || query.includes("sweet") || query.includes("pastry") || query.includes("ice cream")) return Cake;
  if (query.includes("coffee") || query.includes("cappuccino") || query.includes("espresso")) return Coffee;
  return Utensils;
};

/**
 * Human-friendly date formatter
 * e.g. "Today at 2:15 PM", "Yesterday at 8:40 PM", or "4 Nov • 1:20 PM"
 */
const formatOrderDate = (dateString) => {
  if (!dateString) return "";
  const date = new Date(dateString);
  const now = new Date();
  const diffDays = Math.floor((now - date) / (1000 * 60 * 60 * 24));

  const timeStr = date.toLocaleTimeString("en-IN", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });

  if (diffDays === 0 && now.getDate() === date.getDate()) {
    return `Today at ${timeStr}`;
  }
  if (diffDays === 1 || (diffDays === 0 && now.getDate() !== date.getDate())) {
    return `Yesterday at ${timeStr}`;
  }
  return (
    date.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: date.getFullYear() !== now.getFullYear() ? "numeric" : undefined,
    }) + ` • ${timeStr}`
  );
};

/**
 * Returns contextual human greeting based on local time
 * Uses valid SVG time icons instead of emojis.
 */
const getGreeting = () => {
  const hour = new Date().getHours();
  if (hour >= 5 && hour < 12) {
    return {
      title: "Good morning",
      icon: Coffee,
      iconColor: "text-amber-500",
      subtitle: "Start your day with a hot breakfast and fresh brew.",
    };
  }
  if (hour >= 12 && hour < 17) {
    return {
      title: "Good afternoon",
      icon: SunMedium,
      iconColor: "text-amber-500",
      subtitle: "Fresh chef specials prepared just for your lunch break.",
    };
  }
  if (hour >= 17 && hour < 22) {
    return {
      title: "Good evening",
      icon: Sunset,
      iconColor: "text-orange-500",
      subtitle: "Dinner is calling. Relax and let our kitchen cook for you.",
    };
  }
  return {
    title: "Late night cravings?",
    icon: MoonStar,
    iconColor: "text-indigo-400",
    subtitle: "Hot, freshly prepared dishes delivered straight to your door.",
  };
};

/**
 * Order status visual config with valid, relatable SVG icons
 */
const STATUS_CONFIG = {
  Confirmed: {
    label: "Confirmed",
    bg: "bg-blue-500/10 dark:bg-blue-500/15 text-blue-600 dark:text-blue-400 border-blue-500/20",
    dot: "bg-blue-500",
    icon: ReceiptText,
  },
  Preparing: {
    label: "Kitchen Cooking",
    bg: "bg-amber-500/10 dark:bg-amber-500/15 text-amber-600 dark:text-amber-400 border-amber-500/20",
    dot: "bg-amber-500",
    icon: Flame,
  },
  "Out for Delivery": {
    label: "Out for Delivery",
    bg: "bg-indigo-500/10 dark:bg-indigo-500/15 text-indigo-600 dark:text-indigo-400 border-indigo-500/20",
    dot: "bg-indigo-500",
    icon: Truck,
  },
  Delivered: {
    label: "Delivered",
    bg: "bg-emerald-500/10 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400 border-emerald-500/20",
    dot: "bg-emerald-500",
    icon: PackageCheck,
  },
  Cancelled: {
    label: "Cancelled",
    bg: "bg-rose-500/10 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400 border-rose-500/20",
    dot: "bg-rose-500",
    icon: AlertCircle,
  },
};

const Dashboard = () => {
  const { user } = useAuth();
  const { theme } = useTheme();
  const { cartItems, addToCart } = useCart();
  const { wishlistCount } = useWishlist();
  const isDark = theme === "dark";

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [addingId, setAddingId] = useState(null);

  const greeting = useMemo(() => getGreeting(), []);
  const GreetingIcon = greeting.icon;

  const avatarUrl = user?.avatar
    ? `${import.meta.env.VITE_BACKEND_URL}${user.avatar}`
    : "";

  // Fetch orders on mount
  useEffect(() => {
    let isMounted = true;
    const fetchOrders = async () => {
      try {
        setLoading(true);
        const { data } = await axiosInstance.get("/orders/user-orders", {
          params: { userId: user?._id },
        });
        if (isMounted) {
          setOrders(data.orders || []);
        }
      } catch (error) {
        console.error("Failed to load user orders", error);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    if (user?._id) {
      fetchOrders();
    } else {
      setLoading(false);
    }

    return () => {
      isMounted = false;
    };
  }, [user?._id]);

  // Derived order states
  const activeOrders = useMemo(
    () =>
      orders.filter(
        (o) =>
          o.orderStatus &&
          o.orderStatus !== "Delivered" &&
          o.orderStatus !== "Cancelled"
      ),
    [orders]
  );

  const latestActiveOrder = activeOrders[0] || null;

  // Extract distinct favorite dishes from order history for quick 1-click reorder
  const favoriteDishes = useMemo(() => {
    const map = new Map();
    orders.forEach((order) => {
      (order.items || []).forEach((item) => {
        const id = item.foodId?._id || item.foodId;
        if (id && !map.has(id.toString())) {
          map.set(id.toString(), {
            _id: id,
            name: item.name || item.foodId?.name,
            price: item.price || item.foodId?.price,
            image: item.foodId?.image,
            category: item.foodId?.category || "",
          });
        }
      });
    });
    return Array.from(map.values()).slice(0, 6);
  }, [orders]);

  // YumPoints loyalty calculation
  const yumPoints = orders.length * 50;

  // Quick 1-click reorder handler
  const handleQuickReorder = async (dish) => {
    if (addingId) return;
    setAddingId(dish._id);
    try {
      await addToCart(dish);
      showToast(`Added ${dish.name} to cart!`, "success");
    } catch (err) {
      console.error("Quick reorder error", err);
    } finally {
      setAddingId(null);
    }
  };

  return (
    <div
      className={`min-h-screen pb-20 pt-2 px-4 sm:px-6 lg:px-8 transition-colors duration-200 ${
        isDark ? "bg-[#0f0f11] text-neutral-100" : "bg-[#f8f9fa] text-neutral-900"
      }`}
    >
      <div className="max-w-6xl mx-auto space-y-6 sm:space-y-8">
        {/* ================= 1. HUMAN PROFILE & WELCOME BANNER ================= */}
        <section
          className={`rounded-3xl border p-6 sm:p-8 transition-all ${
            isDark
              ? "bg-[#161619] border-neutral-800 shadow-sm"
              : "bg-white border-neutral-200/90 shadow-xs"
          }`}
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            {/* Left: Avatar + Contextual Greeting */}
            <div className="flex items-start sm:items-center gap-4 sm:gap-5">
              <div className="relative shrink-0">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt={user?.name || "User"}
                    className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover ring-2 ring-primary-light/40 shadow-sm"
                  />
                ) : (
                  <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br from-primary-light/15 to-amber-500/15 text-primary-light font-bold text-2xl sm:text-3xl flex items-center justify-center ring-2 ring-primary-light/30 shadow-inner">
                    {user?.name?.charAt(0)?.toUpperCase() || "Y"}
                  </div>
                )}
                {user?.isAdmin && (
                  <span
                    title="Verified Administrator"
                    className="absolute -bottom-1.5 -right-1.5 p-1 bg-primary-light text-white rounded-lg shadow-sm"
                  >
                    <ShieldCheck size={13} />
                  </span>
                )}
              </div>

              <div>
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="text-xl sm:text-2xl font-extrabold tracking-tight">
                    {greeting.title},{" "}
                    <span className="text-primary-light dark:text-primary-dark">
                      {user?.name ? user.name.split(" ")[0] : "Foodie"}
                    </span>
                  </span>

                  <div className={`p-1.5 rounded-lg bg-neutral-100 dark:bg-neutral-800 ${greeting.iconColor}`}>
                    <GreetingIcon size={17} />
                  </div>

                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-primary-light/10 text-primary-light dark:bg-primary-dark/15 dark:text-primary-dark">
                    <BadgeCheck size={12} />
                    <span>
                      {user?.isAdmin
                        ? "Admin Partner"
                        : orders.length >= 5
                        ? "Gold Foodie"
                        : "Foodie Member"}
                    </span>
                  </span>
                </div>

                <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 mt-1 max-w-xl">
                  {greeting.subtitle}
                </p>

                {/* Delivery Address Status Pill */}
                <div className="mt-2.5 flex items-center gap-2 text-xs text-neutral-500 dark:text-neutral-400">
                  <MapPin size={13} className="text-primary-light shrink-0" />
                  <span className="truncate max-w-[280px] sm:max-w-md">
                    {user?.address?.street || user?.address?.roomNumber
                      ? `${user.address.street || user.address.roomNumber}, ${
                          user.address.city || ""
                        }`
                      : "No default delivery address saved"}
                  </span>
                  <Link
                    to="/profile"
                    className="text-primary-light dark:text-primary-dark hover:underline font-medium text-[11px] shrink-0"
                  >
                    {user?.address?.street ? "Change" : "Add Address"}
                  </Link>
                </div>
              </div>
            </div>

            {/* Right: Quick Action Buttons */}
            <div className="flex items-center gap-3 self-stretch sm:self-auto shrink-0">
              <Link
                to="/menu"
                className="flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-primary-light to-amber-500 hover:from-primary-dark hover:to-amber-600 text-white font-semibold text-xs sm:text-sm shadow-md shadow-primary-light/20 active:scale-[0.98] transition-all cursor-pointer"
              >
                <BookOpen size={15} />
                <span>Explore Menu</span>
              </Link>

              <Link
                to="/profile"
                className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border text-xs sm:text-sm font-semibold transition-all cursor-pointer ${
                  isDark
                    ? "bg-neutral-800/80 hover:bg-neutral-800 border-neutral-700 text-neutral-200"
                    : "bg-neutral-50 hover:bg-neutral-100 border-neutral-200 text-neutral-700"
                }`}
              >
                <User size={15} />
                <span>Profile</span>
              </Link>
            </div>
          </div>

          {/* Incomplete profile nudge (soft, polite, non-intrusive) */}
          {!user?.address?.mobileNumber && (
            <div className="mt-5 pt-4 border-t border-neutral-100 dark:border-neutral-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs bg-amber-500/8 dark:bg-amber-500/10 border-l-3 border-amber-500 rounded-r-xl p-3 text-amber-800 dark:text-amber-200">
              <div className="flex items-center gap-2">
                <AlertCircle size={15} className="text-amber-500 shrink-0" />
                <span>
                  Add your contact number and delivery address for faster checkout dispatch.
                </span>
              </div>
              <Link
                to="/profile"
                className="font-bold underline text-primary-light dark:text-primary-dark whitespace-nowrap self-end sm:self-auto"
              >
                Complete profile &rarr;
              </Link>
            </div>
          )}
        </section>

        {/* ================= 2. ACTIVE ORDER LIVE TRACKER ================= */}
        {latestActiveOrder && (
          <motion.section
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className={`rounded-3xl border p-5 sm:p-6 transition-all relative overflow-hidden ${
              isDark
                ? "bg-gradient-to-br from-neutral-900 to-[#161619] border-primary-light/30 shadow-lg shadow-black/40"
                : "bg-gradient-to-br from-white to-orange-50/40 border-primary-light/30 shadow-md shadow-primary-light/5"
            }`}
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-neutral-200/60 dark:border-neutral-800">
              <div className="flex items-center gap-3">
                <span className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary-light opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-primary-light"></span>
                </span>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-primary-light">
                      Live Delivery in Progress
                    </span>
                    <span className="text-xs text-neutral-400">
                      &bull; #{latestActiveOrder._id.slice(-6).toUpperCase()}
                    </span>
                  </div>
                  <h3 className="text-lg font-bold text-neutral-900 dark:text-white mt-0.5 flex items-center gap-2">
                    {latestActiveOrder.orderStatus === "Confirmed" && (
                      <>
                        <ReceiptText size={18} className="text-blue-500 shrink-0" />
                        <span>Order confirmed &mdash; Ticket sent to the kitchen</span>
                      </>
                    )}
                    {latestActiveOrder.orderStatus === "Preparing" && (
                      <>
                        <Flame size={18} className="text-amber-500 shrink-0" />
                        <span>Kitchen is cooking and packing your meal</span>
                      </>
                    )}
                    {latestActiveOrder.orderStatus === "Out for Delivery" && (
                      <>
                        <Truck size={18} className="text-indigo-500 shrink-0" />
                        <span>Delivery partner is en route to your location</span>
                      </>
                    )}
                  </h3>
                </div>
              </div>

              <Link
                to={`/track-order/${latestActiveOrder._id}`}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-primary-light hover:bg-primary-dark text-white text-xs sm:text-sm font-semibold shadow-sm transition-all self-start md:self-auto cursor-pointer"
              >
                <Navigation size={14} />
                <span>Track Live Delivery</span>
                <ChevronRight size={14} />
              </Link>
            </div>

            {/* Stepper Progress Bar */}
            <div className="pt-4 grid grid-cols-3 gap-2 text-center text-xs">
              {[
                { label: "Order Confirmed", icon: ReceiptText },
                { label: "Kitchen Cooking", icon: Flame },
                { label: "Out for Delivery", icon: Truck },
              ].map((step, idx) => {
                const stepKey = step.label.includes("Cooking")
                  ? "Preparing"
                  : step.label.includes("Delivery")
                  ? "Out for Delivery"
                  : "Confirmed";

                const isCurrent = latestActiveOrder.orderStatus === stepKey;
                const isPassed =
                  stepKey === "Confirmed" ||
                  (stepKey === "Preparing" &&
                    (latestActiveOrder.orderStatus === "Preparing" ||
                      latestActiveOrder.orderStatus === "Out for Delivery")) ||
                  (stepKey === "Out for Delivery" &&
                    latestActiveOrder.orderStatus === "Out for Delivery");

                const Icon = step.icon;

                return (
                  <div key={idx} className="flex flex-col items-center">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center mb-1.5 transition-all ${
                        isCurrent
                          ? "bg-primary-light text-white ring-4 ring-primary-light/20 shadow-sm"
                          : isPassed
                          ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                          : "bg-neutral-100 dark:bg-neutral-800 text-neutral-400"
                      }`}
                    >
                      <Icon size={16} />
                    </div>
                    <span
                      className={`text-[11px] font-medium leading-tight ${
                        isCurrent
                          ? "font-bold text-primary-light dark:text-primary-dark"
                          : isPassed
                          ? "text-neutral-800 dark:text-neutral-200"
                          : "text-neutral-400"
                      }`}
                    >
                      {step.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </motion.section>
        )}

        {/* ================= 3. FOODIE REWARDS & STATS STRIP ================= */}
        <section className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
          {/* Active Deliveries */}
          <Link
            to="/orders"
            className={`p-4 sm:p-5 rounded-2xl border transition-all duration-200 group hover:-translate-y-0.5 ${
              isDark
                ? "bg-[#161619] border-neutral-800 hover:border-neutral-700"
                : "bg-white border-neutral-200/90 hover:border-neutral-300 shadow-xs"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
                Active Deliveries
              </span>
              <div className="w-8 h-8 rounded-lg bg-indigo-500/10 text-indigo-500 flex items-center justify-center">
                <Navigation size={16} />
              </div>
            </div>
            <div className="mt-3 text-2xl font-bold text-neutral-900 dark:text-white">
              {activeOrders.length}
            </div>
            <p className="text-[11px] text-neutral-400 mt-0.5">
              {activeOrders.length > 0 ? "Dispatches en route" : "No orders in transit"}
            </p>
          </Link>

          {/* YumPoints Currency */}
          <div
            className={`p-4 sm:p-5 rounded-2xl border transition-all duration-200 ${
              isDark
                ? "bg-[#161619] border-neutral-800"
                : "bg-white border-neutral-200/90 shadow-xs"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
                YumPoints Balance
              </span>
              <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-500 flex items-center justify-center">
                <Coins size={16} />
              </div>
            </div>
            <div className="mt-3 text-2xl font-bold text-amber-500">
              {yumPoints}
              <span className="text-xs font-normal text-neutral-400 ml-1">pts</span>
            </div>
            <p className="text-[11px] text-neutral-400 mt-0.5">
              50 pts credited per fulfilled order
            </p>
          </div>

          {/* Cart Status */}
          <Link
            to="/cart"
            className={`p-4 sm:p-5 rounded-2xl border transition-all duration-200 group hover:-translate-y-0.5 ${
              isDark
                ? "bg-[#161619] border-neutral-800 hover:border-neutral-700"
                : "bg-white border-neutral-200/90 hover:border-neutral-300 shadow-xs"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
                Active Cart
              </span>
              <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-blue-500 flex items-center justify-center">
                <ShoppingBag size={16} />
              </div>
            </div>
            <div className="mt-3 text-2xl font-bold text-neutral-900 dark:text-white">
              {cartItems?.length || 0}
              <span className="text-xs font-normal text-neutral-400 ml-1">items</span>
            </div>
            <p className="text-[11px] text-primary-light dark:text-primary-dark mt-0.5 font-medium group-hover:underline">
              {cartItems?.length > 0 ? "Review & checkout \u2192" : "Your cart is empty"}
            </p>
          </Link>

          {/* Saved Wishlist */}
          <Link
            to="/wishlist"
            className={`p-4 sm:p-5 rounded-2xl border transition-all duration-200 group hover:-translate-y-0.5 ${
              isDark
                ? "bg-[#161619] border-neutral-800 hover:border-neutral-700"
                : "bg-white border-neutral-200/90 hover:border-neutral-300 shadow-xs"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
                Saved Favorites
              </span>
              <div className="w-8 h-8 rounded-lg bg-rose-500/10 text-rose-500 flex items-center justify-center">
                <Heart size={16} />
              </div>
            </div>
            <div className="mt-3 text-2xl font-bold text-neutral-900 dark:text-white">
              {wishlistCount}
              <span className="text-xs font-normal text-neutral-400 ml-1">dishes</span>
            </div>
            <p className="text-[11px] text-neutral-400 mt-0.5">
              Saved for quick cravings
            </p>
          </Link>
        </section>

        {/* ================= 4. ORDER AGAIN (RELATABLE FOOD ICONS) ================= */}
        {favoriteDishes.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-3.5">
              <div>
                <h2 className="text-base sm:text-lg font-bold text-neutral-900 dark:text-white">
                  Order Again
                </h2>
                <p className="text-xs text-neutral-500 dark:text-neutral-400">
                  Your past favorites, ready to add in a single tap
                </p>
              </div>
              <Link
                to="/menu"
                className="text-xs font-semibold text-primary-light dark:text-primary-dark hover:underline flex items-center gap-1"
              >
                <span>Full Menu</span>
                <ChevronRight size={13} />
              </Link>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 sm:gap-4">
              {favoriteDishes.map((dish) => {
                const FallbackIcon = getRelatableFoodIcon(dish.name, dish.category);

                return (
                  <div
                    key={dish._id}
                    className={`p-3 rounded-2xl border flex flex-col justify-between transition-all duration-200 group hover:border-primary-light/40 hover:-translate-y-0.5 ${
                      isDark
                        ? "bg-[#161619] border-neutral-800"
                        : "bg-white border-neutral-200/90 shadow-xs"
                    }`}
                  >
                    <div className="relative w-full aspect-square rounded-xl overflow-hidden bg-neutral-100 dark:bg-neutral-800 mb-2.5 flex items-center justify-center">
                      {dish.image ? (
                        <img
                          src={dish.image}
                          alt={dish.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          loading="lazy"
                        />
                      ) : (
                        <div className="p-3 text-neutral-400 dark:text-neutral-500">
                          <FallbackIcon size={26} />
                        </div>
                      )}
                    </div>

                    <div>
                      <h4 className="text-xs font-bold text-neutral-900 dark:text-white line-clamp-1">
                        {dish.name}
                      </h4>
                      <p className="text-xs font-semibold text-primary-light dark:text-primary-dark mt-0.5">
                        &#8377;{dish.price}
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleQuickReorder(dish)}
                      disabled={addingId === dish._id}
                      className="mt-2.5 w-full inline-flex items-center justify-center gap-1 py-1.5 px-2 rounded-lg text-xs font-semibold bg-neutral-100 hover:bg-primary-light hover:text-white dark:bg-neutral-800 dark:hover:bg-primary-light dark:text-neutral-200 transition-colors cursor-pointer disabled:opacity-50"
                    >
                      {addingId === dish._id ? (
                        <RotateCw size={12} className="animate-spin" />
                      ) : (
                        <Plus size={13} />
                      )}
                      <span>{addingId === dish._id ? "Adding..." : "Add"}</span>
                    </button>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        {/* ================= 5. RECENT ORDERS WITH DISH THUMBNAILS ================= */}
        <section>
          <div className="flex items-center justify-between mb-3.5">
            <div>
              <h2 className="text-base sm:text-lg font-bold text-neutral-900 dark:text-white">
                Recent Orders
              </h2>
              <p className="text-xs text-neutral-500 dark:text-neutral-400">
                Track status and review your meal history
              </p>
            </div>

            {orders.length > 0 && (
              <Link
                to="/orders"
                className="text-xs font-semibold text-primary-light dark:text-primary-dark hover:underline flex items-center gap-1"
              >
                <span>View all ({orders.length})</span>
                <ChevronRight size={14} />
              </Link>
            )}
          </div>

          {loading ? (
            /* Skeleton Loading State */
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[1, 2].map((n) => (
                <div
                  key={n}
                  className={`p-5 rounded-2xl border animate-pulse ${
                    isDark ? "bg-[#161619] border-neutral-800" : "bg-white border-neutral-200"
                  }`}
                >
                  <div className="h-4 bg-neutral-200 dark:bg-neutral-800 rounded w-1/3 mb-4" />
                  <div className="h-10 bg-neutral-200 dark:bg-neutral-800 rounded mb-4" />
                  <div className="h-4 bg-neutral-200 dark:bg-neutral-800 rounded w-1/2" />
                </div>
              ))}
            </div>
          ) : orders.length === 0 ? (
            /* Friendly, inviting empty state without emojis */
            <div
              className={`p-8 sm:p-12 text-center rounded-3xl border ${
                isDark
                  ? "bg-[#161619] border-neutral-800 text-neutral-300"
                  : "bg-white border-neutral-200/90 text-neutral-700 shadow-xs"
              }`}
            >
              <div className="w-14 h-14 mx-auto rounded-2xl bg-orange-500/10 text-primary-light flex items-center justify-center mb-3.5">
                <BookOpen size={24} />
              </div>
              <h3 className="font-bold text-base text-neutral-900 dark:text-white">
                No orders placed yet
              </h3>
              <p className="text-xs sm:text-sm text-neutral-500 dark:text-neutral-400 mt-1 max-w-sm mx-auto">
                Explore our chef-curated pizzas, biryanis, rolls, and beverages to place your first order.
              </p>
              <Link
                to="/menu"
                className="mt-5 inline-flex items-center gap-2 px-6 py-2.5 rounded-xl text-xs sm:text-sm font-semibold bg-gradient-to-r from-primary-light to-amber-500 text-white hover:opacity-95 shadow-md shadow-primary-light/20 transition-all cursor-pointer"
              >
                <span>Browse Menu</span>
                <ArrowRight size={14} />
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {orders.slice(0, 4).map((order) => {
                const statusMeta =
                  STATUS_CONFIG[order.orderStatus] || STATUS_CONFIG["Confirmed"];
                const StatusIcon = statusMeta.icon;

                return (
                  <div
                    key={order._id}
                    className={`p-5 rounded-2xl border transition-all duration-200 flex flex-col justify-between gap-4 hover:border-neutral-300 dark:hover:border-neutral-700 ${
                      isDark
                        ? "bg-[#161619] border-neutral-800"
                        : "bg-white border-neutral-200/90 shadow-xs"
                    }`}
                  >
                    {/* Header: Date + Status Badge */}
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <span className="text-xs font-bold text-neutral-900 dark:text-white">
                          Order #{order._id.slice(-6).toUpperCase()}
                        </span>
                        <p className="text-[11px] text-neutral-500 dark:text-neutral-400 mt-0.5 flex items-center gap-1.5">
                          <Calendar size={11} />
                          <span>{formatOrderDate(order.createdAt)}</span>
                        </p>
                      </div>

                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-semibold border ${statusMeta.bg}`}
                      >
                        <StatusIcon size={12} />
                        <span>{order.orderStatus || statusMeta.label}</span>
                      </span>
                    </div>

                    {/* Middle: Dish visual thumbnails & item breakdown */}
                    <div className="flex items-center gap-3">
                      <div className="flex -space-x-2 overflow-hidden shrink-0">
                        {(order.items || []).slice(0, 3).map((item, idx) => {
                          const ItemIcon = getRelatableFoodIcon(item.name);

                          return (
                            <div
                              key={idx}
                              className="inline-block w-10 h-10 rounded-xl ring-2 ring-white dark:ring-[#161619] bg-neutral-100 dark:bg-neutral-800 overflow-hidden shrink-0 flex items-center justify-center"
                            >
                              {item.foodId?.image ? (
                                <img
                                  src={item.foodId.image}
                                  alt={item.name}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="text-neutral-400 p-1.5">
                                  <ItemIcon size={16} />
                                </div>
                              )}
                            </div>
                          );
                        })}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-medium text-neutral-800 dark:text-neutral-200 truncate">
                          {(order.items || []).map((i) => `${i.quantity}x ${i.name}`).join(", ")}
                        </p>
                        <p className="text-[11px] text-neutral-400 mt-0.5">
                          {order.items?.length || 0}{" "}
                          {order.items?.length === 1 ? "dish" : "dishes"} &bull;{" "}
                          {order.paymentStatus === "Paid" ? "Paid online" : "Payment pending"}
                        </p>
                      </div>
                    </div>

                    {/* Footer: Price + Direct Tracking Button */}
                    <div className="pt-3 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between">
                      <div>
                        <span className="text-[10px] uppercase font-bold text-neutral-400 block tracking-wider">
                          Total Amount
                        </span>
                        <span className="text-base font-bold text-primary-light dark:text-primary-dark">
                          &#8377;{Number(order.totalAmount).toLocaleString("en-IN")}
                        </span>
                      </div>

                      <div className="flex items-center gap-2">
                        {order.orderStatus !== "Delivered" &&
                        order.orderStatus !== "Cancelled" ? (
                          <Link
                            to={`/track-order/${order._id}`}
                            className="px-3.5 py-1.5 rounded-xl bg-primary-light hover:bg-primary-dark text-white text-xs font-semibold shadow-xs transition-colors flex items-center gap-1.5 cursor-pointer"
                          >
                            <Navigation size={13} />
                            <span>Track</span>
                          </Link>
                        ) : (
                          <Link
                            to="/orders"
                            className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                              isDark
                                ? "bg-neutral-800 hover:bg-neutral-700 border-neutral-700 text-neutral-300"
                                : "bg-neutral-50 hover:bg-neutral-100 border-neutral-200 text-neutral-700"
                            }`}
                          >
                            Details
                          </Link>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* ================= 6. QUICK SERVICES & ESSENTIALS ================= */}
        <section>
          <h2 className="text-base sm:text-lg font-bold text-neutral-900 dark:text-white mb-3.5">
            Quick Services
          </h2>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
            {[
              {
                title: "Browse Menu",
                desc: "Explore pizzas, rolls & burgers",
                icon: BookOpen,
                to: "/menu",
                accent: "text-orange-500 bg-orange-500/10",
              },
              {
                title: "Reserve a Table",
                desc: "Book a pleasant dine-in table",
                icon: CalendarDays,
                to: "/book-table",
                accent: "text-amber-500 bg-amber-500/10",
              },
              {
                title: "Order Receipts",
                desc: "Review past invoices & meals",
                icon: History,
                to: "/orders",
                accent: "text-emerald-500 bg-emerald-500/10",
              },
              {
                title: "Saved Wishlist",
                desc: `${wishlistCount} dishes saved`,
                icon: Heart,
                to: "/wishlist",
                accent: "text-rose-500 bg-rose-500/10",
              },
              ...(user?.isAdmin
                ? [
                    {
                      title: "Food Catalog",
                      desc: "Menu items & inventory control",
                      icon: Utensils,
                      to: "/food-management",
                      accent: "text-purple-500 bg-purple-500/10",
                    },
                    {
                      title: "Admin Dashboard",
                      desc: "Operational admin metrics",
                      icon: ShieldCheck,
                      to: "/admin-dashboard",
                      accent: "text-indigo-500 bg-indigo-500/10",
                    },
                  ]
                : []),
            ].map((service, idx) => {
              const Icon = service.icon;
              return (
                <Link
                  key={idx}
                  to={service.to}
                  className={`p-4 rounded-2xl border transition-all duration-200 group hover:-translate-y-0.5 hover:border-primary-light/40 ${
                    isDark
                      ? "bg-[#161619] border-neutral-800"
                      : "bg-white border-neutral-200/90 shadow-xs"
                  }`}
                >
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 transition-transform group-hover:scale-105 ${service.accent}`}
                  >
                    <Icon size={19} />
                  </div>
                  <h4 className="font-bold text-sm text-neutral-900 dark:text-white group-hover:text-primary-light dark:group-hover:text-primary-dark transition-colors">
                    {service.title}
                  </h4>
                  <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-0.5 line-clamp-1">
                    {service.desc}
                  </p>
                </Link>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
};

export default Dashboard;
