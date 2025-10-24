import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { createBank, getBankById, updateBank } from "../../api/bankApi";
import { FiArrowLeft, FiSave, FiX, FiCreditCard } from "react-icons/fi";

export default function BankForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const isEditMode = Boolean(id);

  const [bankData, setBankData] = useState({
    bankName: "",
    accountNumber: "",
    branchName: "",
    ifscCode: "",
    currentBalance: ""
  });

  useEffect(() => {
    if (isEditMode) {
      fetchBankData();
    }
  }, [id]);

  const fetchBankData = async () => {
    setLoading(true);
    try {
      const response = await getBankById(id);
      const bank = response.data;
      setBankData({
        bankName: bank.bankName || "",
        accountNumber: bank.accountNumber || "",
        branchName: bank.branchName || "",
        ifscCode: bank.ifscCode || "",
        currentBalance: bank.currentBalance?.toString() || ""
      });
    } catch (error) {
      console.error("Failed to fetch bank data:", error);
      alert("Failed to load bank data: " + (error.response?.data?.message || error.message || "Unknown error"));
      navigate("/app/finance/banks");
    } finally {
      setLoading(false);
    }
  };

  const validate = () => {
    const errs = {};
    
    if (!bankData.bankName.trim()) {
      errs.bankName = "Bank name is required";
    }
    
    if (!bankData.accountNumber.trim()) {
      errs.accountNumber = "Account number is required";
    }
    
    if (!bankData.branchName.trim()) {
      errs.branchName = "Branch name is required";
    }
    
    if (!bankData.ifscCode.trim()) {
      errs.ifscCode = "IFSC code is required";
    } else if (!/^[A-Z]{4}0[A-Z0-9]{6}$/.test(bankData.ifscCode)) {
      errs.ifscCode = "Invalid IFSC code format";
    }
    
    if (bankData.currentBalance && isNaN(parseFloat(bankData.currentBalance))) {
      errs.currentBalance = "Must be a valid number";
    }

    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setBankData(prev => ({
      ...prev,
      [name]: name === "ifscCode" ? value.toUpperCase() : value
    }));
    
    // Clear error when field is updated
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ""
      }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validate()) return;

    setLoading(true);
    try {
      const payload = {
        ...bankData,
        currentBalance: bankData.currentBalance ? parseFloat(bankData.currentBalance) : 0
      };

      if (isEditMode) {
        await updateBank(id, payload);
      } else {
        await createBank(payload);
      }
      navigate("/app/finance/banks");
    } catch (error) {
      console.error("Failed to save bank:", error);
      alert("Failed to save bank: " + (error.response?.data?.message || error.message || "Unknown error"));
    } finally {
      setLoading(false);
    }
  };

  if (loading && isEditMode) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-2xl mx-auto">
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
            {isEditMode ? "Edit Bank Account" : "Create Bank Account"}
          </h2>
          <div className="w-24"></div>
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          {/* Form Header */}
          <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-800 flex items-center">
                  <FiCreditCard className="w-5 h-5 mr-2 text-blue-600" />
                  {isEditMode ? "Edit Bank Account" : "New Bank Account"}
                </h3>
                <p className="text-sm text-gray-500 mt-1">
                  {isEditMode ? "Update bank account details" : "Add a new bank account to your system"}
                </p>
              </div>
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => navigate("/app/finance/banks")}
                  className="flex items-center text-gray-500 hover:text-gray-700"
                >
                  <FiX className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>

          {/* Main Form */}
          <form onSubmit={handleSubmit} className="p-6">
            <div className="space-y-6">
              {/* Bank Information */}
              <div>
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Bank Information</h3>
                <div className="grid grid-cols-1 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Bank Name *
                    </label>
                    <input
                      name="bankName"
                      value={bankData.bankName}
                      onChange={handleChange}
                      className={`w-full px-4 py-2.5 border ${
                        errors.bankName ? "border-red-300" : "border-gray-300"
                      } rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500`}
                      placeholder="e.g., State Bank of India"
                      required
                    />
                    {errors.bankName && (
                      <p className="mt-1 text-sm text-red-600">{errors.bankName}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Branch Name *
                    </label>
                    <input
                      name="branchName"
                      value={bankData.branchName}
                      onChange={handleChange}
                      className={`w-full px-4 py-2.5 border ${
                        errors.branchName ? "border-red-300" : "border-gray-300"
                      } rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500`}
                      placeholder="e.g., Main Branch"
                      required
                    />
                    {errors.branchName && (
                      <p className="mt-1 text-sm text-red-600">{errors.branchName}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Account Number *
                    </label>
                    <input
                      name="accountNumber"
                      value={bankData.accountNumber}
                      onChange={handleChange}
                      className={`w-full px-4 py-2.5 border ${
                        errors.accountNumber ? "border-red-300" : "border-gray-300"
                      } rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500`}
                      placeholder="e.g., 1234567890"
                      required
                    />
                    {errors.accountNumber && (
                      <p className="mt-1 text-sm text-red-600">{errors.accountNumber}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      IFSC Code *
                    </label>
                    <input
                      name="ifscCode"
                      value={bankData.ifscCode}
                      onChange={handleChange}
                      className={`w-full px-4 py-2.5 border ${
                        errors.ifscCode ? "border-red-300" : "border-gray-300"
                      } rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500`}
                      placeholder="e.g., SBIN0001234"
                      required
                      style={{ textTransform: 'uppercase' }}
                    />
                    {errors.ifscCode && (
                      <p className="mt-1 text-sm text-red-600">{errors.ifscCode}</p>
                    )}
                    <p className="mt-1 text-xs text-gray-500">
                      Format: 4 letters + 0 + 6 letters/numbers (e.g., SBIN0001234)
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Current Balance
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      name="currentBalance"
                      value={bankData.currentBalance}
                      onChange={handleChange}
                      className={`w-full px-4 py-2.5 border ${
                        errors.currentBalance ? "border-red-300" : "border-gray-300"
                      } rounded-md shadow-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500`}
                      placeholder="e.g., 100000.00"
                    />
                    {errors.currentBalance && (
                      <p className="mt-1 text-sm text-red-600">{errors.currentBalance}</p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* Form Footer */}
            <div className="mt-8 pt-6 border-t border-gray-200 flex justify-end">
              <button
                type="button"
                onClick={() => navigate("/app/finance/banks")}
                className="mr-3 inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
              >
                <FiSave className="w-4 h-4 mr-2" />
                {loading 
                  ? (isEditMode ? "Updating..." : "Creating...") 
                  : (isEditMode ? "Update Bank Account" : "Create Bank Account")
                }
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}