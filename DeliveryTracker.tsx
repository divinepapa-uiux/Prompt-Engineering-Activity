import React from "react";
import { useApp } from "../../adapters/controllers/AppContext";
import { DeliveryStatus } from "../../core/entities/Delivery";
import {
  Truck,
  CheckCircle,
  Clock,
  Compass,
  MapPin,
  Calendar,
  Sparkles,
  ChevronRight,
  UserCheck,
  PackageOpen
} from "lucide-react";
import { motion } from "motion/react";

export const DeliveryTracker: React.FC = () => {
  const { activeDelivery, advanceDelivery, currentUser } = useApp();

  if (!activeDelivery) {
    return (
      <div className="bg-white p-12 rounded-2xl border border-slate-200 text-center space-y-4 max-w-lg mx-auto shadow-sm">
        <div className="w-16 h-16 bg-slate-50 border border-slate-200 text-slate-400 rounded-full flex items-center justify-center mx-auto">
          <Truck className="w-8 h-8" />
        </div>
        <div>
          <p className="text-xs font-mono text-slate-450 mb-1 font-bold uppercase tracking-wider text-slate-400">Logistics tracker</p>
          <h3 className="text-base font-bold text-slate-950 uppercase tracking-tight">
            No Active Package Tracked
          </h3>
          <p className="text-xs text-slate-500 mt-1.5 max-w-xs mx-auto leading-relaxed">
            Register an transaction order inside the Client Storefront or trigger tracking inside a ledger statement to load real-time coordinates.
          </p>
        </div>
      </div>
    );
  }

  // Calculate percentage progress of progress bar
  const getStatusProgress = (status: DeliveryStatus): number => {
    switch (status) {
      case "processing":
        return 20;
      case "shipped":
        return 50;
      case "out-for-delivery":
        return 80;
      case "delivered":
        return 100;
    }
  };

  const getStatusColor = (status: DeliveryStatus) => {
    switch (status) {
      case "processing":
        return "text-[#334155] bg-slate-100 border border-slate-200";
      case "shipped":
        return "text-[#1d4ed8] bg-blue-50 border border-blue-200";
      case "out-for-delivery":
        return "text-[#b45309] bg-amber-50 border border-amber-200";
      case "delivered":
        return "text-[#047857] bg-emerald-50 border border-emerald-200";
    }
  };

  const statusProgressValue = getStatusProgress(activeDelivery.status);

  return (
    <div className="max-w-2xl mx-auto bg-white rounded-3xl border border-slate-200 shadow-md overflow-hidden font-sans">
      {/* Tracker Hero Banner */}
      <div className="bg-slate-900 p-8 text-white relative overflow-hidden">
        <div className="absolute right-0 bottom-0 top-0 opacity-10">
          <svg className="w-full h-full" viewBox="0 0 100 100" fill="none" stroke="currentColor">
            <circle cx="50" cy="50" r="40" strokeWidth="1" strokeDasharray="3 3" />
            <circle cx="50" cy="50" r="25" strokeWidth="0.5" />
          </svg>
        </div>

        <div className="relative z-10 flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="space-y-1">
            <span className="text-[10px] font-mono text-slate-400 uppercase tracking-widest font-bold">
              Live Logistics tracking
            </span>
            <h3 className="text-2xl font-bold font-mono tracking-tight">{activeDelivery.trackingNumber}</h3>
            <p className="text-xs text-slate-300 font-sans flex items-center gap-1 mt-1">
              Carrier Broker: <strong className="text-white font-mono">{activeDelivery.carrier.toUpperCase()}</strong>
            </p>
          </div>

          <div className="bg-white/10 border border-white/15 px-4 py-3 rounded-xl">
            <span className="text-[10px] text-slate-300 uppercase block font-mono font-bold tracking-widest">Expected arrival</span>
            <p className="text-xs font-bold text-white mt-1 flex items-center gap-1.5 font-sans font-mono">
              <Calendar className="w-3.5 h-3.5 text-slate-300" />
              {activeDelivery.estimatedDeliveryDate.toUpperCase()}
            </p>
          </div>
        </div>

        {/* Horizontal linear gauge */}
        <div className="mt-8 space-y-3">
          <div className="h-1.5 bg-white/10 rounded-full overflow-hidden">
            <div
              className="h-full bg-white rounded-full transition-all duration-750"
              style={{ width: `${statusProgressValue}%` }}
            />
          </div>

          <div className="grid grid-cols-4 text-center text-[9px] font-mono text-slate-500 font-bold uppercase tracking-wider">
            <span className={activeDelivery.status === "processing" ? "text-white" : "text-slate-500"}>Packed</span>
            <span className={activeDelivery.status === "shipped" ? "text-white" : activeDelivery.status !== "processing" ? "text-slate-300" : "text-slate-500"}>In-Transit</span>
            <span className={activeDelivery.status === "out-for-delivery" ? "text-white" : activeDelivery.status === "delivered" ? "text-slate-300" : "text-slate-500"}>Out for Delivery</span>
            <span className={activeDelivery.status === "delivered" ? "text-emerald-400" : "text-slate-500"}>Delivered</span>
          </div>
        </div>
      </div>

      <div className="p-8 space-y-8">
        {/* Destination Info */}
        <div className="flex gap-4 p-4 bg-slate-50 rounded-2xl border border-slate-200">
          <div className="p-2.5 bg-white border border-slate-200 rounded-xl text-slate-900 max-h-10">
            <MapPin className="w-5 h-5" />
          </div>
          <div>
            <span className="text-[10px] uppercase font-mono text-slate-400 font-bold tracking-wider">
              Conveyance Destination Address
            </span>
            <p className="text-xs font-bold text-slate-800 font-sans mt-1">
              {activeDelivery.destinationAddress}
            </p>
          </div>
        </div>

        {/* Milestone Steps Timeline */}
        <div className="space-y-6 relative pl-6 before:absolute before:left-[11px] before:top-2 before:bottom-2 before:w-[2px] before:bg-slate-200">
          {activeDelivery.timeline.slice().reverse().map((step, idx) => {
            const isFirst = idx === 0;

            return (
              <div key={idx} className="relative flex gap-4 group">
                {/* Node highlight marker */}
                <span
                  className={`absolute -left-[21px] top-1.5 w-3.5 h-3.5 rounded-full border-2 border-white flex items-center justify-center transition-all ${
                    isFirst ? "bg-slate-900 ring-4 ring-slate-100" : "bg-slate-300"
                  }`}
                />

                <div className="flex-1 space-y-1">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                    <span className={`inline-block px-2.5 py-0.5 rounded-md text-[9px] font-bold font-mono tracking-widest uppercase ${getStatusColor(step.status)}`}>
                      {step.status}
                    </span>
                    <span className="text-[10px] text-slate-450 font-mono text-slate-400">
                      {new Date(step.timestamp).toLocaleString()}
                    </span>
                  </div>

                  <p className="text-xs font-bold text-slate-900 font-sans mt-1">
                    {step.location}
                  </p>
                  <p className="text-xs text-slate-500 font-sans leading-relaxed mt-0.5">
                    {step.note}
                  </p>
                </div>
              </div>
            );
          })}
        </div>

        {/* Demo Logistics progression simulator controls */}
        <div className="pt-6 border-t border-slate-200 space-y-4">
          <div className="flex items-center gap-3.5 text-xs text-slate-600 font-sans font-medium bg-slate-50 border border-slate-200 p-4 rounded-xl">
            <Sparkles className="w-5 h-5 text-slate-900 shrink-0" />
            <div>
              <p className="font-bold text-slate-950 font-sans">Corporate Demo Simulation Tool</p>
              <p className="text-[11px] text-slate-500 font-sans mt-0.5 leading-relaxed">
                Advance the status of this logistics shipment to test automated chronological tracking updates.
              </p>
            </div>
          </div>

          <div className="flex justify-end gap-2">
            {activeDelivery.status !== "delivered" ? (
              <button
                id="advance-shipment-btn"
                onClick={() => advanceDelivery(activeDelivery.id)}
                className="px-5 py-2.5 bg-slate-900 hover:opacity-90 text-white rounded-lg text-xs font-semibold cursor-pointer select-none font-mono uppercase tracking-widest flex items-center gap-1.5"
              >
                PROCEED_CARGO_STEP
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : (
              <div className="flex items-center gap-1.5 px-4 py-2 bg-emerald-50 text-emerald-800 rounded-lg text-[10px] font-mono uppercase tracking-wider font-bold border border-emerald-250">
                <CheckCircle className="w-4 h-4 text-emerald-600" />
                Delivery Dispatched & Recipient Signed
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
