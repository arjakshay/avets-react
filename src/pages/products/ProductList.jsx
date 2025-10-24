import { useEffect, useState, useRef } from "react";
import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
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
  FiBox,
  FiLayers,
  FiPackage,
  FiTrendingUp,
  FiDownload
} from "react-icons/fi";
import { BsThreeDotsVertical } from "react-icons/bs";
import { getProducts } from "../../api/productApi";
import ReserveModal from "./ReserveModal";
import AuditTrailDrawer from "../../components/AuditTrailDrawer";
import ExcelJS from 'exceljs';

const PAGE_SIZE = 25;
const SORTABLE_KEYS = ["productId", "productName", "make", "totalQty", "reservedQty", "minimumStockQty"];

export default function ProductList() {
  const [products, setProducts] = useState([]);
  const [sortedBy, setSortedBy] = useState("productName");
  const [sortOrder, setSortOrder] = useState("asc");
  const [filters, setFilters] = useState({ 
    name: "", 
    vendor: "", 
    make: "" 
  });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [dropdownOpen, setDropdownOpen] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  const [stats, setStats] = useState({ 
    total: 0, 
    lowStock: 0,
    inStock: 0
  });
  const [exportLoading, setExportLoading] = useState(false);

  const [isReserveModalOpen, setIsReserveModalOpen] = useState(false);
  const [selectedProductId, setSelectedProductId] = useState(null);
  const [showDrawer, setShowDrawer] = useState(false);
  const [auditEntity, setAuditEntity] = useState({ name: "", id: null });

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      const res = await getProducts();
      setProducts(res.data);
      calculateStats(res.data);
    } catch (err) {
      console.error("Failed to fetch products", err);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (products) => {
    const statsData = {
      total: products.length,
      lowStock: products.filter(product => product.totalQty < (product.minimumStockQty ?? 1)).length,
      inStock: products.filter(product => product.totalQty >= (product.minimumStockQty ?? 1)).length
    };
    setStats(statsData);
  };

  const openAudit = (name, id) => {
    setAuditEntity({ name, id });
    setShowDrawer(true);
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
    setFilters({ name: "", vendor: "", make: "" });
  };

  const toggleDropdown = (id) => {
    setDropdownOpen(dropdownOpen === id ? null : id);
  };

  // Excel Export Function using ExcelJS
  const exportToExcel = async () => {
    try {
      setExportLoading(true);
      
      const workbook = new ExcelJS.Workbook();
      const worksheet = workbook.addWorksheet('Products');

      // Define columns
      worksheet.columns = [
        { header: 'Product ID', key: 'productId', width: 15 },
        { header: 'Name', key: 'name', width: 25 },
        { header: 'Make', key: 'make', width: 20 },
        { header: 'Total Quantity', key: 'totalQty', width: 15 },
        { header: 'Reserved Quantity', key: 'reservedQty', width: 15 },
        { header: 'Minimum Stock Quantity', key: 'minimumStockQty', width: 20 },
        { header: 'Status', key: 'status', width: 15 },
        { header: 'Locations', key: 'locations', width: 30 }
      ];

      // Style the header row
      worksheet.getRow(1).font = { bold: true };
      worksheet.getRow(1).fill = {
        type: 'pattern',
        pattern: 'solid',
        fgColor: { argb: 'FFE0E0E0' }
      };

      // Add data rows
      filteredProducts.forEach(product => {
        worksheet.addRow({
          productId: product.productId,
          name: product.productName,
          make: product.make || '-',
          totalQty: product.totalQty,
          reservedQty: product.reservedQty || 0,
          minimumStockQty: product.minimumStockQty || '-',
          status: product.totalQty < (product.minimumStockQty ?? 1) ? "Low Stock" : "In Stock",
          locations: product.locationWiseQty 
            ? product.locationWiseQty.map(loc => `${loc.locationName}: ${loc.qty}`).join('; ') 
            : '-'
        });
      });

      // Auto-fit columns
      worksheet.columns.forEach(column => {
        column.width = Math.max(column.width || 0, column.header.length + 2);
      });

      // Generate buffer
      const buffer = await workbook.xlsx.writeBuffer();
      
      // Create blob and download
      const blob = new Blob([buffer], { 
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' 
      });
      
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = 'products_export.xlsx';
      document.body.appendChild(link);
      link.click();
      
      // Clean up
      window.URL.revokeObjectURL(url);
      document.body.removeChild(link);
      
    } catch (error) {
      console.error('Error exporting to Excel:', error);
      alert('Failed to export Excel file. Please try again.');
    } finally {
      setExportLoading(false);
    }
  };

  const filteredProducts = products.filter((product) => {
    const nameMatch =
      filters.name.length < 3 ||
      product.productName?.toLowerCase().includes(filters.name.toLowerCase());
    const vendorMatch =
      filters.vendor.length < 3 ||
      product.vendorName?.toLowerCase().includes(filters.vendor.toLowerCase());
    const makeMatch =
      filters.make.length < 3 ||
      (product.make && product.make.toLowerCase().includes(filters.make.toLowerCase()));
    return nameMatch && vendorMatch && makeMatch;
  });

  const sortedProducts = [...filteredProducts].sort((a, b) => {
    const aLowStock = a.totalQty < (a.minimumStockQty ?? 0);
    const bLowStock = b.totalQty < (b.minimumStockQty ?? 0);
    if (aLowStock !== bLowStock) {
      return aLowStock ? -1 : 1; // prioritize low stock
    }

    const aValue = a[sortedBy]?.toString().toLowerCase() || "";
    const bValue = b[sortedBy]?.toString().toLowerCase() || "";
    if (aValue < bValue) return sortOrder === "asc" ? -1 : 1;
    if (aValue > bValue) return sortOrder === "asc" ? 1 : -1;
    return 0;
  });

  const paginatedProducts = sortedProducts.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const totalPages = Math.ceil(sortedProducts.length / PAGE_SIZE);

  const openReserveModal = (id) => {
    setSelectedProductId(id);
    setIsReserveModalOpen(true);
  };

  const closeReserveModal = () => {
    setIsReserveModalOpen(false);
    setSelectedProductId(null);
  };

  const LowStockBadge = ({ product }) => {
    const isLowStock = product.totalQty < (product.minimumStockQty ?? 1);
    if (!isLowStock) return null;
    
    return (
      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800 ml-2">
        <FiAlertCircle className="mr-1" size={12} />
        Low Stock
      </span>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="px-6 pt-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Product Inventory</h1>
            <p className="text-gray-600 mt-1">View and manage all product records</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={fetchProducts}
              className="flex items-center bg-white text-gray-700 border border-gray-300 hover:bg-gray-50 px-4 py-2 rounded-lg shadow-sm transition-colors"
            >
              <FiRefreshCw className="mr-2" size={16} />
              Refresh
            </button>
            <button
              onClick={exportToExcel}
              disabled={exportLoading}
              className="flex items-center bg-green-600 hover:bg-green-700 text-white px-4 py-2.5 rounded-lg shadow-sm transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {exportLoading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                  Exporting...
                </>
              ) : (
                <>
                  <FiDownload className="mr-2" size={16} />
                  Export Excel
                </>
              )}
            </button>
            <Link to="/app/products/new">
              <button className="flex items-center bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg shadow-sm transition-colors">
                <FiPlus className="mr-2" size={16} />
                New Product
              </button>
            </Link>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
            <div className="flex items-center">
              <div className="p-2 rounded-lg bg-blue-50">
                <FiPackage className="text-blue-600" size={20} />
              </div>
              <div className="ml-4">
                <h3 className="text-sm font-medium text-gray-600">Total Products</h3>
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
                <h3 className="text-sm font-medium text-gray-600">In Stock</h3>
                <p className="text-2xl font-semibold text-green-600">{stats.inStock}</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
            <div className="flex items-center">
              <div className="p-2 rounded-lg bg-red-50">
                <FiAlertCircle className="text-red-600" size={20} />
              </div>
              <div className="ml-4">
                <h3 className="text-sm font-medium text-gray-600">Low Stock</h3>
                <p className="text-2xl font-semibold text-red-600">{stats.lowStock}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Filters Toggle */}
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold text-gray-800">Product Records</h2>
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
                <label className="block text-sm font-medium text-gray-700 mb-1">Product Name</label>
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
                <label className="block text-sm font-medium text-gray-700 mb-1">Vendor</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FiUser className="text-gray-400" size={14} />
                  </div>
                  <input 
                    name="vendor" 
                    value={filters.vendor} 
                    onChange={handleFilterChange} 
                    placeholder="Search vendor (min 3 chars)" 
                    className="pl-10 w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors" 
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Make</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FiBox className="text-gray-400" size={14} />
                  </div>
                  <input 
                    name="make" 
                    value={filters.make} 
                    onChange={handleFilterChange} 
                    placeholder="Search make (min 3 chars)" 
                    className="pl-10 w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors" 
                  />
                </div>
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
                    onClick={() => handleSort("productId")}
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors group"
                  >
                    <div className="flex items-center">
                      Product ID
                      {renderArrow("productId")}
                    </div>
                  </th>
                  <th 
                    onClick={() => handleSort("productName")}
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors group"
                  >
                    <div className="flex items-center">
                      Name
                      {renderArrow("productName")}
                    </div>
                  </th>
                  <th 
                    onClick={() => handleSort("make")}
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors group"
                  >
                    <div className="flex items-center">
                      Make
                      {renderArrow("make")}
                    </div>
                  </th>
                  <th 
                    onClick={() => handleSort("totalQty")}
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors group"
                  >
                    <div className="flex items-center">
                      Total Qty
                      {renderArrow("totalQty")}
                    </div>
                  </th>
                  <th 
                    onClick={() => handleSort("reservedQty")}
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors group"
                  >
                    <div className="flex items-center">
                      Reserved Qty
                      {renderArrow("reservedQty")}
                    </div>
                  </th>
                  <th 
                    onClick={() => handleSort("minimumStockQty")}
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors group"
                  >
                    <div className="flex items-center">
                      MSQ
                      {renderArrow("minimumStockQty")}
                    </div>
                  </th>
                  {/* <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Locations
                  </th> */}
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
                      <p className="mt-3 text-gray-600">Loading products...</p>
                    </td>
                  </tr>
                ) : paginatedProducts.length === 0 ? (
                  <tr>
                    <td colSpan="8" className="px-6 py-12 text-center">
                      <div className="flex flex-col items-center justify-center">
                        <div className="p-3 bg-gray-100 rounded-full mb-4">
                          <FiPackage className="h-8 w-8 text-gray-400" />
                        </div>
                        <h3 className="text-lg font-medium text-gray-900 mb-1">No products found</h3>
                        <p className="text-gray-500 max-w-md text-center">
                          {Object.values(filters).some(Boolean)
                            ? "Try adjusting your search or filter to find what you're looking for."
                            : "Get started by creating a new product."}
                        </p>
                        {!Object.values(filters).some(Boolean) && (
                          <div className="mt-6">
                            <Link to="/app/products/new">
                              <button className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-lg text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors">
                                <FiPlus className="-ml-1 mr-2 h-5 w-5" />
                                New Product
                              </button>
                            </Link>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                ) : (
                  paginatedProducts.map((product) => (
                    <tr 
                      key={product.id} 
                      className={`hover:bg-gray-50/80 transition-colors ${
                        product.totalQty < (product.minimumStockQty ?? 1) ? "bg-red-50" : ""
                      }`}
                    >
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-semibold text-gray-900 font-mono">
                          {product.productId}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="text-sm font-medium text-gray-900">
                            {product.productName}
                          </div>
                          <LowStockBadge product={product} />
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-500">
                          {product.make || '-'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className={`text-sm font-medium ${
                          product.totalQty < (product.minimumStockQty ?? 1) ? "text-red-600" : "text-gray-900"
                        }`}>
                          {product.totalQty}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-500">
                          {product.reservedQty || 0}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-500">
                          {product.minimumStockQty || '-'}
                        </div>
                      </td>
                      {/* <td className="px-6 py-4 text-sm text-gray-500">
                        <div className="space-y-1 max-h-24 overflow-y-auto">
                          {product.locationWiseQty?.map((loc) => (
                            <div key={loc.id} className="flex justify-between">
                              <span>{loc.locationName}:</span>
                              <span className="font-medium">{loc.qty}</span>
                            </div>
                          ))}
                        </div>
                      </td> */}
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex justify-end">
                          <div className="relative inline-block text-left">
                            <button
                              onClick={() => toggleDropdown(product.id)}
                              className="inline-flex justify-center w-9 h-9 rounded-lg items-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 focus:outline-none transition-colors"
                            >
                              <BsThreeDotsVertical />
                            </button>

                            {dropdownOpen === product.id && (
                              <div className="origin-top-right absolute right-0 mt-1 w-48 rounded-lg shadow-lg bg-white ring-1 ring-black ring-opacity-5 z-10 border border-gray-200 animate-fade-in">
                                <div className="py-1" role="menu" aria-orientation="vertical">
                                  <Link
                                    to={`/app/products/${product.id}`}
                                    className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left transition-colors"
                                    role="menuitem"
                                    onClick={() => setDropdownOpen(null)}
                                  >
                                    <FiEye className="mr-3" size={16} />
                                    View Details
                                  </Link>

                                  <Link
                                    to={`/app/products/edit/${product.id}`}
                                    className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left transition-colors"
                                    role="menuitem"
                                    onClick={() => setDropdownOpen(null)}
                                  >
                                    <FiEdit className="mr-3" size={16} />
                                    Edit Product
                                  </Link>

                                  <button
                                    onClick={() => {
                                      openReserveModal(product.id);
                                      setDropdownOpen(null);
                                    }}
                                    className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left transition-colors"
                                    role="menuitem"
                                  >
                                    <FiTrendingUp className="mr-3" size={16} />
                                    Reserve Stock
                                  </button>

                                  <button
                                    onClick={() => {
                                      openAudit("Product", product.id);
                                      setDropdownOpen(null);
                                    }}
                                    className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left transition-colors"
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
                    <span className="font-medium">{Math.min(page * PAGE_SIZE, sortedProducts.length)}</span> of{' '}
                    <span className="font-medium">{sortedProducts.length}</span> results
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

       <ReserveModal 
        productId={selectedProductId} 
        isOpen={isReserveModalOpen} 
        onClose={closeReserveModal} 
        onReserved={fetchProducts} 
      />
      
      {/* Audit Drawer */}
      {showDrawer && (
        <AuditTrailDrawer
          entityName={auditEntity.name}
          entityId={auditEntity.id}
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