import { useEffect, useState, useRef } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { FiHash } from "react-icons/fi";
import {
  FiPlus,
  FiEye,
  FiEdit,
  FiFilter,
  FiRefreshCw,
  FiChevronLeft,
  FiChevronRight,
  FiArrowUp,
  FiArrowDown,
  FiX,
  FiUser,
  FiMapPin,
  FiPhone,
  FiFileText,
  FiSearch,
  FiXCircle,
  FiCheckCircle,
  FiAlertCircle,
  FiDollarSign,
  FiShoppingCart,
  FiFile,
  FiExternalLink,
  FiCalendar,
  FiTrendingUp,
  FiPackage
} from "react-icons/fi";
import { BsThreeDotsVertical } from "react-icons/bs";
import { getCustomersWithStats } from "../../api/customerApi";
import { getEnquiriesByCustomer } from "../../api/enquiryApi";
import { getSalesOrdersByCustomer } from "../../api/salesApi";
import AuditTrailDrawer from "../../components/AuditTrailDrawer";

const PAGE_SIZE = 25;
const SORTABLE_KEYS = ["customerId", "customerName", "totalQuotedValue", "totalSalesOrders", "totalQuotations", "conversionRatio", "status"];

export default function CustomerList() {
  const navigate = useNavigate();
  const [customers, setCustomers] = useState([]);
  const [sortedBy, setSortedBy] = useState("customerName");
  const [selectedCustomerId, setSelectedCustomerId] = useState(null);
  const [sortOrder, setSortOrder] = useState("asc");
  const [filters, setFilters] = useState({
    name: "",
    city: "",
    location: "",
    status: ""
  });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [entity, setEntity] = useState({ name: "", id: null });
  const [showDrawer, setShowDrawer] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  const [dropdownPosition, setDropdownPosition] = useState({});
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    inactive: 0,
    totalQuotedValue: 0,
    totalSalesOrders: 0,
    totalQuotations: 0
  });

  // Modal states
  const [showQuotationsModal, setShowQuotationsModal] = useState(false);
  const [showSalesOrdersModal, setShowSalesOrdersModal] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [quotations, setQuotations] = useState([]);
  const [salesOrders, setSalesOrders] = useState([]);
  const [modalLoading, setModalLoading] = useState(false);

  // Refs
  const lastClickTimeRef = useRef(0);
  const dropdownRefs = useRef({});
  const buttonRefs = useRef({});

  useEffect(() => {
    fetchCustomers();

    // Click outside handler
    const handleClickOutside = (event) => {
      // Check if click is outside all dropdowns and not on action buttons
      const isActionButton = event.target.closest('.action-button');
      const isDropdown = event.target.closest('.dropdown-menu');
      
      if (!isActionButton && !isDropdown) {
        setDropdownOpen(null);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      const response = await getCustomersWithStats();
      setCustomers(response.data);
      calculateStats(response.data);
    } catch (error) {
      console.error("❌ Error fetching customers:", error);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (customers) => {
    const statsData = {
      total: customers.length,
      active: customers.filter(cust => cust.status === 1).length,
      inactive: customers.filter(cust => cust.status === 0).length,
      totalQuotedValue: customers.reduce((sum, cust) => sum + (cust.totalQuotedValue || 0), 0),
      totalSalesOrders: customers.reduce((sum, cust) => sum + (cust.totalSalesOrders || 0), 0),
      totalQuotations: customers.reduce((sum, cust) => sum + (cust.totalQuotations || 0), 0)
    };
    setStats(statsData);
  };

  // Handle quotation click - show modal with customer's quotations
  const handleQuotationClick = async (customer, e) => {
    e.stopPropagation();
    setSelectedCustomer(customer);
    setModalLoading(true);
    setShowQuotationsModal(true);

    try {
      const response = await getEnquiriesByCustomer(customer.id);
      setQuotations(response.data || []);
    } catch (error) {
      console.error("Error fetching quotations:", error);
      setQuotations([]);
    } finally {
      setModalLoading(false);
    }
  };

  // Handle sales order click - show modal with customer's sales orders
  const handleSalesOrderClick = async (customer, e) => {
    e.stopPropagation();
    setSelectedCustomer(customer);
    setModalLoading(true);
    setShowSalesOrdersModal(true);

    try {
      const response = await getSalesOrdersByCustomer(customer.id);
      setSalesOrders(response.data || []);
    } catch (error) {
      console.error("Error fetching sales orders:", error);
      setSalesOrders([]);
    } finally {
      setModalLoading(false);
    }
  };

  // Navigate to enquiry detail
  const handleViewEnquiry = (enquiryId) => {
    setShowQuotationsModal(false);
    navigate(`/app/enquiries/${enquiryId}`);
  };

  // Navigate to sales order detail
  const handleViewSalesOrder = (salesOrderId) => {
    setShowSalesOrdersModal(false);
    navigate(`/app/sales-orders/${salesOrderId}`);
  };

  const handleSort = (key) => {
    if (!SORTABLE_KEYS.includes(key)) return;
    const order = sortedBy === key && sortOrder === "asc" ? "desc" : "asc";
    setSortedBy(key);
    setSortOrder(order);
  };

  const renderArrow = (key) => {
    if (sortedBy !== key) return null;
    return sortOrder === "asc" ? <FiArrowUp className="inline ml-1" size={14} /> : <FiArrowDown className="inline ml-1" size={14} />;
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
    setPage(1);
  };

  const clearFilters = () => {
    setFilters({ name: "", city: "", location: "", status: "" });
  };

  const filteredCustomers = customers.filter((cust) => {
    const nameMatch =
      filters.name.length < 3 ||
      cust.customerName?.toLowerCase().includes(filters.name.toLowerCase());
    const cityMatch = !filters.city || cust.city?.toLowerCase().includes(filters.city.toLowerCase());
    const locationMatch = !filters.location || cust.location?.toLowerCase().includes(filters.location.toLowerCase());
    const statusMatch = filters.status === "" || parseInt(filters.status) === cust.status;
    return nameMatch && cityMatch && locationMatch && statusMatch;
  });

  const sortedCustomers = [...filteredCustomers].sort((a, b) => {
    let aValue, bValue;

    if (sortedBy === "totalQuotedValue" || sortedBy === "conversionRatio") {
      aValue = a[sortedBy] || 0;
      bValue = b[sortedBy] || 0;
    } else {
      aValue = a[sortedBy]?.toString().toLowerCase() || "";
      bValue = b[sortedBy]?.toString().toLowerCase() || "";
    }

    if (aValue < bValue) return sortOrder === "asc" ? -1 : 1;
    if (aValue > bValue) return sortOrder === "asc" ? 1 : -1;
    return 0;
  });

  const paginatedCustomers = sortedCustomers.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const totalPages = Math.ceil(sortedCustomers.length / PAGE_SIZE);

  const toggleDropdown = (id, event) => {
    event.stopPropagation();

    if (dropdownOpen === id) {
      setDropdownOpen(null);
    } else {
      // Calculate position
      const buttonRect = event.currentTarget.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      
      // Check if dropdown would overflow bottom of viewport
      const spaceBelow = viewportHeight - buttonRect.bottom;
      const dropdownHeight = 112; // Approximate height of dropdown with 3 items
      
      const position = spaceBelow < dropdownHeight ? 
        { 
          bottom: `${window.innerHeight - buttonRect.top + 4}px`,
          right: `${window.innerWidth - buttonRect.right}px`
        } : 
        { 
          top: `${buttonRect.bottom + 4}px`,
          right: `${window.innerWidth - buttonRect.right}px`
        };
      
      setDropdownPosition(position);
      setDropdownOpen(id);
    }
  };

  const openAudit = (name, id) => {
    setEntity({ name, id });
    setShowDrawer(true);
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const formatPercentage = (value) => {
    return `${(value * 100).toFixed(1)}%`;
  };

  // Handle row double click
  const handleRowDoubleClick = (customerId) => {
    navigate(`/app/customers/${customerId}`);
  };

  // Handle row click (for single/double click detection)
  const handleRowClick = (customerId, e) => {
    // Ignore clicks on action buttons or dropdown
    if (e.target.closest('button') || e.target.closest('a') || e.target.closest('.dropdown-container')) {
      return;
    }

    const currentTime = new Date().getTime();
    const timeSinceLastClick = currentTime - lastClickTimeRef.current;

    if (timeSinceLastClick < 300) { // Double click detected (within 300ms)
      handleRowDoubleClick(customerId);
    }

    lastClickTimeRef.current = currentTime;
  };

  const StatusBadge = ({ status }) => {
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${status === 1 ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
        {status === 1 ? (
          <>
            <FiCheckCircle className="mr-1" size={12} />
            Active
          </>
        ) : (
          <>
            <FiXCircle className="mr-1" size={12} />
            Inactive
          </>
        )}
      </span>
    );
  };

  // Set dropdown ref
  const setDropdownRef = (id, el) => {
    if (el) {
      dropdownRefs.current[id] = el;
    }
  };

  // Set button ref
  const setButtonRef = (id, el) => {
    if (el) {
      buttonRefs.current[id] = el;
    }
  };

  // Quotations Modal Component
  // Enhanced Quotations Modal Component
const QuotationsModal = () => (
  <AnimatePresence>
    {showQuotationsModal && (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        onClick={() => setShowQuotationsModal(false)}
      >
        {/* Enhanced Backdrop with Glass Effect */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-gradient-to-br from-blue-900/20 via-purple-900/15 to-indigo-900/25 backdrop-blur-xl"
        />
        
        {/* Floating Particles Effect */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 left-1/4 w-2 h-2 bg-blue-400/30 rounded-full blur-sm animate-float"></div>
          <div className="absolute top-1/3 right-1/3 w-1 h-1 bg-purple-400/40 rounded-full blur-sm animate-float-delayed"></div>
          <div className="absolute bottom-1/4 left-1/3 w-3 h-3 bg-indigo-400/20 rounded-full blur-sm animate-float-slow"></div>
        </div>

        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          transition={{ type: "spring", damping: 25, stiffness: 300 }}
          className="relative bg-white/80 backdrop-blur-2xl rounded-3xl shadow-2xl border border-white/40 w-full max-w-5xl max-h-[85vh] overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Enhanced Header with Glass Gradient */}
          <div className="relative bg-gradient-to-r from-blue-600/90 to-purple-700/90 p-8 text-white border-b border-white/20">
            {/* Subtle Pattern Overlay */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.15)_1px,transparent_0)] bg-[length:20px_20px]"></div>
            
            <div className="relative flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-white/20 rounded-2xl backdrop-blur-sm border border-white/30 shadow-lg">
                  <FiFile className="text-white" size={28} />
                </div>
                <div>
                  <h2 className="text-3xl font-bold bg-gradient-to-r from-white to-blue-100 bg-clip-text text-transparent">
                    Customer Quotations
                  </h2>
                  <p className="text-blue-100/90 mt-2 text-lg font-medium">
                    {selectedCustomer?.customerName} • <span className="font-mono">{selectedCustomer?.customerId}</span>
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowQuotationsModal(false)}
                className="p-3 hover:bg-white/20 rounded-2xl transition-all duration-300 hover:scale-110 border border-white/20 backdrop-blur-sm"
              >
                <FiX size={24} />
              </button>
            </div>
          </div>

          {/* Enhanced Content Area */}
          <div className="p-8 overflow-auto max-h-[60vh] bg-gradient-to-b from-white/50 to-gray-50/30">
            {modalLoading ? (
              <div className="flex flex-col items-center justify-center py-16">
                <div className="relative">
                  <div className="animate-spin rounded-full h-16 w-16 border-4 border-blue-200 border-t-blue-600"></div>
                  <div className="absolute inset-0 animate-spin rounded-full h-16 w-16 border-4 border-transparent border-t-purple-600 opacity-70" style={{ animationDirection: 'reverse' }}></div>
                </div>
                <p className="mt-4 text-gray-600 font-medium">Loading quotations...</p>
              </div>
            ) : quotations.length === 0 ? (
              <div className="text-center py-16">
                <div className="p-6 bg-gradient-to-br from-blue-50 to-purple-50 rounded-3xl w-24 h-24 mx-auto mb-6 flex items-center justify-center border border-white shadow-lg">
                  <FiFile className="text-blue-400" size={32} />
                </div>
                <h3 className="text-2xl font-bold text-gray-800 mb-3">No Quotations Found</h3>
                <p className="text-gray-600 text-lg max-w-md mx-auto">
                  This customer doesn't have any quotations yet. Start by creating their first quotation.
                </p>
              </div>
            ) : (
              <div className="grid gap-6">
                {quotations.map((quotation, index) => (
                  <motion.div
                    key={quotation.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    whileHover={{ scale: 1.02, y: -2 }}
                    className="relative bg-white/70 backdrop-blur-sm rounded-2xl p-6 hover:shadow-2xl transition-all duration-300 cursor-pointer group border border-white/50 shadow-lg"
                    onClick={() => handleViewEnquiry(quotation.id)}
                  >
                    {/* Hover Gradient Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 to-purple-500/5 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                    
                    <div className="relative flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-4 mb-4">
                          <h3 className="text-xl font-bold text-gray-900 group-hover:text-blue-600 transition-colors duration-300">
                            {quotation.projectName || "Unnamed Project"}
                          </h3>
                          <span className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-semibold backdrop-blur-sm border ${
                            quotation.status === 'CONVERTED' ? 'bg-green-100/80 text-green-800 border-green-200' :
                            quotation.status === 'LOST' ? 'bg-red-100/80 text-red-800 border-red-200' :
                            quotation.status === 'IN_PROGRESS' ? 'bg-blue-100/80 text-blue-800 border-blue-200' :
                            'bg-gray-100/80 text-gray-800 border-gray-200'
                          }`}>
                            {quotation.status?.replace(/_/g, ' ') || 'NEW'}
                          </span>
                        </div>
                        
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-sm">
                          <div className="flex items-center space-x-3 bg-white/50 rounded-xl p-3 border border-white/30">
                            <div className="p-2 bg-blue-100/50 rounded-lg">
                              <FiHash className="text-blue-600" size={18} />
                            </div>
                            <div>
                              <p className="text-gray-600 text-xs font-medium">REFERENCE</p>
                              <p className="font-semibold text-gray-900">{quotation.offerReference || 'N/A'}</p>
                            </div>
                          </div>
                          
                          <div className="flex items-center space-x-3 bg-white/50 rounded-xl p-3 border border-white/30">
                            <div className="p-2 bg-green-100/50 rounded-lg">
                            <span className="w-4 h-4 mr-1 text-emerald-600">₹</span>
                              {/* <FiDollarSign className="text-green-600" size={18} /> */}
                            </div>
                            <div>
                              <p className="text-gray-600 text-xs font-medium">VALUE</p>
                              <p className="font-semibold text-green-600">
                                {quotation.valueInINR ? formatCurrency(quotation.valueInINR) : 'N/A'}
                              </p>
                            </div>
                          </div>
                          
                          <div className="flex items-center space-x-3 bg-white/50 rounded-xl p-3 border border-white/30">
                            <div className="p-2 bg-orange-100/50 rounded-lg">
                              <FiCalendar className="text-orange-600" size={18} />
                            </div>
                            <div>
                              <p className="text-gray-600 text-xs font-medium">CREATED</p>
                              <p className="font-semibold text-gray-900">
                                {quotation.createdAt ? new Date(quotation.createdAt).toLocaleDateString() : 'N/A'}
                              </p>
                            </div>
                          </div>
                        </div>

                        {quotation.projectLocation && (
                          <div className="flex items-center space-x-3 mt-4 bg-white/50 rounded-xl p-3 border border-white/30">
                            <div className="p-2 bg-purple-100/50 rounded-lg">
                              <FiMapPin className="text-purple-600" size={16} />
                            </div>
                            <span className="text-sm text-gray-700 font-medium">{quotation.projectLocation}</span>
                          </div>
                        )}
                      </div>
                      
                      <div className="flex items-center space-x-2 ml-6">
                        <div className="p-3 bg-blue-500/10 rounded-xl group-hover:bg-blue-500/20 transition-colors duration-300">
                          <FiExternalLink className="text-blue-600 group-hover:text-blue-700 transition-colors duration-300" size={20} />
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>

          {/* Enhanced Footer */}
          <div className="border-t border-white/30 px-8 py-6 bg-gradient-to-r from-white/60 to-gray-50/40 backdrop-blur-sm">
            <div className="flex justify-between items-center">
              <div className="flex items-center space-x-3">
                <span className="text-sm font-semibold text-gray-700 bg-white/60 px-3 py-1 rounded-full border border-white/30">
                  {quotations.length} quotation{quotations.length !== 1 ? 's' : ''} found
                </span>
              </div>
              <button
                onClick={() => setShowQuotationsModal(false)}
                className="px-6 py-3 text-sm font-semibold text-gray-700 bg-white/80 border border-white/30 rounded-xl hover:bg-white hover:shadow-lg transition-all duration-300 backdrop-blur-sm"
              >
                Close Preview
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    )}
  </AnimatePresence>
);

// Enhanced Sales Orders Modal Component
const SalesOrdersModal = () => (
  <AnimatePresence>
    {showSalesOrdersModal && (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        onClick={() => setShowSalesOrdersModal(false)}
      >
        {/* Enhanced Backdrop with Glass Effect */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="absolute inset-0 bg-gradient-to-br from-emerald-900/20 via-teal-900/15 to-green-900/25 backdrop-blur-xl"
        />
        
        {/* Floating Particles Effect */}
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute top-1/4 right-1/4 w-2 h-2 bg-emerald-400/30 rounded-full blur-sm animate-float"></div>
          <div className="absolute top-1/3 left-1/3 w-1 h-1 bg-teal-400/40 rounded-full blur-sm animate-float-delayed"></div>
          <div className="absolute bottom-1/4 right-1/3 w-3 h-3 bg-green-400/20 rounded-full blur-sm animate-float-slow"></div>
        </div>

        <motion.div
          initial={{ scale: 0.9, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.9, opacity: 0, y: 20 }}
          transition={{ type: "spring", damping: 25, stiffness: 300 }}
          className="relative bg-white/80 backdrop-blur-2xl rounded-3xl shadow-2xl border border-white/40 w-full max-w-5xl max-h-[85vh] overflow-hidden"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Enhanced Header with Glass Gradient */}
          <div className="relative bg-gradient-to-r from-emerald-600/90 to-teal-700/90 p-8 text-white border-b border-white/20">
            {/* Subtle Pattern Overlay */}
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,rgba(255,255,255,0.15)_1px,transparent_0)] bg-[length:20px_20px]"></div>
            
            <div className="relative flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="p-3 bg-white/20 rounded-2xl backdrop-blur-sm border border-white/30 shadow-lg">
                  <FiShoppingCart className="text-white" size={28} />
                </div>
                <div>
                  <h2 className="text-3xl font-bold bg-gradient-to-r from-white to-emerald-100 bg-clip-text text-transparent">
                    Customer Sales Orders
                  </h2>
                  <p className="text-emerald-100/90 mt-2 text-lg font-medium">
                    {selectedCustomer?.customerName} • <span className="font-mono">{selectedCustomer?.customerId}</span>
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowSalesOrdersModal(false)}
                className="p-3 hover:bg-white/20 rounded-2xl transition-all duration-300 hover:scale-110 border border-white/20 backdrop-blur-sm"
              >
                <FiX size={24} />
              </button>
            </div>
          </div>

          {/* Enhanced Content Area */}
          <div className="p-8 overflow-auto max-h-[60vh] bg-gradient-to-b from-white/50 to-gray-50/30">
            {modalLoading ? (
              <div className="flex flex-col items-center justify-center py-16">
                <div className="relative">
                  <div className="animate-spin rounded-full h-16 w-16 border-4 border-emerald-200 border-t-emerald-600"></div>
                  <div className="absolute inset-0 animate-spin rounded-full h-16 w-16 border-4 border-transparent border-t-teal-600 opacity-70" style={{ animationDirection: 'reverse' }}></div>
                </div>
                <p className="mt-4 text-gray-600 font-medium">Loading sales orders...</p>
              </div>
            ) : salesOrders.length === 0 ? (
              <div className="text-center py-16">
                <div className="p-6 bg-gradient-to-br from-emerald-50 to-teal-50 rounded-3xl w-24 h-24 mx-auto mb-6 flex items-center justify-center border border-white shadow-lg">
                  <FiShoppingCart className="text-emerald-400" size={32} />
                </div>
                <h3 className="text-2xl font-bold text-gray-800 mb-3">No Sales Orders Found</h3>
                <p className="text-gray-600 text-lg max-w-md mx-auto">
                  This customer doesn't have any sales orders yet. Convert a quotation to get started.
                </p>
              </div>
            ) : (
              <div className="grid gap-6">
                {salesOrders.map((order, index) => (
                  <motion.div
                    key={order.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    whileHover={{ scale: 1.02, y: -2 }}
                    className="relative bg-white/70 backdrop-blur-sm rounded-2xl p-6 hover:shadow-2xl transition-all duration-300 cursor-pointer group border border-white/50 shadow-lg"
                    onClick={() => handleViewSalesOrder(order.id)}
                  >
                    {/* Hover Gradient Overlay */}
                    <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/5 to-teal-500/5 rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                    
                    <div className="relative flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center space-x-4 mb-4">
                          <h3 className="text-xl font-bold text-gray-900 group-hover:text-emerald-600 transition-colors duration-300">
                            Order #{order.soNumber}
                          </h3>
                          <span className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-semibold backdrop-blur-sm border ${
                            order.status === 'Completed' ? 'bg-green-100/80 text-green-800 border-green-200' :
                            order.status === 'Confirmed' ? 'bg-blue-100/80 text-blue-800 border-blue-200' :
                            order.status === 'Open' ? 'bg-yellow-100/80 text-yellow-800 border-yellow-200' :
                            'bg-gray-100/80 text-gray-800 border-gray-200'
                          }`}>
                            {order.status || 'Open'}
                          </span>
                        </div>
                        
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 text-sm">
                          <div className="flex items-center space-x-3 bg-white/50 rounded-xl p-3 border border-white/30">
                            <div className="p-2 bg-orange-100/50 rounded-lg">
                              <FiCalendar className="text-orange-600" size={18} />
                            </div>
                            <div>
                              <p className="text-gray-600 text-xs font-medium">ORDER DATE</p>
                              <p className="font-semibold text-gray-900">{order.orderDate || 'N/A'}</p>
                            </div>
                          </div>
                          
                          <div className="flex items-center space-x-3 bg-white/50 rounded-xl p-3 border border-white/30">
                            <div className="p-2 bg-emerald-100/50 rounded-lg">
                            <span className="w-4 h-4 mr-1 text-emerald-600">₹</span>
                              {/* <FiDollarSign className="text-emerald-600" size={18} /> */}
                            </div>
                            <div>
                              <p className="text-gray-600 text-xs font-medium">TOTAL VALUE</p>
                              <p className="font-semibold text-emerald-600">
                                {order.totalValue ? formatCurrency(order.totalValue) : 'N/A'}
                              </p>
                            </div>
                          </div>
                          
                          <div className="flex items-center space-x-3 bg-white/50 rounded-xl p-3 border border-white/30">
                            <div className="p-2 bg-purple-100/50 rounded-lg">
                              <FiPackage className="text-purple-600" size={18} />
                            </div>
                            <div>
                              <p className="text-gray-600 text-xs font-medium">ITEMS</p>
                              <p className="font-semibold text-gray-900">{order.items?.length || 0}</p>
                            </div>
                          </div>
                        </div>

                        {order.enquiryReference && (
                          <div className="flex items-center space-x-3 mt-4 bg-white/50 rounded-xl p-3 border border-white/30">
                            <div className="p-2 bg-blue-100/50 rounded-lg">
                              <FiFileText className="text-blue-600" size={16} />
                            </div>
                            <span className="text-sm text-gray-700 font-medium">
                              Converted from: {order.enquiryReference}
                            </span>
                          </div>
                        )}
                      </div>
                      
                      <div className="flex items-center space-x-2 ml-6">
                        <div className="p-3 bg-emerald-500/10 rounded-xl group-hover:bg-emerald-500/20 transition-colors duration-300">
                          <FiExternalLink className="text-emerald-600 group-hover:text-emerald-700 transition-colors duration-300" size={20} />
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>

          {/* Enhanced Footer */}
          <div className="border-t border-white/30 px-8 py-6 bg-gradient-to-r from-white/60 to-gray-50/40 backdrop-blur-sm">
            <div className="flex justify-between items-center">
              <div className="flex items-center space-x-3">
                <span className="text-sm font-semibold text-gray-700 bg-white/60 px-3 py-1 rounded-full border border-white/30">
                  {salesOrders.length} sales order{salesOrders.length !== 1 ? 's' : ''} found
                </span>
              </div>
              <button
                onClick={() => setShowSalesOrdersModal(false)}
                className="px-6 py-3 text-sm font-semibold text-gray-700 bg-white/80 border border-white/30 rounded-xl hover:bg-white hover:shadow-lg transition-all duration-300 backdrop-blur-sm"
              >
                Close Preview
              </button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    )}
  </AnimatePresence>
);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="px-6 pt-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Customer Management</h1>
            <p className="text-gray-600 mt-1">View and manage all customer records</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={fetchCustomers}
              className="flex items-center bg-white text-gray-700 border border-gray-300 hover:bg-gray-50 px-4 py-2 rounded-lg shadow-sm transition-colors"
            >
              <FiRefreshCw className="mr-2" size={16} />
              Refresh
            </button>
            <Link to="/app/customers/new">
              <button className="flex items-center bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg shadow-sm transition-colors">
                <FiPlus className="mr-2" size={16} />
                New Customer
              </button>
            </Link>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
          <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
            <div className="flex items-center">
              <div className="p-2 rounded-lg bg-blue-50">
                <FiUser className="text-blue-600" size={20} />
              </div>
              <div className="ml-4">
                <h3 className="text-sm font-medium text-gray-600">Total Customers</h3>
                <p className="text-2xl font-semibold text-gray-900">{stats.total}</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
            <div className="flex items-center">
              <div className="p-2 rounded-lg bg-green-50">
                <FiCheckCircle className="text-green-600" size={20} />
              </div>
              <div className="ml-4">
                <h3 className="text-sm font-medium text-gray-600">Active</h3>
                <p className="text-2xl font-semibold text-green-600">{stats.active}</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
            <div className="flex items-center">
              <div className="p-2 rounded-lg bg-purple-50">
                <span className="text-purple-600 text-xl font-semibold">₹</span>
              </div>
              <div className="ml-4">
                <h3 className="text-sm font-medium text-gray-600">Total Quoted</h3>
                <p className="text-lg font-semibold text-purple-600">{formatCurrency(stats.totalQuotedValue)}</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
            <div className="flex items-center">
              <div className="p-2 rounded-lg bg-orange-50">
                <FiShoppingCart className="text-orange-600" size={20} />
              </div>
              <div className="ml-4">
                <h3 className="text-sm font-medium text-gray-600">Sales Orders</h3>
                <p className="text-2xl font-semibold text-orange-600">{stats.totalSalesOrders}</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
            <div className="flex items-center">
              <div className="p-2 rounded-lg bg-indigo-50">
                <FiFile className="text-indigo-600" size={20} />
              </div>
              <div className="ml-4">
                <h3 className="text-sm font-medium text-gray-600">Quotations</h3>
                <p className="text-2xl font-semibold text-indigo-600">{stats.totalQuotations}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Filters Toggle */}
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold text-gray-800">Customer Records</h2>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center text-sm text-gray-600 hover:text-gray-800 transition-colors"
          >
            <FiFilter className="mr-1" size={16} />
            {showFilters ? 'Hide Filters' : 'Show Filters'}
          </button>
        </div>

        {/* Filters Panel */}
        {showFilters && (
          <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm mb-6 transition-all duration-300">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Name</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FiSearch className="text-gray-400" size={14} />
                  </div>
                  <input
                    name="name"
                    value={filters.name}
                    onChange={handleFilterChange}
                    placeholder="Search name (min 3 chars)"
                    className="pl-10 w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FiMapPin className="text-gray-400" size={14} />
                  </div>
                  <input
                    name="city"
                    value={filters.city}
                    onChange={handleFilterChange}
                    placeholder="Filter by city"
                    className="pl-10 w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Location</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FiMapPin className="text-gray-400" size={14} />
                  </div>
                  <input
                    name="location"
                    value={filters.location}
                    onChange={handleFilterChange}
                    placeholder="Filter by location"
                    className="pl-10 w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <select
                  name="status"
                  value={filters.status}
                  onChange={handleFilterChange}
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                >
                  <option value="">All Status</option>
                  <option value="1">Active</option>
                  <option value="0">Inactive</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end mt-5">
              <button
                onClick={clearFilters}
                className="px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors mr-2"
              >
                Clear Filters
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Table Container */}
      <div className="px-6 pb-6">
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th
                    onClick={() => handleSort("customerId")}
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors group"
                  >
                    <div className="flex items-center">
                      Customer ID
                      {renderArrow("customerId")}
                    </div>
                  </th>
                  <th
                    onClick={() => handleSort("customerName")}
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors group"
                  >
                    <div className="flex items-center">
                      Customer Name
                      {renderArrow("customerName")}
                    </div>
                  </th>
                  <th
                    onClick={() => handleSort("totalQuotedValue")}
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors group"
                  >
                    <div className="flex items-center">
                      Total Quoted Value
                      {renderArrow("totalQuotedValue")}
                    </div>
                  </th>
                  <th
                    onClick={() => handleSort("totalSalesOrders")}
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors group"
                  >
                    <div className="flex items-center">
                      Sales Orders
                      {renderArrow("totalSalesOrders")}
                    </div>
                  </th>
                  <th
                    onClick={() => handleSort("totalQuotations")}
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors group"
                  >
                    <div className="flex items-center">
                      Quotations
                      {renderArrow("totalQuotations")}
                    </div>
                  </th>
                  <th
                    onClick={() => handleSort("conversionRatio")}
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors group"
                  >
                    <div className="flex items-center">
                      Conversion Ratio
                      {renderArrow("conversionRatio")}
                    </div>
                  </th>
                  <th
                    onClick={() => handleSort("status")}
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors group"
                  >
                    <div className="flex items-center">
                      Status
                      {renderArrow("status")}
                    </div>
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {loading ? (
                  <tr>
                    <td colSpan="8" className="px-6 py-12 text-center">
                      <div className="flex justify-center">
                        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-500"></div>
                      </div>
                      <p className="mt-3 text-gray-600">Loading customers...</p>
                    </td>
                  </tr>
                ) : paginatedCustomers.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="px-6 py-12 text-center">
                      <div className="flex flex-col items-center justify-center">
                        <div className="p-3 bg-gray-100 rounded-full mb-4">
                          <FiUser className="h-8 w-8 text-gray-400" />
                        </div>
                        <h3 className="text-lg font-medium text-gray-900 mb-1">No customers found</h3>
                        <p className="text-gray-500 max-w-md text-center">
                          {Object.values(filters).some(Boolean)
                            ? "Try adjusting your search or filter to find what you're looking for."
                            : "Get started by creating a new customer."}
                        </p>
                        {!Object.values(filters).some(Boolean) && (
                          <div className="mt-6">
                            <Link to="/app/customers/new">
                              <button className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-lg text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors">
                                <FiPlus className="-ml-1 mr-2 h-5 w-5" />
                                New Customer
                              </button>
                            </Link>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                ) : (
                  paginatedCustomers.map((cust) => (
                    <tr
                      key={cust.id}
                      className="hover:bg-gray-50/80 transition-colors cursor-pointer"
                      onClick={(e) => handleRowClick(cust.id, e)}
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-semibold text-gray-900 font-mono">
                          {cust.customerId}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {cust.customerName}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-green-600 flex items-center">
                          {formatCurrency(cust.totalQuotedValue)}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <button
                          onClick={(e) => handleSalesOrderClick(cust, e)}
                          className="text-sm font-medium text-gray-900 flex items-center hover:text-green-600 transition-colors group"
                          title={`View Sales Orders for ${cust.customerName}`}
                        >
                          <FiShoppingCart className="mr-1.5 text-gray-400 group-hover:text-green-500" size={14} />
                          {cust.totalSalesOrders}
                        </button>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <button
                          onClick={(e) => handleQuotationClick(cust, e)}
                          className="text-sm font-medium text-gray-900 flex items-center hover:text-blue-600 transition-colors group"
                          title={`View Quotations for ${cust.customerName}`}
                        >
                          <FiFile className="mr-1.5 text-gray-400 group-hover:text-blue-500" size={14} />
                          {cust.totalQuotations}
                        </button>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {formatPercentage(cust.conversionRatio)}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <StatusBadge status={cust.status} />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex justify-end dropdown-container">
                          <div className="relative inline-block text-left">
                            <button
                              ref={(el) => setButtonRef(cust.id, el)}
                              onClick={(e) => toggleDropdown(cust.id, e)}
                              className="action-button inline-flex justify-center w-9 h-9 rounded-lg items-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 focus:outline-none transition-colors"
                            >
                              <BsThreeDotsVertical />
                            </button>

                            {/* Dropdown menu with fixed positioning */}
                            <AnimatePresence>
                              {dropdownOpen === cust.id && (
                                <motion.div
                                  ref={(el) => setDropdownRef(cust.id, el)}
                                  initial={{ opacity: 0, scale: 0.95 }}
                                  animate={{ opacity: 1, scale: 1 }}
                                  exit={{ opacity: 0, scale: 0.95 }}
                                  transition={{ duration: 0.15 }}
                                  className="dropdown-menu fixed w-48 rounded-lg shadow-lg bg-white ring-1 ring-black ring-opacity-5 z-50 border border-gray-200"
                                  style={dropdownPosition}
                                >
                                  <div className="py-1" role="menu" aria-orientation="vertical">
                                    <Link
                                      to={`/app/customers/${cust.id}`}
                                      className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left transition-colors"
                                      role="menuitem"
                                      onClick={() => setDropdownOpen(null)}
                                    >
                                      <FiEye className="mr-3" size={16} />
                                      View Details
                                    </Link>

                                    <Link
                                      to={`/app/customers/edit/${cust.id}`}
                                      className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left transition-colors"
                                      role="menuitem"
                                      onClick={() => setDropdownOpen(null)}
                                    >
                                      <FiEdit className="mr-3" size={16} />
                                      Edit Customer
                                    </Link>

                                    <button
                                      onClick={() => {
                                        openAudit("Customer", cust.id);
                                        setDropdownOpen(null);
                                      }}
                                      className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left transition-colors"
                                      role="menuitem"
                                    >
                                      <FiFileText className="mr-3" size={16} />
                                      View Audit Trail
                                    </button>
                                  </div>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-6 py-4 bg-white border-t border-gray-200">
              <div className="flex-1 flex justify-between sm:hidden">
                <button
                  onClick={() => setPage((p) => Math.max(p - 1, 1))}
                  disabled={page === 1}
                  className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 transition-colors"
                >
                  Previous
                </button>
                <button
                  onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
                  disabled={page === totalPages}
                  className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 transition-colors"
                >
                  Next
                </button>
              </div>
              <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm text-gray-700">
                    Showing <span className="font-medium">{(page - 1) * PAGE_SIZE + 1}</span> to{' '}
                    <span className="font-medium">{Math.min(page * PAGE_SIZE, sortedCustomers.length)}</span> of{' '}
                    <span className="font-medium">{sortedCustomers.length}</span> results
                  </p>
                </div>
                <div>
                  <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                    <button
                      onClick={() => setPage(1)}
                      disabled={page === 1}
                      className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 transition-colors"
                    >
                      <span className="sr-only">First</span>
                      <FiChevronLeft className="h-5 w-5" />
                      <FiChevronLeft className="h-5 w-5 -ml-2" />
                    </button>
                    <button
                      onClick={() => setPage((p) => Math.max(p - 1, 1))}
                      disabled={page === 1}
                      className="relative inline-flex items-center px-2 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 transition-colors"
                    >
                      <span className="sr-only">Previous</span>
                      <FiChevronLeft className="h-5 w-5" />
                    </button>
                    <div className="flex items-center px-4">
                      <span className="text-sm text-gray-700">
                        Page <span className="font-medium">{page}</span> of <span className="font-medium">{totalPages}</span>
                      </span>
                    </div>
                    <button
                      onClick={() => setPage((p) => Math.min(p + 1, totalPages))}
                      disabled={page === totalPages}
                      className="relative inline-flex items-center px-2 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 transition-colors"
                    >
                      <span className="sr-only">Next</span>
                      <FiChevronRight className="h-5 w-5" />
                    </button>
                    <button
                      onClick={() => setPage(totalPages)}
                      disabled={page === totalPages}
                      className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50 transition-colors"
                    >
                      <span className="sr-only">Last</span>
                      <FiChevronRight className="h-5 w-5" />
                      <FiChevronRight className="h-5 w-5 -ml-2" />
                    </button>
                  </nav>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Modals */}
      <QuotationsModal />
      <SalesOrdersModal />

      {/* Audit Drawer */}
      {showDrawer && (
        <AuditTrailDrawer
          entityName={entity.name}
          entityId={entity.id}
          onClose={() => setShowDrawer(false)}
        />
      )}
    </div>
  );
}