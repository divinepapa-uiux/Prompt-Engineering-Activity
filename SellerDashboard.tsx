import React, { useState } from "react";
import { useApp } from "../../adapters/controllers/AppContext";
import { Product } from "../../core/entities/Product";
import {
  TrendingUp,
  Package,
  AlertTriangle,
  FileSpreadsheet,
  Plus,
  Trash2,
  RefreshCw,
  X,
  PlusCircle,
  Truck
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export const SellerDashboard: React.FC = () => {
  const {
    products,
    transactions,
    deliveries,
    upsertProduct,
    deleteProduct,
    trackTransactionDelivery,
  } = useApp();

  const [showAddModal, setShowAddModal] = useState(false);
  const [skuFilter, setSkuFilter] = useState("");
  const [restockProduct, setRestockProduct] = useState<Product | null>(null);
  const [restockQty, setRestockQty] = useState<number>(10);

  // Form states for creating custom products
  const [newProdName, setNewProdName] = useState("");
  const [newProdCategory, setNewProdCategory] = useState("Hardware");
  const [newProdDescription, setNewProdDescription] = useState("");
  const [newProdPrice, setNewProdPrice] = useState("");
  const [newProdStock, setNewProdStock] = useState("");
  const [newProdImage, setNewProdImage] = useState("");

  // Clean arithmetic counters
  const totalRevenue = transactions.reduce((sum, t) => sum + t.total, 0);
  const totalItemsSold = transactions.reduce(
    (sum, t) => sum + t.items.reduce((acc, item) => acc + item.quantity, 0),
    0
  );
  const lowStockThreshold = 5;
  const lowStockItems = products.filter((p) => p.stock <= lowStockThreshold);
  const activeShipments = deliveries.filter((d) => d.status !== "delivered").length;

  const handleCreateProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const priceNum = parseFloat(newProdPrice);
    const stockNum = parseInt(newProdStock);

    await upsertProduct({
      name: newProdName,
      category: newProdCategory,
      description: newProdDescription,
      price: isNaN(priceNum) ? 0 : priceNum,
      stock: isNaN(stockNum) ? 0 : stockNum,
      imageUrl: newProdImage || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=500&auto=format&fit=crop&q=60",
      sku: `SKU-${newProdCategory.slice(0,3).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`,
    });

    // Reset Form states
    setNewProdName("");
    setNewProdDescription("");
    setNewProdPrice("");
    setNewProdStock("");
    setNewProdImage("");
    setShowAddModal(false);
  };

  const handleRestockSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!restockProduct) return;

    await upsertProduct({
      ...restockProduct,
      stock: restockProduct.stock + restockQty,
    });

    setRestockProduct(null);
  };

  return (
    <div className="space-y-8 font-sans">
      {/* Analytics Bento Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Total revenue */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] font-mono">
              Aggregate Revenue
            </span>
            <p className="text-3xl font-light tracking-tight text-slate-950 mt-1">
              ${totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2 })}
            </p>
            <div className="text-[10px] text-emerald-600 font-semibold font-mono bg-emerald-50 px-2 py-0.5 rounded border border-emerald-100 w-fit">
              +12.4% vs last period
            </div>
          </div>
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 shrink-0">
            <TrendingUp className="w-5 h-5" />
          </div>
        </div>

        {/* Shipped Counters */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] font-mono">
              Commodities Sold
            </span>
            <p className="text-3xl font-light tracking-tight text-slate-950 mt-1 font-sans">
              {totalItemsSold} Units
            </p>
            <div className="text-[10px] text-blue-600 font-semibold font-mono bg-blue-50 px-2 py-0.5 rounded border border-blue-100 w-fit">
              Fulfillment Logged
            </div>
          </div>
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 shrink-0">
            <Package className="w-5 h-5" />
          </div>
        </div>

        {/* Low inventory alerts */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] font-mono">
              Low Stock Warnings
            </span>
            <p className="text-3xl font-light tracking-tight text-slate-950 mt-1 font-sans">
              {lowStockItems.length} Products
            </p>
            <div className="text-[10px] text-red-600 font-semibold font-mono bg-red-50 px-2 py-0.5 rounded border border-red-100 w-fit">
              Needs Attention
            </div>
          </div>
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 shrink-0">
            <AlertTriangle className="w-5 h-5" />
          </div>
        </div>

        {/* Physical delivery counts */}
        <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] font-mono">
              Pending Deliveries
            </span>
            <p className="text-3xl font-light tracking-tight text-slate-950 mt-1 font-sans">
              {activeShipments} Dispatch
            </p>
            <div className="text-[10px] text-amber-600 font-semibold font-mono bg-amber-50 px-2 py-0.5 rounded border border-amber-100 w-fit">
              Active Logistics
            </div>
          </div>
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-slate-900 shrink-0">
            <Truck className="w-5 h-5" />
          </div>
        </div>
      </div>

      {/* Central Catalog Inventory */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-6 border-b border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white">
          <div>
            <p className="text-xs font-mono text-slate-400 mb-1">LOGISTICS SYSTEM</p>
            <h3 className="text-lg font-bold tracking-tight uppercase text-slate-950">
              Central Catalog Inventory
            </h3>
            <p className="text-xs text-slate-500 mt-1">
              Assemble catalog SKU database parameters, manage current reserves thresholds, or delete.
            </p>
          </div>

          <div className="flex gap-2 w-full sm:w-auto">
            <button
              id="open-add-product-modal"
              onClick={() => setShowAddModal(true)}
              className="flex items-center gap-1.5 px-4 py-2 bg-slate-900 hover:opacity-90 text-white text-xs font-semibold rounded-lg transition-opacity cursor-pointer select-none font-mono"
            >
              <Plus className="w-4 h-4" />
              ALLOCATE_CUSTOM_SKU
            </button>
          </div>
        </div>

        {/* Product SKU Listing */}
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-250 text-[10px] uppercase font-mono tracking-widest font-bold text-slate-400 bg-slate-50/50">
                <th className="px-6 py-4">Commodity Detail</th>
                <th className="px-6 py-4">Stock Key</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4 font-mono">Valuation</th>
                <th className="px-6 py-4">Logistics Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-150">
              {products.map((prod) => (
                <tr key={prod.id} className="hover:bg-slate-50/40 transition-colors text-slate-700">
                  <td className="px-6 py-4 flex gap-3 items-center">
                    <img
                      src={prod.imageUrl}
                      alt={prod.name}
                      className="w-10 h-10 object-cover rounded-lg bg-slate-50"
                    />
                    <div>
                      <p className="text-xs font-bold text-slate-950">{prod.name}</p>
                      <p className="text-[10px] text-slate-405 font-mono mt-0.5">{prod.sku}</p>
                    </div>
                  </td>
                  <td className="px-6 py-4 font-mono text-xs">{prod.id}</td>
                  <td className="px-6 py-4">
                    <span className="bg-slate-100 text-slate-600 px-2.5 py-1 rounded text-[10px] font-bold font-mono tracking-wider uppercase border border-slate-200">
                      {prod.category}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-mono text-xs font-bold">${prod.price.toFixed(2)}</td>
                  <td className="px-6 py-4">
                    {prod.stock === 0 ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-mono tracking-wider uppercase font-bold bg-red-50 text-red-700 px-2.5 py-0.5 rounded border border-red-200">
                        Empty Reserves
                      </span>
                    ) : prod.stock <= lowStockThreshold ? (
                      <span className="inline-flex items-center gap-1 text-[10px] font-mono tracking-wider uppercase font-bold bg-amber-50 text-amber-800 px-2.5 py-0.5 rounded border border-amber-200">
                        Level Low: {prod.stock} units
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[10px] font-mono tracking-wider uppercase font-bold bg-emerald-50 text-emerald-700 px-2.5 py-0.5 rounded border border-emerald-200">
                        Optimal Stock: {prod.stock} units
                      </span>
                    )}
                  </td>
                  <td className="px-6 py-4 text-right space-x-2">
                    <button
                      id={`restock-trigger-${prod.id}`}
                      onClick={() => {
                        setRestockProduct(prod);
                        setRestockQty(10);
                      }}
                      className="inline-flex items-center gap-1 text-[10px] font-bold text-slate-900 border border-slate-900 px-3 py-1 bg-white hover:bg-slate-900 hover:text-white transition-colors uppercase rounded select-none cursor-pointer font-mono"
                    >
                      <RefreshCw className="w-3 h-3" />
                      RESTOCK
                    </button>
                    <button
                      id={`delete-prod-${prod.id}`}
                      onClick={() => deleteProduct(prod.id)}
                      className="inline-flex items-center text-red-500 hover:text-red-700 hover:bg-red-50 p-1.5 rounded-lg cursor-pointer transition-all"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Corporate Ledger Audits */}
      <div className="bg-white rounded-2xl border border-slate-100 shadow-xs overflow-hidden">
        <div className="p-6 border-b border-slate-100">
          <h3 className="text-lg font-display font-semibold text-slate-900">
            Enterprise Transaction Ledger
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Real-time corporate transactional flows with masked details complying with cybersecurity baselines.
          </p>
        </div>

        {transactions.length === 0 ? (
          <div className="text-center py-16 bg-slate-50/20 text-slate-400 text-xs">
            No secure transactions are currently recorded.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse text-left">
              <thead>
                <tr className="border-b border-slate-100 text-[10px] uppercase font-mono tracking-wider font-semibold text-slate-400 bg-slate-50/20">
                  <th className="px-6 py-3">Audit Reference</th>
                  <th className="px-6 py-3">Timestamp</th>
                  <th className="px-6 py-3">Consumer Snapshot</th>
                  <th className="px-6 py-3">Commodities</th>
                  <th className="px-6 py-3">Cost Basis</th>
                  <th className="px-6 py-3">Method Mask</th>
                  <th className="px-6 py-3 text-right">Fulfillment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                {transactions.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50/30 transition-colors">
                    <td className="px-6 py-4 font-mono font-bold text-slate-900">{t.referenceId}</td>
                    <td className="px-6 py-4 text-slate-400">{new Date(t.createdAt).toLocaleString()}</td>
                    <td className="px-6 py-4">
                      <div>
                        <p className="font-semibold text-slate-800">{t.clientDetails.fullName}</p>
                        <p className="text-[10px] text-slate-400 font-sans">{t.clientDetails.email}</p>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="max-w-xs truncate">
                        {t.items.map((it) => `${it.quantity}x ${it.name}`).join(", ")}
                      </div>
                    </td>
                    <td className="px-6 py-4 font-mono font-semibold text-slate-900">${t.total.toFixed(2)}</td>
                    <td className="px-6 py-4 font-mono text-[11px] text-slate-500">
                      {t.paymentMethod.toUpperCase()} ({t.maskedPaymentDetails})
                    </td>
                    <td className="px-6 py-4 text-right">
                      <button
                        id={`track-audit-btn-${t.id}`}
                        onClick={() => trackTransactionDelivery(t.id)}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-600 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-lg cursor-pointer transition-all"
                      >
                        <Truck className="w-3 h-3" />
                        Logistics
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Model Overlay: Add Product Dialog */}
      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white max-w-lg w-full rounded-2xl overflow-hidden border border-slate-200 shadow-xl p-6"
            >
              <div className="flex justify-between items-center pb-4 border-b border-slate-100">
                <h3 className="text-base font-display font-semibold text-slate-900 flex items-center gap-1.5">
                  <PlusCircle className="text-slate-600 w-5 h-5" />
                  Allocate Custom Stock Asset
                </h3>
                <button
                  id="close-add-modal"
                  onClick={() => setShowAddModal(false)}
                  className="p-1 hover:bg-slate-50 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreateProductSubmit} className="space-y-4 pt-4 text-xs font-sans">
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                      Commodity Name
                    </label>
                    <input
                      type="text"
                      required
                      id="form-pname"
                      placeholder="e.g. Ergonic Bamboo Wrist Rest"
                      value={newProdName}
                      onChange={(e) => setNewProdName(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white text-slate-700"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                      Category Division
                    </label>
                    <select
                      id="form-pcat"
                      value={newProdCategory}
                      onChange={(e) => setNewProdCategory(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white text-slate-700 font-medium"
                    >
                      <option>Hardware</option>
                      <option>Audio</option>
                      <option>Office Essentials</option>
                      <option>Lifestyle</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                      Image URL Address
                    </label>
                    <input
                      type="text"
                      id="form-pimage"
                      placeholder="https://images.unsplash..."
                      value={newProdImage}
                      onChange={(e) => setNewProdImage(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white text-slate-700"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                      Unit Base Valuation ($)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      id="form-pprice"
                      placeholder="99.99"
                      value={newProdPrice}
                      onChange={(e) => setNewProdPrice(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white text-slate-700 font-mono font-semibold"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                      Reserves Quantities Stock
                    </label>
                    <input
                      type="number"
                      required
                      id="form-pstock"
                      placeholder="50"
                      value={newProdStock}
                      onChange={(e) => setNewProdStock(e.target.value)}
                      className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white text-slate-700 font-mono font-semibold"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-semibold uppercase tracking-wider text-slate-500 mb-1">
                    Commodity Detailed Specs
                  </label>
                  <textarea
                    rows={3}
                    id="form-pdesc"
                    placeholder="Provide pristine technical lists, material specs, or operational usage."
                    value={newProdDescription}
                    onChange={(e) => setNewProdDescription(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white text-slate-700 font-sans"
                  />
                </div>

                <div className="flex gap-2 justify-end pt-4 border-t border-slate-100">
                  <button
                    type="button"
                    id="modal-add-cancel"
                    onClick={() => setShowAddModal(false)}
                    className="px-4 py-2 border border-slate-200 text-slate-600 hover:bg-slate-50 font-semibold rounded-lg text-[11px] cursor-pointer"
                  >
                    Discard SKU
                  </button>
                  <button
                    type="submit"
                    id="modal-add-submit"
                    className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-semibold rounded-lg text-[11px] cursor-pointer"
                  >
                    Commit Stock Allocation
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Restock Increment Dialog */}
      <AnimatePresence>
        {restockProduct && (
          <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white max-w-sm w-full rounded-2xl overflow-hidden border border-slate-200 shadow-xl p-6"
            >
              <div className="flex justify-between items-center pb-4 border-b border-slate-100">
                <h3 className="text-sm font-display font-semibold text-slate-900">
                  Restock: {restockProduct.name}
                </h3>
                <button
                  id="close-restock-modal"
                  onClick={() => setRestockProduct(null)}
                  className="p-1 hover:bg-slate-50 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <form onSubmit={handleRestockSubmit} className="space-y-4 pt-4 text-xs">
                <div>
                  <label className="block text-[10px] font-semibold uppercase text-slate-400 mb-1">
                    Current Level Reserves
                  </label>
                  <p className="font-mono text-sm font-semibold text-slate-700 bg-slate-50 p-2.5 rounded-lg">
                    {restockProduct.stock} units
                  </p>
                </div>

                <div>
                  <label className="block text-[10px] font-semibold uppercase text-slate-400 mb-1">
                    Supply Level Increments *
                  </label>
                  <input
                    type="number"
                    min="1"
                    required
                    id="restock-qty-input"
                    value={restockQty}
                    onChange={(e) => setRestockQty(parseInt(e.target.value) || 0)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg bg-slate-50 focus:bg-white text-slate-700 font-semibold font-mono"
                  />
                </div>

                <div className="flex gap-2 justify-end pt-4">
                  <button
                    type="button"
                    id="restock-cancel"
                    onClick={() => setRestockProduct(null)}
                    className="px-3.5 py-2 border border-slate-200 text-slate-500 hover:bg-slate-50 rounded-lg font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    id="restock-submit"
                    className="px-3.5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold"
                  >
                    Rebalance Inventory
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
