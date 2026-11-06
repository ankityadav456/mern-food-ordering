import React from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate, Link } from "react-router-dom";
import {
  Utensils,
  Users,
  ClipboardList,
  ShieldAlert,
  ArrowRight,
  ShieldCheck,
  ChevronRight,
  Store,
} from "lucide-react";
import { motion } from "framer-motion";
import { useTheme } from "../context/ThemeContext";

export default function AdminDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { theme } = useTheme();
  const isDark = theme === "dark";

  if (!user?.isAdmin) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] px-4 text-center">
        <div className="w-16 h-16 rounded-2xl bg-rose-500/10 text-rose-500 flex items-center justify-center mb-4">
          <ShieldAlert size={36} />
        </div>
        <h2 className="text-2xl font-bold text-neutral-900 dark:text-white">
          Admin Access Required
        </h2>
        <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-2 max-w-sm">
          You need verified administrator credentials to view this portal.
        </p>
        <Link
          to="/dashboard"
          className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-primary-light hover:bg-primary-dark text-white text-xs font-semibold shadow-sm transition-all"
        >
          <span>Return to User Dashboard</span>
          <ArrowRight size={14} />
        </Link>
      </div>
    );
  }

  const managementSections = [
    {
      title: "Menu & Food Catalog",
      description:
        "Create new dishes, modify prices, update categories, and manage live availability.",
      icon: Utensils,
      path: "/food-management",
      badge: "Menu Control",
      accent: "text-orange-500 bg-orange-500/10 border-orange-500/20",
    },
    {
      title: "User Management",
      description:
        "Manage registered foodies, toggle administrative roles, and inspect active customer profiles.",
      icon: Users,
      path: "/users",
      badge: "Access & Roles",
      accent: "text-blue-500 bg-blue-500/10 border-blue-500/20",
    },
    {
      title: "Order Fulfillment",
      description:
        "Review customer orders, track payment statuses, and monitor kitchen dispatch workflows.",
      icon: ClipboardList,
      path: "/orders",
      badge: "Live Orders",
      accent: "text-emerald-500 bg-emerald-500/10 border-emerald-500/20",
    },
  ];

  return (
    <div
      className={`min-h-screen pb-20 pt-4 px-4 sm:px-6 lg:px-8 transition-colors ${
        isDark ? "bg-[#0f0f11] text-neutral-100" : "bg-[#f8f9fa] text-neutral-900"
      }`}
    >
      <div className="max-w-6xl mx-auto space-y-6 sm:space-y-8">
        {/* Header Breadcrumb & Status */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-neutral-200 dark:border-neutral-800">
          <div>
            <div className="flex items-center gap-2 text-xs font-medium text-neutral-500 dark:text-neutral-400 mb-1">
              <Link to="/dashboard" className="hover:text-primary-light transition">
                Dashboard
              </Link>
              <span>/</span>
              <span className="text-neutral-900 dark:text-white font-semibold">
                Admin Console
              </span>
            </div>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                Administration Console
              </h1>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/20">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>Active Admin Session</span>
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              to="/menu"
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-semibold bg-neutral-100 hover:bg-neutral-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-neutral-800 dark:text-neutral-200 transition-colors"
            >
              <Store size={14} />
              <span>Customer Storefront</span>
            </Link>
          </div>
        </div>

        {/* Management Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {managementSections.map((sec, idx) => {
            const Icon = sec.icon;
            return (
              <motion.div
                key={idx}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.08, duration: 0.35 }}
                onClick={() => navigate(sec.path)}
                className={`p-6 rounded-3xl border flex flex-col justify-between transition-all duration-200 cursor-pointer group hover:-translate-y-1 hover:shadow-lg hover:border-primary-light/40 ${
                  isDark
                    ? "bg-[#161619] border-neutral-800"
                    : "bg-white border-neutral-200/90 shadow-xs"
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-5">
                    <div
                      className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-105 ${sec.accent}`}
                    >
                      <Icon size={24} />
                    </div>
                    <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-neutral-100 dark:bg-neutral-800 text-neutral-500 dark:text-neutral-400">
                      {sec.badge}
                    </span>
                  </div>

                  <h3 className="text-base font-bold text-neutral-900 dark:text-white group-hover:text-primary-light dark:group-hover:text-primary-dark transition-colors">
                    {sec.title}
                  </h3>

                  <p className="text-xs text-neutral-500 dark:text-neutral-400 mt-2 leading-relaxed">
                    {sec.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-neutral-100 dark:border-neutral-800 flex items-center justify-between text-xs font-semibold text-primary-light dark:text-primary-dark">
                  <span>Open workspace</span>
                  <ChevronRight
                    size={15}
                    className="group-hover:translate-x-1 transition-transform"
                  />
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Operational Security & System State */}
        <div
          className={`p-5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs ${
            isDark
              ? "bg-[#161619] border-neutral-800 text-neutral-400"
              : "bg-white border-neutral-200/90 text-neutral-600 shadow-xs"
          }`}
        >
          <div className="flex items-center gap-2.5">
            <ShieldCheck size={16} className="text-emerald-500 shrink-0" />
            <span>
              All administrative actions are logged with authenticated session token &bull; Yumigo Cloud
            </span>
          </div>
          <span className="text-[11px] text-neutral-400">
            Signed in as <strong className="text-neutral-800 dark:text-neutral-200">{user?.email}</strong>
          </span>
        </div>
      </div>
    </div>
  );
}
