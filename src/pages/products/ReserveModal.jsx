import { useState } from "react";
import { reserveProductStock, dereserveProductStock } from "../../api/productApi";
import { motion, AnimatePresence } from "framer-motion";
import { X, CheckCircle2, AlertCircle } from "lucide-react";

export default function ReserveModal({ productId, isOpen, onClose, onReserved }) {
  const [quantity, setQuantity] = useState("");
  const [days, setDays] = useState("");
  const [mode, setMode] = useState("reserve"); // 'reserve' or 'dereserve'
  const [message, setMessage] = useState(null); // { type: "success" | "error", text: string }
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleReserve = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    if (!quantity || parseInt(quantity) <= 0) {
      setMessage({ type: "error", text: "Quantity must be a positive number." });
      setIsSubmitting(false);
      return;
    }

    try {
      const payload = {
        quantity: parseInt(quantity),
        durationDays: parseInt(days || 0),
        remarks: `${mode === "dereserve" ? "De-reserved" : "Reserved"} via UI`,
      };

      if (mode === "dereserve") {
        await dereserveProductStock(productId, payload);
        setMessage({ type: "success", text: "De-reservation successful." });
      } else {
        await reserveProductStock(productId, payload);
        setMessage({ type: "success", text: "Reservation successful." });
      }

      onReserved();
      setTimeout(() => {
        setMessage(null);
        onClose();
        setIsSubmitting(false);
      }, 1500);
    } catch (error) {
      console.error("Action failed", error);
      setMessage({ type: "error", text: "Failed: " + error.message });
      setIsSubmitting(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <motion.div
            className="bg-white rounded-xl shadow-xl w-full max-w-md mx-4 relative overflow-hidden"
            initial={{ scale: 0.95, opacity: 0, y: 20 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            exit={{ scale: 0.95, opacity: 0, y: 20 }}
            transition={{ type: "spring", damping: 20, stiffness: 300 }}
          >
            {/* Header with gradient */}
            <div className={`px-6 pt-5 pb-4 ${mode === "dereserve" ? "bg-gradient-to-r from-red-500 to-red-600" : "bg-gradient-to-r from-blue-500 to-blue-600"}`}>
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-xl font-bold text-white">
                    {mode === "dereserve" ? "De-Reserve Product" : "Reserve Product"}
                  </h3>
                  <p className="text-blue-100 text-sm mt-1">
                    {mode === "dereserve" 
                      ? "Remove reservation from inventory"
                      : "Temporarily reserve inventory"}
                  </p>
                </div>
                <button
                  onClick={onClose}
                  className="text-white/80 hover:text-white transition-colors p-1 -mt-1 -mr-1"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Mode Switch */}
            <div className="flex justify-center space-x-3 px-6 pt-4 pb-2">
              <button
                onClick={() => setMode("reserve")}
                className={`px-5 py-2 rounded-lg font-medium transition-all text-sm ${
                  mode === "reserve"
                    ? "bg-blue-100 text-blue-700 shadow-inner"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                Reserve
              </button>
              <button
                onClick={() => setMode("dereserve")}
                className={`px-5 py-2 rounded-lg font-medium transition-all text-sm ${
                  mode === "dereserve"
                    ? "bg-red-100 text-red-700 shadow-inner"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                De-Reserve
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleReserve} className="px-6 py-4 space-y-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Quantity <span className="text-red-500">*</span>
                </label>
                <input
                  type="number"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  className="w-full border border-gray-300 px-4 py-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none transition-all"
                  min={1}
                  required
                  placeholder="Enter quantity"
                />
              </div>

              {mode === "reserve" && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Duration (Days) <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    value={days}
                    onChange={(e) => setDays(e.target.value)}
                    className="w-full border border-gray-300 px-4 py-2.5 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 focus:outline-none transition-all"
                    min={1}
                    required
                    placeholder="Enter days"
                  />
                </div>
              )}

              {/* Actions */}
              <div className="flex justify-end space-x-3 pt-3">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-all text-sm font-medium"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className={`px-5 py-2.5 text-white rounded-lg shadow-sm transition-all text-sm font-medium flex items-center justify-center min-w-[100px] ${
                    mode === "dereserve"
                      ? "bg-red-600 hover:bg-red-700"
                      : "bg-blue-600 hover:bg-blue-700"
                  } ${isSubmitting ? "opacity-80 cursor-not-allowed" : ""}`}
                >
                  {isSubmitting ? (
                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                  ) : null}
                  {mode === "dereserve" ? "De-Reserve" : "Reserve"}
                </button>
              </div>
            </form>

            {/* Message */}
            <AnimatePresence>
              {message && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.2 }}
                  className={`overflow-hidden ${
                    message.type === "success"
                      ? "bg-green-50 border-t border-green-100"
                      : "bg-red-50 border-t border-red-100"
                  }`}
                >
                  <div className={`px-6 py-3 flex items-start gap-3 text-sm ${
                    message.type === "success" ? "text-green-700" : "text-red-700"
                  }`}>
                    {message.type === "success" ? (
                      <CheckCircle2 className="w-5 h-5 mt-0.5 flex-shrink-0" />
                    ) : (
                      <AlertCircle className="w-5 h-5 mt-0.5 flex-shrink-0" />
                    )}
                    <span>{message.text}</span>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}