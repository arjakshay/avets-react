import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { X, ChevronLeft, Save } from "lucide-react";
import {
  getSupplierById,
  updateSupplier,
  createSupplier,
  getNextSupplierId,
} from "../../api/supplierApi";

export default function SupplierForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const [supplier, setSupplier] = useState({
    supplierId: "",
    supplierName: "",
    contactPerson: "",
    email: "",
    contactNo: "",
    address: "",
    city: "",
    state: "",
    country: "",
    pinCode: "",
    gstId: "",
    accountName: "",
    bankName: "",
    accountNumber: "",
    ifscCode: "",
    paymentTerms: "",
    status: 1,
  });

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        if (id) {
          const res = await getSupplierById(id);
          setSupplier({
            supplierId: "",
            supplierName: "",
            contactPerson: "",
            email: "",
            contactNo: "",
            address: "",
            city: "",
            state: "",
            country: "",
            pinCode: "",
            gstId: "",
            accountName: "",
            bankName: "",
            accountNumber: "",
            ifscCode: "",
            paymentTerms: "",
            status: 1,
            ...res.data,
          });
        } else {
          const res = await getNextSupplierId();
          setSupplier((prev) => ({ ...prev, supplierId: res.data }));
        }
      } catch (error) {
        console.error("Error fetching supplier data:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

  const validate = () => {
    const errs = {};
    if (!/^[6-9]\d{9}$/.test(supplier.contactNo)) {
      errs.contactNo = "Invalid phone number (must be 10 digits starting with 6-9)";
    }
    if (supplier.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(supplier.email)) {
      errs.email = "Invalid email format";
    }
    if (supplier.ifscCode && !/^[A-Z]{4}0[A-Z0-9]{6}$/.test(supplier.ifscCode)) {
      errs.ifscCode = "Invalid IFSC code";
    }
    if (!supplier.supplierName) {
      errs.supplierName = "Supplier name is required";
    }
    if (!supplier.address) {
      errs.address = "Address is required";
    }
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleChange = async (e) => {
    const { name, value } = e.target;
    setSupplier((prev) => ({ ...prev, [name]: value }));

    if (name === "ifscCode" && /^[A-Z]{4}0[A-Z0-9]{6}$/.test(value)) {
      try {
        const res = await fetch(`https://ifsc.razorpay.com/${value}`);
        if (res.ok) {
          const data = await res.json();
          setSupplier((prev) => ({ ...prev, bankName: data.BANK }));
        }
      } catch (err) {
        console.error("Failed to fetch bank name from IFSC", err);
      }
    }
  };

  const handleStatusChange = (e) => {
    const value = parseInt(e.target.value);
    setSupplier((prev) => ({ ...prev, status: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    try {
      if (id) {
        await updateSupplier(id, supplier);
      } else {
        await createSupplier(supplier);
      }
      navigate("/app/suppliers");
    } catch (error) {
      console.error("Failed to submit supplier", error);
      alert("Submission failed: " + (error?.message || "Unknown error"));
    } finally {
      setLoading(false);
    }
  };

  if (loading && !supplier.supplierId) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      <div className="max-w-4xl mx-auto">
        {/* Header with breadcrumb */}
        <div className="flex items-center justify-between mb-6">
          <button
            onClick={() => navigate("/app/suppliers")}
            className="flex items-center text-gray-600 hover:text-blue-600"
          >
            <ChevronLeft className="w-5 h-5 mr-1" />
            Back to Suppliers
          </button>
          <h2 className="text-2xl font-bold text-gray-800">
            {id ? "Edit Supplier" : "Create New Supplier"}
          </h2>
          <div className="w-24"></div> {/* Spacer for alignment */}
        </div>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          {/* Form Header */}
          <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-gray-800">
                  {supplier.supplierName || "New Supplier"}
                </h3>
                <p className="text-sm text-gray-500 mt-1">
                  Supplier ID: {supplier.supplierId || "Generating..."}
                </p>
              </div>
              <div className="flex items-center space-x-3">
                <button
                  onClick={() => navigate("/app/suppliers")}
                  className="flex items-center text-gray-500 hover:text-gray-700"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
          </div>

          {/* Main Form */}
          <form onSubmit={handleSubmit} className="p-6">
            <div className="space-y-6">
              {/* General Information Section */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Supplier Name *
                  </label>
                  <input
                    name="supplierName"
                    value={supplier.supplierName}
                    onChange={handleChange}
                    className={`w-full px-4 py-2 border ${
                      errors.supplierName ? "border-red-300" : "border-gray-300"
                    } rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500`}
                    required
                  />
                  {errors.supplierName && (
                    <p className="mt-1 text-sm text-red-600">{errors.supplierName}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    GST ID
                  </label>
                  <input
                    name="gstId"
                    value={supplier.gstId}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Contact Person
                  </label>
                  <input
                    name="contactPerson"
                    value={supplier.contactPerson}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Email
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={supplier.email}
                    onChange={handleChange}
                    className={`w-full px-4 py-2 border ${
                      errors.email ? "border-red-300" : "border-gray-300"
                    } rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500`}
                  />
                  {errors.email && (
                    <p className="mt-1 text-sm text-red-600">{errors.email}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Phone Number
                  </label>
                  <input
                    name="contactNo"
                    value={supplier.contactNo}
                    onChange={handleChange}
                    className={`w-full px-4 py-2 border ${
                      errors.contactNo ? "border-red-300" : "border-gray-300"
                    } rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500`}
                  />
                  {errors.contactNo && (
                    <p className="mt-1 text-sm text-red-600">{errors.contactNo}</p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Payment Terms
                  </label>
                  <input
                    name="paymentTerms"
                    value={supplier.paymentTerms}
                    onChange={handleChange}
                    placeholder="e.g., Net 30, Net 60, Due on receipt"
                    className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Address Section */}
              <div className="border-t border-gray-200 pt-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Address Information</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Address *
                    </label>
                    <input
                      name="address"
                      value={supplier.address}
                      onChange={handleChange}
                      className={`w-full px-4 py-2 border ${
                        errors.address ? "border-red-300" : "border-gray-300"
                      } rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500`}
                      required
                    />
                    {errors.address && (
                      <p className="mt-1 text-sm text-red-600">{errors.address}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      City
                    </label>
                    <input
                      name="city"
                      value={supplier.city}
                      onChange={handleChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      State
                    </label>
                    <input
                      name="state"
                      value={supplier.state}
                      onChange={handleChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Country
                    </label>
                    <input
                      name="country"
                      value={supplier.country}
                      onChange={handleChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Pincode
                    </label>
                    <input
                      name="pinCode"
                      value={supplier.pinCode}
                      onChange={handleChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                </div>
              </div>

              {/* Bank Details Section */}
              <div className="border-t border-gray-200 pt-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-4">Bank Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Account Name
                    </label>
                    <input
                      name="accountName"
                      value={supplier.accountName}
                      onChange={handleChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Bank Name
                    </label>
                    <input
                      name="bankName"
                      value={supplier.bankName}
                      onChange={handleChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Account Number
                    </label>
                    <input
                      name="accountNumber"
                      value={supplier.accountNumber}
                      onChange={handleChange}
                      className="w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      IFSC Code
                    </label>
                    <input
                      name="ifscCode"
                      value={supplier.ifscCode}
                      onChange={handleChange}
                      className={`w-full px-4 py-2 border ${
                        errors.ifscCode ? "border-red-300" : "border-gray-300"
                      } rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500`}
                    />
                    {errors.ifscCode && (
                      <p className="mt-1 text-sm text-red-600">{errors.ifscCode}</p>
                    )}
                  </div>
                </div>
              </div>

              {/* Status */}
              <div className="border-t border-gray-200 pt-6">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Status
                </label>
                <div className="flex space-x-6">
                  <label className="inline-flex items-center">
                    <input
                      type="radio"
                      name="status"
                      value={1}
                      checked={supplier.status === 1}
                      onChange={handleStatusChange}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                    />
                    <span className="ml-2 text-sm text-gray-700">Active</span>
                  </label>
                  <label className="inline-flex items-center">
                    <input
                      type="radio"
                      name="status"
                      value={0}
                      checked={supplier.status === 0}
                      onChange={handleStatusChange}
                      className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                    />
                    <span className="ml-2 text-sm text-gray-700">Inactive</span>
                  </label>
                </div>
              </div>
            </div>

            {/* Form Footer */}
            <div className="mt-8 pt-6 border-t border-gray-200 flex justify-end">
              <button
                type="button"
                onClick={() => navigate("/app/suppliers")}
                className="mr-3 inline-flex items-center px-4 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={loading}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
              >
                <Save className="w-4 h-4 mr-2" />
                {loading ? "Processing..." : id ? "Update Supplier" : "Create Supplier"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}