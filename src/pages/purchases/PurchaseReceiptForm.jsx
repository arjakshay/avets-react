
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  getPurchaseReceiptById,
  createPurchaseReceipt,
  updatePurchaseReceipt,
  getReceivablePurchaseOrdersBySupplier
} from "../../api/purchaseApi";
import { getSuppliers } from "../../api/supplierApi";
import { X, ChevronRight } from "lucide-react";
import Select from "react-select";
import makeAnimated from "react-select/animated";

export default function PurchaseReceiptForm() {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);
  const animatedComponents = makeAnimated();

  const [loading, setLoading] = useState(false);
  const [receipt, setReceipt] = useState({
    supplierId: "",
    poId: "",
    receiptDate: new Date().toISOString().split("T")[0],
    poNumber: "",
    supplierName: "",
    items: []
  });

  const [supplierList, setSupplierList] = useState([]);
  const [poList, setPoList] = useState([]);
  const [poLoading, setPoLoading] = useState(false);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isEdit) {
      loadReceipt();
    } else {
      loadSuppliers();
    }
  }, [id]);

  const loadReceipt = async () => {
    setLoading(true);
    try {
      const res = await getPurchaseReceiptById(id);
      const data = res.data;
      setReceipt({
        supplierId: data.supplier?.id || "",
        poId: data.purchaseOrder?.id || "",
        receiptDate: data.receiptDate?.split("T")[0] || "",
        poNumber: data.purchaseOrder?.poNumber || "",
        supplierName: data.supplier?.supplierName || "",
        items: data.items?.map(item => ({
          productId: item.product?.id || "",
          productName: item.product?.productName || "",
          location: item.locationName || "",
          quantity: item.quantity || 0,
          remainingQty: item.purchaseOrderItem?.orderedQuantity - item.purchaseOrderItem?.receivedQuantity || 0
        })) || []
      });
    } catch (err) {
      console.error("Error loading receipt", err);
    } finally {
      setLoading(false);
    }
  };

  const loadSuppliers = async () => {
    try {
      const res = await getSuppliers();
      const formatted = res.data.map(s => ({
        value: s.id,
        label: s.supplierName
      }));
      setSupplierList(formatted);
    } catch (err) {
      console.error("Failed to load suppliers", err);
    }
  };

  const loadPOsForSupplier = async (supplierId) => {
    setPoLoading(true);
    try {
      const res = await getReceivablePurchaseOrdersBySupplier(supplierId);
      if (Array.isArray(res.data)) {
        const formatted = res.data.map(po => ({
          value: po.id,
          label: po.poNumber,
          ...po
        }));
        setPoList(formatted);
      } else {
        setPoList([]);
      }
    } catch (err) {
      console.error("Failed to load receivable POs", err);
      setPoList([]);
    } finally {
      setPoLoading(false);
    }
  };

  const handleSupplierChange = async (selectedOption) => {
    const supplierId = selectedOption?.value || "";
    setReceipt(prev => ({
      ...prev,
      supplierId,
      poId: "",
      poNumber: "",
      supplierName: selectedOption?.label || "",
      items: []
    }));
    setPoList([]);
    if (supplierId) await loadPOsForSupplier(supplierId);
  };

  const handlePOChange = (selectedOption) => {
    const selectedPO = selectedOption ? poList.find(po => po.value === selectedOption.value) : null;
    if (selectedPO) {
      const items = selectedPO.items
        .filter(item => item.orderedQuantity > item.receivedQuantity)
        .map(item => ({
          productId: item.product?.id,
          productName: item.product?.productName,
          location: item.product?.locationWiseQty?.[0]?.locationName || "",
          quantity: 0,
          remainingQty: item.orderedQuantity - item.receivedQuantity
        }));

      setReceipt(prev => ({
        ...prev,
        poId: selectedPO.id,
        poNumber: selectedPO.poNumber,
        supplierName: selectedPO.supplier?.supplierName || "",
        items
      }));
    }
  };

  const handleItemChange = (index, field, value) => {
    setReceipt(prev => {
      const newItems = [...prev.items];
      newItems[index][field] = field === "quantity" ? parseInt(value) : value;
      return { ...prev, items: newItems };
    });

    if (field === "quantity") {
      const qty = parseInt(value);
      const item = receipt.items[index];
      setErrors(prev => ({
        ...prev,
        [index]: qty > item.remainingQty ? `Cannot receive more than ${item.remainingQty}` : ""
      }));
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setReceipt(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const hasErrors = Object.values(errors).some(e => e);
    if (hasErrors) {
      alert("Please fix validation errors before submitting.");
      return;
    }

    const payload = {
      purchaseOrderId: receipt.poId,
      receiptDate: receipt.receiptDate,
      items: receipt.items.map(item => ({
        productId: item.productId,
        quantity: item.quantity,
        location: item.location
      }))
    };

    try {
      setLoading(true);
      if (isEdit) {
        await updatePurchaseReceipt(id, payload);
      } else {
        await createPurchaseReceipt(payload);
      }
      navigate("/app/purchase-receipt");
    } catch (err) {
      console.error("Failed to save receipt", err);
      alert("Failed to save receipt. See console for details.");
    } finally {
      setLoading(false);
    }
  };

  if (loading && !receipt.supplierId) {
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
                onClick={() => navigate("/app/purchase-receipt")}
                className="inline-flex items-center text-sm font-medium text-gray-600 hover:text-blue-600"
              >
                Purchase Receipts
              </button>
            </li>
            <li>
              <div className="flex items-center">
                <ChevronRight className="w-4 h-4 text-gray-400" />
                <span className="ml-1 text-sm font-medium text-gray-500 md:ml-2">
                  {isEdit ? `Edit Receipt #${id}` : "Create New Receipt"}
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
                {isEdit ? `Edit Purchase Receipt #${id}` : "Create New Purchase Receipt"}
              </h2>
              <p className="text-sm text-gray-500 mt-1">
                {isEdit ? "Update the receipt details" : "Fill in the details to create a new receipt"}
              </p>
            </div>
            <button
              onClick={() => navigate("/app/purchase-receipt")}
              className="flex items-center text-gray-500 hover:text-gray-700 border border-gray-300 px-4 py-2 rounded-md shadow-sm text-sm bg-white"
            >
              <X className="w-4 h-4 mr-2" />
              Close
            </button>
          </div>

          <form onSubmit={handleSubmit} className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
              {/* Receipt Info */}
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Receipt Date</label>
                  <input
                    type="date"
                    name="receiptDate"
                    value={receipt.receiptDate}
                    onChange={handleChange}
                    required
                    className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                {isEdit ? (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Supplier</label>
                      <div className="w-full border border-gray-300 rounded-md px-3 py-2 bg-gray-50">
                        <p className="font-medium">{receipt.supplierName}</p>
                      </div>
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">PO Number</label>
                      <div className="w-full border border-gray-300 rounded-md px-3 py-2 bg-gray-50">
                        <p className="font-medium">{receipt.poNumber}</p>
                      </div>
                    </div>
                  </>
                ) : (
                  <>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Supplier</label>
                      <Select
                        options={supplierList}
                        value={supplierList.find(s => s.value === receipt.supplierId) || null}
                        onChange={handleSupplierChange}
                        className="react-select-container"
                        classNamePrefix="react-select"
                        placeholder="Select supplier..."
                        isClearable
                        components={animatedComponents}
                        styles={{
                          control: (base) => ({
                            ...base,
                            minHeight: '42px',
                            borderColor: '#d1d5db',
                            '&:hover': {
                              borderColor: '#d1d5db'
                            }
                          }),
                          option: (base, { isFocused }) => ({
                            ...base,
                            backgroundColor: isFocused ? '#f3f4f6' : 'white',
                            color: '#111827',
                            '&:active': {
                              backgroundColor: '#e5e7eb'
                            }
                          })
                        }}
                      />
                    </div>

                    {receipt.supplierId && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">Purchase Order</label>
                        {poLoading ? (
                          <div className="text-sm text-gray-500 py-2">Loading purchase orders...</div>
                        ) : poList.length === 0 ? (
                          <div className="text-sm text-red-500 py-2">No receivable POs available for this supplier</div>
                        ) : (
                          <Select
                            options={poList}
                            value={poList.find(po => po.value === receipt.poId) || null}
                            onChange={handlePOChange}
                            className="react-select-container"
                            classNamePrefix="react-select"
                            placeholder="Select purchase order..."
                            isClearable
                            components={animatedComponents}
                            styles={{
                              control: (base) => ({
                                ...base,
                                minHeight: '42px',
                                borderColor: '#d1d5db',
                                '&:hover': {
                                  borderColor: '#d1d5db'
                                }
                              }),
                              option: (base, { isFocused }) => ({
                                ...base,
                                backgroundColor: isFocused ? '#f3f4f6' : 'white',
                                color: '#111827',
                                '&:active': {
                                  backgroundColor: '#e5e7eb'
                                }
                              })
                            }}
                          />
                        )}
                      </div>
                    )}
                  </>
                )}
              </div>

              {/* Summary Info */}
              <div className="bg-gray-50 p-4 rounded-md border border-gray-200">
                <h3 className="text-lg font-semibold text-gray-700 mb-3 pb-2 border-b border-gray-200">
                  Receipt Summary
                </h3>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span className="text-sm font-medium text-gray-500">Total Items</span>
                    <span className="text-sm font-medium text-gray-900">
                      {receipt.items?.length || 0}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-sm font-medium text-gray-500">Total Quantity</span>
                    <span className="text-sm font-medium text-gray-900">
                      {receipt.items?.reduce((sum, item) => sum + (item.quantity || 0), 0)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Items Section */}
            {receipt.items.length > 0 && (
              <div className="mb-8">
                <div className="flex justify-between items-center mb-4">
                  <h3 className="text-lg font-semibold text-gray-700">Received Items</h3>
                  <span className="text-sm text-gray-500">
                    {receipt.items.length} item{receipt.items.length !== 1 ? 's' : ''}
                  </span>
                </div>

                <div className="space-y-3">
                  {receipt.items.map((item, index) => (
                    <div key={index} className="grid grid-cols-12 gap-4 items-center bg-gray-50 p-4 rounded-md border border-gray-200">
                      <div className="col-span-4">
                        <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Product</label>
                        <div className="font-medium text-gray-900">
                          {item.productName || "-"}
                        </div>
                      </div>
                      <div className="col-span-2">
                        <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Location</label>
                        <select
                          value={item.location}
                          onChange={e => handleItemChange(index, "location", e.target.value)}
                          required
                          className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                        >
                          <option value="">Select</option>
                          <option value="Mankoli">Mankoli</option>
                          <option value="Bhiwandi">Bhiwandi</option>
                          <option value="Thane">Thane</option>
                        </select>
                      </div>
                      <div className="col-span-2">
                        <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Quantity</label>
                        <input
                          type="number"
                          value={item.quantity}
                          onChange={e => handleItemChange(index, "quantity", e.target.value)}
                          required
                          className={`w-full border ${errors[index] ? "border-red-500" : "border-gray-300"} rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm`}
                          min={0}
                          max={item.remainingQty}
                        />
                        <div className="text-xs text-gray-500 mt-1">
                          Remaining: {item.remainingQty}
                        </div>
                      </div>
                      <div className="col-span-2">
                        <label className="block text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Status</label>
                        <div className="text-xs font-medium py-2">
                          {item.quantity > 0 ? (
                            <span className="text-green-600">Receiving</span>
                          ) : (
                            <span className="text-yellow-600">Pending</span>
                          )}
                        </div>
                      </div>
                      <div className="col-span-2">
                        {errors[index] && (
                          <div className="text-xs text-red-600">{errors[index]}</div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Footer */}
            <div className="flex justify-end items-center border-t border-gray-200 pt-6">
              <button
                type="submit"
                disabled={loading || receipt.items.length === 0 || Object.values(errors).some(e => e)}
                className="flex items-center justify-center bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded-md shadow-sm text-sm font-medium focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 min-w-32"
              >
                {loading ? (
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                ) : null}
                {isEdit ? "Update Receipt" : "Create Receipt"}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}