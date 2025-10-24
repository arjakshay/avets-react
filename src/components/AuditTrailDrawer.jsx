import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FiX, FiClock, FiUser, FiEdit2, FiPlus, FiArrowRight, FiDatabase } from "react-icons/fi";

const EXCLUDED_FIELDS = ["updatedAt", "updatedBy", "createdAt", "createdBy"];

// Helper function to format values
const formatValue = (fieldName, value) => {
  if (value === null || value === undefined) return "—";

  // Map status field from numeric to human-readable
  if (fieldName?.toLowerCase() === "status") {
    return value === "1" ? "Active" : value === "0" ? "Inactive" : value;
  }

  return value;
};

const ActionIcon = ({ action }) => {
  switch (action) {
    case "created":
      return <FiPlus className="text-white" size={14} />;
    case "updated":
      return <FiEdit2 className="text-white" size={14} />;
    default:
      return <FiEdit2 className="text-white" size={14} />;
  }
};

const LoadingSkeleton = () => (
  <div className="space-y-6">
    {[...Array(5)].map((_, i) => (
      <div key={i} className="flex space-x-4">
        <div className="flex flex-col items-center flex-shrink-0">
          <div className="w-8 h-8 bg-gray-200 rounded-full animate-pulse"></div>
          {i !== 4 && <div className="w-0.5 h-8 bg-gray-100 my-1"></div>}
        </div>
        <div className="flex-1 space-y-3">
          <div className="h-5 bg-gray-200 rounded-md w-3/4 animate-pulse"></div>
          <div className="h-4 bg-gray-100 rounded-md w-1/2 animate-pulse"></div>
          <div className="h-3 bg-gray-100 rounded-md w-2/3 animate-pulse"></div>
        </div>
      </div>
    ))}
  </div>
);

const EmptyState = () => (
  <motion.div 
    initial={{ opacity: 0, y: 10 }}
    animate={{ opacity: 1, y: 0 }}
    transition={{ duration: 0.3 }}
    className="text-center py-12 px-4"
  >
    <div className="mx-auto w-20 h-20 bg-blue-50 rounded-full flex items-center justify-center mb-5">
      <FiDatabase className="text-blue-400 text-3xl" />
    </div>
    <h4 className="text-gray-700 font-medium mb-2 text-lg">No activity yet</h4>
    <p className="text-gray-500 text-sm max-w-xs mx-auto">
      Changes made to this record will appear here once they occur
    </p>
  </motion.div>
);

const TimelineItem = ({ log, isLast }) => (
  <motion.div
    initial={{ opacity: 0, x: 20 }}
    animate={{ opacity: 1, x: 0 }}
    transition={{ duration: 0.3 }}
    className="flex gap-4 group"
  >
    <div className="flex flex-col items-center flex-shrink-0">
      <div className={`p-2 rounded-full ${log.action === "created" ? "bg-green-500" : "bg-blue-500"} shadow-md group-hover:scale-110 transition-transform duration-200`}>
        <ActionIcon action={log.action} />
      </div>
      {!isLast && (
        <div className="w-0.5 h-8 bg-gray-200 my-1"></div>
      )}
    </div>

    <div className="flex-1 pb-6">
      {log.action === "created" ? (
        <div className="text-sm font-medium text-gray-800 bg-green-50 px-4 py-3 rounded-lg border border-green-100 shadow-sm">
          <span className="text-green-700">Record was created</span>
        </div>
      ) : (
        <div className="text-sm bg-gray-50 px-4 py-3 rounded-lg border border-gray-100 shadow-sm">
          <div className="font-medium text-gray-800 mb-2 capitalize">
            {log.fieldName?.replace(/([A-Z])/g, ' $1').toLowerCase()}
          </div>
          <div className="flex items-center flex-wrap gap-2 text-sm">
            <span className="px-3 py-1.5 bg-red-50 text-red-700 rounded-md border border-red-100 font-medium">
              {formatValue(log.fieldName, log.oldValue)}
            </span>
            <FiArrowRight className="text-gray-400 mx-1" />
            <span className="px-3 py-1.5 bg-green-50 text-green-700 rounded-md border border-green-100 font-medium">
              {formatValue(log.fieldName, log.newValue)}
            </span>
          </div>
        </div>
      )}

      <div className="flex items-center mt-3 text-xs text-gray-500 space-x-4">
        <div className="flex items-center bg-gray-100 px-2.5 py-1 rounded-full">
          <FiUser className="mr-1.5" size={12} />
          <span className="font-medium">{log.changedBy || "Unknown"}</span>
        </div>
        <div className="flex items-center bg-gray-100 px-2.5 py-1 rounded-full">
          <FiClock className="mr-1.5" size={12} />
          <span className="font-medium">
            {log.changedAt
              ? new Date(log.changedAt).toLocaleString()
              : "Unknown time"}
          </span>
        </div>
      </div>
    </div>
  </motion.div>
);

export default function AuditTrailDrawer({ entityName, entityId, onClose }) {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLogs = async () => {
      if (!entityName || !entityId) return;

      setLoading(true);
      try {
        const token = localStorage.getItem("token");
        if (!token) throw new Error("Access token is missing");

        const response = await fetch(
            // `http://localhost:8080/api/audit-logs/entity/${entityName}/${entityId}`,
            `https://avets-container-registry-145321618962.asia-south1.run.app/api/audit-logs/entity/${entityName}/${entityId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const contentType = response.headers.get("content-type");
        if (!contentType?.includes("application/json")) {
          throw new Error("Expected JSON but received something else.");
        }

        const data = await response.json();
        setLogs(data);
      } catch (error) {
        console.error("❌ Failed to fetch audit trail", error);
      } finally {
        setLoading(false);
      }
    };

    fetchLogs();
  }, [entityName, entityId]);

  const filteredLogs = logs.filter(
    (log) =>
      log.action === "created" ||
      (log.fieldName && !EXCLUDED_FIELDS.includes(log.fieldName))
  );

  return (
    <AnimatePresence>
      <motion.div
        key="backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 0.5 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black z-40"
        onClick={onClose}
      />

      <motion.div
        key="drawer"
        initial={{ x: "100%" }}
        animate={{ x: 0 }}
        exit={{ x: "100%" }}
        transition={{ type: "spring", damping: 25, stiffness: 300 }}
        className="fixed top-0 right-0 w-full md:w-[480px] h-full bg-white z-50 shadow-xl overflow-y-auto"
      >
        <div className="sticky top-0 z-10 bg-white border-b border-gray-200 shadow-sm">
          <div className="flex justify-between items-center p-6">
            <div>
              <h3 className="text-xl font-semibold text-gray-800 flex items-center gap-2">
                <div className="p-1.5 bg-blue-100 rounded-md">
                  <FiDatabase className="text-blue-600" size={18} />
                </div>
                Audit Trail
              </h3>
              <p className="text-sm text-gray-500 mt-1">
                History of changes for {entityName} <span className="font-mono bg-gray-100 px-1.5 py-0.5 rounded">#{entityId}</span>
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-full hover:bg-gray-100 text-gray-500 hover:text-gray-700 transition-colors"
            >
              <FiX size={20} />
            </button>
          </div>
        </div>

        <div className="p-6">
          {loading ? (
            <LoadingSkeleton />
          ) : filteredLogs.length === 0 ? (
            <EmptyState />
          ) : (
            <div className="space-y-2">
              <div className="text-xs text-gray-400 uppercase tracking-wide font-medium mb-4 px-2">
                {filteredLogs.length} change{filteredLogs.length !== 1 ? 's' : ''} recorded
              </div>
              {filteredLogs.map((log, idx) => (
                <TimelineItem 
                  key={idx} 
                  log={log} 
                  isLast={idx === filteredLogs.length - 1} 
                />
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </AnimatePresence>
  );
}