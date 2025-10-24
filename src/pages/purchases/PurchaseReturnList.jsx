import { useEffect, useState, useRef } from "react";
import { useNavigate, Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { X, CheckCircle2, AlertCircle } from "lucide-react";
import {
  getPurchaseReturns,
  confirmPurchaseReturn,
  cancelPurchaseReturn,
  getPurchaseReturnById,
  getNextReturnNumber
} from "../../api/purchaseReturnApi";
import PurchaseReturnPrint from "./PurchaseReturnPrint";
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
  FiTruck,
  FiCornerUpLeft
} from "react-icons/fi";
import { BsThreeDotsVertical, BsSearch } from "react-icons/bs";

const PAGE_SIZE = 25;
const SORTABLE_KEYS = ["returnNumber", "supplierName", "returnDate", "status"];

export default function PurchaseReturnList() {
  const [rows, setRows] = useState([]);
  const [filteredRows, setFilteredRows] = useState([]);
  const [rowMap, setRowMap] = useState({});
  const [sortedBy, setSortedBy] = useState("returnDate");
  const [sortOrder, setSortOrder] = useState("desc");
  const [filters, setFilters] = useState({
    returnNumber: "",
    supplierName: "",
    status: "",
  });
  const [page, setPage] = useState(1);
  const [confirmDlg, setConfirmDlg] = useState({ open: false, action: "", id: null });
  const [loading, setLoading] = useState(true);
  const [entity, setEntity] = useState({ name: "", id: null });
  const [showDrawer, setShowDrawer] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(null);
  const [error, setError] = useState({ show: false, message: "", details: [] });
  const [stats, setStats] = useState({ total: 0, open: 0, confirmed: 0, cancelled: 0 });
  const [showFilters, setShowFilters] = useState(false);
  const [statsFilter, setStatsFilter] = useState("all");
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedQuarter, setSelectedQuarter] = useState(
    Math.floor(((new Date().getMonth() + 9) % 12) / 3) + 1
  );
  const [selectedFinancialYear, setSelectedFinancialYear] = useState(
    new Date().getMonth() >= 3 ? new Date().getFullYear() : new Date().getFullYear() - 1
  );

  const printRefs = useRef({});
  const navigate = useNavigate();

  const openAudit = (id) => {
    setEntity({ name: "PurchaseReturn", id });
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
      const res = await getPurchaseReturns();
      const map = {};
      const list = (res.data || []).map((d) => {
        map[d.id] = d;
        return {
          id: d.id,
          returnNumber: d.returnNumber,
          supplierName: d.supplierName || d.supplier?.supplierName || "-",
          returnDate: d.returnDate,
          status: d.status || "Open",
          receiptNumber: d.receiptNumber || d.receipt?.receiptNumber || "-",
          orderNumber: d.purchaseOrderNumber || d.purchaseOrder?.poNumber || "-",
          totalReturnValue: d.totalReturnValue || 0
        };
      });
      setRows(list);
      setRowMap(map);
      calculateStats(list);
      applyDateFilter(list);
    } catch (err) {
      console.error("Failed to fetch purchase returns", err);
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

      filteredList = list.filter(item =>
        isDateInPeriod(item.returnDate, statsFilter, value, year)
      );
    }

    setFilteredRows(filteredList);
    return filteredList;
  };

  const calculateStats = (list) => {
    let filteredList = list;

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

      filteredList = list.filter(item =>
        isDateInPeriod(item.returnDate, statsFilter, value, year)
      );
    }

    const statsData = {
      total: filteredList.length,
      open: filteredList.filter(item => item.status === "Open").length,
      confirmed: filteredList.filter(item => item.status === "Confirmed").length,
      cancelled: filteredList.filter(item => item.status === "Cancelled").length,
    };

    setStats(statsData);
    setFilteredRows(filteredList);
  };

  useEffect(() => {
    if (rows.length > 0) {
      calculateStats(rows);
    }
  }, [statsFilter, selectedMonth, selectedQuarter, selectedFinancialYear, rows]);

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

  const filtered = filteredRows.filter((r) => {
    const returnMatch = !filters.returnNumber || r.returnNumber.toLowerCase().includes(filters.returnNumber.toLowerCase());
    const supplierMatch = !filters.supplierName || r.supplierName.toLowerCase().includes(filters.supplierName.toLowerCase());
    const statusMatch = !filters.status || filters.status === r.status;
    return returnMatch && supplierMatch && statusMatch;
  });

  const sorted = [...filtered].sort((a, b) => {
    const aVal = a[sortedBy]?.toString().toLowerCase();
    const bVal = b[sortedBy]?.toString().toLowerCase();
    return sortOrder === "asc" ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
  });

  const totalPages = Math.ceil(sorted.length / PAGE_SIZE);
  const paginated = sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const proceedConfirm = async () => {
    const { id, action } = confirmDlg;
    setConfirmDlg({ open: false, action: "", id: null });
    try {
      if (action === "confirm") {
        await confirmPurchaseReturn(id);
      } else if (action === "cancel") {
        const res = await getPurchaseReturnById(id);
        const hasItems = res.items?.length > 0;
        if (hasItems) {
          setError({
            show: true,
            message: "Return cannot be cancelled as it contains items.",
            details: []
          });
          return;
        }
        await cancelPurchaseReturn(id);
      }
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
    pdf.addImage(canvas.toDataURL("image/png"), "PNG", 0, 0, w, h);
    pdf.save(`${row.returnNumber}.pdf`);
    document.body.removeChild(box);
  };

  const StatusBadge = ({ status }) => {
    const statusConfig = {
      Open: { bg: "bg-amber-100", text: "text-amber-800", icon: <FiClock className="mr-1" size={12} /> },
      Confirmed: { bg: "bg-emerald-100", text: "text-emerald-800", icon: <FiCheck className="mr-1" size={12} /> },
      Cancelled: { bg: "bg-rose-100", text: "text-rose-800", icon: <FiTrash2 className="mr-1" size={12} /> },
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
            <h1 className="text-2xl font-bold text-gray-900">Purchase Return Management</h1>
            <p className="text-gray-600 mt-1">View and manage all purchase return records</p>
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
              onClick={() => navigate("/app/purchase-returns/new")}
              className="flex items-center bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg shadow-sm transition-colors"
            >
              <FiPlus className="mr-2" size={16} />
              New Return
            </button>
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

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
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
                <h3 className="text-sm font-medium text-gray-600">Confirmed</h3>
                <p className="text-2xl font-semibold text-emerald-600">{stats.confirmed}</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
            <div className="flex items-center">
              <div className="p-2 rounded-lg bg-rose-50">
                <FiXCircle className="text-rose-600" size={20} />
              </div>
              <div className="ml-4">
                <h3 className="text-sm font-medium text-gray-600">Cancelled</h3>
                <p className="text-2xl font-semibold text-rose-600">{stats.cancelled}</p>
              </div>
            </div>
          </div>
        </div>

        {statsFilter !== "all" && (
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
              </span>
              <button
                onClick={() => handleStatsFilterChange("all")}
                className="ml-auto text-blue-600 hover:text-blue-800 text-sm font-medium"
              >
                Clear Filter
              </button>
            </div>
          </div>
        )}

        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold text-gray-800">Purchase Return Records</h2>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center text-sm text-gray-600 hover:text-gray-800 transition-colors"
          >
            <FiFilter className="mr-1" size={16} />
            {showFilters ? 'Hide Filters' : 'Show Filters'}
          </button>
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
                <label className="block text-sm font-medium text-gray-700 mb-1">Supplier Name</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FiTruck className="text-gray-400" size={14} />
                  </div>
                  <input
                    name="supplierName"
                    value={filters.supplierName}
                    onChange={handleFilter}
                    placeholder="Search by supplier"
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
                  <option value="Open">Open</option>
                  <option value="Confirmed">Confirmed</option>
                  <option value="Cancelled">Cancelled</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end mt-5">
              <button
                onClick={() => setFilters({ returnNumber: "", supplierName: "", status: "" })}
                className="px-4 py-2 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors mr-2"
              >
                Clear Filters
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="px-6 pb-6">
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th
                    onClick={() => handleSort("returnNumber")}
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors group"
                  >
                    <div className="flex items-center">
                      Return Number
                      {renderArrow("returnNumber")}
                    </div>
                  </th>
                  <th
                    onClick={() => handleSort("supplierName")}
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors group"
                  >
                    <div className="flex items-center">
                      Supplier
                      {renderArrow("supplierName")}
                    </div>
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Receipt Number
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Order Number
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Total Value
                  </th>
                  <th
                    onClick={() => handleSort("returnDate")}
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors group"
                  >
                    <div className="flex items-center">
                      Return Date
                      {renderArrow("returnDate")}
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
                      <p className="mt-3 text-gray-600">Loading purchase returns...</p>
                    </td>
                  </tr>
                ) : paginated.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="px-6 py-12 text-center">
                      <div className="flex flex-col items-center justify-center">
                        <div className="p-3 bg-gray-100 rounded-full mb-4">
                          <FiCornerUpLeft className="h-8 w-8 text-gray-400" />
                        </div>
                        <h3 className="text-lg font-medium text-gray-900 mb-1">No purchase returns found</h3>
                        <p className="text-gray-500 max-w-md text-center">
                          {Object.values(filters).some(Boolean) || statsFilter !== "all"
                            ? "Try adjusting your search or filter to find what you're looking for."
                            : "Get started by creating a new purchase return."}
                        </p>
                        {!Object.values(filters).some(Boolean) && statsFilter === "all" && (
                          <div className="mt-6">
                            <button
                              onClick={() => navigate("/app/purchase-returns/new")}
                              className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-lg text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
                            >
                              <FiPlus className="-ml-1 mr-2 h-5 w-5" />
                              New Return
                            </button>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                ) : (
                  paginated.map((d) => (
                    <tr key={d.id} className="hover:bg-gray-50/80 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-semibold text-gray-900 font-mono">{d.returnNumber || "-"}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-700">{d.supplierName || "-"}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-600">{d.receiptNumber || "-"}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-600">{d.orderNumber || "-"}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">{formatCurrency(d.totalReturnValue)}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-600 flex items-center">
                          <FiCalendar className="mr-1.5 text-gray-400" size={14} />
                          {formatDate(d.returnDate)}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <StatusBadge status={d.status} />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex justify-end">
                          <div className="relative inline-block text-left">
                            <button
                              onClick={() => toggleDropdown(d.id)}
                              className="inline-flex justify-center w-9 h-9 rounded-lg items-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 focus:outline-none transition-colors"
                            >
                              <BsThreeDotsVertical />
                            </button>

                            {dropdownOpen === d.id && (
                              <div className="origin-top-right absolute right-0 mt-1 w-48 rounded-lg shadow-lg bg-white ring-1 ring-black ring-opacity-5 z-10 border border-gray-200 animate-fade-in">
                                <div className="py-1" role="menu" aria-orientation="vertical">
                                  <button
                                    onClick={() => {
                                      navigate(`/app/purchase-returns/${d.id}`);
                                      setDropdownOpen(null);
                                    }}
                                    className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left transition-colors"
                                    role="menuitem"
                                  >
                                    <FiEye className="mr-3" size={16} />
                                    View Details
                                  </button>

                                  {d.status?.toLowerCase() === "open" && (
                                    <button
                                      onClick={() => {
                                        navigate(`/app/purchase-returns/edit/${d.id}`);
                                        setDropdownOpen(null);
                                      }}
                                      className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left transition-colors"
                                      role="menuitem"
                                    >
                                      <FiEdit className="mr-3" size={16} />
                                      Edit Return
                                    </button>
                                  )}

                                  <button
                                    onClick={() => {
                                      downloadPdf(d);
                                      setDropdownOpen(null);
                                    }}
                                    className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left transition-colors"
                                    role="menuitem"
                                  >
                                    <FiDownload className="mr-3" size={16} />
                                    Download PDF
                                  </button>

                                  {d.status?.toLowerCase() === "open" && (
                                    <>
                                      <button
                                        onClick={() => {
                                          setConfirmDlg({ open: true, action: "confirm", id: d.id });
                                          setDropdownOpen(null);
                                        }}
                                        className="flex items-center px-4 py-2 text-sm text-emerald-700 hover:bg-emerald-50 w-full text-left transition-colors"
                                        role="menuitem"
                                      >
                                        <FiCheck className="mr-3" size={16} />
                                        Confirm Return
                                      </button>
                                      <button
                                        onClick={() => {
                                          setConfirmDlg({ open: true, action: "cancel", id: d.id });
                                          setDropdownOpen(null);
                                        }}
                                        className="flex items-center px-4 py-2 text-sm text-rose-700 hover:bg-rose-50 w-full text-left transition-colors"
                                        role="menuitem"
                                      >
                                        <FiTrash2 className="mr-3" size={16} />
                                        Cancel Return
                                      </button>
                                    </>
                                  )}

                                  <button
                                    onClick={() => {
                                      openAudit(d.id);
                                      setDropdownOpen(null);
                                    }}
                                    className="flex items-center px-4 py-2 text-sm text-gray-700 hover
                                                                          :bg-gray-100 w-full text-left transition-colors"
                                    role="menuitem"
                                  >
                                    <FiFileText className="mr-3" size={16} />
                                    View Audit Trail
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {!loading && paginated.length > 0 && (
            <div className="bg-white px-6 py-4 border-t border-gray-200">
              <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
                <div className="text-sm text-gray-700">
                  Showing <span className="font-medium">{(page - 1) * PAGE_SIZE + 1}</span> to{" "}
                  <span className="font-medium">
                    {Math.min(page * PAGE_SIZE, sorted.length)}
                  </span>{" "}
                  of <span className="font-medium">{sorted.length}</span> results
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setPage(Math.max(1, page - 1))}
                    disabled={page === 1}
                    className="p-2 rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <FiChevronLeft size={16} />
                  </button>

                  <div className="flex items-center gap-1">
                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                      const pageNum = page <= 3
                        ? i + 1
                        : page >= totalPages - 2
                          ? totalPages - 4 + i
                          : page - 2 + i;

                      if (pageNum > 0 && pageNum <= totalPages) {
                        return (
                          <button
                            key={pageNum}
                            onClick={() => setPage(pageNum)}
                            className={`w-8 h-8 rounded-lg text-sm font-medium transition-colors ${page === pageNum
                                ? "bg-blue-600 text-white"
                                : "border border-gray-300 hover:bg-gray-50 text-gray-700"
                              }`}
                          >
                            {pageNum}
                          </button>
                        );
                      }
                      return null;
                    })}

                    {totalPages > 5 && page < totalPages - 2 && (
                      <>
                        <span className="px-1">...</span>
                        <button
                          onClick={() => setPage(totalPages)}
                          className="w-8 h-8 rounded-lg border border-gray-300 hover:bg-gray-50 text-sm font-medium text-gray-700 transition-colors"
                        >
                          {totalPages}
                        </button>
                      </>
                    )}
                  </div>

                  <button
                    onClick={() => setPage(Math.min(totalPages, page + 1))}
                    disabled={page === totalPages}
                    className="p-2 rounded-lg border border-gray-300 hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <FiChevronRight size={16} />
                  </button>
                </div>
              </div>
            </div>
          )}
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
              className="bg-white rounded-xl shadow-lg max-w-md w-full p-6"
            >
              <div className="flex items-center mb-4">
                <div className={`p-2 rounded-full ${confirmDlg.action === "confirm" ? "bg-emerald-100" : "bg-rose-100"} mr-3`}>
                  {confirmDlg.action === "confirm" ? (
                    <CheckCircle2 className="text-emerald-600" size={24} />
                  ) : (
                    <AlertCircle className="text-rose-600" size={24} />
                  )}
                </div>
                <h3 className="text-lg font-semibold text-gray-900">
                  {confirmDlg.action === "confirm" ? "Confirm Purchase Return" : "Cancel Purchase Return"}
                </h3>
              </div>

              <p className="text-gray-600 mb-6">
                {confirmDlg.action === "confirm"
                  ? "Are you sure you want to confirm this purchase return? This action cannot be undone."
                  : "Are you sure you want to cancel this purchase return? This action cannot be undone."
                }
              </p>

              <div className="flex justify-end gap-3">
                <button
                  onClick={() => setConfirmDlg({ open: false, action: "", id: null })}
                  className="px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={proceedConfirm}
                  className={`px-4 py-2 text-white rounded-lg transition-colors ${confirmDlg.action === "confirm"
                      ? "bg-emerald-600 hover:bg-emerald-700"
                      : "bg-rose-600 hover:bg-rose-700"
                    }`}
                >
                  {confirmDlg.action === "confirm" ? "Confirm" : "Cancel Return"}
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

      {/* Hidden print containers */}
      {rows.map((row) => (
        <div key={row.id} ref={(el) => (printRefs.current[row.id] = el)} className="hidden">
          <PurchaseReturnPrint data={rowMap[row.id]} />
        </div>
      ))}
    </div>
  );
}