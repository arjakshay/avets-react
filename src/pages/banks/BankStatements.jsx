import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getBankById, getStatementUploads, getTransactionsByUpload } from "../../api/bankApi";
import { FiArrowLeft, FiUpload, FiDownload, FiEye, FiCalendar, FiDollarSign } from "react-icons/fi";

export default function BankStatements() {
  const { bankId } = useParams();
  const navigate = useNavigate();
  const [bank, setBank] = useState(null);
  const [statementUploads, setStatementUploads] = useState([]);
  const [selectedUpload, setSelectedUpload] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchData();
  }, [bankId]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [bankResponse, uploadsResponse] = await Promise.all([
        getBankById(bankId),
        getStatementUploads()
      ]);
      setBank(bankResponse.data);

      // Filter uploads for this specific bank
      const bankUploads = uploadsResponse.data.filter(upload => upload.bankId === parseInt(bankId));
      setStatementUploads(bankUploads);
    } catch (error) {
      console.error("Error fetching data:", error);
      setError("Failed to load bank statements");
    } finally {
      setLoading(false);
    }
  };

  const handleUploadSelect = async (uploadId) => {
    try {
      const response = await getTransactionsByUpload(uploadId);
      setTransactions(response.data);
      setSelectedUpload(uploadId);
    } catch (error) {
      console.error("Error fetching transactions:", error);
      alert("Failed to load transactions");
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
      month: 'short',
      day: 'numeric'
    });
  };

  const getTransactionType = (transaction) => {
    return transaction.transactionType === 'CREDIT' ? "credit" : "debit";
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
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={() => navigate(`/app/finance/banks/${bankId}`)}
            className="flex items-center text-gray-600 hover:text-blue-600"
          >
            <FiArrowLeft className="w-5 h-5 mr-1" />
            Back to Bank Details
          </button>
          <h2 className="text-2xl font-bold text-gray-800">
            Bank Statements - {bank.bankName}
          </h2>
          <button
            onClick={() => navigate(`/app/finance/bank-statements/upload/${bankId}`)}
            className="flex items-center bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md shadow-sm text-sm"
          >
            <FiUpload className="w-4 h-4 mr-2" />
            Upload Statement
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Statement Uploads List */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
                <h3 className="text-lg font-semibold text-gray-800">Statement Periods</h3>
              </div>
              <div className="max-h-96 overflow-y-auto">
                {statementUploads.length === 0 ? (
                  <div className="p-6 text-center">
                    <FiCalendar className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500">No statements uploaded yet</p>
                  </div>
                ) : (
                  <div className="divide-y divide-gray-200">
                    {statementUploads.map((upload) => (
                      <button
                        key={upload.id}
                        onClick={() => handleUploadSelect(upload.id)}
                        className={`w-full text-left p-4 hover:bg-gray-50 transition-colors ${selectedUpload === upload.id ? 'bg-blue-50 border-l-4 border-blue-500' : ''
                          }`}
                      >
                        <div className="flex justify-between items-start">
                          <div>
                            <p className="text-sm font-medium text-gray-900">
                              {formatDate(upload.fromDate)} - {formatDate(upload.toDate)}
                            </p>
                            <p className="text-xs text-gray-500 mt-1">
                              Uploaded: {formatDate(upload.uploadDate)}
                            </p>
                          </div>
                          <FiEye className={`w-4 h-4 ${selectedUpload === upload.id ? 'text-blue-600' : 'text-gray-400'
                            }`} />
                        </div>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Transactions List */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
                <h3 className="text-lg font-semibold text-gray-800">
                  {selectedUpload ? "Transactions" : "Select a statement period to view transactions"}
                </h3>
              </div>

              {selectedUpload ? (
                transactions.length === 0 ? (
                  <div className="p-12 text-center">
                    <FiDollarSign className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-500">No transactions found for this period</p>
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
                          <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                            Amount
                          </th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {transactions.map((transaction) => (
                          <tr key={transaction.id} className="hover:bg-gray-50 transition-colors">
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm text-gray-900">
                                {formatDate(transaction.transactionDate)}
                              </div>
                            </td>
                            <td className="px-6 py-4">
                              <div className="text-sm text-gray-900">
                                {transaction.description}
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <div className="text-sm text-gray-500">
                                {transaction.referenceNumber}
                              </div>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-right">
                              <div className={`text-sm font-medium ${transaction.transactionType === 'CREDIT'
                                ? 'text-green-600'
                                : 'text-red-600'
                                }`}>
                                {transaction.transactionType === 'CREDIT'
                                  ? formatCurrency(transaction.creditAmount)
                                  : formatCurrency(transaction.debitAmount)
                                }
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )
              ) : (
                <div className="p-12 text-center">
                  <FiEye className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500">Select a statement period to view transactions</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}