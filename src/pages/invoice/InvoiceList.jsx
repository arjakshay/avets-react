import React, { useEffect, useRef, useState } from "react"; // Added React import
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { X, AlertCircle, FileText, Calendar, User, DollarSign, Download, Eye, Clock } from "lucide-react";
import AuditTrailDrawer from "../../components/AuditTrailDrawer";
import { getInvoices, getInvoicePdf } from "../../api/invoiceApi";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import axios from "axios";
import { FiDownload, FiEye, FiChevronLeft, FiChevronRight, FiArrowUp, FiArrowDown, FiClock, FiFilter, FiRefreshCw, FiFileText, FiDollarSign, FiCalendar, FiUser } from "react-icons/fi";
import { BsThreeDotsVertical, BsSearch } from "react-icons/bs";
import InvoicePrint from "./InvoicePrint";

const PAGE_SIZE = 25;
const SORTABLE_KEYS = ["invoiceDate", "invoiceNumber", "soNumber", "customerName", "totalAmount"];

export default function InvoiceList() {
  const [rows, setRows] = useState([]);
  const [filteredRows, setFilteredRows] = useState([]);
  const [rowMap, setRowMap] = useState({});
  const [sortedBy, setSortedBy] = useState("invoiceDate");
  const [sortOrder, setSortOrder] = useState("desc");
  const [filters, setFilters] = useState({
    invoiceNumber: "",
    customerName: "",
    soNumber: "",
  });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [entity, setEntity] = useState({ name: "", id: null });
  const [showDrawer, setShowDrawer] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(null);
  const [stats, setStats] = useState({ total: 0, totalAmount: 0, averageAmount: 0 });
  const [showFilters, setShowFilters] = useState(false);
  const [statsFilter, setStatsFilter] = useState("all"); // "all", "month", "quarter", "financialYear"
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth() + 1);
  const [selectedQuarter, setSelectedQuarter] = useState(
    Math.floor(((new Date().getMonth() + 9) % 12) / 3) + 1
  );
  const [selectedFinancialYear, setSelectedFinancialYear] = useState(
    new Date().getMonth() >= 3 ? new Date().getFullYear() : new Date().getFullYear() - 1
  );

  const navigate = useNavigate();

  const openAudit = (id) => {
    setEntity({ name: "Invoice", id });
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
      const res = await getInvoices();
      const map = {};
      const list = (res.data || []).map((d) => {
        map[d.id] = d;
        return {
          id: d.id,
          invoiceDate: d.invoiceDate,
          invoiceNumber: d.invoiceNumber,
          soNumber: d.salesOrderNumber ?? "-",
          customerName: d.customer?.customerName ?? "-",
          totalAmount: d.totalValue ?? 0,
        };
      });
      setRows(list);
      setRowMap(map);
      calculateStats(list);
      applyDateFilter(list);
    } catch (err) {
      console.error("Failed to fetch invoices", err);
    } finally {
      setLoading(false);
    }
  };

  // Function to check if a date falls within the selected filter period
  const isDateInPeriod = (dateString, period, value, year) => {
    if (!dateString) return false;

    const date = new Date(dateString);
    const dateMonth = date.getMonth() + 1; // 1-12
    const dateYear = date.getFullYear();

    if (period === "month") {
      return dateMonth === value && dateYear === year;
    } else if (period === "quarter") {
      // For financial year quarters (April-March)
      // Q1: Apr-Jun (months 4-6) of the selected year
      // Q2: Jul-Sep (months 7-9) of the selected year
      // Q3: Oct-Dec (months 10-12) of the selected year
      // Q4: Jan-Mar (months 1-3) of the next year

      if (value === 1) return dateMonth >= 4 && dateMonth <= 6 && dateYear === year;
      if (value === 2) return dateMonth >= 7 && dateMonth <= 9 && dateYear === year;
      if (value === 3) return dateMonth >= 10 && dateMonth <= 12 && dateYear === year;
      if (value === 4) return dateMonth >= 1 && dateMonth <= 3 && dateYear === year + 1;
    } else if (period === "financialYear") {
      // Financial year: April (month 4) to March (month 3) of next year
      if (dateMonth >= 4) {
        return dateYear === year; // Apr-Dec of selected year
      } else {
        return dateYear === year + 1; // Jan-Mar of next year
      }
    }

    return true; // "all" period
  };

  // Apply date filter to rows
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
        isDateInPeriod(item.invoiceDate, statsFilter, value, year)
      );
    }

    setFilteredRows(filteredList);
    return filteredList;
  };

  // Calculate statistics based on the selected filter
  const calculateStats = (list) => {
    let filteredList = list;

    if (statsFilter !== "all") {
      let value, year;

      if (statsFilter === "month") {
        value = selectedMonth;
        year = new Date().getFullYear(); // Use current year for month filter
      } else if (statsFilter === "quarter") {
        value = selectedQuarter;
        year = selectedFinancialYear; // Use the selected financial year for quarter filter
      } else if (statsFilter === "financialYear") {
        value = null;
        year = selectedFinancialYear;
      }

      filteredList = list.filter(item =>
        isDateInPeriod(item.invoiceDate, statsFilter, value, year)
      );
    }

    const total = filteredList.length;
    const totalAmount = filteredList.reduce((sum, item) => sum + (item.totalAmount || 0), 0);
    const averageAmount = total > 0 ? totalAmount / total : 0;
    
    setStats({ total, totalAmount, averageAmount });
    setFilteredRows(filteredList);
  };

  // Update stats and filtered rows when filter changes
  useEffect(() => {
    if (rows.length > 0) {
      calculateStats(rows);
    }
  }, [statsFilter, selectedMonth, selectedQuarter, selectedFinancialYear, rows]);

  const handleStatsFilterChange = (filterType) => {
    setStatsFilter(filterType);
    setPage(1); // Reset to first page when filter changes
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

  // Apply text filters to the date-filtered rows
  const filtered = filteredRows.filter((r) => {
    const invoiceMatch = !filters.invoiceNumber || r.invoiceNumber.toLowerCase().includes(filters.invoiceNumber.toLowerCase());
    const soMatch = !filters.soNumber || r.soNumber.toLowerCase().includes(filters.soNumber.toLowerCase());
    const custMatch = !filters.customerName || r.customerName.toLowerCase().includes(filters.customerName.toLowerCase());
    return invoiceMatch && soMatch && custMatch;
  });

  const sorted = [...filtered].sort((a, b) => {
    const aVal = a[sortedBy]?.toString().toLowerCase();
    const bVal = b[sortedBy]?.toString().toLowerCase();
    return sortOrder === "asc" ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
  });

  const totalPages = Math.ceil(sorted.length / PAGE_SIZE);
  const paginated = sorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const downloadInvoicePdf = async (invoiceId, invoiceNumber) => {
    try {
      const invoiceData = rowMap[invoiceId];
      if (!invoiceData) {
        throw new Error("Invoice data not found");
      }

      // Create a temporary div to render the invoice
      const tempDiv = document.createElement('div');
      tempDiv.style.position = 'absolute';
      tempDiv.style.left = '-9999px';
      tempDiv.style.top = '0';
      tempDiv.style.width = '794px'; // A4 width in pixels
      tempDiv.style.padding = '20px';
      tempDiv.style.backgroundColor = 'white';
      document.body.appendChild(tempDiv);

      // Create a root and render the component directly
      const { createRoot } = await import('react-dom/client');
      const root = createRoot(tempDiv);
      
      root.render(React.createElement(InvoicePrint, { invoice: invoiceData }));

      // Wait for the component to render
      await new Promise(resolve => setTimeout(resolve, 500));

      // Use html2canvas and jsPDF to generate PDF
      const canvas = await html2canvas(tempDiv, {
        scale: 2,
        useCORS: true,
        logging: false,
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'px',
        format: [canvas.width, canvas.height]
      });

      pdf.addImage(imgData, 'PNG', 0, 0, canvas.width, canvas.height);
      pdf.save(`Invoice-${invoiceNumber}.pdf`);

      // Clean up
      root.unmount();
      document.body.removeChild(tempDiv);
    } catch (error) {
      console.error("Failed to generate invoice PDF", error);
      alert("Failed to generate invoice PDF.");
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(amount);
  };

  const formatDate = (dateString) => {
    if (!dateString) return "-";
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  // Get financial year options for the next 10 years
  const getFinancialYearOptions = () => {
    const currentYear = new Date().getFullYear();
    const years = [];

    // Start from 2 years before current year to 8 years after (total 11 years)
    for (let i = currentYear - 2; i <= currentYear + 8; i++) {
      years.push(i);
    }
    return years;
  };

  // Get quarter ranges for display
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
      {/* Hidden print container */}
      <div id="print-container" style={{ position: 'absolute', left: '-9999px' }} />
      
      {/* Header */}
      <div className="px-6 pt-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Invoice Management</h1>
            <p className="text-gray-600 mt-1">View and manage all invoice records</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={fetchRows}
              className="flex items-center bg-white text-gray-700 border border-gray-300 hover:bg-gray-50 px-4 py-2 rounded-lg shadow-sm transition-colors"
            >
              <FiRefreshCw className="mr-2" size={16} />
              Refresh
            </button>
          </div>
        </div>

        {/* Stats Filter */}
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

          {/* Month Selector */}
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

          {/* Quarter Selector */}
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

          {/* Financial Year Selector */}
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

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
            <div className="flex items-center">
              <div className="p-2 rounded-lg bg-blue-50">
                <FiFileText className="text-blue-600" size={20} />
              </div>
              <div className="ml-4">
                <h3 className="text-sm font-medium text-gray-600">Total Invoices</h3>
                <p className="text-2xl font-semibold text-gray-900">{stats.total}</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
            <div className="flex items-center">
              <div className="p-2 rounded-lg bg-emerald-50">
                <span className="text-emerald-600 text-xl font-semibold">₹</span>
              </div>
              <div className="ml-4">
                <h3 className="text-sm font-medium text-gray-600">Total Value</h3>
                <p className="text-2xl font-semibold text-emerald-600">{formatCurrency(stats.totalAmount)}</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
            <div className="flex items-center">
              <div className="p-2 rounded-lg bg-purple-50">
                <span className="text-purple-600 text-xl font-semibold">₹</span>
              </div>
              <div className="ml-4">
                <h3 className="text-sm font-medium text-gray-600">Average Invoice</h3>
                <p className="text-2xl font-semibold text-purple-600">{formatCurrency(stats.averageAmount)}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Active Filter Info */}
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

        {/* Filters Toggle */}
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold text-gray-800">Invoice Records</h2>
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
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Invoice Number</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <BsSearch className="text-gray-400" size={14} />
                  </div>
                  <input
                    name="invoiceNumber"
                    value={filters.invoiceNumber}
                    onChange={handleFilter}
                    placeholder="Search by invoice number"
                    className="pl-10 w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                  />
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">SO Number</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FiFileText className="text-gray-400" size={14} />
                  </div>
                  <input
                    name="soNumber"
                    value={filters.soNumber}
                    onChange={handleFilter}
                    placeholder="Search by SO number"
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
            </div>

            <div className="flex justify-end mt-5">
              <button
                onClick={() => setFilters({ invoiceNumber: "", soNumber: "", customerName: "" })}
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
                    onClick={() => handleSort("invoiceNumber")} 
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors group"
                  >
                    <div className="flex items-center">
                      Invoice #
                      {renderArrow("invoiceNumber")}
                    </div>
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    SO #
                  </th>
                  <th 
                    onClick={() => handleSort("customerName")} 
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors group"
                  >
                    <div className="flex items-center">
                      Customer
                      {renderArrow("customerName")}
                    </div>
                  </th>
                  <th 
                    onClick={() => handleSort("invoiceDate")} 
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors group"
                  >
                    <div className="flex items-center">
                      Date
                      {renderArrow("invoiceDate")}
                    </div>
                  </th>
                  <th 
                    onClick={() => handleSort("totalAmount")} 
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors group"
                  >
                    <div className="flex items-center">
                      Amount
                      {renderArrow("totalAmount")}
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
                    <td colSpan="6" className="px-6 py-12 text-center">
                      <div className="flex justify-center">
                        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-500"></div>
                      </div>
                      <p className="mt-3 text-gray-600">Loading invoices...</p>
                    </td>
                  </tr>
                ) : paginated.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-6 py-12 text-center">
                      <div className="flex flex-col items-center justify-center">
                        <div className="p-3 bg-gray-100 rounded-full mb-4">
                          <FiFileText className="h-8 w-8 text-gray-400" />
                        </div>
                        <h3 className="text-lg font-medium text-gray-900 mb-1">No invoices found</h3>
                        <p className="text-gray-500 max-w-md text-center">
                          {Object.values(filters).some(Boolean) || statsFilter !== "all"
                            ? "Try adjusting your search or filter to find what you're looking for."
                            : "Invoices will appear here once created."}
                        </p>
                      </div>
                    </td>
                  </tr>
                ) : (
                  paginated.map((d) => (
                    <tr key={d.id} className="hover:bg-gray-50/80 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-semibold text-gray-900 font-mono">{d.invoiceNumber}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-700 font-mono">{d.soNumber || "-"}</div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm font-medium text-gray-900">{d.customerName || "-"}</div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-600 flex items-center">
                          <FiCalendar className="mr-1.5 text-gray-400" size={14} />
                          {formatDate(d.invoiceDate)}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-semibold text-gray-900">{formatCurrency(d.totalAmount)}</div>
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
                                      navigate(`/app/invoices/${d.id}`);
                                      setDropdownOpen(null);
                                    }}
                                    className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left transition-colors"
                                    role="menuitem"
                                  >
                                    <FiEye className="mr-3" size={16} />
                                    View Details
                                  </button>
                                  
                                  <button
                                    onClick={() => {
                                      downloadInvoicePdf(d.id, d.invoiceNumber);
                                      setDropdownOpen(null);
                                    }}
                                    className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left transition-colors"
                                    role="menuitem"
                                  >
                                    <FiDownload className="mr-3" size={16} />
                                    Download PDF
                                  </button>
                                  
                                  <button
                                    onClick={() => {
                                      openAudit(d.id);
                                      setDropdownOpen(null);
                                    }}
                                    className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left transition-colors"
                                    role="menuitem"
                                  >
                                    <FiClock className="mr-3" size={16} />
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
                    <span className="font-medium">{Math.min(page * PAGE_SIZE, sorted.length)}</span> of{' '}
                    <span className="font-medium">{sorted.length}</span> results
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

      {/* Audit Drawer */}
      {showDrawer && (
        <AuditTrailDrawer
          entityName={entity.name}
          entityId={entity.id}
          onClose={() => setShowDrawer(false)}
        />
      )}

      {/* Add custom animation styles */}
      <style jsx>{`
        @keyframes fade-in {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in {
          animation: fade-in 0.2s ease-out;
        }
      `}</style>
    </div>
  );
}