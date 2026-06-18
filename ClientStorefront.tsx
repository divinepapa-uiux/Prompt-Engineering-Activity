import React, { useState } from "react";
import { useApp } from "../../adapters/controllers/AppContext";
import { Product } from "../../core/entities/Product";
import { Search, ShoppingCart, Info, Star, Package, Tag } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export const ClientStorefront: React.FC = () => {
  const {
    products,
    categories,
    filterCategory,
    setFilterCategory,
    filterSearch,
    setFilterSearch,
    addToCart,
    trackTransactionDelivery,
    transactions,
  } = useApp();

  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  // Find corresponding deliveries to let user quickly track active orders
  const lastCompletedTransaction = transactions.find((t) => t.status === "completed");

  return (
    <div className="space-y-8">
      {/* Search and Category Filters */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
          <div>
            <p className="text-xs font-mono text-slate-400 mb-1">NAMESPACE: COMMERCE.CATALOG.V1</p>
            <h2 className="text-4xl font-light tracking-tighter text-slate-900">
              Core Inventory
            </h2>
          </div>

          <div className="relative w-full md:w-80">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              id="search-input"
              value={filterSearch}
              onChange={(e) => setFilterSearch(e.target.value)}
              placeholder="Search catalog taxonomy or SKU..."
              className="w-full pl-10 pr-4 py-2 text-sm bg-slate-50 border border-slate-200 rounded-lg focus:outline-hidden focus:border-slate-900 focus:bg-white transition-all text-slate-900"
            />
          </div>
        </div>

        {/* Category badging */}
        <div className="flex flex-wrap gap-2 pt-2 items-center">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.2em] mr-2">DIVISION:</span>
          {categories.map((cat) => (
            <button
              key={cat}
              id={`cat-btn-${cat}`}
              onClick={() => setFilterCategory(cat)}
              className={`px-4 py-1.5 border rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                filterCategory === cat
                  ? "bg-slate-900 text-white border-slate-900"
                  : "bg-white text-slate-600 border-slate-200 hover:bg-slate-50"
              }`}
            >
              {cat.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Recommended Quick Shipment Alert */}
      {lastCompletedTransaction && (
        <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex gap-4">
            <div className="p-3 bg-white border border-slate-200 text-slate-900 rounded-xl h-fit">
              <TruckIcon />
            </div>
            <div>
              <p className="text-[10px] font-mono text-slate-400 uppercase tracking-widest font-bold">Active Logistics Order</p>
              <h4 className="text-sm font-bold text-slate-903 mt-1">
                Reference ID: {lastCompletedTransaction.referenceId}
              </h4>
              <p className="text-xs text-slate-500 mt-1">
                Total valuation ${lastCompletedTransaction.total.toFixed(2)}. Trace current carrier status.
              </p>
            </div>
          </div>
          <button
            id="track-active-order-btn"
            onClick={() => trackTransactionDelivery(lastCompletedTransaction.id)}
            className="px-4 py-2 bg-slate-900 text-white rounded-lg text-xs font-semibold hover:opacity-90 transition-opacity cursor-pointer whitespace-nowrap font-mono"
          >
            TRACE_SHIPMENT
          </button>
        </div>
      )}

      {/* Catalog Grid */}
      {products.length === 0 ? (
        <div className="text-center py-16 bg-slate-50 border border-dashed border-slate-200 rounded-2xl">
          <Package className="w-10 h-10 text-slate-300 mx-auto mb-3" />
          <p className="text-sm font-medium text-slate-500">No products match specified parameters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {products.map((prod) => (
            <motion.div
              key={prod.id}
              layoutId={`product-card-${prod.id}`}
              className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-shadow flex flex-col justify-between"
            >
              <div className="relative aspect-video w-full bg-slate-50 overflow-hidden border-b border-slate-100 flex items-center justify-center">
                <img
                  referrerPolicy="no-referrer"
                  src={prod.imageUrl}
                  alt={prod.name}
                  className="object-cover w-full h-full"
                />
                <span className="absolute top-3 left-3 bg-white/95 text-slate-900 text-[10px] font-mono tracking-wider font-bold px-2 py-0.5 rounded border border-slate-200 shadow-xs">
                  {prod.sku}
                </span>
                {prod.stock === 0 ? (
                  <span className="absolute top-3 right-3 bg-red-50 text-red-700 text-[10px] font-sans font-bold px-2.5 py-0.5 rounded border border-red-200 shadow-xs uppercase tracking-wider">
                    Out of Stock
                  </span>
                ) : prod.stock <= 5 ? (
                  <span className="absolute top-3 right-3 bg-amber-50 text-amber-800 text-[10px] font-sans font-bold px-2.5 py-0.5 rounded border border-amber-200 shadow-xs uppercase tracking-wider">
                    Only {prod.stock} left
                  </span>
                ) : null}
              </div>

              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] font-mono text-slate-450 font-bold uppercase tracking-widest text-slate-400">
                      {prod.category}
                    </span>
                    <div className="flex items-center gap-1">
                      <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                      <span className="text-xs font-mono font-bold text-slate-900">{prod.rating}</span>
                    </div>
                  </div>

                  <h3 className="text-sm font-bold text-slate-900 mt-2 line-clamp-1">
                    {prod.name}
                  </h3>
                  <p className="text-xs text-slate-500 leading-relaxed mt-2 line-clamp-2">
                    {prod.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-100 flex items-end justify-between">
                  <div>
                    <span className="text-[9px] text-slate-400 uppercase tracking-widest font-mono font-bold block">Retail price</span>
                    <p className="text-[14px] font-mono font-bold text-slate-900 mt-0.5">
                      ${prod.price.toFixed(2)}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5">
                    <button
                      id={`info-btn-${prod.id}`}
                      onClick={() => setSelectedProduct(prod)}
                      className="px-3 py-1.5 bg-white border border-slate-200 hover:bg-slate-50 text-slate-600 rounded-lg transition-colors cursor-pointer"
                      title="View full specs"
                    >
                      <Info className="w-3.5 h-3.5" />
                    </button>
                    <button
                      id={`add-to-cart-btn-${prod.id}`}
                      disabled={prod.stock === 0}
                      onClick={() => addToCart(prod, 1)}
                      className={`text-[10px] uppercase tracking-wider font-bold border px-3 py-1.5 rounded transition-all cursor-pointer ${
                        prod.stock === 0
                          ? "bg-slate-100 text-slate-400 border-slate-200 cursor-not-allowed"
                          : "text-slate-900 border-slate-900 hover:bg-slate-950 hover:text-white"
                      }`}
                    >
                      ADD_TO_CART
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}

      {/* Specification Details Modal */}
      <AnimatePresence>
        {selectedProduct && (
          <div className="fixed inset-0 bg-slate-950/40 backdrop-blur-xs flex items-center justify-center z-50 p-4">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white max-w-xl w-full rounded-2xl overflow-hidden border border-slate-200 shadow-xl"
            >
              <div className="relative aspect-video w-full bg-slate-50">
                <img
                  referrerPolicy="no-referrer"
                  src={selectedProduct.imageUrl}
                  alt={selectedProduct.name}
                  className="object-cover w-full h-full"
                />
                <button
                  id="close-modal-btn"
                  onClick={() => setSelectedProduct(null)}
                  className="absolute top-4 right-4 bg-white/95 text-slate-700 hover:bg-slate-100 p-2 rounded-full cursor-pointer shadow-md"
                >
                  <XIcon />
                </button>
              </div>

              <div className="p-6 space-y-4">
                <div className="flex gap-2 items-center">
                  <span className="bg-slate-100 text-slate-600 text-xs px-2.5 py-1 rounded-md font-mono tracking-wider">
                    {selectedProduct.sku}
                  </span>
                  <span className="bg-blue-50 text-blue-700 text-xs px-2.5 py-1 rounded-md font-sans">
                    {selectedProduct.category}
                  </span>
                </div>

                <div>
                  <h3 className="text-xl font-display font-semibold text-slate-900">
                    {selectedProduct.name}
                  </h3>
                  <p className="text-sm text-slate-600 font-sans mt-2 leading-relaxed">
                    {selectedProduct.description}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4 py-4 border-t border-b border-slate-100">
                  <div>
                    <span className="text-xs text-slate-400">Inventory Status</span>
                    <p className={`text-sm font-semibold mt-1 ${selectedProduct.stock > 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                      {selectedProduct.stock > 0 ? `${selectedProduct.stock} units available` : "Out of stock"}
                    </p>
                  </div>
                  <div>
                    <span className="text-xs text-slate-400">Customer Rating</span>
                    <p className="text-sm font-semibold mt-1 text-slate-800 flex items-center gap-1">
                      <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                      {selectedProduct.rating} / 5.0
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2">
                  <div>
                    <span className="text-xs text-slate-400">Price Per Unit</span>
                    <p className="text-2xl font-display font-bold text-slate-950">${selectedProduct.price.toFixed(2)}</p>
                  </div>
                  <div className="flex gap-2">
                    <button
                      id="modal-cancel-btn"
                      onClick={() => setSelectedProduct(null)}
                      className="px-5 py-2.5 border border-slate-200 text-slate-600 hover:bg-slate-50 font-semibold rounded-xl text-xs cursor-pointer"
                    >
                      Close Specs
                    </button>
                    <button
                      id="modal-add-btn"
                      disabled={selectedProduct.stock === 0}
                      onClick={() => {
                        addToCart(selectedProduct, 1);
                        setSelectedProduct(null);
                      }}
                      className={`px-5 py-2.5 text-white font-semibold rounded-xl text-xs cursor-pointer transition-all ${
                        selectedProduct.stock === 0
                          ? "bg-slate-300 cursor-not-allowed"
                          : "bg-blue-600 hover:bg-blue-700 shadow-sm"
                      }`}
                    >
                      Allocate to cart
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

// Simple utility icons to keep code independent of external broken files
const TruckIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M14 18V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v11a1 1 0 0 0 1 1h2"/><circle cx="7" cy="18" r="2"/><path d="M9 18h4"/><circle cx="17" cy="18" r="2"/><path d="M19 18h2a1 1 0 0 0 1-1v-5.5a3 3 0 0 0-.8-2.1L18.8 6a1 1 0 0 0-.7-.3H14v12"/><path d="M14 12h8"/></svg>
);

const XIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="Mm6 6 12 12"/></svg>
);
