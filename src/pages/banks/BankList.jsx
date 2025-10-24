import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { 
  getBanks, 
  deactivateBank, 
  activateBank, 
  updateBankBalance 
} from "../../api/bankApi";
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
  FiDollarSign,
  FiCreditCard,
  FiCheckCircle,
  FiXCircle,
  FiSearch,
  FiMoreVertical
} from "react-icons/fi";
import { BsThreeDotsVertical } from "react-icons/bs";

export default function BankList() {
  const navigate = useNavigate();
  const [banks, setBanks] = useState([]);
  const [filteredBanks, setFilteredBanks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    search: "",
    status: ""
  });
  const [dropdownOpen, setDropdownOpen] = useState(null);
  const [editingBalance, setEditingBalance] = useState(null);
  const [newBalance, setNewBalance] = useState("");

  useEffect(() => {
    fetchBanks();
  }, []);

  useEffect(() => {
    filterBanks();
  }, [banks, filters]);

  const fetchBanks = async () => {
    try {
      setLoading(true);
      const response = await getBanks();
      setBanks(response.data);
    } catch (error) {
      console.error("Error fetching banks:", error);
      setError("Failed to load bank data");
    } finally {
      setLoading(false);
    }
  };

  const filterBanks = () => {
    let filtered = banks;

    if (filters.search) {
      const searchTerm = filters.search.toLowerCase();
      filtered = filtered.filter(bank =>
        bank.bankName.toLowerCase().includes(searchTerm) ||
        bank.accountNumber.includes(searchTerm) ||
        bank.ifscCode.toLowerCase().includes(searchTerm) ||
        bank.branchName.toLowerCase().includes(searchTerm)
      );
    }

    if (filters.status) {
      filtered = filtered.filter(bank => 
        filters.status === "active" ? bank.isActive : !bank.isActive
      );
    }

    setFilteredBanks(filtered);
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const clearFilters = () => {
    setFilters({
      search: "",
      status: ""
    });
  };

  const toggleStatus = async (bankId, currentStatus) => {
    try {
      if (currentStatus) {
        await deactivateBank(bankId);
      } else {
        await activateBank(bankId);
      }
      fetchBanks(); // Refresh the list
    } catch (error) {
      console.error("Error updating bank status:", error);
      alert("Failed to update bank status");
    }
  };

  const handleBalanceUpdate = async (bankId) => {
    try {
      const balance = parseFloat(newBalance);
      if (isNaN(balance)) {
        alert("Please enter a valid number");
        return;
      }
      await updateBankBalance(bankId, balance);
      setEditingBalance(null);
      setNewBalance("");
      fetchBanks(); // Refresh the list
    } catch (error) {
      console.error("Error updating balance:", error);
      alert("Failed to update balance");
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2
    }).format(amount);
  };

  const getStatusBadge = (isActive) => {
    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
        isActive ? "bg-green-100 text-green-800" : "bg-red-100 text-red-800"
      }`}>
        {isActive ? (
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

  const toggleDropdown = (id) => {
    setDropdownOpen(dropdownOpen === id ? null : id);
  };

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
            onClick={fetchBanks}
            className="mt-4 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6 gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Bank Management</h1>
            <p className="text-gray-600 mt-1">View and manage all bank accounts</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={fetchBanks}
              className="flex items-center bg-white text-gray-700 border border-gray-300 hover:bg-gray-50 px-4 py-2 rounded-lg shadow-sm transition-colors"
            >
              <FiRefreshCw className="mr-2" size={16} />
              Refresh
            </button>
            <button
              onClick={() => navigate("/app/finance/banks/new")}
              className="flex items-center bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg shadow-sm transition-colors"
            >
              <FiPlus className="mr-2" size={16} />
              New Bank
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
          <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
            <div className="flex items-center">
              <div className="p-2 rounded-lg bg-blue-50">
                <FiCreditCard className="text-blue-600" size={20} />
              </div>
              <div className="ml-4">
                <h3 className="text-sm font-medium text-gray-600">Total Banks</h3>
                <p className="text-2xl font-semibold text-gray-900">{banks.length}</p>
              </div>
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
            <div className="flex items-center">
              <div className="p-2 rounded-lg bg-green-50">
                <span className="text-green-600 text-xl font-semibold">₹</span>
              
              </div>
              <div className="ml-4">
                <h3 className="text-sm font-medium text-gray-600">Active Banks</h3>
                <p className="text-2xl font-semibold text-green-600">
                  {banks.filter(bank => bank.isActive).length}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
            <div className="flex items-center">
              <div className="p-2 rounded-lg bg-red-50">
                <FiXCircle className="text-red-600" size={20} />
              </div>
              <div className="ml-4">
                <h3 className="text-sm font-medium text-gray-600">Inactive Banks</h3>
                <p className="text-2xl font-semibold text-red-600">
                  {banks.filter(bank => !bank.isActive).length}
                </p>
              </div>
            </div>
          </div>

          <div className="bg-white p-5 rounded-xl border border-gray-200 shadow-sm">
            <div className="flex items-center">
              <div className="p-2 rounded-lg bg-purple-50">
                <span className="text-purple-600 text-xl font-semibold">₹</span>
                
              </div>
              <div className="ml-4">
                <h3 className="text-sm font-medium text-gray-600">Total Balance</h3>
                <p className="text-2xl font-semibold text-purple-600">
                  {formatCurrency(banks.reduce((sum, bank) => sum + (bank.currentBalance || 0), 0))}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Filters Toggle */}
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-lg font-semibold text-gray-800">Bank Accounts</h2>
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
                <label className="block text-sm font-medium text-gray-700 mb-1">Search</label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FiSearch className="text-gray-400" size={14} />
                  </div>
                  <input 
                    name="search" 
                    value={filters.search} 
                    onChange={handleFilterChange} 
                    placeholder="Search by name, account, IFSC..." 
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
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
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

        {/* Bank List */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
          {filteredBanks.length === 0 ? (
            <div className="p-12 text-center">
              <div className="mx-auto flex items-center justify-center h-12 w-12 rounded-full bg-gray-100 mb-4">
                <FiCreditCard className="h-6 w-6 text-gray-400" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                {banks.length === 0 ? 'No bank accounts found' : 'No matching banks found'}
              </h3>
              <p className="text-gray-500 mb-6">
                {banks.length === 0 
                  ? 'Get started by adding your first bank account.'
                  : 'Try adjusting your search or filter to find what you\'re looking for.'
                }
              </p>
              <button
                onClick={() => navigate("/app/finance/banks/new")}
                className="inline-flex items-center px-4 py-2 border border-transparent shadow-sm text-sm font-medium rounded-lg text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors"
              >
                <FiPlus className="-ml-1 mr-2 h-5 w-5" />
                Add Bank Account
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Bank Details
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Account Number
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      IFSC Code
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Current Balance
                    </th>
                    <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Status
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {filteredBanks.map((bank) => (
                    <tr key={bank.id} className="hover:bg-gray-50/80 transition-colors">
                      <td className="px-6 py-4">
                        <div>
                          <div className="text-sm font-medium text-gray-900">
                            {bank.bankName}
                          </div>
                          <div className="text-sm text-gray-500">
                            {bank.branchName}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900 font-mono">
                          {bank.accountNumber}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm text-gray-900 font-mono">
                          {bank.ifscCode}
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {editingBalance === bank.id ? (
                          <div className="flex items-center gap-2">
                            <input
                              type="number"
                              value={newBalance}
                              onChange={(e) => setNewBalance(e.target.value)}
                              className="w-32 px-2 py-1 border border-gray-300 rounded text-sm"
                              placeholder="New balance"
                            />
                            <button
                              onClick={() => handleBalanceUpdate(bank.id)}
                              className="text-green-600 hover:text-green-800"
                            >
                              ✓
                            </button>
                            <button
                              onClick={() => setEditingBalance(null)}
                              className="text-red-600 hover:text-red-800"
                            >
                              ✗
                            </button>
                          </div>
                        ) : (
                          <div 
                            className="text-sm font-bold text-blue-900 cursor-pointer hover:text-blue-700"
                            onClick={() => {
                              setEditingBalance(bank.id);
                              setNewBalance(bank.currentBalance.toString());
                            }}
                            title="Click to edit balance"
                          >
                            {formatCurrency(bank.currentBalance)}
                          </div>
                        )}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        {getStatusBadge(bank.isActive)}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <div className="flex justify-end">
                          <div className="relative inline-block text-left">
                            <button
                              onClick={() => toggleDropdown(bank.id)}
                              className="inline-flex justify-center w-9 h-9 rounded-lg items-center text-gray-400 hover:text-gray-600 hover:bg-gray-100 focus:outline-none transition-colors"
                            >
                              <BsThreeDotsVertical />
                            </button>

                            {dropdownOpen === bank.id && (
                              <div className="origin-top-right absolute right-0 mt-1 w-48 rounded-lg shadow-lg bg-white ring-1 ring-black ring-opacity-5 z-10 border border-gray-200 animate-fade-in">
                                <div className="py-1" role="menu" aria-orientation="vertical">
                                  <button
                                    onClick={() => navigate(`/app/finance/banks/${bank.id}`)}
                                    className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left transition-colors"
                                    role="menuitem"
                                  >
                                    <FiEye className="mr-3" size={16} />
                                    View Details
                                  </button>

                                  <button
                                    onClick={() => navigate(`/app/finance/banks/edit/${bank.id}`)}
                                    className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left transition-colors"
                                    role="menuitem"
                                  >
                                    <FiEdit className="mr-3" size={16} />
                                    Edit Bank
                                  </button>

                                  <button
                                    onClick={() => toggleStatus(bank.id, bank.isActive)}
                                    className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left transition-colors"
                                    role="menuitem"
                                  >
                                    {bank.isActive ? (
                                      <>
                                        <FiXCircle className="mr-3" size={16} />
                                        Deactivate
                                      </>
                                    ) : (
                                      <>
                                        <FiCheckCircle className="mr-3" size={16} />
                                        Activate
                                      </>
                                    )}
                                  </button>

                                  <button
                                    onClick={() => navigate(`/app/finance/bank-statements/${bank.id}`)}
                                    className="flex items-center px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 w-full text-left transition-colors"
                                    role="menuitem"
                                  >
                                    <FiCreditCard className="mr-3" size={16} />
                                    View Statements
                                  </button>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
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