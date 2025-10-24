import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getBankById, deactivateBank, activateBank, updateBankBalance } from "../../api/bankApi";
import { FiArrowLeft, FiEdit, FiCreditCard, FiDollarSign, FiCheckCircle, FiXCircle, FiCalendar } from "react-icons/fi";

export default function BankDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [bank, setBank] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [editingBalance, setEditingBalance] = useState(false);
  const [newBalance, setNewBalance] = useState("");

  useEffect(() => {
    fetchBank();
  }, [id]);

  const fetchBank = async () => {
    try {
      setLoading(true);
      const response = await getBankById(id);
      setBank(response.data);
      setNewBalance(response.data.currentBalance.toString());
    } catch (error) {
      console.error("Error fetching bank:", error);
      setError("Failed to load bank details");
    } finally {
      setLoading(false);
    }
  };

  const handleStatusToggle = async () => {
    try {
      if (bank.isActive) {
        await deactivateBank(bank.id);
      } else {
        await activateBank(bank.id);
      }
      fetchBank(); // Refresh data
    } catch (error) {
      console.error("Error updating bank status:", error);
      alert("Failed to update bank status");
    }
  };

  const handleBalanceUpdate = async () => {
    try {
      const balance = parseFloat(newBalance);
      if (isNaN(balance)) {
        alert("Please enter a valid number");
        return;
      }
      await updateBankBalance(bank.id, balance);
      setEditingBalance(false);
      fetchBank(); // Refresh data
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

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getStatusBadge = (isActive) => {
    return (
      <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium ${
        isActive ? "bg-green-100 text-green-800 border-green-200" : "bg-red-100 text-red-800 border-red-200"
      } border`}>
        {isActive ? (
          <>
            <FiCheckCircle className="mr-2" size={16} />
            Active
          </>
        ) : (
          <>
            <FiXCircle className="mr-2" size={16} />
            Inactive
          </>
        )}
      </span>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error || !bank) {
    return (
      <div className="p-6">
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <p className="text-red-700">{error || "Bank not found"}</p>
          <button
            onClick={() => navigate("/app/finance/banks")}
            className="mt-4 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md"
          >
            Back to Banks
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={() => navigate("/app/finance/banks")}
            className="flex items-center text-gray-600 hover:text-blue-600"
          >
            <FiArrowLeft className="w-5 h-5 mr-1" />
            Back to Banks
          </button>
          <h2 className="text-2xl font-bold text-gray-800">
            Bank Account Details
          </h2>
          <div className="flex space-x-3">
            <button
              onClick={() => navigate(`/app/finance/banks/edit/${id}`)}
              className="flex items-center bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md shadow-sm text-sm"
            >
              <FiEdit className="w-4 h-4 mr-2" />
              Edit Bank
            </button>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          {/* Header Section */}
          <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
            <div className="flex justify-between items-center">
              <div>
                <h3 className="text-lg font-semibold text-gray-800 flex items-center">
                  <FiCreditCard className="w-5 h-5 mr-2 text-blue-600" />
                  {bank.bankName}
                </h3>
                <p className="text-sm text-gray-500 mt-1">
                  Account: {bank.accountNumber} | IFSC: {bank.ifscCode}
                </p>
              </div>
              {getStatusBadge(bank.isActive)}
            </div>
          </div>

          <div className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Bank Details */}
              <div>
                <h4 className="text-lg font-semibold text-gray-800 mb-4">Account Information</h4>
                <div className="space-y-4">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Bank Name</p>
                    <p className="text-lg text-gray-900">{bank.bankName}</p>
                  </div>
                  
                  <div>
                    <p className="text-sm font-medium text-gray-600">Branch Name</p>
                    <p className="text-lg text-gray-900">{bank.branchName}</p>
                  </div>
                  
                  <div>
                    <p className="text-sm font-medium text-gray-600">Account Number</p>
                    <p className="text-lg text-gray-900 font-mono">{bank.accountNumber}</p>
                  </div>
                  
                  <div>
                    <p className="text-sm font-medium text-gray-600">IFSC Code</p>
                    <p className="text-lg text-gray-900 font-mono">{bank.ifscCode}</p>
                  </div>
                </div>
              </div>

              {/* Balance & Status */}
              <div>
                <h4 className="text-lg font-semibold text-gray-800 mb-4">Financial Information</h4>
                <div className="space-y-4">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Current Balance</p>
                    {editingBalance ? (
                      <div className="flex items-center gap-2 mt-1">
                        <input
                          type="number"
                          step="0.01"
                          value={newBalance}
                          onChange={(e) => setNewBalance(e.target.value)}
                          className="px-3 py-2 border border-gray-300 rounded text-lg font-bold w-40"
                        />
                        <button
                          onClick={handleBalanceUpdate}
                          className="text-green-600 hover:text-green-800 p-1"
                          title="Save"
                        >
                          ✓
                        </button>
                        <button
                          onClick={() => {
                            setEditingBalance(false);
                            setNewBalance(bank.currentBalance.toString());
                          }}
                          className="text-red-600 hover:text-red-800 p-1"
                          title="Cancel"
                        >
                          ✗
                        </button>
                      </div>
                    ) : (
                      <div 
                        className="text-2xl font-bold text-blue-900 cursor-pointer hover:text-blue-700"
                        onClick={() => setEditingBalance(true)}
                        title="Click to edit balance"
                      >
                        {formatCurrency(bank.currentBalance)}
                      </div>
                    )}
                  </div>
                  
                  <div>
                    <p className="text-sm font-medium text-gray-600">Account Status</p>
                    <div className="flex items-center gap-3 mt-1">
                      {getStatusBadge(bank.isActive)}
                      <button
                        onClick={handleStatusToggle}
                        className="text-sm text-blue-600 hover:text-blue-800 underline"
                      >
                        {bank.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Metadata */}
            <div className="mt-8 border-t border-gray-200 pt-6">
              <h4 className="text-lg font-semibold text-gray-800 mb-4">System Information</h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <p className="text-sm font-medium text-gray-600">Created By</p>
                  <p className="text-sm text-gray-900">{bank.createdBy}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    <FiCalendar className="inline mr-1" />
                    {formatDate(bank.createdAt)}
                  </p>
                </div>
                
                <div>
                  <p className="text-sm font-medium text-gray-600">Last Updated By</p>
                  <p className="text-sm text-gray-900">{bank.updatedBy || bank.createdBy}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    <FiCalendar className="inline mr-1" />
                    {formatDate(bank.updatedAt || bank.createdAt)}
                  </p>
                </div>
              </div>
            </div>

            {/* Quick Actions */}
            <div className="mt-8 border-t border-gray-200 pt-6">
              <h4 className="text-lg font-semibold text-gray-800 mb-4">Quick Actions</h4>
              <div className="flex flex-wrap gap-4">
                <button
                  onClick={() => navigate(`/app/finance/bank-transactions/${bank.id}`)}
                  className="flex items-center bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md shadow-sm text-sm"
                >
                  <FiCreditCard className="w-4 h-4 mr-2" />
                  View Statements
                </button>
                
                <button
                  onClick={() => navigate(`/app/finance/bank-statements/upload/${bank.id}`)}
                  className="flex items-center bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-md shadow-sm text-sm"
                >
                  <FiDollarSign className="w-4 h-4 mr-2" />
                  Upload Statement
                </button>
                
                <button
                  onClick={handleStatusToggle}
                  className={`flex items-center ${
                    bank.isActive 
                      ? 'bg-red-600 hover:bg-red-700' 
                      : 'bg-green-600 hover:bg-green-700'
                  } text-white px-4 py-2 rounded-md shadow-sm text-sm`}
                >
                  {bank.isActive ? (
                    <>
                      <FiXCircle className="w-4 h-4 mr-2" />
                      Deactivate Account
                    </>
                  ) : (
                    <>
                      <FiCheckCircle className="w-4 h-4 mr-2" />
                      Activate Account
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}