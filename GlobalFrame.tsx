import React, { useState } from "react";
import { useApp } from "../../adapters/controllers/AppContext";
import { UserRole } from "../../core/entities/User";
import { ClientStorefront } from "./ClientStorefront";
import { SellerDashboard } from "./SellerDashboard";
import { SalesPortal } from "./SalesPortal";
import { DeliveryTracker } from "./DeliveryTracker";
import { CartDrawer } from "./CartDrawer";
import {
  Users,
  ShieldCheck,
  ShoppingCart,
  TrendingUp,
  PackageCheck,
  Truck,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  XSquare,
  Sparkles
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export const GlobalFrame: React.FC = () => {
  const {
    currentUser,
    simulatedUsers,
    switchRole,
    cart,
    error,
    success,
    clearAlerts,
    activeDelivery,
  } = useApp();

  const [activeTab, setActiveTab] = useState<"catalog" | "tracker">("catalog");
  const [showCart, setShowCart] = useState(false);

  const cartCount = cart.items.reduce((sum, it) => sum + it.quantity, 0);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 border-8 border-slate-200 flex flex-col font-sans">
      {/* Top Security & Simulation Rail */}
      <div className="bg-slate-900 border-b border-slate-800 text-white/90 text-xs py-2.5 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-3 font-mono">
          <div className="flex items-center gap-2 text-[10px] text-slate-300 uppercase tracking-widest font-bold">
            <span className="inline-block w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse border border-emerald-400" />
            SECURE REPOSITORY CONTEXT ACTIVE • CLIENT ENCRYPTION ENFORCED
          </div>

          <div className="flex items-center gap-3">
            <span className="text-[10px] uppercase font-bold text-slate-450 flex items-center gap-1 tracking-widest text-slate-400">
              <Users className="w-3.5 h-3.5 text-slate-400" />
              Switch Target Role:
            </span>
            <div className="flex gap-1.5">
              {simulatedUsers.map((user) => (
                <button
                  key={user.role}
                  id={`role-switch-${user.role}`}
                  onClick={() => switchRole(user.role)}
                  className={`px-3 py-1 rounded-sm text-[10px] uppercase font-bold transition-all cursor-pointer ${
                    currentUser?.role === user.role
                      ? "bg-slate-100 text-slate-950 font-bold border border-slate-200"
                      : "bg-slate-800 text-slate-300 border border-transparent hover:border-slate-700"
                  }`}
                >
                  {user.role === "seller" ? "Seller" : user.role === "sales" ? "Sales Agent" : "Client"}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Main Elegant Header */}
      <header className="bg-white border-b border-slate-200 shadow-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 h-16 flex justify-between items-center">
          <div className="flex items-center gap-6">
            <div className="w-8 h-8 bg-slate-900 rounded-lg flex items-center justify-center shrink-0">
              <div className="w-3 h-3 bg-white rotate-45"></div>
            </div>
            <div className="flex flex-col">
              <h1 className="text-sm font-bold tracking-tight uppercase text-slate-950">
                Nexus.Architecture
              </h1>
              <p className="text-[9px] text-slate-400 font-mono tracking-wider">
                SALES & DELIVERY HUB
              </p>
            </div>

            {/* Navigation Controls */}
            <nav className="hidden md:flex gap-6 ml-8">
              <button
                id="header-nav-shop"
                onClick={() => setActiveTab("catalog")}
                className={`text-xs font-semibold tracking-wide cursor-pointer transition-colors select-none pb-1 border-b-2 ${
                  activeTab === "catalog"
                    ? "text-slate-900 border-slate-900"
                    : "text-slate-400 hover:text-slate-600 border-transparent bg-transparent"
                }`}
              >
                {currentUser?.role === "seller" ? "INVENTORY & ANALYTICS" : currentUser?.role === "sales" ? "COORDINATED PORT" : "PRODUCT CATALOG"}
              </button>

              <button
                id="header-nav-tracker"
                onClick={() => setActiveTab("tracker")}
                className={`text-xs font-semibold tracking-wide cursor-pointer transition-colors select-none pb-1 border-b-2 flex items-center gap-1.5 ${
                  activeTab === "tracker"
                    ? "text-slate-900 border-slate-900"
                    : "text-slate-400 hover:text-slate-600 border-transparent bg-transparent"
                }`}
              >
                DELIVERY TRACKER
                {activeDelivery && activeDelivery.status !== "delivered" && (
                  <span className="w-1.5 h-1.5 rounded-full bg-blue-500 animate-pulse" />
                )}
              </button>
            </nav>
          </div>

          <div className="flex items-center gap-4">
            {/* Fallback buttons for narrow screens */}
            <nav className="flex md:hidden gap-3 mr-2 bg-transparent">
              <button
                onClick={() => setActiveTab("catalog")}
                className={`text-[10px] font-bold tracking-widest uppercase py-1 ${activeTab === 'catalog' ? 'text-slate-900 border-b border-slate-900' : 'text-slate-400'}`}
              >
                CATALOG
              </button>
              <button
                onClick={() => setActiveTab("tracker")}
                className={`text-[10px] font-bold tracking-widest uppercase py-1 ${activeTab === 'tracker' ? 'text-slate-900 border-b border-slate-900' : 'text-slate-400'}`}
              >
                INFO
              </button>
            </nav>

            {/* Shopping Cart Trigger icon - only relevant directly for clients */}
            {currentUser?.role === "client" && (
              <button
                id="trigger-cart-drawer"
                onClick={() => setShowCart(true)}
                className="relative p-2.5 bg-slate-50 border border-slate-200/80 hover:bg-slate-100 rounded-lg text-slate-700 transition-all cursor-pointer flex items-center shadow-xs"
              >
                <ShoppingCart className="w-4 h-4 text-slate-905" />
                {cartCount > 0 && (
                  <span className="absolute -top-1.5 -right-1.5 bg-slate-900 text-white font-mono font-bold text-[10px] w-5 h-5 rounded-full flex items-center justify-center border-2 border-white animate-scale-in">
                    {cartCount}
                  </span>
                )}
              </button>
            )}

            <div className="flex items-center gap-3">
              <div className="hidden sm:flex flex-col items-end">
                <span className="text-[10px] font-mono text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">ENCRYPTED SESSION</span>
                <span className="text-[9px] font-mono text-slate-400">AUTH_TOKEN: 0x9f2a..c81</span>
              </div>
              <div className="w-10 h-10 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-xs font-bold text-slate-900 select-none">
                {currentUser?.fullName.split(" ").map(n => n[0]).join("").slice(0, 2).toUpperCase() || "JD"}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Security Alert Flashes */}
      <AnimatePresence>
        {(error || success) && (
          <div className="max-w-7xl mx-auto px-4 sm:px-6 w-full mt-6">
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              id="global-alert"
              className={`p-4 rounded-xl border flex items-start gap-3 justify-between ${
                error
                  ? "bg-red-50 text-red-800 border-red-100"
                  : "bg-emerald-50 text-emerald-800 border-emerald-100"
              }`}
            >
              <div className="flex gap-2.5 items-start">
                <div className="mt-0.5 shrink-0">
                  {error ? (
                    <AlertCircle className="w-5 h-5 text-red-600" />
                  ) : (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600" />
                  )}
                </div>
                <div>
                  <span className="text-[10px] font-mono uppercase font-bold tracking-wider opacity-60">
                    {error ? "Application Exception Locked" : "Security Gateway Message"}
                  </span>
                  <p className="text-xs font-medium font-sans mt-0.5">{error || success}</p>
                </div>
              </div>
              <button
                id="alert-close-btn"
                onClick={clearAlerts}
                className="p-1 hover:bg-black/5 rounded-lg text-slate-500 cursor-pointer"
              >
                <XSquare className="w-4 h-4" />
              </button>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Render Dynamic Content Views */}
      <main className="flex-1 max-w-7xl mx-auto px-4 sm:px-6 py-8 w-full">
        {activeTab === "tracker" ? (
          <DeliveryTracker />
        ) : currentUser?.role === "seller" ? (
          <SellerDashboard />
        ) : currentUser?.role === "sales" ? (
          <SalesPortal />
        ) : (
          <ClientStorefront />
        )}
      </main>

      {/* Sliding Client Shopping Cart slide-out panel drawer */}
      <AnimatePresence>
        {showCart && (
          <div className="fixed inset-0 z-50 overflow-hidden">
            <div className="absolute inset-0 bg-slate-950/40 backdrop-blur-xs transition-opacity" onClick={() => setShowCart(false)} />
            <div className="fixed inset-y-0 right-0 max-w-full flex">
              <motion.div
                initial={{ x: "100%" }}
                animate={{ x: 0 }}
                exit={{ x: "100%" }}
                transition={{ type: "spring", damping: 25, stiffness: 200 }}
                className="w-screen max-w-md h-full"
              >
                <CartDrawer onClose={() => setShowCart(false)} />
              </motion.div>
            </div>
          </div>
        )}
      </AnimatePresence>

      {/* Global Regulatory Footer */}
      <footer className="h-10 bg-white border-t border-slate-205 flex items-center px-8 justify-between text-[10px] font-mono text-slate-400 mt-auto">
        <div className="flex gap-6">
          <span>NODE_ENV: <span className="text-slate-900 uppercase">Production</span></span>
          <span>LATENCY: <span className="text-slate-900">14ms</span></span>
          <span>CLUSTER: <span className="text-slate-900">US-EAST-1</span></span>
        </div>
        <div className="flex gap-6">
          <span>COMPLIANCE: <span className="text-emerald-600">SECURE_VALIDATED</span></span>
          <span>VERCEL_DEPLOY: <span className="text-slate-900">SUCCESS</span></span>
        </div>
      </footer>
    </div>
  );
};
