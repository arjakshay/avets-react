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
  FiDollarSign,
  FiCalendar
} from "react-icons/fi";
import { BsThreeDotsVertical } from "react-icons/bs";
import { getEmployees } from "../../api/employeeApi";
import AuditTrailDrawer from "../../components/AuditTrailDrawer";

const PAGE_SIZE = 25;
const SORTABLE_KEYS = ["employeeCode", "firstName", "lastName", "department", "designation", "status"];

export default function EmployeeList() {
  const [employees, setEmployees] = useState([]);
  const [sortedBy, setSortedBy] = useState("firstName");
  const [selectedEmployeeId, setSelectedEmployeeId] = useState(null);
  const [sortOrder, setSortOrder] = useState("asc");
  const [filters, setFilters] = useState({ 
    name: "", 
    department: "", 
    designation: "", 
    status: "" 
  });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [entity, setEntity] = useState({ name: "", id: null });
  const [showDrawer, setShowDrawer] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  const [stats, setStats] = useState({ 
    total: 0, 
    active: 0, 
    inactive: 0 
  });

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      const response = await getEmployees();
      setEmployees(response.data);
      calculateStats(response.data);
    } catch (error) {
      console.error("❌ Error fetching employees:", error);
    } finally {
      setLoading(false);
    }
  };

  const calculateStats = (employees) => {
    const statsData = {
      total: employees.length,
      active: employees.filter(emp => emp.status === "ACTIVE").length,
      inactive: employees.filter(emp => emp.status === "INACTIVE").length
    };
    setStats(statsData);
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
    setFilters({ name: "", department: "", designation: "", status: "" });
  };

  const filteredEmployees = employees.filter((emp) => {
    const nameMatch =
      filters.name.length < 3 ||
      `${emp.firstName} ${emp.lastName}`.toLowerCase().includes(filters.name.toLowerCase());
    const departmentMatch = !filters.department || 
      emp.department?.toLowerCase().includes(filters.department.toLowerCase());
    const designationMatch = !filters.designation || 
      emp.designation?.toLowerCase().includes(filters.designation.toLowerCase());
    const statusMatch = filters.status === "" || emp.status === filters.status;
    return nameMatch && departmentMatch && designationMatch && statusMatch;
  });

  const sortedEmployees = [...filteredEmployees].sort((a, b) => {
    const aValue = a[sortedBy]?.toString().toLowerCase() || "";
    const bValue = b[sortedBy]?.toString().toLowerCase() || "";
    if (aValue < bValue) return sortOrder === "asc" ? -1 : 1;
    if (aValue > bValue) return sortOrder === "asc" ? 1 : -1;
    return 0;
  });

  const paginatedEmployees = sortedEmployees.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);
  const totalPages = Math.ceil(sortedEmployees.length / PAGE_SIZE);

  const toggleDropdown = (id) => {
    setDropdownOpen(dropdownOpen === id ? null : id);
  };

  const openAudit = (name, id) => {
    setEntity({ name, id });
    setShowDrawer(true);
  };

  const StatusBadge = ({ status }) => {
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${status === "ACTIVE" ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"}`}>
        {status === "ACTIVE" ? (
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

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="px-6 pt-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Employee Management</h1>
            <p className="text-gray-600 mt-1">View and manage all employee records</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={fetchEmployees}
              className="flex items-center bg-white text-gray-700 border border-gray-300 hover:bg-gray-50 px-4 py-2 rounded-lg shadow-sm transition-colors"
            >
              <FiRefreshCw className="mr-2" size={16} />
              Refresh
            </button>
            <Link to="/app/employees/new">
              <button className="flex items-center bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg shadow-sm transition-colors">
                <FiPlus className="mr-2" size={16} />
                New Employee
              </button>
            </Link>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
            <div className="flex items-center">
              <div className="p-2 rounded-lg bg-blue-50">
                <FiUser className="text-blue-600" size={20} />
              </div>
              <div className="ml-4">
                <h3 className="text-sm font-medium text-gray-600">Total Employees</h3>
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
              <div className="p-2 rounded-lg bg-red-50">
                <FiXCircle className="text-red-600" size={20} />
              </div>
              <div className="ml-4">
                <h3 className="text-sm font-medium text-gray-600">Inactive</h3>
                <p className="text-2xl font-semibold text-red-600">{stats.inactive}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Filters Toggle */}
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold text-gray-800">Employee Records</h2>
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
                <label className="block text-sm font-medium text-gray-700 mb-1">Department</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FiUser className="text-gray-400" size={14} />
                  </div>
                  <input 
                    name="department" 
                    value={filters.department} 
                    onChange={handleFilterChange} 
                    placeholder="Filter by department" 
                    className="pl-10 w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors" 
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Designation</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FiUser className="text-gray-400" size={14} />
                  </div>
                  <input 
                    name="designation" 
                    value={filters.designation} 
                    onChange={handleFilterChange} 
                    placeholder="Filter by designation" 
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
                  <option value="ACTIVE">Active</option>
                  <option value="INACTIVE">Inactive</option>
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
                    onClick={() => handleSort("employeeCode")}
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors group"
                  >
                    <div className="flex items-center">
                      Employee Code
                      {renderArrow("employeeCode")}
                    </div>
                  </th>
                  <th 
                    onClick={() => handleSort("firstName")}
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors group"
                  >
                    <div className="flex items-center">
                      Employee Name
                      {renderArrow("firstName")}
                    </div>
                  </th>
                  <th 
                    onClick={() => handleSort("department")}
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors group"
                  >
                    <div className="flex items-center">
                      Department
                      {renderArrow("department")}
                    </div>
                  </th>
                  <th 
                    onClick={() => handleSort("designation")}
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors group"
                  >
                    <div className="flex items-center">
                      Designation
                      {renderArrow("designation")}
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
                    <td colSpan="6" className="px-6 py-12 text-center">
                      <div className="flex justify-center">
                        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-blue-500"></div>
                      </div>
                      <p className="mt-3 text-gray-600">Loading employees...</p>
                    </td>
                  </tr>
                ) : paginatedEmployees.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="px-6 py-12 text-center">
                      <div className="flex flex-col items-center justify-center">
                        <div className="p-3 bg-gray-100 rounded-full mb-4">
                          <FiUser className="h-8 w-8 text-gray-400" />
                        </div>
                        <h3 className="text-lg font-medium text-gray-900 mb-1">No employees found</h3>
                        <p className="text-gray-500 max-w-md text-center">
                          {Object.values(filters).some(Boolean)
                            ? "Try adjusting your search or filter to find what you're looking for."
                            : "Get started by creating a new employee."}
                        </p>
                        {!Object.values(filters).some(Boolean) && (
                          <div className="mt-6">
                            <Link to="/app/employees/new">
                              <button className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-lg text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors">
                                <FiPlus className="-ml-1 mr-2 h-5 w-5" />
                                New Employee
                              </button>
                            </Link>
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                ) : (
                  paginatedEmployees.map((emp) => (
                    <tr key={emp.id} className="hover:bg-gray-50/80 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-semibold text-gray-900 font-mono">
                          {emp.employeeCode}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-gray-900">
                          {emp.firstName} {emp.lastName}
                        </div>
                        <div className="text-sm text-gray-500">
                          {emp.email}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-500">
                          {emp.department || '-'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-500">
                          {emp.designation || '-'}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <StatusBadge status={emp.status} />
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex justify-end">
                          <div className="relative inline-block text-left">
                            <button
                              onClick={() => toggleDropdown(emp.id)}
                              className="inline-flex justify-center w-9 h-9 rounded-lg items-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 focus:outline-none transition-colors"
                            >
                              <BsThreeDotsVertical />
                            </button>

                            {dropdownOpen === emp.id && (
                              <div className="origin-top-right absolute right-0 mt-1 w-48 rounded-lg shadow-lg bg-white ring-1 ring-black ring-opacity-5 z-10 border border-gray-200 animate-fade-in">
                                <div className="py-1" role="menu" aria-orientation="vertical">
                                  <Link
                                    to={`/app/employees/${emp.id}`}
                                    className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left transition-colors"
                                    role="menuitem"
                                    onClick={() => setDropdownOpen(null)}
                                  >
                                    <FiEye className="mr-3" size={16} />
                                    View Details
                                  </Link>

                                  <Link
                                    to={`/app/employees/edit/${emp.id}`}
                                    className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left transition-colors"
                                    role="menuitem"
                                    onClick={() => setDropdownOpen(null)}
                                  >
                                    <FiEdit className="mr-3" size={16} />
                                    Edit Employee
                                  </Link>

                                  <Link
                                    to={`/app/employees/${emp.id}/salaries`}
                                    className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left transition-colors"
                                    role="menuitem"
                                    onClick={() => setDropdownOpen(null)}
                                  >
                                    <span className="mr-3">₹</span>
                                    {/* <FiDollarSign className="mr-3" size={16} /> */}
                                    View Salaries
                                  </Link>

                                  <Link
                                    to={`/app/employees/${emp.id}/advances`}
                                    className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left transition-colors"
                                    role="menuitem"
                                    onClick={() => setDropdownOpen(null)}
                                  >
                                    <FiCalendar className="mr-3" size={16} />
                                    View Advances
                                  </Link>

                                  <button
                                    onClick={() => {
                                      openAudit("Employee", emp.id);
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
                    <span className="font-medium">{Math.min(page * PAGE_SIZE, sortedEmployees.length)}</span> of{' '}
                    <span className="font-medium">{sortedEmployees.length}</span> results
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