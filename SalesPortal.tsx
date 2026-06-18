import React, { useState } from "react";
import { useApp } from "../../adapters/controllers/AppContext";
import { CartDomain } from "../../core/entities/Cart";
import { ProductDomain } from "../../core/entities/Product";
import {
  UserCheck,
  Briefcase,
  History,
  ShoppingCart,
  TrendingUp,
  MapPin,
  FileCheck,
  ShieldAlert,
  Loader,
  Plus,
  Minus
} from "lucide-react";

export const SalesPortal: React.FC = () => {
  const {
    products,
    transactions,
    currentUser,
    checkout,
    trackTransactionDelivery,
  } = useApp();

  const [activeTab, setActiveTab] = useState<"assisted_shop" | "rep_ledger">("assisted_shop");

  // Represented Client Selector State
  const [targetClientId, setTargetClientId] = useState("USER-CLIENT"); // Seeded David Sterling buyer ID
  const [billingAddress, setBillingAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"credit_card" | "digital_wallet" | "invoice">("invoice");
  const [paymentDetails, setPaymentDetails] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Salesperson's Local Cart state specifically to keep things completely separate from standard buyer carts if desired,
  // or we can bridge with standard useApp cart. For pristine Clean Architecture clarity, let's keep a dedicated "Sales Assistant Cart"
  // so the representative doesn't overwrite their own active variables!
  const [assistedCart, setAssistedCart] = useState<{ productId: string; quantity: number }[]>([]);

  // Calculate representative's aggregated metrics
  const repTransactions = transactions.filter((t) => t.salesRepresentativeId === currentUser?.id);
  const totalAssistedSales = repTransactions.reduce((sum, t) => sum + t.total, 0);

  const handleAddAssistedItem = (productId: string) => {
    const p = products.find((prod) => prod.id === productId);
    if (!p) return;

    const existing = assistedCart.find((it) => it.productId === productId);
    const existingQty = existing ? existing.quantity : 0;

    if (!ProductDomain.hasSufficientStock(p, existingQty + 1)) {
      alert(`Conflict: Not enough stock of ${p.name}. Only ${p.stock} available.`);
      return;
    }

    if (existing) {
      setAssistedCart(
        assistedCart.map((it) =>
          it.productId === productId ? { ...it, quantity: it.quantity + 1 } : it
        )
      );
    } else {
      setAssistedCart([...assistedCart, { productId, quantity: 1 }]);
    }
  };

  const handleDecreaseAssistedItem = (productId: string) => {
    const existing = assistedCart.find((it) => it.productId === productId);
    if (!existing) return;

    if (existing.quantity === 1) {
      setAssistedCart(assistedCart.filter((it) => it.productId !== productId));
    } else {
      setAssistedCart(
        assistedCart.map((it) =>
          it.productId === productId ? { ...it, quantity: it.quantity - 1 } : it
        )
      );
    }
  };

  const calculateCartSubtotal = () => {
    return assistedCart.reduce((sum, item) => {
      const p = products.find((prod) => prod.id === item.productId);
      return sum + (p ? p.price * item.quantity : 0);
    }, 0);
  };

  const assistedSubtotal = calculateCartSubtotal();
  const assistedTax = Number((assistedSubtotal * 0.12).toFixed(2));
  const assistedShipping = assistedSubtotal >= 150 ? 0 : 15;
  const assistedTotal = Number((assistedSubtotal + assistedTax + assistedShipping).toFixed(2));

  const handleSalespersonCheckout = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentUser) return;
    if (assistedCart.length === 0) {
      alert("Error: Assisted shopper cart cannot be blank.");
      return;
    }

    setSubmitting(true);
    try {
      // Structure full Domain Cart conforming to backend expectation
      const structuredCart = {
        userId: targetClientId,
        items: assistedCart.map((it) => {
          const product = products.find((p) => p.id === it.productId)!;
          return { product, quantity: it.quantity };
        }),
      };

      // Call Unified Checkout Service
      const success = await checkout(
        billingAddress,
        paymentMethod,
        paymentDetails,
        currentUser.id // Pass active agent profile to register commission credits
      );

      if (success) {
        setAssistedCart([]);
        setBillingAddress("");
        setPaymentDetails("");
        setActiveTab("rep_ledger");
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-8 font-sans">
      {/* Tab Selectors */}
      <div className="flex border-b border-slate-200 gap-6">
        <button
          id="tab-assisted-shop"
          onClick={() => setActiveTab("assisted_shop")}
          className={`pb-4 px-1 text-xs font-bold tracking-widest uppercase border-b-2 transition-all cursor-pointer ${
            activeTab === "assisted_shop"
              ? "border-slate-900 text-slate-950"
              : "border-transparent text-slate-400 hover:text-slate-600"
          }`}
        >
          Assisted Purchasing console
        </button>
        <button
          id="tab-rep-ledger"
          onClick={() => setActiveTab("rep_ledger")}
          className={`pb-4 px-1 text-xs font-bold tracking-widest uppercase border-b-2 transition-all cursor-pointer ${
            activeTab === "rep_ledger"
              ? "border-slate-900 text-slate-950 font-bold"
              : "border-transparent text-slate-400 hover:text-slate-600"
          }`}
        >
          Commission & Ledger ({repTransactions.length})
        </button>
      </div>

      {activeTab === "assisted_shop" ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Catalog Selection List */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <p className="text-xs font-mono text-slate-400 mb-1">REPLICATED BROKERAGE</p>
              <h3 className="text-lg font-bold tracking-tight uppercase text-slate-950">
                Assisted Client Cart Brokerage
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Establish optimal reserve volumes below to negotiate deals on behalf of corporately certified buyers.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {products.map((p) => {
                const assistedItem = assistedCart.find((it) => it.productId === p.id);
                const count = assistedItem ? assistedItem.quantity : 0;

                return (
                  <div
                    key={p.id}
                    className="bg-white p-4 rounded-xl border border-slate-200 flex items-center justify-between gap-4 hover:border-slate-350 transition-all shadow-xs"
                  >
                    <div className="flex gap-3 items-center">
                      <img
                        src={p.imageUrl}
                        alt={p.name}
                        className="w-12 h-12 object-cover rounded-lg bg-slate-50 border border-slate-100"
                      />
                      <div>
                        <h4 className="text-xs font-bold text-slate-950 line-clamp-1">{p.name}</h4>
                        <p className="text-[10px] text-slate-400 mt-0.5 font-mono">
                          {p.sku} • In Stock: {p.stock}
                        </p>
                        <p className="text-xs text-slate-900 font-bold font-mono mt-1">
                          ${p.price.toFixed(2)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {count > 0 ? (
                        <>
                          <button
                            id={`rep-dec-${p.id}`}
                            onClick={() => handleDecreaseAssistedItem(p.id)}
                            className="p-1.5 border border-slate-200 rounded-lg hover:bg-slate-50 text-slate-600 cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="font-mono text-xs font-semibold min-w-4 text-center">
                            {count}
                          </span>
                        </>
                      ) : null}
                      <button
                        id={`rep-inc-${p.id}`}
                        disabled={p.stock <= count}
                        onClick={() => handleAddAssistedItem(p.id)}
                        className="p-1.5 bg-white border border-slate-900 text-slate-900 hover:bg-slate-900 hover:text-white rounded-lg disabled:opacity-30 cursor-pointer transition-all"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Checkout Panel on Behalf of Buyer */}
          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm h-fit space-y-6">
            <div className="space-y-1">
              <h3 className="text-sm font-bold tracking-tight uppercase text-slate-950 flex items-center gap-1.5">
                <UserCheck className="w-5 h-5 text-slate-900" />
                Sales Agent Checkout
              </h3>
              <p className="text-xs text-slate-500">Provide verified buyer credentials to issue the automated receipt package.</p>
            </div>

            {assistedCart.length === 0 ? (
              <div className="text-center py-12 bg-slate-50 rounded-xl border border-dashed border-slate-200 text-slate-400 text-xs">
                Draft client specifications to populate this checkout.
              </div>
            ) : (
              <form onSubmit={handleSalespersonCheckout} className="space-y-4 text-xs">
                {/* Rep Cart Overview */}
                <div className="bg-slate-50 p-4 rounded-xl border border-slate-200/50 space-y-2">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-slate-400 font-bold">
                    Draft Inventory items
                  </span>
                  <div className="space-y-1.5 divide-y divide-slate-200/40">
                    {assistedCart.map((it) => {
                      const prod = products.find((p) => p.id === it.productId)!;
                      return (
                        <div key={it.productId} className="flex justify-between pt-1.5 text-[11px]">
                          <span className="text-slate-600 font-medium">
                            {it.quantity}x {prod.name}
                          </span>
                          <span className="font-mono font-bold text-slate-800">
                            ${(prod.price * it.quantity).toFixed(2)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                  <div className="border-t border-slate-200/40 pt-2 flex justify-between text-xs font-semibold text-slate-900">
                    <span>Brokerage Value</span>
                    <span className="font-mono">${assistedTotal.toFixed(2)}</span>
                  </div>
                </div>

                {/* Client parameters */}
                <div className="space-y-3.5">
                  <div>
                    <label className="block text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-1">
                      Assigned Buyer Client *
                    </label>
                    <select
                      id="sales-client-select"
                      value={targetClientId}
                      onChange={(e) => setTargetClientId(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-linear-to-b from-slate-50 to-white text-slate-700 font-medium cursor-pointer"
                    >
                      <option value="USER-CLIENT">David Sterling (Platinum Purchaser)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 font-mono">
                      Client Logistics Address *
                    </label>
                    <input
                      type="text"
                      required
                      id="sales-billing-address"
                      placeholder="e.g. 52nd Ave, Sterling Depot, NA"
                      value={billingAddress}
                      onChange={(e) => setBillingAddress(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg text-slate-900 bg-slate-50/50 focus:bg-white focus:outline-hidden text-xs"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 font-mono">
                      Payment Account Model *
                    </label>
                    <select
                      id="sales-payment-method"
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value as any)}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-slate-50/50 text-slate-900 text-xs"
                    >
                      <option value="invoice">Corporate PO Invoice (Approved Net-30)</option>
                      <option value="credit_card">Client Credit Card Token</option>
                      <option value="digital_wallet">Enterprise Payment Wallet ID</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1 font-mono">
                      Payment Auth Key / Purchase Order Code *
                    </label>
                    <input
                      type="text"
                      required
                      id="sales-payment-details"
                      placeholder={paymentMethod === "invoice" ? "PO-ZINC-908" : "Account verification or code"}
                      value={paymentDetails}
                      onChange={(e) => setPaymentDetails(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg font-mono text-xs text-slate-900 bg-slate-50/50 focus:bg-white focus:outline-hidden"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  id="submit-sales-checkout-btn"
                  disabled={submitting}
                  className="w-full py-2 bg-slate-905 bg-slate-900 hover:opacity-90 text-white rounded-lg font-bold text-xs cursor-pointer transition-opacity flex items-center justify-center gap-1.5 font-mono uppercase tracking-widest"
                >
                  {submitting ? <Loader className="w-4 h-4 animate-spin" /> : <FileCheck className="w-4 h-4" />}
                  LODGE_COORDINATED_TRANSACTION
                </button>
              </form>
            )}
          </div>
        </div>
      ) : (
        /* Representative Sales Ledger and pipelines */
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-[10px] font-mono text-slate-400 font-bold uppercase tracking-[0.2em]">
                  REPRESENTATIVE GROSS PIPELINE
                </span>
                <p className="text-3xl font-light text-slate-950 mt-1">
                  ${totalAssistedSales.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </p>
              </div>
              <div className="p-3 bg-slate-50 border border-slate-200 text-slate-900 rounded-xl">
                <TrendingUp className="w-5 h-5" />
              </div>
            </div>

            <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-[10px] font-mono text-slate-400 font-bold uppercase tracking-[0.2em]">
                  AGENT COMMISSIONS (10%)
                </span>
                <p className="text-3xl font-bold font-mono text-emerald-600 mt-1">
                  ${(totalAssistedSales * 0.1).toLocaleString(undefined, { minimumFractionDigits: 2 })}
                </p>
              </div>
              <div className="p-3 bg-slate-50 border border-slate-200 text-slate-900 rounded-xl">
                <Briefcase className="w-5 h-5" />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-6 border-b border-slate-200 bg-white">
              <p className="text-xs font-mono text-slate-400 mb-1">REPRESENTATIVE STATEMENT</p>
              <h3 className="text-lg font-bold tracking-tight uppercase text-slate-950">
                Representative Ledger Statements
              </h3>
              <p className="text-xs text-slate-500 mt-1">
                Chronological ledger of orders executed with linked client credentials.
              </p>
            </div>

            {repTransactions.length === 0 ? (
              <div className="text-center py-16 text-slate-400 text-xs">
                No orders coordinate through Rep Code: {currentUser?.assignedSalesCode || "unregistered"}.
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left font-sans text-xs">
                  <thead>
                    <tr className="bg-slate-50/50 text-[10px] font-mono text-slate-400 uppercase border-b border-slate-200 font-bold tracking-widest">
                      <th className="px-6 py-4">Reference Key</th>
                      <th className="px-6 py-4">Lodge Date</th>
                      <th className="px-6 py-4">Client</th>
                      <th className="px-6 py-4">Items Booked</th>
                      <th className="px-6 py-4">Gross Vol.</th>
                      <th className="px-6 py-4 text-right">Fulfillment</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-150">
                    {repTransactions.map((t) => (
                      <tr key={t.id} className="hover:bg-slate-50/20 text-slate-700">
                        <td className="px-6 py-4 font-mono font-bold text-slate-900">{t.referenceId}</td>
                        <td className="px-6 py-4 text-slate-400 font-mono">{new Date(t.createdAt).toLocaleDateString()}</td>
                        <td className="px-6 py-4 font-bold text-slate-950">{t.clientDetails.fullName}</td>
                        <td className="px-6 py-4 max-w-xs truncate text-slate-600">
                          {t.items.map((it) => `${it.quantity}x ${it.name}`).join(", ")}
                        </td>
                        <td className="px-6 py-4 font-mono font-bold text-slate-900">${t.total.toFixed(2)}</td>
                        <td className="px-6 py-4 text-right">
                          <button
                            id={`rep-track-btn-${t.id}`}
                            onClick={() => trackTransactionDelivery(t.id)}
                            className="text-[10px] uppercase font-bold text-slate-950 border border-slate-950 px-2.5 py-1.5 rounded transition-all cursor-pointer bg-white hover:bg-slate-950 hover:text-white font-mono"
                          >
                            Trace Cargo
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
