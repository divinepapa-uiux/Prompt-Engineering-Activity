import React, { useState } from "react";
import { useApp } from "../../adapters/controllers/AppContext";
import { CartDomain } from "../../core/entities/Cart";
import { Trash2, CreditCard, Landmark, Mail, Plus, Minus, X, CheckSquare } from "lucide-react";
import { motion } from "motion/react";

interface CartDrawerProps {
  onClose: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({ onClose }) => {
  const {
    cart,
    updateCartQuantity,
    removeFromCart,
    checkout,
    currentUser,
  } = useApp();

  const [billingAddress, setBillingAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"credit_card" | "digital_wallet" | "invoice">("credit_card");
  const [paymentDetails, setPaymentDetails] = useState("");
  const [isCheckingOut, setIsCheckingOut] = useState(false);

  const subtotal = CartDomain.getSubtotal(cart);
  const tax = CartDomain.getTax(cart);
  const shipping = CartDomain.getShippingFee(cart);
  const total = CartDomain.getTotal(cart);

  const handleCheckoutProcess = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsCheckingOut(true);

    try {
      // Execute security-compliant checkout Controller
      const success = await checkout(
        billingAddress,
        paymentMethod,
        paymentDetails,
        currentUser?.role === "sales" ? currentUser.id : undefined
      );

      if (success) {
        setBillingAddress("");
        setPaymentDetails("");
        onClose();
      }
    } finally {
      setIsCheckingOut(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-white max-w-md w-full border-l border-slate-200 shadow-2xl relative z-50">
      {/* Header */}
      <div className="p-6 border-b border-slate-200 flex items-center justify-between">
        <div>
          <p className="text-xs font-mono text-slate-400 mb-1">TRANSACTION CHECKLIST</p>
          <h3 className="text-base font-bold uppercase text-slate-950 tracking-tight flex items-center gap-2">
            Selected Commodities
            <span className="text-[10px] font-mono px-2 py-0.5 rounded-md bg-slate-900 text-white">
              {cart.items.reduce((sum, item) => sum + item.quantity, 0)}
            </span>
          </h3>
          <p className="text-xs text-slate-500 mt-0.5">Verify stocks prior to transaction release.</p>
        </div>
        <button
          id="close-drawer-btn"
          onClick={onClose}
          className="p-1.5 hover:bg-slate-50 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer transition-all"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Cart Items List */}
      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {cart.items.length === 0 ? (
          <div className="text-center py-24 flex flex-col items-center">
            <div className="w-16 h-16 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-400 mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="8" cy="21" r="1"/><circle cx="19" cy="21" r="1"/><path d="M2.05 2.05h2l2.66 12.42a2 2 0 0 0 2 1.58h9.78a2 2 0 0 0 1.95-1.57l1.65-7.43H5.12"/></svg>
            </div>
            <p className="text-[13px] font-bold text-slate-950 font-sans">Your shopping trolley is empty.</p>
            <p className="text-xs text-slate-500 font-sans mt-1">Allocate catalog assets to start transactions.</p>
          </div>
        ) : (
          cart.items.map((item) => (
            <div
              key={item.product.id}
              className="flex gap-4 p-3.5 bg-white rounded-xl border border-slate-200 hover:border-slate-300 transition-all shadow-xs"
            >
              <img
                src={item.product.imageUrl}
                alt={item.product.name}
                className="w-16 h-16 rounded-lg object-cover bg-slate-100 border border-slate-100"
              />
              <div className="flex-1 space-y-1.5">
                <div className="flex items-start justify-between gap-1">
                  <h4 className="text-xs font-bold text-slate-950 line-clamp-1">
                    {item.product.name}
                  </h4>
                  <button
                    id={`remove-item-${item.product.id}`}
                    onClick={() => removeFromCart(item.product.id)}
                    className="p-1 hover:bg-red-50 text-red-500 rounded-md cursor-pointer transition-all"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center justify-between gap-2 pt-1">
                  <div className="flex items-center gap-2 border border-slate-200 bg-white rounded-md px-1 py-0.5">
                    <button
                      id={`dec-qty-${item.product.id}`}
                      onClick={() => updateCartQuantity(item.product.id, item.quantity - 1)}
                      className="p-1 text-slate-500 hover:bg-slate-50 rounded-xs cursor-pointer"
                    >
                      <Minus className="w-3 h-3" />
                    </button>
                    <span className="text-xs font-mono font-bold px-1 text-slate-900 min-w-4 text-center">
                      {item.quantity}
                    </span>
                    <button
                      id={`inc-qty-${item.product.id}`}
                      onClick={() => updateCartQuantity(item.product.id, item.quantity + 1)}
                      className="p-1 text-slate-500 hover:bg-slate-50 rounded-xs cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                    </button>
                  </div>

                  <span className="text-xs font-mono font-bold text-slate-900">
                    ${(item.product.price * item.quantity).toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Cart Summary and Checkout Panel */}
      {cart.items.length > 0 && (
        <div className="border-t border-slate-200 bg-slate-50/50 p-6 space-y-6">
          {/* Price details */}
          <div className="space-y-2 border-b border-slate-200 pb-4">
            <div className="flex justify-between text-xs text-slate-500 font-sans">
              <span>Commodities Subtotal</span>
              <span className="font-mono font-bold text-slate-900">${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-xs text-slate-500 font-sans">
              <span>VAT / Sales Tax (12%)</span>
              <span className="font-mono font-bold text-slate-900">${tax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between text-xs text-slate-500 font-sans">
              <span>Courier Freight Handling</span>
              <span className="font-mono font-bold text-slate-900">
                {shipping === 0 ? <span className="text-emerald-700 font-bold uppercase font-mono">Free</span> : `$${shipping.toFixed(2)}`}
              </span>
            </div>
            {shipping > 0 && (
              <p className="text-[10px] text-amber-600 font-sans text-right mt-0.5">
                Add ${(CartDomain.FREE_SHIPPING_THRESHOLD - subtotal).toFixed(2)} more for free courier.
              </p>
            )}
            <div className="flex justify-between text-xs font-bold text-slate-905 pt-2 font-mono uppercase tracking-widest border-t border-slate-150 mt-1">
              <span>Total Capital Cost</span>
              <span className="text-sm font-bold font-mono text-slate-950">${total.toFixed(2)}</span>
            </div>
          </div>

          {/* Checkout Process */}
          <form onSubmit={handleCheckoutProcess} className="space-y-4">
            <h4 className="text-[10px] font-mono uppercase tracking-widest text-slate-400 font-bold">
              Authorized Financial Gateway
            </h4>

            <div className="space-y-3">
              {/* Shipping Address */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 font-mono">
                  Fulfillment Destination Address *
                </label>
                <input
                  type="text"
                  required
                  id="checkout-address"
                  placeholder="Street No., ZIP Code, State, Country"
                  value={billingAddress}
                  onChange={(e) => setBillingAddress(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-hidden focus:border-slate-900"
                />
              </div>

              {/* Payment Method Tabs */}
              <div className="grid grid-cols-3 gap-1 bg-slate-100 p-1 rounded-lg border border-slate-200">
                <button
                  type="button"
                  id="tab-cc"
                  onClick={() => {
                    setPaymentMethod("credit_card");
                    setPaymentDetails("");
                  }}
                  className={`py-1.5 rounded text-[9px] uppercase font-bold font-mono flex items-center justify-center gap-1 cursor-pointer transition-all ${
                    paymentMethod === "credit_card" ? "bg-slate-900 text-white shadow-sm" : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  <CreditCard className="w-3 h-3" />
                  Card
                </button>
                <button
                  type="button"
                  id="tab-wallet"
                  onClick={() => {
                    setPaymentMethod("digital_wallet");
                    setPaymentDetails("");
                  }}
                  className={`py-1.5 rounded text-[9px] uppercase font-bold font-mono flex items-center justify-center gap-1 cursor-pointer transition-all ${
                    paymentMethod === "digital_wallet" ? "bg-slate-900 text-white shadow-sm" : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  <Mail className="w-3 h-3" />
                  Wallet
                </button>
                <button
                  type="button"
                  id="tab-invoice"
                  onClick={() => {
                    setPaymentMethod("invoice");
                    setPaymentDetails("");
                  }}
                  className={`py-1.5 rounded text-[9px] uppercase font-bold font-mono flex items-center justify-center gap-1 cursor-pointer transition-all ${
                    paymentMethod === "invoice" ? "bg-slate-900 text-white shadow-sm" : "text-slate-500 hover:text-slate-800"
                  }`}
                >
                  <Landmark className="w-3 h-3" />
                  Invoice
                </button>
              </div>

              {/* Dynamic Payment input with explicit parameters */}
              <div>
                <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 font-mono">
                  {paymentMethod === "credit_card"
                    ? "Full Card Number (16 digits) *"
                    : paymentMethod === "digital_wallet"
                    ? "Wallet Account Identity (email) *"
                    : "Corporate Purchase Authorization Code *"}
                </label>
                <input
                  type="text"
                  required
                  id="checkout-payment-details"
                  placeholder={
                    paymentMethod === "credit_card"
                      ? "4111 2222 3333 4444"
                      : paymentMethod === "digital_wallet"
                      ? "corporate@payment-wallet.net"
                      : "PO-INV-8001"
                  }
                  value={paymentDetails}
                  onChange={(e) => setPaymentDetails(e.target.value)}
                  className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg text-slate-900 focus:outline-hidden focus:border-slate-900 font-mono"
                />
              </div>
            </div>

            <button
              type="submit"
              id="submit-transaction-btn"
              disabled={isCheckingOut}
              className={`w-full py-2.5 mt-2 rounded-lg text-xs font-bold transition-all cursor-pointer font-mono uppercase tracking-widest flex items-center justify-center gap-1.5 border ${
                isCheckingOut
                  ? "bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed"
                  : "bg-slate-900 text-white border-slate-900 hover:opacity-90"
              }`}
            >
              <CheckSquare className="w-4 h-4" />
              {isCheckingOut ? "Securing Transfer..." : "FINALIZE_ORDER"}
            </button>
          </form>
        </div>
      )}
    </div>
  );
};
