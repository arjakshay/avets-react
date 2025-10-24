import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  getBankById,
  getStatementUploads,
  getTransactionsByUpload,
  getTransactionNatures,
  updateTransactionNature,
  getCustomerOpenInvoices,
  getSupplierOpenReceipts,
  getCustomerAdvances,
  getSupplierAdvances,
  updateTransactionReference
} from "../../api/bankApi";
import { getSuppliers } from "../../api/supplierApi";
import { getCustomers } from "../../api/customerApi";
import {
  FiArrowLeft,
  FiEye,
  FiCalendar,
  FiDollarSign,
  FiCheck,
  FiX,
  FiEdit,
  FiUser,
  FiUsers,
  FiTruck,
  FiFileText,
  FiTag,
  FiPlus,
  FiMinus,
  FiSearch,
  FiFilter,
  FiCreditCard,
  FiShoppingBag,
  FiArchive,
  FiPercent,
  FiChevronDown,
  FiChevronUp,
  FiRefreshCw,
  FiInfo,
  FiExternalLink,
  FiCheckCircle,
  FiAlertCircle,
  FiClock
} from "react-icons/fi";

export default function BankTransactions() {
  const { bankId } = useParams();
  const navigate = useNavigate();
  const [bank, setBank] = useState(null);
  const [statementUploads, setStatementUploads] = useState([]);
  const [selectedUpload, setSelectedUpload] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [filteredTransactions, setFilteredTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [transactionNatures, setTransactionNatures] = useState({});

  // Modal states
  const [selectedTransaction, setSelectedTransaction] = useState(null);
  const [referenceData, setReferenceData] = useState([]);
  const [showNatureModal, setShowNatureModal] = useState(false);
  const [showReferenceModal, setShowReferenceModal] = useState(false);
  const [showSupplierModal, setShowSupplierModal] = useState(false);
  const [showCustomerModal, setShowCustomerModal] = useState(false);

  // Selection states
  const [suppliers, setSuppliers] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [selectedSupplier, setSelectedSupplier] = useState(null);
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [referenceType, setReferenceType] = useState('');

  // Filter states
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [typeFilter, setTypeFilter] = useState('all');
  const [supplierSearch, setSupplierSearch] = useState('');
  const [customerSearch, setCustomerSearch] = useState('');
  
  // UI states
  const [isUploadsCollapsed, setIsUploadsCollapsed] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [activeTab, setActiveTab] = useState('all');
  const [selectedFilters, setSelectedFilters] = useState([]);

  useEffect(() => {
    fetchData();
    fetchTransactionNatures();
  }, [bankId]);

  useEffect(() => {
    filterTransactions();
  }, [transactions, searchQuery, statusFilter, typeFilter, activeTab]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [bankResponse, uploadsResponse] = await Promise.all([
        getBankById(bankId),
        getStatementUploads()
      ]);
      setBank(bankResponse.data);

      const bankUploads = uploadsResponse.data.filter(upload => upload.bankId === parseInt(bankId));
      setStatementUploads(bankUploads);
    } catch (error) {
      console.error("Error fetching data:", error);
      setError("Failed to load bank statements");
    } finally {
      setLoading(false);
    }
  };

  const fetchTransactionNatures = async () => {
    try {
      const response = await getTransactionNatures();
      setTransactionNatures(response.data);
    } catch (error) {
      console.error("Error fetching transaction natures:", error);
    }
  };

  const fetchSuppliersList = async () => {
    try {
      const response = await getSuppliers();
      setSuppliers(response.data);
    } catch (error) {
      console.error("Error fetching suppliers:", error);
      alert("Failed to load suppliers");
    }
  };

  const fetchCustomersList = async () => {
    try {
      const response = await getCustomers();
      setCustomers(response.data);
    } catch (error) {
      console.error("Error fetching customers:", error);
      alert("Failed to load customers");
    }
  };

  const filterTransactions = () => {
    let filtered = Array.isArray(transactions) ? transactions : [];

    if (searchQuery) {
      filtered = filtered.filter(transaction =>
        transaction.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        transaction.referenceNumber?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(transaction => transaction.status === statusFilter);
    }

    if (typeFilter !== 'all') {
      filtered = filtered.filter(transaction => transaction.transactionType === typeFilter);
    }

    if (activeTab !== 'all') {
      filtered = filtered.filter(transaction => transaction.status === activeTab);
    }

    setFilteredTransactions(filtered);
  };

  const handleUploadSelect = async (uploadId) => {
    try {
      setIsProcessing(true);
      const response = await getTransactionsByUpload(uploadId);
      
      // Simulate processing animation
      setTimeout(() => {
        const transactionsData = Array.isArray(response.data) ? response.data : [];
        setTransactions(transactionsData);
        setSelectedUpload(uploadId);
        setIsProcessing(false);
      }, 800);
    } catch (error) {
      console.error("Error fetching transactions:", error);
      alert("Failed to load transactions");
      setIsProcessing(false);
    }
  };

  const handleNatureSelect = async (transaction, nature) => {
    try {
      setIsProcessing(true);
      const response = await updateTransactionNature(transaction.id, nature);

      const updatedTransactions = transactions.map(t =>
        t.id === transaction.id ? response.data : t
      );
      setTransactions(updatedTransactions);

      if (nature.includes('Customer')) {
        setReferenceType('customer');
        setSelectedTransaction(response.data);
        setShowCustomerModal(true);
        await fetchCustomersList();
      } else if (nature.includes('Supplier')) {
        setReferenceType('supplier');
        setSelectedTransaction(response.data);
        setShowSupplierModal(true);
        await fetchSuppliersList();
      } else {
        setShowNatureModal(false);
      }
      setIsProcessing(false);
    } catch (error) {
      console.error("Error updating transaction nature:", error);
      alert("Failed to update transaction nature");
      setIsProcessing(false);
    }
  };

  const handleCustomerSelect = async (customer) => {
    setSelectedCustomer(customer);
    setShowCustomerModal(false);

    try {
      setIsProcessing(true);
      const [invoicesResponse, advancesResponse] = await Promise.all([
        getCustomerOpenInvoices(customer.id),
        getCustomerAdvances(customer.id)
      ]);
      setReferenceData([...invoicesResponse.data, ...advancesResponse.data]);
      setShowReferenceModal(true);
      setIsProcessing(false);
    } catch (error) {
      console.error("Error fetching customer data:", error);
      alert("Failed to load customer information");
      setIsProcessing(false);
    }
  };

  const handleSupplierSelect = async (supplier) => {
    setSelectedSupplier(supplier);
    setShowSupplierModal(false);

    try {
      setIsProcessing(true);
      const [receiptsResponse, advancesResponse] = await Promise.all([
        getSupplierOpenReceipts(supplier.id),
        getSupplierAdvances(supplier.id)
      ]);
      setReferenceData([...receiptsResponse.data, ...advancesResponse.data]);
      setShowReferenceModal(true);
      setIsProcessing(false);
    } catch (error) {
      console.error("Error fetching supplier data:", error);
      alert("Failed to load supplier information");
      setIsProcessing(false);
    }
  };

  const handleReferenceSelect = async (referenceId, amount) => {
    try {
      setIsProcessing(true);
      const response = await updateTransactionReference(selectedTransaction.id, referenceId, amount);

      const updatedTransactions = transactions.map(t =>
        t.id === selectedTransaction.id ? response.data : t
      );
      setTransactions(updatedTransactions);

      setShowReferenceModal(false);
      setShowNatureModal(false);
      setSelectedTransaction(null);
      setSelectedSupplier(null);
      setSelectedCustomer(null);
      setReferenceData([]);
      setIsProcessing(false);
    } catch (error) {
      console.error("Error updating transaction reference:", error);
      alert("Failed to update transaction reference");
      setIsProcessing(false);
    }
  };

  const formatCurrency = (amount) => {
    if (!amount) return '₹0.00';
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      minimumFractionDigits: 2
    }).format(amount);
  };

  const formatDate = (dateString) => {
    if (!dateString) return '-';
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      'UNPROCESSED': {
        class: 'bg-yellow-100 text-yellow-800 border border-yellow-300',
        icon: <FiClock className="w-3 h-3 mr-1" />
      },
      'PROCESSED': {
        class: 'bg-green-100 text-green-800 border border-green-300',
        icon: <FiCheckCircle className="w-3 h-3 mr-1" />
      },
      'PARTIALLY_PROCESSED': {
        class: 'bg-blue-100 text-blue-800 border border-blue-300',
        icon: <FiInfo className="w-3 h-3 mr-1" />
      },
      'ERROR': {
        class: 'bg-red-100 text-red-800 border border-red-300',
        icon: <FiAlertCircle className="w-3 h-3 mr-1" />
      }
    };

    const config = statusConfig[status] || {
      class: 'bg-gray-100 text-gray-800 border border-gray-300',
      icon: <FiInfo className="w-3 h-3 mr-1" />
    };

    return (
      <span className={`px-3 py-1 rounded-full text-xs font-medium flex items-center ${config.class}`}>
        {config.icon}
        {status?.replace('_', ' ') || 'UNKNOWN'}
      </span>
    );
  };

  const getNatureBadge = (nature) => {
    if (!nature) return null;

    const natureConfig = {
      'Customer': {
        class: 'bg-purple-100 text-purple-800 border border-purple-300',
        icon: <FiUsers className="w-3 h-3 mr-1" />
      },
      'Supplier': {
        class: 'bg-orange-100 text-orange-800 border border-orange-300',
        icon: <FiTruck className="w-3 h-3 mr-1" />
      },
      'default': {
        class: 'bg-gray-100 text-gray-800 border border-gray-300',
        icon: <FiTag className="w-3 h-3 mr-1" />
      }
    };

    const config = nature.includes('Customer') ? natureConfig.Customer :
      nature.includes('Supplier') ? natureConfig.Supplier :
        natureConfig.default;

    return (
      <span className={`px-3 py-1 rounded-full text-xs font-medium flex items-center ${config.class}`}>
        {config.icon}
        {nature}
      </span>
    );
  };

  const getReferenceTypeIcon = (type) => {
    switch (type) {
      case 'invoice': return <FiFileText className="w-5 h-5 text-blue-600" />;
      case 'receipt': return <FiTruck className="w-5 h-5 text-orange-600" />;
      case 'advance': return <FiDollarSign className="w-5 h-5 text-green-600" />;
      default: return <FiArchive className="w-5 h-5 text-gray-600" />;
    }
  };

  const filteredSuppliers = suppliers.filter(supplier =>
    supplier.supplierName?.toLowerCase().includes(supplierSearch.toLowerCase()) ||
    supplier.contactNumber?.includes(supplierSearch) ||
    supplier.email?.toLowerCase().includes(supplierSearch.toLowerCase())
  );

  const filteredCustomers = customers.filter(customer =>
    customer.customerName?.toLowerCase().includes(customerSearch.toLowerCase()) ||
    customer.contactNumber?.includes(customerSearch) ||
    customer.email?.toLowerCase().includes(customerSearch.toLowerCase())
  );

  const getTransactionSummary = () => {
    if (!transactions.length) return null;
    
    const creditTotal = transactions
      .filter(t => t.transactionType === 'CREDIT')
      .reduce((sum, t) => sum + (t.creditAmount || 0), 0);
      
    const debitTotal = transactions
      .filter(t => t.transactionType === 'DEBIT')
      .reduce((sum, t) => sum + (t.debitAmount || 0), 0);
      
    const processedCount = transactions.filter(t => t.status === 'PROCESSED').length;
    const unprocessedCount = transactions.filter(t => t.status === 'UNPROCESSED').length;
    
    return { creditTotal, debitTotal, processedCount, unprocessedCount, total: transactions.length };
  };

  const summary = getTransactionSummary();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-blue-50 to-indigo-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600 font-medium">Loading bank transactions...</p>
        </div>
      </div>
    );
  }

  if (error || !bank) {
    return (
      <div className="p-6 bg-gradient-to-br from-blue-50 to-indigo-50 min-h-screen flex items-center justify-center">
        <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-8 max-w-md w-full">
          <div className="text-center">
            <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-red-100 mb-4">
              <FiX className="h-8 w-8 text-red-600" />
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">{error || "Bank not found"}</h3>
            <p className="text-gray-500 mb-6">We couldn't find the bank details you're looking for.</p>
            <button
              onClick={() => navigate("/app/finance/banks")}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg transition-all duration-200 shadow-md hover:shadow-lg w-full"
            >
              Back to Banks
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-gradient-to-br from-blue-50 to-indigo-50 min-h-screen p-4 md:p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8 p-4 bg-white rounded-2xl shadow-sm border border-gray-100">
          <div className="flex items-center">
            <button
              onClick={() => navigate(`/app/finance/banks/${bankId}`)}
              className="flex items-center text-gray-600 hover:text-blue-600 transition-all duration-200 p-2 rounded-lg hover:bg-blue-50 mr-4"
            >
              <FiArrowLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">
                Bank Transactions
              </h1>
              <p className="text-gray-600 flex items-center">
                <span className="w-2 h-2 bg-green-500 rounded-full mr-2"></span>
                {bank.bankName} • {bank.accountNumber}
              </p>
            </div>
          </div>
          
          <button
            onClick={() => navigate(`/app/finance/bank-statements/upload/${bankId}`)}
            className="flex items-center bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-6 py-3 rounded-xl shadow-md hover:shadow-lg transition-all duration-200"
          >
            <FiPlus className="w-5 h-5 mr-2" />
            Upload Statement
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Statement Uploads Sidebar */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden transition-all duration-300">
              <button 
                onClick={() => setIsUploadsCollapsed(!isUploadsCollapsed)}
                className="w-full px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-blue-50 flex items-center justify-between"
              >
                <h3 className="text-lg font-semibold text-gray-800 flex items-center">
                  <FiCalendar className="w-5 h-5 mr-2 text-blue-600" />
                  Statement Periods
                </h3>
                {isUploadsCollapsed ? (
                  <FiChevronDown className="w-5 h-5 text-gray-500" />
                ) : (
                  <FiChevronUp className="w-5 h-5 text-gray-500" />
                )}
              </button>
              
              {!isUploadsCollapsed && (
                <div className="max-h-[calc(100vh-220px)] overflow-y-auto">
                  {statementUploads.length === 0 ? (
                    <div className="p-6 text-center">
                      <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-blue-100 mb-4">
                        <FiCalendar className="h-8 w-8 text-blue-600" />
                      </div>
                      <p className="text-gray-500 text-sm mb-2">No statements uploaded yet</p>
                      <button
                        onClick={() => navigate(`/app/finance/bank-statements/upload/${bankId}`)}
                        className="text-blue-600 hover:text-blue-800 text-sm font-medium inline-flex items-center"
                      >
                        Upload your first statement
                        <FiExternalLink className="w-3 h-3 ml-1" />
                      </button>
                    </div>
                  ) : (
                    <div className="divide-y divide-gray-100">
                      {statementUploads.map((upload) => (
                        <button
                          key={upload.id}
                          onClick={() => handleUploadSelect(upload.id)}
                          className={`w-full text-left p-5 transition-all duration-200 ${selectedUpload === upload.id
                              ? 'bg-blue-50 border-l-4 border-blue-500'
                              : 'hover:bg-gray-50'
                            }`}
                        >
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <p className="text-sm font-medium text-gray-900 mb-1">
                                {formatDate(upload.fromDate)} - {formatDate(upload.toDate)}
                              </p>
                              <p className="text-xs text-gray-500 mb-2">
                                Uploaded: {formatDate(upload.uploadDate)}
                              </p>
                              <div className="flex items-center">
                                <span className="text-xs font-medium px-2 py-1 bg-gray-100 text-gray-700 rounded">
                                  {upload.transactionCount || 0} transactions
                                </span>
                              </div>
                            </div>
                            <div className={`p-1 rounded-full ${selectedUpload === upload.id ? 'bg-blue-100 text-blue-600' : 'text-gray-400'}`}>
                              <FiEye className="w-4 h-4" />
                            </div>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
            
            {/* Summary Card */}
            {summary && (
              <div className="mt-6 bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden p-5">
                <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center">
                  <FiInfo className="w-5 h-5 mr-2 text-blue-600" />
                  Transaction Summary
                </h3>
                
                <div className="space-y-4">
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-sm text-gray-600">Credits</span>
                      <span className="text-sm font-semibold text-green-600">{formatCurrency(summary.creditTotal)}</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-green-500 h-2 rounded-full" 
                        style={{ width: `${(summary.creditTotal / (summary.creditTotal + summary.debitTotal)) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                  
                  <div>
                    <div className="flex justify-between items-center mb-1">
                      <span className="text-sm text-gray-600">Debits</span>
                      <span className="text-sm font-semibold text-red-600">{formatCurrency(summary.debitTotal)}</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-red-500 h-2 rounded-full" 
                        style={{ width: `${(summary.debitTotal / (summary.creditTotal + summary.debitTotal)) * 100}%` }}
                      ></div>
                    </div>
                  </div>
                  
                  <div className="pt-4 border-t border-gray-100">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="text-center p-3 bg-green-50 rounded-lg border border-green-100">
                        <div className="text-2xl font-bold text-green-700">{summary.processedCount}</div>
                        <div className="text-xs text-green-600">Processed</div>
                      </div>
                      <div className="text-center p-3 bg-yellow-50 rounded-lg border border-yellow-100">
                        <div className="text-2xl font-bold text-yellow-700">{summary.unprocessedCount}</div>
                        <div className="text-xs text-yellow-600">Pending</div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Transactions Main Content */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-100 bg-gradient-to-r from-gray-50 to-blue-50">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <h3 className="text-lg font-semibold text-gray-800 flex items-center">
                    <FiCreditCard className="w-5 h-5 mr-2 text-blue-600" />
                    {selectedUpload ? "Transactions" : "Select a statement period"}
                    {selectedUpload && transactions.length > 0 && (
                      <span className="ml-3 bg-blue-100 text-blue-800 text-xs font-medium px-2.5 py-0.5 rounded-full">
                        {filteredTransactions.length} of {transactions.length}
                      </span>
                    )}
                  </h3>

                  {selectedUpload && (
                    <div className="flex flex-col sm:flex-row gap-3">
                      <div className="relative">
                        <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                        <input
                          type="text"
                          placeholder="Search transactions..."
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          className="pl-10 pr-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 w-64 shadow-sm"
                        />
                      </div>
                      <select
                        value={statusFilter}
                        onChange={(e) => setStatusFilter(e.target.value)}
                        className="px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 shadow-sm"
                      >
                        <option value="all">All Status</option>
                        <option value="UNPROCESSED">Unprocessed</option>
                        <option value="PROCESSED">Processed</option>
                        <option value="PARTIALLY_PROCESSED">Partially Processed</option>
                      </select>
                      <select
                        value={typeFilter}
                        onChange={(e) => setTypeFilter(e.target.value)}
                        className="px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 shadow-sm"
                      >
                        <option value="all">All Types</option>
                        <option value="CREDIT">Credit</option>
                        <option value="DEBIT">Debit</option>
                      </select>
                    </div>
                  )}
                </div>
                
                {/* Status Tabs */}
                {selectedUpload && transactions.length > 0 && (
                  <div className="flex space-x-1 mt-4 border-b border-gray-200">
                    {[
                      { id: 'all', label: 'All', count: transactions.length },
                      { id: 'UNPROCESSED', label: 'Pending', count: transactions.filter(t => t.status === 'UNPROCESSED').length },
                      { id: 'PROCESSED', label: 'Processed', count: transactions.filter(t => t.status === 'PROCESSED').length },
                      { id: 'PARTIALLY_PROCESSED', label: 'Partial', count: transactions.filter(t => t.status === 'PARTIALLY_PROCESSED').length }
                    ].map(tab => (
                      <button
                        key={tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`px-4 py-2 text-sm font-medium rounded-t-lg transition-all duration-200 ${activeTab === tab.id
                          ? 'bg-blue-100 text-blue-700 border-b-2 border-blue-500'
                          : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                        }`}
                      >
                        {tab.label}
                        {tab.count > 0 && (
                          <span className={`ml-2 py-0.5 px-2 rounded-full text-xs ${activeTab === tab.id
                            ? 'bg-blue-200 text-blue-800'
                            : 'bg-gray-200 text-gray-700'
                          }`}>
                            {tab.count}
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {isProcessing ? (
                <div className="p-12 text-center">
                  <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
                  <p className="text-gray-600">Processing transactions...</p>
                </div>
              ) : selectedUpload ? (
                filteredTransactions.length === 0 ? (
                  <div className="p-12 text-center">
                    <FiCreditCard className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500 text-lg mb-2">
                      {transactions.length === 0
                        ? "No transactions found for this period"
                        : "No transactions match your filters"}
                    </p>
                    {transactions.length > 0 && (
                      <p className="text-gray-400 text-sm">
                        Try adjusting your search or filters
                      </p>
                    )}
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Date
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Description
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Reference
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Nature
                          </th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Status
                          </th>
                          <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Amount
                          </th>
                          <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Actions
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {Array.isArray(filteredTransactions) && filteredTransactions.map((transaction) => (
                          <tr key={transaction.id} className="hover:bg-blue-50 transition-colors duration-150 group">
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm font-medium text-gray-900">
                                {formatDate(transaction.transactionDate)}
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="text-sm text-gray-900 max-w-xs truncate">
                                {transaction.description}
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm text-gray-500 font-mono bg-gray-50 px-2 py-1 rounded-md inline-block">
                                {transaction.referenceNumber || '-'}
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              {getNatureBadge(transaction.transactionNature)}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              {getStatusBadge(transaction.status)}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-right">
                              <div className={`text-sm font-semibold ${transaction.transactionType === 'CREDIT'
                                  ? 'text-green-600'
                                  : 'text-red-600'
                                }`}>
                                {transaction.transactionType === 'CREDIT'
                                  ? formatCurrency(transaction.creditAmount)
                                  : formatCurrency(transaction.debitAmount)
                                }
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-right">
                              <button
                                onClick={() => {
                                  setSelectedTransaction(transaction);
                                  setShowNatureModal(true);
                                }}
                                className="inline-flex items-center justify-center w-9 h-9 text-blue-600 hover:text-white hover:bg-blue-600 rounded-lg transition-all duration-200 shadow-sm hover:shadow-md"
                                title="Assign nature"
                              >
                                <FiTag className="w-4 h-4" />
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )
              ) : (
                <div className="p-12 text-center">
                  <div className="mx-auto flex items-center justify-center h-16 w-16 rounded-full bg-blue-100 mb-4">
                    <FiEye className="h-8 w-8 text-blue-600" />
                  </div>
                  <p className="text-gray-500 text-lg mb-2">Select a statement period to view transactions</p>
                  <p className="text-gray-400 text-sm">
                    Choose from the available statement periods on the left
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Nature Selection Modal */}
      {showNatureModal && selectedTransaction && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full max-h-[80vh] overflow-y-auto animate-scale-in">
            <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-gray-50 to-blue-50">
              <h3 className="text-lg font-semibold text-gray-800 flex items-center">
                <FiTag className="w-5 h-5 mr-2 text-blue-600" />
                Select Transaction Nature
              </h3>
            </div>
            <div className="p-6">
              <div className="mb-6 p-4 bg-blue-50 rounded-xl border border-blue-200">
                <p className="text-sm font-medium text-blue-800 mb-2">Transaction Details</p>
                <p className="font-medium text-gray-900 mb-1 truncate">{selectedTransaction.description}</p>
                <div className="flex items-center justify-between text-sm text-gray-600">
                  <span>Date: {formatDate(selectedTransaction.transactionDate)}</span>
                  <span className={`font-semibold ${selectedTransaction.transactionType === 'CREDIT' ? 'text-green-600' : 'text-red-600'
                    }`}>
                    {formatCurrency(
                      selectedTransaction.transactionType === 'CREDIT'
                        ? selectedTransaction.creditAmount
                        : selectedTransaction.debitAmount
                    )}
                  </span>
                </div>
              </div>

              <div className="space-y-6">
                {Object.entries(transactionNatures).map(([category, natures]) => (
                  <div key={category}>
                    <h4 className="text-sm font-medium text-gray-700 mb-3 flex items-center">
                      <span className="bg-blue-100 text-blue-800 rounded-full w-6 h-6 flex items-center justify-center text-xs mr-2">
                        {natures.length}
                      </span>
                      {category}
                    </h4>
                    <div className="grid grid-cols-1 gap-3 mb-6">
                      {natures.map((nature) => (
                        <button
                          key={nature}
                          onClick={() => handleNatureSelect(selectedTransaction, nature)}
                          className="text-left p-4 rounded-xl border border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-all duration-200 group hover:shadow-sm"
                        >
                          <span className="text-sm font-medium text-gray-800 group-hover:text-blue-800">
                            {nature}
                          </span>
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 rounded-b-2xl">
              <button
                onClick={() => setShowNatureModal(false)}
                className="px-6 py-2 text-gray-600 hover:text-gray-800 transition-colors font-medium rounded-lg hover:bg-gray-100"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Customer Selection Modal */}
      {showCustomerModal && selectedTransaction && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[80vh] overflow-y-auto animate-scale-in">
            <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-purple-50 to-purple-100">
              <h3 className="text-lg font-semibold text-gray-800 flex items-center">
                <FiUsers className="w-5 h-5 mr-2 text-purple-600" />
                Select Customer
              </h3>
              <p className="text-sm text-gray-600 mt-1">Choose a customer for this payment</p>
            </div>
            <div className="p-6">
              <div className="mb-6 p-4 bg-purple-50 rounded-xl border border-purple-200">
                <p className="text-sm font-medium text-purple-800 mb-2">Transaction Details</p>
                <p className="font-medium text-gray-900 truncate">{selectedTransaction.description}</p>
                <p className="text-sm text-gray-600">
                  Amount: {formatCurrency(
                    selectedTransaction.transactionType === 'CREDIT'
                      ? selectedTransaction.creditAmount
                      : selectedTransaction.debitAmount
                  )}
                </p>
              </div>

              <div className="relative mb-6">
                <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search customers..."
                  value={customerSearch}
                  onChange={(e) => setCustomerSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-purple-500 focus:border-purple-500 shadow-sm"
                />
              </div>

              {filteredCustomers.length === 0 ? (
                <div className="text-center py-8">
                  <FiUsers className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500 text-lg mb-2">No customers found</p>
                  <p className="text-gray-400 text-sm">
                    {customerSearch ? 'Try a different search term' : 'No customers available'}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-96 overflow-y-auto">
                  {filteredCustomers.map((customer) => (
                    <button
                      key={customer.id}
                      onClick={() => handleCustomerSelect(customer)}
                      className="text-left p-4 rounded-xl border border-gray-200 hover:border-purple-300 hover:bg-purple-50 transition-all duration-200 group hover:shadow-sm"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <p className="font-medium text-gray-800 group-hover:text-purple-800 mb-1 truncate">
                            {customer.customerName || customer.name}
                          </p>
                          {customer.contactNumber && (
                            <p className="text-sm text-gray-600 mb-1 flex items-center">
                              <span className="mr-2">📞</span> {customer.contactNumber}
                            </p>
                          )}
                          {customer.email && (
                            <p className="text-sm text-gray-600 truncate flex items-center">
                              <span className="mr-2">✉️</span> {customer.email}
                            </p>
                          )}
                        </div>
                        <FiCheck className="w-5 h-5 text-green-500 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex justify-between rounded-b-2xl">
              <button
                onClick={() => {
                  setShowCustomerModal(false);
                  setShowNatureModal(true);
                }}
                className="px-6 py-2 text-gray-600 hover:text-gray-800 transition-colors font-medium rounded-lg hover:bg-gray-100"
              >
                Back to Nature Selection
              </button>
              <button
                onClick={() => setShowCustomerModal(false)}
                className="px-6 py-2 text-gray-600 hover:text-gray-800 transition-colors font-medium rounded-lg hover:bg-gray-100"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Supplier Selection Modal */}
      {showSupplierModal && selectedTransaction && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[80vh] overflow-y-auto animate-scale-in">
            <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-orange-50 to-orange-100">
              <h3 className="text-lg font-semibold text-gray-800 flex items-center">
                <FiTruck className="w-5 h-5 mr-2 text-orange-600" />
                Select Supplier
              </h3>
              <p className="text-sm text-gray-600 mt-1">Choose a supplier for this payment</p>
            </div>
            <div className="p-6">
              <div className="mb-6 p-4 bg-orange-50 rounded-xl border border-orange-200">
                <p className="text-sm font-medium text-orange-800 mb-2">Transaction Details</p>
                <p className="font-medium text-gray-900 truncate">{selectedTransaction.description}</p>
                <p className="text-sm text-gray-600">
                  Amount: {formatCurrency(
                    selectedTransaction.transactionType === 'CREDIT'
                      ? selectedTransaction.creditAmount
                      : selectedTransaction.debitAmount
                  )}
                </p>
              </div>

              <div className="relative mb-6">
                <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search suppliers..."
                  value={supplierSearch}
                  onChange={(e) => setSupplierSearch(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-orange-500 focus:border-orange-500 shadow-sm"
                />
              </div>

              {filteredSuppliers.length === 0 ? (
                <div className="text-center py-8">
                  <FiTruck className="h-12 w-12 text-gray-300 mx-auto mb-4" />
                  <p className="text-gray-500 text-lg mb-2">No suppliers found</p>
                  <p className="text-gray-400 text-sm">
                    {supplierSearch ? 'Try a different search term' : 'No suppliers available'}
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-96 overflow-y-auto">
                  {filteredSuppliers.map((supplier) => (
                    <button
                      key={supplier.id}
                      onClick={() => handleSupplierSelect(supplier)}
                      className="text-left p-4 rounded-xl border border-gray-200 hover:border-orange-300 hover:bg-orange-50 transition-all duration-200 group hover:shadow-sm"
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <p className="font-medium text-gray-800 group-hover:text-orange-800 mb-1 truncate">
                            {supplier.supplierName || supplier.name}
                          </p>
                          {supplier.contactNumber && (
                            <p className="text-sm text-gray-600 mb-1 flex items-center">
                              <span className="mr-2">📞</span> {supplier.contactNumber}
                            </p>
                          )}
                          {supplier.email && (
                            <p className="text-sm text-gray-600 truncate flex items-center">
                              <span className="mr-2">✉️</span> {supplier.email}
                            </p>
                          )}
                        </div>
                        <FiCheck className="w-5 h-5 text-green-500 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
                      </div>
                    </button>
                  ))}
                </div>
              )}
            </div>
            <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex justify-between rounded-b-2xl">
              <button
                onClick={() => {
                  setShowSupplierModal(false);
                  setShowNatureModal(true);
                }}
                className="px-6 py-2 text-gray-600 hover:text-gray-800 transition-colors font-medium rounded-lg hover:bg-gray-100"
              >
                Back to Nature Selection
              </button>
              <button
                onClick={() => setShowSupplierModal(false)}
                className="px-6 py-2 text-gray-600 hover:text-gray-800 transition-colors font-medium rounded-lg hover:bg-gray-100"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Reference Selection Modal */}
      {/* Reference Selection Modal */}
{showReferenceModal && selectedTransaction && (
  <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4 backdrop-blur-sm">
    <div className="bg-white rounded-2xl shadow-2xl max-w-4xl w-full max-h-[80vh] overflow-y-auto animate-scale-in">
      <div className="px-6 py-4 border-b border-gray-200 bg-gradient-to-r from-blue-50 to-blue-100">
        <h3 className="text-lg font-semibold text-gray-800 flex items-center">
          {referenceType === 'customer' ? 
            <FiUsers className="w-5 h-5 mr-2 text-purple-600" /> : 
            <FiTruck className="w-5 h-5 mr-2 text-orange-600" />
          }
          Select Reference for {referenceType === 'customer' ? selectedCustomer?.customerName : selectedSupplier?.supplierName}
        </h3>
        <p className="text-sm text-gray-600 mt-1">
          Available {referenceType === 'customer' ? 'invoices and advances' : 'purchase receipts and advances'}
        </p>
      </div>
      <div className="p-6">
        <div className="mb-6 p-4 bg-blue-50 rounded-xl border border-blue-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-blue-800 mb-1">Transaction Amount</p>
              <p className="text-2xl font-bold text-blue-600">
                {formatCurrency(
                  selectedTransaction.transactionType === 'CREDIT'
                    ? selectedTransaction.creditAmount
                    : selectedTransaction.debitAmount
                )}
              </p>
            </div>
            <div className="text-right">
              <p className="text-sm text-gray-600">{referenceType === 'customer' ? 'Customer' : 'Supplier'}</p>
              <p className="font-medium text-gray-800 truncate">
                {referenceType === 'customer' ? selectedCustomer?.customerName : selectedSupplier?.supplierName}
              </p>
            </div>
          </div>
        </div>

        {referenceData.length === 0 ? (
          <div className="text-center py-8">
            <FiArchive className="h-12 w-12 text-gray-300 mx-auto mb-4" />
            <p className="text-gray-500 text-lg mb-2">No references available</p>
            <p className="text-gray-400 text-sm">
              {referenceType === 'customer'
                ? 'This customer has no open invoices or advances'
                : 'This supplier has no open purchase receipts or advances'
              }
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Invoices/Receipts Section */}
            <div className="border rounded-xl p-5 bg-white shadow-sm">
              <h4 className="font-semibold text-gray-800 mb-4 flex items-center">
                {referenceType === 'customer' ? (
                  <><FiFileText className="w-5 h-5 mr-2 text-blue-600" /> Open Invoices</>
                ) : (
                  <><FiTruck className="w-5 h-5 mr-2 text-orange-600" /> Purchase Receipts</>
                )}
              </h4>
              <div className="space-y-3 max-h-80 overflow-y-auto">
                {referenceData
                  .filter(ref => referenceType === 'customer' ? ref.invoiceNumber : ref.receiptNumber)
                  .map((ref) => (
                    <button
                      key={ref.id}
                      onClick={() => handleReferenceSelect(ref.id, ref.totalValue || ref.balanceAmount)}
                      className="w-full text-left p-4 rounded-xl border border-gray-200 hover:border-blue-300 hover:bg-blue-50 transition-all duration-200 group hover:shadow-sm"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <p className="font-medium text-gray-800 group-hover:text-blue-800 mb-1">
                            {referenceType === 'customer' ? `Invoice #${ref.invoiceNumber}` : `Receipt #${ref.receiptNumber}`}
                          </p>
                          <div className="flex items-center justify-between text-sm text-gray-600">
                            <span>Date: {formatDate(ref.invoiceDate || ref.receiptDate)}</span>
                            <span className="font-semibold text-green-600">
                              {formatCurrency(ref.totalValue || ref.balanceAmount)}
                            </span>
                          </div>
                          {ref.customer && (
                            <p className="text-xs text-gray-500 mt-1 truncate">
                              Customer: {ref.customer.customerName}
                            </p>
                          )}
                          {ref.orderReference && (
                            <p className="text-xs text-gray-500 mt-1">
                              Order Ref: {ref.orderReference}
                            </p>
                          )}
                        </div>
                        <FiCheck className="w-5 h-5 text-green-500 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
                      </div>
                    </button>
                  ))}
              </div>
            </div>

            {/* Advances Section */}
            <div className="border rounded-xl p-5 bg-white shadow-sm">
              <h4 className="font-semibold text-gray-800 mb-4 flex items-center">
                <FiDollarSign className="w-5 h-5 mr-2 text-green-600" /> Advances
              </h4>
              <div className="space-y-3 max-h-80 overflow-y-auto">
                {referenceData
                  .filter(ref => ref.advanceType)
                  .map((advance) => (
                    <button
                      key={advance.id}
                      onClick={() => handleReferenceSelect(advance.id, advance.balanceAmount)}
                      className="w-full text-left p-4 rounded-xl border border-gray-200 hover:border-green-300 hover:bg-green-50 transition-all duration-200 group hover:shadow-sm"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex-1">
                          <p className="font-medium text-gray-800 group-hover:text-green-800 mb-1">
                            Advance Payment
                          </p>
                          <div className="flex items-center justify-between text-sm text-gray-600">
                            <span>Type: {advance.advanceType}</span>
                            <span className="font-semibold text-green-600">
                              {formatCurrency(advance.balanceAmount)}
                            </span>
                          </div>
                          {advance.date && (
                            <p className="text-xs text-gray-500 mt-1">
                              Date: {formatDate(advance.date)}
                            </p>
                          )}
                        </div>
                        <FiCheck className="w-5 h-5 text-green-500 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0" />
                      </div>
                    </button>
                  ))}
              </div>
            </div>
          </div>
        )}
      </div>
      <div className="px-6 py-4 border-t border-gray-200 bg-gray-50 flex justify-between rounded-b-2xl">
        <button
          onClick={() => {
            setShowReferenceModal(false);
            referenceType === 'customer' ? setShowCustomerModal(true) : setShowSupplierModal(true);
          }}
          className="px-6 py-2 text-gray-600 hover:text-gray-800 transition-colors font-medium rounded-lg hover:bg-gray-100"
        >
          Change {referenceType === 'customer' ? 'Customer' : 'Supplier'}
        </button>
        <button
          onClick={() => setShowReferenceModal(false)}
          className="px-6 py-2 text-gray-600 hover:text-gray-800 transition-colors font-medium rounded-lg hover:bg-gray-100"
        >
          Cancel
        </button>
      </div>
    </div>
  </div>
)}
    </div>
  );
}