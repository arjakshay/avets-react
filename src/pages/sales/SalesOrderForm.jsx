import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  getSalesOrderById,
  createSalesOrder,
  updateSalesOrder,
  getSalesOrders,
} from "../../api/salesApi";
import { searchProducts } from "../../api/productApi";
import { getCustomers } from "../../api/customerApi";
import { getEnquiriesByCustomer } from "../../api/enquiryApi";
import AsyncSelect from "react-select/async";
import Select from "react-select";
import { X, ChevronRight, Plus, Trash2, Search, AlertCircle } from "lucide-react";

export default function SalesOrderForm() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [status, setStatus] = useState("Open");
  const [customers, setCustomers] = useState([]);
  const [soNumber, setSoNumber] = useState("");
  const [orderDate, setOrderDate] = useState(() => new Date().toISOString().split("T")[0]);
  const [orderReference, setOrderReference] = useState("");
  const [customerId, setCustomerId] = useState("");
  const [remarks, setRemarks] = useState("");
  const [enquiryReference, setEnquiryReference] = useState("");
  const [customerEnquiries, setCustomerEnquiries] = useState([]);
  const [items, setItems] = useState([
    { product: null, orderedQuantity: "", costPerUnit: "", gstPercent: 18, remarks: "" },
  ]);
  const [loading, setLoading] = useState(false);
  const [loadingEnquiries, setLoadingEnquiries] = useState(false);

  useEffect(() => {
    getCustomers().then((res) =>
      setCustomers(
        (res.data || []).map((c) => ({
          value: c.id,
          label: `${c.customerName} (${c.customerId})`,
          data: c
        }))
      )
    );
  }, []);

  // Load enquiries when customer changes
  useEffect(() => {
    if (customerId) {
      setLoadingEnquiries(true);
      getEnquiriesByCustomer(customerId)
        .then((res) => {
          const enquiries = res.data || [];
          console.log('API Response - All Enquiries:', enquiries);
          
          // Filter out converted enquiries
          const nonConvertedEnquiries = enquiries.filter(enquiry => 
            enquiry.status !== 'CONVERTED' && 
            enquiry.status !== 'Converted' &&
            enquiry.status !== 'converted'
          );
          
          console.log('Non-converted enquiries:', nonConvertedEnquiries);
          
          setCustomerEnquiries(nonConvertedEnquiries);
          
          // REMOVED auto-selection - let user decide whether to select or not
        })
        .catch((error) => {
          console.error("Error loading enquiries:", error);
          console.error("Error details:", error.response?.data);
          setCustomerEnquiries([]);
        })
        .finally(() => setLoadingEnquiries(false));
    } else {
      setCustomerEnquiries([]);
      setEnquiryReference("");
    }
  }, [customerId, isEdit]);

  useEffect(() => {
    if (isEdit) {
      setLoading(true);
      getSalesOrderById(id)
        .then((res) => {
          const so = res.data;
          setSoNumber(so.soNumber);
          setOrderDate(so.orderDate);
          setOrderReference(so.orderReference || "");
          setCustomerId(so.customer?.id);
          setRemarks(so.remarks || "");
          setStatus(so.status);
          setEnquiryReference(so.enquiryReference || "");

          setItems(
            so.items.map((item) => ({
              product: {
                label: `${item.product.productId} - ${item.product.productName}`,
                value: item.product.id,
              },
              orderedQuantity: item.orderedQuantity,
              costPerUnit: item.costPerUnit,
              gstPercent: item.gstPercent,
              remarks: item.remarks,
            }))
          );

          // Load enquiries for the customer in edit mode
          if (so.customer?.id) {
            getEnquiriesByCustomer(so.customer.id)
              .then((enquiryRes) => {
                const enquiries = enquiryRes.data || [];
                // For edit mode, we might want to show the converted enquiry if it's already linked
                const nonConvertedEnquiries = enquiries.filter(enquiry => 
                  enquiry.status !== 'CONVERTED' && 
                  enquiry.status !== 'Converted' &&
                  enquiry.status !== 'converted'
                );
                
                // If the current enquiry reference is from a converted enquiry, include it
                if (so.enquiryReference) {
                  const currentEnquiry = enquiries.find(enquiry => 
                    (enquiry.offerReference === so.enquiryReference) ||
                    (enquiry.referenceNumber === so.enquiryReference) ||
                    (enquiry.reference === so.enquiryReference)
                  );
                  
                  if (currentEnquiry && (currentEnquiry.status === 'CONVERTED' || 
                                         currentEnquiry.status === 'Converted' || 
                                         currentEnquiry.status === 'converted')) {
                    // Include the converted enquiry if it's already linked to this SO
                    setCustomerEnquiries([currentEnquiry, ...nonConvertedEnquiries]);
                  } else {
                    setCustomerEnquiries(nonConvertedEnquiries);
                  }
                } else {
                  setCustomerEnquiries(nonConvertedEnquiries);
                }
              })
              .catch((error) => {
                console.error("Error loading enquiries:", error);
              });
          }
        })
        .finally(() => setLoading(false));
    } else {
      // Generate placeholder SO number
      getSalesOrders().then((res) => {
        const salesOrders = res.data || [];
        const lastSo = salesOrders.length > 0 ? salesOrders[salesOrders.length - 1]?.soNumber : "SO/25-26/00000";
        const nextNum = String(parseInt(lastSo.split("/")[2]) + 1).padStart(5, "0");
        setSoNumber(`SO/25-26/${nextNum}`);
      }).catch(error => {
        console.error("Error loading sales orders:", error);
        setSoNumber("SO/25-26/00001"); // Fallback
      });
    }
  }, [id]);

  // Helper function to get offer reference from enquiry
  const getOfferReference = (enquiry) => {
    return enquiry?.offerReference || 
           enquiry?.referenceNumber || 
           enquiry?.reference || 
           enquiry?.id || // Fallback to ID if no reference field
           'N/A';
  };

  // Helper function to get project name from enquiry
  const getProjectName = (enquiry) => {
    return enquiry?.projectName || 
           enquiry?.project || 
           enquiry?.title || 
           'Unknown Project';
  };

  // Helper function to check if enquiry is converted
  const isEnquiryConverted = (enquiry) => {
    return enquiry?.status === 'CONVERTED' || 
           enquiry?.status === 'Converted' || 
           enquiry?.status === 'converted';
  };

  const loadProductOptions = async (inputValue) => {
    try {
      const results = await searchProducts(inputValue);
      return results.map((p) => ({
        label: `${p.productId} - ${p.productName}`,
        value: p.id,
      }));
    } catch (error) {
      console.error("Error loading products:", error);
      return [];
    }
  };

  const handleProductChange = (selected, index) => {
    const updated = [...items];
    updated[index].product = selected;
    setItems(updated);
  };

  const handleItemChange = (index, field, value) => {
    const updated = [...items];
    updated[index][field] = value;
    setItems(updated);
  };

  const handleAddItem = () => {
    setItems([
      ...items,
      { product: null, orderedQuantity: "", costPerUnit: "", gstPercent: 18, remarks: "" },
    ]);
  };

  const handleRemoveItem = (index) => {
    if (items.length > 1) {
      setItems(items.filter((_, i) => i !== index));
    }
  };

  const calculateItemTotal = (item) => {
    const qty = parseFloat(item.orderedQuantity || 0);
    const rate = parseFloat(item.costPerUnit || 0);
    const gst = parseFloat(item.gstPercent || 0);
    
    if (isNaN(qty) || isNaN(rate) || isNaN(gst)) return 0;
    
    const subtotal = qty * rate;
    const gstAmount = (subtotal * gst) / 100;
    return subtotal + gstAmount;
  };

  const totalAmount = items.reduce((sum, item) => sum + calculateItemTotal(item), 0);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // Basic validation
    if (!customerId) {
      alert("Please select a customer");
      return;
    }
    
    if (items.some(item => !item.product || !item.orderedQuantity || !item.costPerUnit)) {
      alert("Please fill in all required item fields");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        soNumber,
        orderDate,
        orderReference,
        customerId,
        remarks,
        enquiryReference: enquiryReference || null, // Send null if empty
        items: items.map((item) => ({
          product: { id: item.product?.value },
          orderedQuantity: parseFloat(item.orderedQuantity || 0),
          costPerUnit: parseFloat(item.costPerUnit || 0),
          gstPercent: parseFloat(item.gstPercent || 0),
          remarks: item.remarks,
        })),
      };
      
      console.log('Submitting payload:', payload);
      
      if (isEdit) {
        await updateSalesOrder(id, payload);
      } else {
        await createSalesOrder(payload);
      }
      navigate("/app/sales-orders");
    } catch (error) {
      console.error("Error saving sales order:", error);
      alert("Error saving sales order: " + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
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
                onClick={() => navigate("/app/sales-orders")}
                className="inline-flex items-center text-sm font-medium text-gray-600 hover:text-blue-600"
              >
                Sales Orders
              </button>
            </li>
            <li>
              <div className="flex items-center">
                <ChevronRight className="w-4 h-4 text-gray-400" />
                <span className="ml-1 text-sm font-medium text-gray-500 md:ml-2">
                  {isEdit ? `Edit SO #${soNumber}` : "Create New SO"}
                </span>
              </div>
            </li>
          </ol>
        </nav>

        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          {/* Header */}
          <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center bg-gray-50">
            <div>
              <h2 className="text-2xl font-bold text-gray-800">
                {isEdit ? `Edit Sales Order #${soNumber}` : "Create New Sales Order"}
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                {isEdit ? "Update the sales order details" : "Fill in the details to create a new sales order"}
              </p>
            </div>
            <div className="flex items-center space-x-3">
              {status !== "Open" && (
                <span className="px-3 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                  {status}
                </span>
              )}
              <button
                onClick={() => navigate("/app/sales-orders")}
                className="flex items-center text-gray-500 hover:text-gray-700 border border-gray-300 px-4 py-2 rounded-md shadow-sm text-sm bg-white"
              >
                <X className="w-4 h-4 mr-2" />
                Close
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              {/* Order Info */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">SO Number</label>
                  <input
                    type="text"
                    value={soNumber}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    readOnly
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Order Date</label>
                  <input
                    type="date"
                    value={orderDate}
                    onChange={(e) => setOrderDate(e.target.value)}
                    disabled={status !== "Open"}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    required
                  />
                </div>
              </div>

              {/* Customer Info */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Order Reference</label>
                  <input
                    value={orderReference}
                    onChange={(e) => setOrderReference(e.target.value)}
                    disabled={status !== "Open"}
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Optional reference number"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Customer *</label>
                  <Select
                    options={customers}
                    value={customers.find((c) => c.value === customerId) || null}
                    onChange={(selected) => setCustomerId(selected?.value || "")}
                    isDisabled={status !== "Open"}
                    className="react-select-container"
                    classNamePrefix="react-select"
                    placeholder="Select customer..."
                    isClearable
                    required
                  />
                </div>
              </div>
            </div>

            {/* Enquiry Reference Section - Now completely optional */}
            {customerId && (
              <div className="mb-8 p-4 bg-blue-50 rounded-lg border border-blue-200">
                <h3 className="text-lg font-semibold text-blue-800 mb-3 flex items-center">
                  <Search className="w-5 h-5 mr-2" />
                  Enquiry Reference (Optional)
                  <span className="ml-2 text-xs font-normal text-blue-600">
                    ({customerEnquiries.length} available enquiries)
                  </span>
                </h3>
                
                {loadingEnquiries ? (
                  <div className="flex items-center justify-center py-4">
                    <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-blue-500"></div>
                    <span className="ml-2 text-sm text-gray-600">Loading enquiries...</span>
                  </div>
                ) : customerEnquiries.length > 0 ? (
                  <div className="space-y-3">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Select Enquiry Reference (Optional)
                    </label>
                    
                    <Select
                      options={[
                        // Add a clear option at the top
                        { value: '', label: 'No enquiry reference', isClearable: true },
                        ...customerEnquiries.map(enquiry => ({
                          value: getOfferReference(enquiry),
                          label: `${getOfferReference(enquiry)} - ${getProjectName(enquiry)}`,
                          data: enquiry,
                          isDisabled: isEnquiryConverted(enquiry)
                        }))
                      ]}
                      value={enquiryReference ? customerEnquiries
                        .filter(enquiry => getOfferReference(enquiry) === enquiryReference)
                        .map(enquiry => ({
                          value: getOfferReference(enquiry),
                          label: `${getOfferReference(enquiry)} - ${getProjectName(enquiry)}`,
                          data: enquiry
                        }))[0] : { value: '', label: 'No enquiry reference' }}
                      onChange={(selected) => {
                        console.log('Selected enquiry:', selected);
                        // Allow clearing the selection
                        if (!selected || selected.value === '') {
                          setEnquiryReference('');
                        } else if (!isEnquiryConverted(selected.data)) {
                          setEnquiryReference(selected.value);
                        }
                      }}
                      isDisabled={status !== "Open"}
                      className="react-select-container"
                      classNamePrefix="react-select"
                      placeholder="Select enquiry reference or leave blank..."
                      isClearable
                      isSearchable
                    />
                    
                    {enquiryReference && enquiryReference !== 'N/A' && (
                      <div className="mt-3 p-3 bg-white rounded-md border border-gray-200">
                        <h4 className="text-sm font-medium text-gray-700 mb-2">Selected Enquiry Details:</h4>
                        {(() => {
                          const selectedEnquiry = customerEnquiries.find(
                            enquiry => getOfferReference(enquiry) === enquiryReference
                          );
                          return selectedEnquiry ? (
                            <div className="text-sm text-gray-600 space-y-1">
                              <p><span className="font-medium">Project:</span> {getProjectName(selectedEnquiry)}</p>
                              <p><span className="font-medium">Location:</span> {selectedEnquiry.projectLocation || selectedEnquiry.location || 'N/A'}</p>
                              <p><span className="font-medium">Value:</span> ₹{selectedEnquiry.valueInINR?.toLocaleString('en-IN') || selectedEnquiry.value || selectedEnquiry.estimatedValue || 'N/A'}</p>
                              <p>
                                <span className="font-medium">Status:</span> 
                                <span className={`ml-1 px-2 py-1 rounded-full text-xs ${
                                  isEnquiryConverted(selectedEnquiry) 
                                    ? 'bg-green-100 text-green-800' 
                                    : 'bg-blue-100 text-blue-800'
                                }`}>
                                  {selectedEnquiry.status || 'N/A'}
                                </span>
                              </p>
                              {isEnquiryConverted(selectedEnquiry) && (
                                <div className="flex items-center mt-2 p-2 bg-yellow-50 rounded-md">
                                  <AlertCircle className="w-4 h-4 text-yellow-600 mr-2" />
                                  <span className="text-xs text-yellow-700">
                                    This enquiry has already been converted. You can still link it for reference.
                                  </span>
                                </div>
                              )}
                            </div>
                          ) : null;
                        })()}
                      </div>
                    )}
                    
                    <div className="bg-gray-100 p-3 rounded-md">
                      <p className="text-xs text-gray-600">
                        <strong>Note:</strong> This field is optional. Not all sales orders need to be linked to an enquiry.
                      </p>
                    </div>
                    
                    <p className="text-xs text-gray-500 mt-2">
                      Linking an enquiry helps track conversions, but you can leave this blank if this sales order is not related to any enquiry.
                    </p>
                  </div>
                ) : (
                  <div className="text-center py-4">
                    <p className="text-gray-600">No available enquiries found for this customer.</p>
                    <p className="text-sm text-gray-500 mt-1">
                      This customer doesn't have any non-converted enquiries, or all enquiries have already been converted to sales orders.
                    </p>
                    <p className="text-xs text-gray-400 mt-2">
                      You can proceed without linking an enquiry reference.
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Line Items */}
            <div className="mb-8">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-700">Line Items *</h3>
                <span className="text-sm text-gray-500">
                  {items.length} item{items.length !== 1 ? 's' : ''}
                </span>
              </div>

              <div className="space-y-4">
                {/* Column Headers - Desktop Only */}
                <div className="hidden md:grid grid-cols-12 gap-4 px-4 py-2 bg-gray-100 rounded-md text-xs font-medium text-gray-500 uppercase tracking-wider">
                  <div className="col-span-5">Product *</div>
                  <div className="text-center">Quantity *</div>
                  <div className="text-center">Rate (₹) *</div>
                  <div className="text-center">GST %</div>
                  <div className="text-center col-span-2">Total (₹)</div>
                  {status === "Open" && <div className="text-center">Action</div>}
                </div>

                {items.map((item, index) => (
                  <div key={index} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center bg-gray-50 p-4 rounded-md border border-gray-200">
                    <div className="md:col-span-5">
                      <label className="block md:hidden text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Product *</label>
                      <AsyncSelect
                        cacheOptions
                        defaultOptions
                        loadOptions={loadProductOptions}
                        value={item.product}
                        onChange={(value) => handleProductChange(value, index)}
                        placeholder="Search product..."
                        className="react-select-container"
                        classNamePrefix="react-select"
                        noOptionsMessage={() => "Type to search products"}
                        isDisabled={status !== "Open"}
                        required
                      />
                    </div>
                    
                    <div>
                      <label className="block md:hidden text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Quantity *</label>
                      <input
                        type="number"
                        min="1"
                        step="1"
                        value={item.orderedQuantity}
                        onChange={(e) => handleItemChange(index, "orderedQuantity", e.target.value)}
                        disabled={status !== "Open"}
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="0"
                        required
                      />
                    </div>
                    
                    <div>
                      <label className="block md:hidden text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Rate (₹) *</label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={item.costPerUnit}
                        onChange={(e) => handleItemChange(index, "costPerUnit", e.target.value)}
                        disabled={status !== "Open"}
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="0.00"
                        required
                      />
                    </div>
                    
                    <div>
                      <label className="block md:hidden text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">GST %</label>
                      <input
                        type="number"
                        min="0"
                        max="100"
                        step="0.1"
                        value={item.gstPercent}
                        onChange={(e) => handleItemChange(index, "gstPercent", e.target.value)}
                        disabled={status !== "Open"}
                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="18"
                      />
                    </div>
                    
                    <div className="md:col-span-2">
                      <label className="block md:hidden text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Total (₹)</label>
                      <div className="font-medium text-gray-900 py-2 text-center md:text-right bg-white p-2 rounded border border-gray-200">
                        ₹{calculateItemTotal(item).toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                      </div>
                    </div>
                    
                    {status === "Open" && (
                      <div className="flex justify-center md:justify-end">
                        <button
                          type="button"
                          onClick={() => handleRemoveItem(index)}
                          disabled={items.length <= 1}
                          className={`flex items-center justify-center p-2 rounded-md ${
                            items.length <= 1 
                              ? "text-gray-400 cursor-not-allowed" 
                              : "text-red-500 hover:text-red-700 hover:bg-red-50"
                          } transition-colors`}
                          title={items.length <= 1 ? "Cannot remove the only item" : "Remove item"}
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </div>
                    )}
                  </div>
                ))}

                {status === "Open" && (
                  <button
                    type="button"
                    onClick={handleAddItem}
                    className="flex items-center text-blue-600 hover:text-blue-800 text-sm font-medium mt-4 p-2 hover:bg-blue-50 rounded-md transition-colors"
                  >
                    <Plus className="w-4 h-4 mr-2" />
                    Add another item
                  </button>
                )}
              </div>
            </div>

            {/* Remarks */}
            <div className="mb-8">
              <label className="block text-sm font-medium text-gray-700 mb-2">Remarks</label>
              <textarea
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                disabled={status !== "Open"}
                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                rows={3}
                placeholder="Additional notes or instructions..."
              />
            </div>

            {/* Footer */}
            <div className="flex flex-col md:flex-row justify-between items-center border-t border-gray-200 pt-6 gap-4">
              <div className="text-lg font-semibold order-2 md:order-1">
                Total SO Amount: <span className="text-green-600">₹{totalAmount.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</span>
              </div>
              {status === "Open" && (
                <button
                  type="submit"
                  disabled={loading}
                  className="flex items-center justify-center bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-md shadow-sm text-sm font-medium focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 min-w-32 order-1 md:order-2 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                  ) : null}
                  {isEdit ? "Update Sales Order" : "Create Sales Order"}
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}