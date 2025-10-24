import { useEffect, useState, useRef, useCallback } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { X, CheckCircle2, AlertCircle } from "lucide-react";
import {
  getSalesReturns,
  getSalesReturnById,
  getNextReturnNumber,
  updateSalesReturnStatus
} from "../../api/salesReturnApi";
import SalesReturnPrint from "./SalesReturnPrint";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import AuditTrailDrawer from "../../components/AuditTrailDrawer";
import {
  FiPlus,
  FiDownload,
  FiEye,
  FiEdit,
  FiTrash2,
  FiCheck,
  FiChevronLeft,
  FiChevronRight,
  FiArrowUp,
  FiArrowDown,
  FiClock,
  FiXCircle,
  FiFilter,
  FiRefreshCw,
  FiCalendar,
  FiUser,
  FiFileText,
  FiAlertTriangle,
  FiShoppingCart,
  FiCornerUpLeft,
  FiDollarSign,
  FiCreditCard,
  FiPieChart
} from "react-icons/fi";
import { BsThreeDotsVertical, BsSearch } from "react-icons/bs";
import { TbReceipt } from "react-icons/tb";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

const PAGE_SIZE = 25;
const SORTABLE_KEYS = ["returnNumber", "customerName", "returnDate", "status", "totalReturnValue"];

export default function SalesReturnList() {
  const [rows, setRows] = useState([]);
  const [filteredRows, setFilteredRows] = useState([]);
  const [rowMap, setRowMap] = useState({});
  const [sortedBy, setSortedBy] = useState("returnDate");
  const [sortOrder, setSortOrder] = useState("desc");
  const [filters, setFilters] = useState({
    returnNumber: "",
    customerName: "",
    invoiceNumber: "",
    orderNumber: "",
    status: "",
  });
  const [dateRange, setDateRange] = useState({
    startDate: null,
    endDate: null
  });
  const [page, setPage] = useState(1);
  const [confirmDlg, setConfirmDlg] = useState({ open: false, action: "", id: null });
  const [loading, setLoading] = useState(true);
  const [entity, setEntity] = useState({ name: "", id: null });
  const [showDrawer, setShowDrawer] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(null);
  const [error, setError] = useState({ show: false, message: "", details: [] });
  const [stats, setStats] = useState({ 
    total: 0, 
    open: 0, 
    approved: 0, 
    rejected: 0,
    totalValue: 0
  });
  const [showFilters, setShowFilters] = useState(false);
  const [statsFilter, setStatsFilter] = useState("all");
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedQuarter, setSelectedQuarter] = useState(
    Math.floor(((new Date().getMonth() + 9) % 12) / 3) + 1
  );
  const [selectedFinancialYear, setSelectedFinancialYear] = useState(
    new Date().getMonth() >= 3 ? new Date().getFullYear() : new Date().getFullYear() - 1
  );
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedRows, setSelectedRows] = useState(new Set());
  const [bulkActionsOpen, setBulkActionsOpen] = useState(false);
  const [statusCounts, setStatusCounts] = useState({
    Open: 0,
    Approved: 0,
    Rejected: 0
  });

  const printRefs = useRef({});
  const navigate = useNavigate();

  const openAudit = (id) => {
    setEntity({ name: "SalesReturn", id });
    setShowDrawer(true);
  };

  const toggleDropdown = (id) => {
    setDropdownOpen(dropdownOpen === id ? null : id);
  };

  useEffect(() => {
    fetchRows();
  }, []);

  const fetchRows = async () => {
    try {
      setLoading(true);
      const res = await getSalesReturns();
      const map = {};
      const list = (res.data || []).map((d) => {
        map[d.id] = d;
        return {
          id: d.id,
          returnNumber: d.returnNumber,
          customerName: d.customerName || d.customer?.customerName || "-",
          returnDate: d.returnDate,
          status: d.status || "Open",
          invoiceNumber: d.invoiceNumber || d.invoice?.invoiceNumber || "-",
          orderNumber: d.salesOrderNumber || d.salesOrder?.soNumber || "-",
          totalReturnValue: d.totalReturnValue || 0,
          reason: d.reason || "-"
        };
      });
      setRows(list);
      setRowMap(map);
      calculateStats(list);
      applyDateFilter(list);
    } catch (err) {
      console.error("Failed to fetch sales returns", err);
      setError({
        show: true,
        message: "Failed to load sales returns. Please try again.",
        details: []
      });
    } finally {
      setLoading(false);
    }
  };

  const isDateInPeriod = (dateString, period, value, year) => {
    if (!dateString) return false;

    const date = new Date(dateString);
    const dateMonth = date.getMonth() + 1;
    const dateYear = date.getFullYear();

    if (period === "month") {
      return dateMonth === value && dateYear === year;
    } else if (period === "quarter") {
      if (value === 1) return dateMonth >= 4 && dateMonth <= 6 && dateYear === year;
      if (value === 2) return dateMonth >= 7 && dateMonth <= 9 && dateYear === year;
      if (value === 3) return dateMonth >= 10 && dateMonth <= 12 && dateYear === year;
      if (value === 4) return dateMonth >= 1 && dateMonth <= 3 && dateYear === year + 1;
    } else if (period === "financialYear") {
      if (dateMonth >= 4) {
        return dateYear === year;
      } else {
        return dateYear === year + 1;
      }
    }

    return true;
  };

  const applyDateFilter = (list) => {
    let filteredList = list;

    // Apply custom date range filter
    if (dateRange.startDate && dateRange.endDate) {
      filteredList = filteredList.filter(item => {
        const itemDate = new Date(item.returnDate);
        return itemDate >= dateRange.startDate && itemDate <= dateRange.endDate;
      });
    }

    // Apply period filter
    if (statsFilter !== "all") {
      let value, year;

      if (statsFilter === "month") {
        value = selectedMonth;
        year = new Date().getFullYear();
      } else if (statsFilter === "quarter") {
        value = selectedQuarter;
        year = new Date().getFullYear();
      } else if (statsFilter === "financialYear") {
        value = null;
        year = selectedFinancialYear;
      }

      filteredList = filteredList.filter(item =>
        isDateInPeriod(item.returnDate, statsFilter, value, year)
      );
    }

    setFilteredRows(filteredList);
    return filteredList;
  };

  const calculateStats = (list) => {
    let filteredList = list;

    // Apply custom date range filter
    if (dateRange.startDate && dateRange.endDate) {
      filteredList = filteredList.filter(item => {
        const itemDate = new Date(item.returnDate);
        return itemDate >= dateRange.startDate && itemDate <= dateRange.endDate;
      });
    }

    // Apply period filter
    if (statsFilter !== "all") {
      let value, year;

      if (statsFilter === "month") {
        value = selectedMonth;
        year = new Date().getFullYear();
      } else if (statsFilter === "quarter") {
        value = selectedQuarter;
        year = selectedFinancialYear;
      } else if (statsFilter === "financialYear") {
        value = null;
        year = selectedFinancialYear;
      }

      filteredList = filteredList.filter(item =>
        isDateInPeriod(item.returnDate, statsFilter, value, year)
      );
    }

    const statsData = {
      total: filteredList.length,
      open: filteredList.filter(item => item.status === "Open").length,
      approved: filteredList.filter(item => item.status === "Approved").length,
      rejected: filteredList.filter(item => item.status === "Rejected").length,
      totalValue: filteredList.reduce((sum, item) => sum + (item.totalReturnValue || 0), 0)
    };

    // Calculate status counts for the status filter
    const statusCountsData = {
      Open: filteredList.filter(item => item.status === "Open").length,
      Approved: filteredList.filter(item => item.status === "Approved").length,
      Rejected: filteredList.filter(item => item.status === "Rejected").length
    };

    setStats(statsData);
    setStatusCounts(statusCountsData);
    setFilteredRows(filteredList);
  };

  useEffect(() => {
    if (rows.length > 0) {
      calculateStats(rows);
    }
  }, [statsFilter, selectedMonth, selectedQuarter, selectedFinancialYear, dateRange, rows]);

  const handleStatsFilterChange = (filterType) => {
    setStatsFilter(filterType);
    setPage(1);
  };

  const handleSort = (key) => {
    if (!SORTABLE_KEYS.includes(key)) return;
    setSortOrder(sortedBy === key && sortOrder === "asc" ? "desc" : "asc");
    setSortedBy(key);
  };

  const renderArrow = (key) => {
    if (sortedBy !== key) return null;
    return sortOrder === "asc" ? <FiArrowUp className="inline ml-1" size={14} /> : <FiArrowDown className="inline ml-1" size={14} />;
  };

  const handleFilter = (e) => {
    setPage(1);
    setFilters((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
    setPage(1);
  };

  const handleDateRangeChange = (dates) => {
    const [start, end] = dates;
    setDateRange({ startDate: start, endDate: end });
    setPage(1);
  };

  const clearDateRange = () => {
    setDateRange({ startDate: null, endDate: null });
  };

  const filtered = filteredRows.filter((r) => {
    const returnMatch = !filters.returnNumber || r.returnNumber.toLowerCase().includes(filters.returnNumber.toLowerCase());
    const customerMatch = !filters.customerName || r.customerName.toLowerCase().includes(filters.customerName.toLowerCase());
    const invoiceMatch = !filters.invoiceNumber || r.invoiceNumber.toLowerCase().includes(filters.invoiceNumber.toLowerCase());
    const orderMatch = !filters.orderNumber || r.orderNumber.toLowerCase().includes(filters.orderNumber.toLowerCase());
    const statusMatch = !filters.status || filters.status === r.status;
    
    // Global search
    const globalSearch = !searchTerm || 
      r.returnNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.customerName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.invoiceNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      r.reason.toLowerCase().includes(searchTerm.toLowerCase());
    
    return returnMatch && customerMatch && invoiceMatch && orderMatch && statusMatch && globalSearch;
  });

  const sorted = [...filtered].sort((a, b) => {
    const aVal = a[sortedBy]?.toString().toLowerCase();
    const bVal = b[sortedBy]?.toString().toLowerCase();
    
    // Special handling for numeric values
    if (sortedBy === "totalReturnValue") {
      return sortOrder === "asc" ? (a.totalReturnValue - b.totalReturnValue) : (b.totalReturnValue - a.totalReturnValue);
    }
    
    return sortOrder === "asc" ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
  });

  const totalPages = Math.ceil(sorted.length / PAGE_SIZE);
  const paginated = sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const proceedConfirm = async () => {
    const { id, action } = confirmDlg;
    setConfirmDlg({ open: false, action: "", id: null });
    try {
      let status = action === "approve" ? "Approved" : "Rejected";
      await updateSalesReturnStatus(id, status);
      fetchRows();
    } catch (e) {
      console.error(e);
      setError({
        show: true,
        message: "Operation failed. Please try again.",
        details: []
      });
    }
  };

  const downloadPdf = async (row) => {
    const el = printRefs.current[row.id];
    if (!el) return;
    const clone = el.cloneNode(true);
    const box = document.createElement("div");
    box.style.position = "fixed";
    box.style.left = "-9999px";
    box.appendChild(clone);
    document.body.appendChild(box);

    const canvas = await html2canvas(clone, { scale: 2, useCORS: true });
    const pdf = new jsPDF("p", "pt", "a4");
    const w = pdf.internal.pageSize.getWidth();
    const h = (canvas.height * w) / canvas.width;
    pdf.addImage(ccanvas.toDataURL("image/png"), "PNG", 0, 0, w, h);
    pdf.save(`${row.returnNumber}.pdf`);
    document.body.removeChild(box);
  };

  const handleRowSelection = (id) => {
    const newSelected = new Set(selectedRows);
    if (newSelected.has(id)) {
      newSelected.delete(id);
    } else {
      newSelected.add(id);
    }
    setSelectedRows(newSelected);
  };

  const handleSelectAll = () => {
    if (selectedRows.size === paginated.length) {
      setSelectedRows(new Set());
    } else {
      setSelectedRows(new Set(paginated.map(item => item.id)));
    }
  };

  const handleBulkStatusUpdate = async (status) => {
    try {
      const promises = Array.from(selectedRows).map(id => 
        updateSalesReturnStatus(id, status)
      );
      await Promise.all(promises);
      setSelectedRows(new Set());
      setBulkActionsOpen(false);
      fetchRows();
    } catch (error) {
      console.error("Bulk update failed:", error);
      setError({
        show: true,
        message: "Bulk update failed. Please try again.",
        details: []
      });
    }
  };

  const StatusBadge = ({ status }) => {
    const statusConfig = {
      Open: { bg: "bg-amber-100", text: "text-amber-800", icon: <FiClock className="mr-1" size={12} /> },
      Approved: { bg: "bg-emerald-100", text: "text-emerald-800", icon: <FiCheck className="mr-1" size={12} /> },
      Rejected: { bg: "bg-rose-100", text: "text-rose-800", icon: <FiXCircle className="mr-1" size={12} /> },
    };

    const config = statusConfig[status] || statusConfig.Open;

    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${config.bg} ${config.text}`}>
        {config.icon}
        {status}
      </span>
    );
  };

  const formatDate = (dateString) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    }).format(amount);
  };

  const getFinancialYearOptions = () => {
    const currentYear = new Date().getFullYear();
    const years = [];

    for (let i = currentYear - 2; i <= currentYear + 8; i++) {
      years.push(i);
    }
    return years;
  };

  const getQuarterRanges = () => {
    return {
      1: "Q1 (Apr - Jun)",
      2: "Q2 (Jul - Sep)",
      3: "Q3 (Oct - Dec)",
      4: "Q4 (Jan - Mar)"
    };
  };

  const quarterRanges = getQuarterRanges();

  return (
    <div className="min-h-screen bg-gray-50">
      {error.show && (
        <div className="fixed top-4 right-4 z-50 max-w-md animate-fade-in">
          <div className="bg-red-50 border-l-4 border-red-500 p-4 rounded-md shadow-lg">
            <div className="flex">
              <div className="flex-shrink-0">
                <FiXCircle className="h-5 w-5 text-red-400" />
              </div>
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800 flex items-center">
                  <FiAlertTriangle className="mr-1" />
                  {error.message}
                </h3>
                {error.details.length > 0 && (
                  <div className="mt-2 text-sm text-red-700">
                    <ul className="list-disc pl-5 space-y-1">
                      {error.details.map((detail, index) => (
                        <li key={index}>{detail}</li>
                      ))}
                    </ul>
                  </div>
                )}
                <div className="mt-4">
                  <button
                    type="button"
                    className="bg-red-50 text-red-800 hover:bg-red-100 px-2 py-1 rounded-md text-sm font-medium transition-colors"
                    onClick={() => setError({ show: false, message: "", details: [] })}
                  >
                    Dismiss
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="px-6 pt-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Sales Return Management</h1>
            <p className="text-gray-600 mt-1">View and manage all sales return records</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={fetchRows}
              className="flex items-center bg-white text-gray-700 border border-gray-300 hover:bg-gray-50 px-4 py-2 rounded-lg shadow-sm transition-colors"
            >
              <FiRefreshCw className="mr-2" size={16} />
              Refresh
            </button>
            <button
              onClick={() => navigate("/app/sales-returns/new")}
              className="flex items-center bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg shadow-sm transition-colors"
            >
              <FiPlus className="mr-2" size={16} />
              New Return
            </button>
          </div>
        </div>

        {/* Global Search */}
        <div className="mb-6">
          <div className="relative max-w-md">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <BsSearch className="text-gray-400" size={16} />
            </div>
            <input
              type="text"
              value={searchTerm}
              onChange={handleSearch}
              placeholder="Search across all fields..."
              className="pl-10 w-full px-4 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm("")}
                className="absolute inset-y-0 right-0 pr-3 flex items-center"
              >
                <X className="text-gray-400 hover:text-gray-600" size={16} />
              </button>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 mb-4">
          <span className="text-sm font-medium text-gray-700">View stats for:</span>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => handleStatsFilterChange("all")}
              className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${statsFilter === "all"
                ? "bg-blue-600 text-white"
                : "bg-white text-gray-700 border border-gray-300 hover:bg-gray-50"
                }`}
            >
              All Time
            </button>
            <button
              onClick={() => handleStatsFilterChange("month")}
              className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${statsFilter === "month"
                ? "bg-blue-600 text-white"
                : "bg-white text-gray-700 border border-gray-300 hover:bg-gray-50"
                }`}
            >
              Month
            </button>
            <button
              onClick={() => handleStatsFilterChange("quarter")}
              className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${statsFilter === "quarter"
                ? "bg-blue-600 text-white"
                : "bg-white text-gray-700 border border-gray-300 hover:bg-gray-50"
                }`}
            >
              Quarter
            </button>
            <button
              onClick={() => handleStatsFilterChange("financialYear")}
              className={`px-3 py-1.5 text-sm rounded-lg transition-colors ${statsFilter === "financialYear"
                ? "bg-blue-600 text-white"
                : "bg-white text-gray-700 border border-gray-300 hover:bg-gray-50"
                }`}
            >
              Financial Year
            </button>
          </div>

          {statsFilter === "month" && (
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
              className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value={1}>January</option>
              <option value={2}>February</option>
              <option value={3}>March</option>
              <option value={4}>April</option>
              <option value={5}>May</option>
              <option value={6}>June</option>
              <option value={7}>July</option>
              <option value={8}>August</option>
              <option value={9}>September</option>
              <option value={10}>October</option>
              <option value={11}>November</option>
              <option value={12}>December</option>
            </select>
          )}

          {statsFilter === "quarter" && (
            <select
              value={selectedQuarter}
              onChange={(e) => setSelectedQuarter(parseInt(e.target.value))}
              className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              <option value={1}>{quarterRanges[1]}</option>
              <option value={2}>{quarterRanges[2]}</option>
              <option value={3}>{quarterRanges[3]}</option>
              <option value={4}>{quarterRanges[4]}</option>
            </select>
          )}

          {statsFilter === "financialYear" && (
            <select
              value={selectedFinancialYear}
              onChange={(e) => setSelectedFinancialYear(parseInt(e.target.value))}
              className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            >
              {getFinancialYearOptions().map(year => (
                <option key={year} value={year}>
                  FY {year}-{year + 1}
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Date Range Picker */}
        <div className="mb-6">
          <label className="block text-sm font-medium text-gray-700 mb-2">Custom Date Range</label>
          <div className="flex items-center gap-2">
            <DatePicker
              selected={dateRange.startDate}
              onChange={handleDateRangeChange}
              startDate={dateRange.startDate}
              endDate={dateRange.endDate}
              selectsRange
              isClearable
              placeholderText="Select date range"
              className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            {dateRange.startDate && (
              <button
                onClick={clearDateRange}
                className="px-3 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
          <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
            <div className="flex items-center">
              <div className="p-2 rounded-lg bg-blue-50">
                <FiCornerUpLeft className="text-blue-600" size={20} />
              </div>
              <div className="ml-4">
                <h3 className="text-sm font-medium text-gray-600">Total Returns</h3>
                <p className="text-2xl font-semibold text-gray-900">{stats.total}</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
            <div className="flex items-center">
              <div className="p-2 rounded-lg bg-amber-50">
                <FiClock className="text-amber-600" size={20} />
              </div>
              <div className="ml-4">
                <h3 className="text-sm font-medium text-gray-600">Open</h3>
                <p className="text-2xl font-semibold text-amber-600">{stats.open}</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
            <div className="flex items-center">
              <div className="p-2 rounded-lg bg-emerald-50">
                <FiCheck className="text-emerald-600" size={20} />
              </div>
              <div className="ml-4">
                <h3 className="text-sm font-medium text-gray-600">Approved</h3>
                <p className="text-2xl font-semibold text-emerald-600">{stats.approved}</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
            <div className="flex items-center">
              <div className="p-2 rounded-lg bg-rose-50">
                <FiXCircle className="text-rose-600" size={20} />
              </div>
              <div className="ml-4">
                <h3 className="text-sm font-medium text-gray-600">Rejected</h3>
                <p className="text-2xl font-semibold text-rose-600">{stats.rejected}</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
            <div className="flex items-center">
              <div className="p-2 rounded-lg bg-purple-50">
                <FiDollarSign className="text-purple-600" size={20} />
              </div>
              <div className="ml-4">
                <h3 className="text-sm font-medium text-gray-600">Total Value</h3>
                <p className="text-2xl font-semibold text-purple-600">{formatCurrency(stats.totalValue)}</p>
              </div>
            </div>
          </div>
        </div>

        {(statsFilter !== "all" || dateRange.startDate) && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-4">
            <div className="flex items-center">
              <FiFilter className="text-blue-600 mr-2" />
              <span className="text-sm text-blue-800">
                Showing data for:{" "}
                {statsFilter === "month" &&
                  `Month: ${new Date(0, selectedMonth - 1).toLocaleString('default', { month: 'long' })} ${new Date().getFullYear()}`
                }
                {statsFilter === "quarter" &&
                  `Quarter: ${quarterRanges[selectedQuarter]} ${new Date().getFullYear()}`
                }
                {statsFilter === "financialYear" &&
                  `Financial Year: ${selectedFinancialYear}-${selectedFinancialYear + 1}`
                }
                {dateRange.startDate && 
                  `, Date Range: ${dateRange.startDate.toLocaleDateString()} to ${dateRange.endDate.toLocaleDateString()}`
                }
              </span>
              <button
                onClick={() => {
                  handleStatsFilterChange("all");
                  clearDateRange();
                }}
                className="ml-auto text-blue-600 hover:text-blue-800 text-sm font-medium"
              >
                Clear Filter
              </button>
            </div>
          </div>
        )}

        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold text-gray-800">Sales Return Records</h2>
          <div className="flex items-center gap-3">
            {selectedRows.size > 0 && (
              <div className="relative">
                <button
                  onClick={() => setBulkActionsOpen(!bulkActionsOpen)}
                  className="flex items-center bg-blue-600 text-white px-3 py-1.5 rounded-lg text-sm"
                >
                  Bulk Actions
                  <FiChevronDown className="ml-1" size={14} />
                </button>
                
                {bulkActionsOpen && (
                  <div className="absolute right-0 mt-1 w-48 rounded-lg shadow-lg bg-white ring-1 ring-black ring-opacity-5 z-10 border border-gray-200 animate-fade-in">
                    <div className="py-1">
                      <button
                        onClick={() => handleBulkStatusUpdate("Approved")}
                        className="flex items-center px-4 py-2 text-sm text-emerald-700 hover:bg-emerald-50 w-full text-left transition-colors"
                      >
                        <FiCheck className="mr-3" size={16} />
                        Approve Selected
                      </button>
                      <button
                        onClick={() => handleBulkStatusUpdate("Rejected")}
                        className="flex items-center px-4 py-2 text-sm text-rose-700 hover:bg-rose-50 w-full text-left transition-colors"
                      >
                        <FiXCircle className="mr-3" size={16} />
                        Reject Selected
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center text-sm text-gray-600 hover:text-gray-800 transition-colors"
            >
              <FiFilter className="mr-1" size={16} />
              {showFilters ? 'Hide Filters' : 'Show Filters'}
            </button>
          </div>
        </div>

        {showFilters && (
          <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm mb-6 transition-all duration-300">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Return Number</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <BsSearch className="text-gray-400" size={14} />
                  </div>
                  <input
                    name="returnNumber"
                    value={filters.returnNumber}
                    onChange={handleFilter}
                    placeholder="Search by return number"
                    className="pl-10 w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Customer Name</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FiUser className="text-gray-400" size={14} />
                  </div>
                  <input
                    name="customerName"
                    value={filters.customerName}
                    onChange={handleFilter}
                    placeholder="Search by customer"
                    className="pl-10 w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Invoice Number</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <TbReceipt className="text-gray-400" size={14} />
                  </div>
                  <input
                    name="invoiceNumber"
                    value={filters.invoiceNumber}
                    onChange={handleFilter}
                    placeholder="Search by invoice"
                    className="pl-10 w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Order Number</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FiShoppingCart className="text-gray-400" size={14} />
                  </div>
                  <input
                    name="orderNumber"
                    value={filters.orderNumber}
                    onChange={handleFilter}
                    placeholder="Search by order"
                    className="pl-10 w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                <select
                  name="status"
                  value={filters.status}
                  onChange={handleFilter}
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                >
                  <option value="">All Statuses</option>
                  <option value="Open">Open ({statusCounts.Open})</option>
                  <option value="Approved">Approved ({statusCounts.Approved})</option>
                  <option value="Rejected">Rejected ({statusCounts.Rejected})</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end mt-5">
              <button
                onClick={() => setFilters({ returnNumber: "", customerName: "", invoiceNumber:"", orderNumber: "", status: "" })}
                className="px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Clear Filters
              </button>
            </div>
          </div>
        )}

        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    <input
                      type="checkbox"
                      checked={selectedRows.size === paginated.length && paginated.length > 0}
                      onChange={handleSelectAll}
                      className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                    />
                  </th>
                  <th 
                    className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                    onClick={() => handleSort("returnNumber")}
                  >
                    Return Number {renderArrow("returnNumber")}
                  </th>
                  <th 
                    className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                    onClick={() => handleSort("customerName")}
                  >
                    Customer {renderArrow("customerName")}
                  </th>
                  <th 
                    className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                    onClick={() => handleSort("returnDate")}
                  >
                    Return Date {renderArrow("returnDate")}
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Invoice Number
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Order Number
                  </th>
                  <th 
                    className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                    onClick={() => handleSort("totalReturnValue")}
                  >
                    Total Value {renderArrow("totalReturnValue")}
                  </th>
                  <th 
                    className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
                    onClick={() => handleSort("status")}
                  >
                    Status {renderArrow("status")}
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {loading ? (
                  <tr>
                    <td colSpan="9" className="px-4 py-6 text-center">
                      <div className="flex justify-center items-center">
                        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-600"></div>
                        <span className="ml-2 text-gray-600">Loading sales returns...</span>
                      </div>
                    </td>
                  </tr>
                ) : paginated.length === 0 ? (
                  <tr>
                    <td colSpan="9" className="px-4 py-6 text-center">
                      <div className="flex flex-col items-center justify-center text-gray-500">
                        <FiFileText className="text-gray-400 mb-2" size={32} />
                        <p className="text-lg font-medium">No sales returns found</p>
                        <p className="text-sm">Try adjusting your filters or create a new sales return</p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  paginated.map((row) => (
                    <tr key={row.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-4 py-3 whitespace-nowrap">
                        <input
                          type="checkbox"
                          checked={selectedRows.has(row.id)}
                          onChange={() => handleRowSelection(row.id)}
                          className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">
                        {row.returnNumber}
                      </td>
                      <td className="px-4 py-3 text-sm text-gray-900 max-w-xs truncate">
                        {row.customerName}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                        {formatDate(row.returnDate)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                        {row.invoiceNumber}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                        {row.orderNumber}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 font-medium">
                        {formatCurrency(row.totalReturnValue)}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap">
                        <StatusBadge status={row.status} />
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm font-medium relative">
                        <button
                          onClick={() => toggleDropdown(row.id)}
                          className="p-1 rounded-lg hover:bg-gray-100 transition-colors"
                        >
                          <BsThreeDotsVertical size={16} />
                        </button>
                        
                        {dropdownOpen === row.id && (
                          <div className="absolute right-0 mt-1 w-48 rounded-lg shadow-lg bg-white ring-1 ring-black ring-opacity-5 z-10 border border-gray-200 animate-fade-in">
                            <div className="py-1">
                              <Link
                                to={`/app/sales-returns/${row.id}`}
                                className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left transition-colors"
                              >
                                <FiEye className="mr-3" size={16} />
                                View Details
                              </Link>
                              <Link
                                to={`/app/sales-returns/${row.id}/edit`}
                                className="flex items-center px-4 py-2 text-sm text-blue-700 hover:bg-blue-50 w-full text-left transition-colors"
                              >
                                <FiEdit className="mr-3" size={16} />
                                Edit
                              </Link>
                              <button
                                onClick={() => downloadPdf(row)}
                                className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left transition-colors"
                              >
                                <FiDownload className="mr-3" size={16} />
                                Download PDF
                              </button>
                              <button
                                onClick={() => openAudit(row.id)}
                                className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left transition-colors"
                              >
                                <FiFileText className="mr-3" size={16} />
                                Audit Trail
                              </button>
                              {row.status === "Open" && (
                                <>
                                  <button
                                    onClick={() => setConfirmDlg({ open: true, action: "approve", id: row.id })}
                                    className="flex items-center px-4 py-2 text-sm text-emerald-700 hover:bg-emerald-50 w-full text-left transition-colors"
                                  >
                                    <FiCheck className="mr-3" size={16} />
                                    Approve
                                  </button>
                                  <button
                                    onClick={() => setConfirmDlg({ open: true, action: "reject", id: row.id })}
                                    className="flex items-center px-4 py-2 text-sm text-rose-700 hover:bg-rose-50 w-full text-left transition-colors"
                                  >
                                    <FiXCircle className="mr-3" size={16} />
                                    Reject
                                  </button>
                                </>
                              )}
                            </div>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          <div className="px-4 py-3 bg-gray-50 border-t border-gray-200 flex items-center justify-between">
            <div className="text-sm text-gray-700">
              Showing <span className="font-medium">{(page - 1) * PAGE_SIZE + 1}</span> to{" "}
              <span className="font-medium">{Math.min(page * PAGE_SIZE, sorted.length)}</span> of{" "}
              <span className="font-medium">{sorted.length}</span> results
            </div>
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setPage(Math.max(1, page - 1))}
                disabled={page === 1}
                className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <FiChevronLeft size={16} />
              </button>
              
              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                const pageNum = page <= 3 ? i + 1 : 
                              page >= totalPages - 2 ? totalPages - 4 + i : 
                              page - 2 + i;
                return pageNum > 0 && pageNum <= totalPages ? (
                  <button
                    key={pageNum}
                    onClick={() => setPage(pageNum)}
                    className={`px-3 py-1.5 border rounded-lg text-sm transition-colors ${
                      page === pageNum
                        ? "bg-blue-600 text-white border-blue-600"
                        : "border-gray-300 text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    {pageNum}
                  </button>
                ) : null;
              })}
              
              <button
                onClick={() => setPage(Math.min(totalPages, page + 1))}
                disabled={page === totalPages}
                className="px-3 py-1.5 border border-gray-300 rounded-lg text-sm text-gray-700 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <FiChevronRight size={16} />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Confirmation Dialog */}
      <AnimatePresence>
        {confirmDlg.open && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-white rounded-xl p-6 max-w-md w-full"
            >
              <div className="flex items-center mb-4">
                <div className={`p-2 rounded-lg ${
                  confirmDlg.action === "approve" ? "bg-emerald-100" : "bg-rose-100"
                }`}>
                  {confirmDlg.action === "approve" ? (
                    <CheckCircle2 className="text-emerald-600" size={24} />
                  ) : (
                    <AlertCircle className="text-rose-600" size={24} />
                  )}
                </div>
                <div className="ml-4">
                  <h3 className="text-lg font-semibold text-gray-900">
                    {confirmDlg.action === "approve" ? "Approve Sales Return" : "Reject Sales Return"}
                  </h3>
                  <p className="text-sm text-gray-600">
                    Are you sure you want to {confirmDlg.action} this sales return?
                  </p>
                </div>
              </div>
              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => setConfirmDlg({ open: false, action: "", id: null })}
                  className="px-4 py-2 text-sm text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={proceedConfirm}
                  className={`px-4 py-2 text-sm text-white rounded-lg transition-colors ${
                    confirmDlg.action === "approve" 
                      ? "bg-emerald-600 hover:bg-emerald-700" 
                      : "bg-rose-600 hover:bg-rose-700"
                  }`}
                >
                  {confirmDlg.action === "approve" ? "Approve" : "Reject"}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Audit Trail Drawer */}
      {showDrawer && entity.id && (
              <AuditTrailDrawer
                open={showDrawer}
                onClose={() => setShowDrawer(false)}
                entityName={entity.name}
                entityId={entity.id}
              />
            )}

      {/* Hidden print components */}
      {rows.map((row) => (
        <div key={row.id} ref={(el) => (printRefs.current[row.id] = el)} className="hidden">
          <SalesReturnPrint data={rowMap[row.id]} />
        </div>
      ))}
    </div>
  );
}
