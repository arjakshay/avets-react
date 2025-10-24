import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAllBanks } from "../../api/bankApi";
import { FiArrowLeft, FiCreditCard, FiHome, FiPlus, FiEye } from "react-icons/fi";
import { RiCoinsLine } from "react-icons/ri";

export default function BankTransactionsList() {
  const navigate = useNavigate();
  const [banks, setBanks] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBanks();
  }, []);

  const fetchBanks = async () => {
    try {
      const response = await getAllBanks();
      setBanks(response.data);
    } catch (error) {
      console.error("Error fetching banks:", error);
    } finally {
      setLoading(false);
    }
  };

  const getBankIcon = (bankName) => {
    if (bankName.toLowerCase().includes('hdfc') || bankName.toLowerCase().includes('icici')) {
      return <FiCreditCard className="w-6 h-6 text-blue-600" />;
    } else if (bankName.toLowerCase().includes('sbi') || bankName.toLowerCase().includes('state bank')) {
      return <FiHome className="w-6 h-6 text-blue-800" />;
    } else {
      return <RiCoinsLine className="w-6 h-6 text-green-600" />;
    }
  };

  const getBankBackground = (bankName) => {
    if (bankName.toLowerCase().includes('hdfc')) {
      return "bg-gradient-to-r from-blue-50 to-indigo-50";
    } else if (bankName.toLowerCase().includes('icici')) {
      return "bg-gradient-to-r from-purple-50 to-pink-50";
    } else if (bankName.toLowerCase().includes('sbi') || bankName.toLowerCase().includes('state bank')) {
      return "bg-gradient-to-r from-blue-50 to-cyan-50";
    } else {
      return "bg-gradient-to-r from-green-50 to-teal-50";
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gradient-to-br from-gray-50 to-gray-100 min-h-screen">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center">
            <button
              onClick={() => navigate("/app/finance/banks")}
              className="flex items-center justify-center w-10 h-10 rounded-full bg-white shadow-sm hover:shadow-md transition-shadow mr-3"
            >
              <FiArrowLeft className="w-5 h-5 text-gray-600" />
            </button>
            <div>
              <h2 className="text-2xl font-bold text-gray-800">Bank Transactions</h2>
              <p className="text-sm text-gray-500">Select a bank to view transactions</p>
            </div>
          </div>
          <button
            onClick={() => navigate("/app/finance/banks/new")}
            className="flex items-center bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-all hover:shadow-md"
          >
            <FiPlus className="w-4 h-4 mr-1" />
            Add Bank
          </button>
        </div>

        {banks.length === 0 ? (
          <div className="bg-white rounded-xl shadow-sm border border-gray-100 p-8 text-center max-w-md mx-auto">
            <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-50 rounded-full mb-4">
              <RiCoinsLine className="w-8 h-8 text-blue-500" />
            </div>
            <h3 className="text-lg font-semibold text-gray-800 mb-2">No Banks Found</h3>
            <p className="text-gray-500 mb-6">You haven't added any bank accounts yet.</p>
            <button
              onClick={() => navigate("/app/finance/banks/new")}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg transition-all hover:shadow-md"
            >
              Add Your First Bank Account
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {banks.map((bank) => (
              <div
                key={bank.id}
                className={`rounded-xl overflow-hidden shadow-sm border border-gray-100 transition-all hover:shadow-md hover:-translate-y-0.5 cursor-pointer ${getBankBackground(bank.bankName)}`}
                onClick={() => navigate(`/app/finance/bank-transactions/${bank.id}`)}
              >
                <div className="p-5">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center">
                      <div className="w-10 h-10 rounded-full bg-white shadow-sm flex items-center justify-center mr-3">
                        {getBankIcon(bank.bankName)}
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-800">{bank.bankName}</h3>
                        <p className="text-xs text-gray-500">•••• {bank.accountNumber.slice(-4)}</p>
                      </div>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded-full ${bank.isActive ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                      {bank.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                  
                  <div className="mb-4">
                    <p className="text-xs text-gray-500 mb-1">Current Balance</p>
                    <p className={`text-xl font-bold ${bank.currentBalance >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                      {new Intl.NumberFormat('en-IN', {
                        style: 'currency',
                        currency: 'INR',
                        minimumFractionDigits: 0,
                        maximumFractionDigits: 0
                      }).format(bank.currentBalance || 0)}
                    </p>
                  </div>
                  
                  <div className="flex items-center justify-between text-xs text-gray-500">
                    <span>IFSC: {bank.ifscCode}</span>
                    {bank.branchName && (
                      <span className="text-right truncate max-w-[120px]">{bank.branchName}</span>
                    )}
                  </div>
                </div>
                
                <div className="px-5 py-3 bg-white border-t border-gray-100 flex justify-end">
                  <button className="flex items-center text-blue-600 hover:text-blue-800 text-sm font-medium">
                    <FiEye className="w-4 h-4 mr-1" />
                    View Transactions
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}