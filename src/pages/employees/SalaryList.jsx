import { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { getEmployeeSalaries, getEmployeeById } from "../../api/employeeApi";
import { 
  FiPlus, 
  FiEye, 
  FiDollarSign, 
  FiCalendar, 
  FiUser, 
  FiChevronRight, 
  FiArrowLeft, 
  FiFilter,
  FiSearch,
  FiX,
  FiRefreshCw
} from "react-icons/fi";

export default function SalaryList() {
  const { employeeId } = useParams();
  const navigate = useNavigate();
  const [salaries, setSalaries] = useState([]);
  const [filteredSalaries, setFilteredSalaries] = useState([]);
  const [employee, setEmployee] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    year: "",
    month: "",
    status: ""
  });

  useEffect(() => {
    fetchData();
  }, [employeeId]);

  useEffect(() => {
    filterSalaries();
  }, [salaries, filters]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [salariesResponse, employeeResponse] = await Promise.all([
        getEmployeeSalaries(employeeId),
        getEmployeeById(employeeId)
      ]);
      setSalaries(salariesResponse.data);
      setEmployee(employeeResponse.data);
    } catch (error) {
      console.error("Error fetching data:", error);
      setError("Failed to load salary data");
    } finally {
      setLoading(false);
    }
  };

  const filterSalaries = () => {
    let filtered = salaries;

    if (filters.year) {
      filtered = filtered.filter(salary => salary.salaryMonth.startsWith(filters.year));
    }

    if (filters.month) {
      filtered = filtered.filter(salary => {
        const [, month] = salary.salaryMonth.split('-');
        return month === filters.month;
      });
    }

    if (filters.status) {
      filtered = filtered.filter(salary => salary.paymentStatus === filters.status);
    }

    setFilteredSalaries(filtered);
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const clearFilters = () => {
    setFilters({
      year: "",
      month: "",
      status: ""
    });
  };

  const getUniqueYears = () => {
    const years = salaries.map(salary => salary.salaryMonth.split('-')[0]);
    return [...new Set(years)].sort((a, b) => b - a);
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2
    }).format(amount);
  };

  const formatMonth = (yearMonth) => {
    const [year, month] = yearMonth.split('-');
    const date = new Date(year, month - 1);
    return date.toLocaleDateString('en-US', { month: 'long', year: 'numeric' });
  };

  const getStatusBadge = (status) => {
    const statusClasses = {
      PENDING: "bg-yellow-100 text-yellow-800",
      PAID: "bg-green-100 text-green-800",
      PARTIALLY_PAID: "bg-blue-100 text-blue-800"
    };

    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusClasses[status] || 'bg-gray-100 text-gray-800'}`}>
        {status.replace('_', ' ')}
      </span>
    );
  };

  // Calculate stats
  const totalPaid = filteredSalaries.reduce((sum, s) => sum + (s.paidAmount || 0), 0);
  const totalPending = filteredSalaries.reduce((sum, s) => sum + (s.balanceAmount || 0), 0);
  const averageNetSalary = filteredSalaries.length > 0 
    ? filteredSalaries.reduce((sum, s) => sum + s.netSalary, 0) / filteredSalaries.length 
    : 0;

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <p className="text-red-700">{error}</p>
          <button
            onClick={() => navigate(-1)}
            className="mt-4 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md"
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-6xl mx-auto">
        {/* Breadcrumb */}
        <nav className="flex mb-6" aria-label="Breadcrumb">
          <ol className="inline-flex items-center space-x-1 md:space-x-2">
            <li className="inline-flex items-center">
              <button
                onClick={() => navigate("/app/employees")}
                className="inline-flex items-center text-sm font-medium text-gray-600 hover:text-blue-600"
              >
                Employees
              </button>
            </li>
            <li>
              <div className="flex items-center">
                <FiChevronRight className="w-4 h-4 text-gray-400" />
                <button
                  onClick={() => navigate(`/app/employees/${employeeId}`)}
                  className="ml-1 text-sm font-medium text-gray-600 hover:text-blue-600 md:ml-2"
                >
                  {employee?.firstName} {employee?.lastName}
                </button>
              </div>
            </li>
            <li>
              <div className="flex items-center">
                <FiChevronRight className="w-4 h-4 text-gray-400" />
                <span className="ml-1 text-sm font-medium text-gray-500 md:ml-2">
                  Salaries
                </span>
              </div>
            </li>
          </ol>
        </nav>

        {/* Header */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden mb-6">
          <div className="px-6 py-4 border-b border-gray-200 bg-gray-50 flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-bold text-gray-800">
                Salary Records
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                For {employee?.firstName} {employee?.lastName} ({employee?.employeeCode})
              </p>
            </div>
            <div className="flex space-x-3">
              <button
                onClick={() => navigate(-1)}
                className="flex items-center text-gray-600 hover:text-gray-800 border border-gray-300 px-4 py-2 rounded-md shadow-sm text-sm bg-white"
              >
                <FiArrowLeft className="w-4 h-4 mr-2" />
                Back
              </button>
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center text-gray-600 hover:text-gray-800 border border-gray-300 px-4 py-2 rounded-md shadow-sm text-sm bg-white"
              >
                <FiFilter className="w-4 h-4 mr-2" />
                Filters
              </button>
              <button
                onClick={fetchData}
                className="flex items-center text-gray-600 hover:text-gray-800 border border-gray-300 px-4 py-2 rounded-md shadow-sm text-sm bg-white"
              >
                <FiRefreshCw className="w-4 h-4 mr-2" />
                Refresh
              </button>
              <Link to={`/app/employees/${employeeId}/salaries/new`}>
                <button className="flex items-center bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md shadow-sm text-sm">
                  <FiPlus className="w-4 h-4 mr-2" />
                  New Salary
                </button>
              </Link>
            </div>
          </div>
        </div>

        {/* Stats Cards - MOVED TO TOP */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
            <div className="flex items-center">
              <div className="p-2 rounded-lg bg-blue-50">
                {/* <FiDollarSign className="text-blue-600" size={20} /> */}
                <span className="text-blue-600 text-xl font-semibold">₹</span>
              </div>
              <div className="ml-4">
                <h3 className="text-sm font-medium text-gray-600">Total Records</h3>
                <p className="text-2xl font-semibold text-gray-900">{filteredSalaries.length}</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
            <div className="flex items-center">
              <div className="p-2 rounded-lg bg-green-50">
                <span className="text-green-600 text-xl font-semibold">₹</span>
                {/* <FiDollarSign className="text-green-600" size={20} /> */}
              </div>
              <div className="ml-4">
                <h3 className="text-sm font-medium text-gray-600">Total Paid</h3>
                <p className="text-2xl font-semibold text-green-600">
                  {formatCurrency(totalPaid)}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
            <div className="flex items-center">
              <div className="p-2 rounded-lg bg-yellow-50">
                <span className="text-yellow-600 text-xl font-semibold">₹</span>
                {/* <FiDollarSign className="text-yellow-600" size={20} /> */}
              </div>
              <div className="ml-4">
                <h3 className="text-sm font-medium text-gray-600">Pending</h3>
                <p className="text-2xl font-semibold text-yellow-600">
                  {formatCurrency(totalPending)}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
            <div className="flex items-center">
              <div className="p-2 rounded-lg bg-blue-50">
                <FiUser className="text-blue-600" size={20} />
              </div>
              <div className="ml-4">
                <h3 className="text-sm font-medium text-gray-600">Avg. Net Salary</h3>
                <p className="text-2xl font-semibold text-blue-600">
                  {formatCurrency(averageNetSalary)}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Filters Panel */}
        {showFilters && (
          <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm mb-6 transition-all duration-300">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Year</label>
                <select 
                  name="year" 
                  value={filters.year} 
                  onChange={handleFilterChange} 
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                >
                  <option value="">All Years</option>
                  {getUniqueYears().map(year => (
                    <option key={year} value={year}>{year}</option>
                  ))}
                </select>
              </div>
              
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Month</label>
                <select 
                  name="month" 
                  value={filters.month} 
                  onChange={handleFilterChange} 
                  className="w-full px-3 py-2.5 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                >
                  <option value="">All Months</option>
                  <option value="01">January</option>
                  <option value="02">February</option>
                  <option value="03">March</option>
                  <option value="04">April</option>
                  <option value="05">May</option>
                  <option value="06">June</option>
                  <option value="07">July</option>
                  <option value="08">August</option>
                  <option value="09">September</option>
                  <option value="10">October</option>
                  <option value="11">November</option>
                  <option value="12">December</option>
                </select>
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
                  <option value="PENDING">Pending</option>
                  <option value="PAID">Paid</option>
                  <option value="PARTIALLY_PAID">Partially Paid</option>
                </select>
              </div>

              <div className="flex items-end">
                <button
                  onClick={clearFilters}
                  className="w-full px-4 py-2.5 text-sm text-gray-600 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Clear Filters
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Salary List */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          {filteredSalaries.length === 0 ? (
            <div className="p-12 text-center">
              <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-gray-100 mb-4">
                <FiDollarSign className="h-6 w-6 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {salaries.length === 0 ? 'No salary records found' : 'No matching records found'}
              </h3>
              <p className="text-gray-500 mb-6">
                {salaries.length === 0 
                  ? 'Get started by creating the first salary record for this employee.'
                  : 'Try adjusting your filters to find what you\'re looking for.'
                }
              </p>
              <Link to={`/app/employees/${employeeId}/salaries/new`}>
                <button className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                  <FiPlus className="-ml-1 mr-2 h-5 w-5" />
                  Create Salary Record
                </button>
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Month
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Basic Salary
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Gross Salary
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Deductions
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Net Salary
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Paid Amount
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredSalaries.map((salary) => (
                    <tr key={salary.id} className="hover:bg-gray-50 transition-colors">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <FiCalendar className="w-4 h-4 text-gray-400 mr-2" />
                          <div>
                            <div className="text-sm font-medium text-gray-900">
                              {formatMonth(salary.salaryMonth)}
                            </div>
                            <div className="text-sm text-gray-500">
                              {salary.salaryMonth}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {formatCurrency(salary.basicSalary)}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-medium text-green-900">
                          {formatCurrency(salary.grossSalary)}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-red-900">
                          {formatCurrency(salary.totalDeductions)}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-bold text-blue-900">
                          {formatCurrency(salary.netSalary)}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getStatusBadge(salary.paymentStatus)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900">
                          {formatCurrency(salary.paidAmount)}
                        </div>
                        {salary.paymentStatus === 'PARTIALLY_PAID' && (
                          <div className="text-xs text-gray-500">
                            Balance: {formatCurrency(salary.balanceAmount)}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <button
                          onClick={() => navigate(`/app/employees/${employeeId}/salaries/${salary.salaryMonth}`)}
                          className="text-blue-600 hover:text-blue-900 bg-blue-50 hover:bg-blue-100 px-3 py-1.5 rounded-md transition-colors"
                          title="View Details"
                        >
                          <FiEye className="w-4 h-4" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}