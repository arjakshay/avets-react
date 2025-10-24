import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
    getSalesReturnById,
    createSalesReturn,
    updateSalesReturnStatus,
    getNextReturnNumber,
} from "../../api/salesReturnApi";
import { searchProducts } from "../../api/productApi";
import { getCustomers } from "../../api/customerApi";
import AsyncSelect from "react-select/async";
import Select from "react-select";
import { X, ChevronRight, Plus, Trash2 } from "lucide-react";
import { getInvoiceById, getInvoices } from "../../api/invoiceApi";

export default function SalesReturnForm() {
    const { id } = useParams();
    const navigate = useNavigate();
    const isEdit = Boolean(id);

    const [returnNumber, setReturnNumber] = useState("");
    const [returnDate, setReturnDate] = useState(() => {
        const now = new Date();
        return now.toISOString().slice(0, 16);
    });

    const [referenceNumber, setReferenceNumber] = useState("");
    const [customerId, setCustomerId] = useState("");
    const [invoiceId, setInvoiceId] = useState("");
    const [orderId, setOrderId] = useState("");
    const [customers, setCustomers] = useState([]);
    const [invoices, setInvoices] = useState([]);
    const [invoiceDetails, setInvoiceDetails] = useState(null);
    const [items, setItems] = useState([
        { product: null, returnQuantity: "", pricePerUnit: "", gstPercent: 18, remarks: "" },
    ]);
    const [remarks, setRemarks] = useState("");
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        getCustomers().then((res) => {
            const formatted = (res.data || []).map((c) => ({
                value: c.id,
                label: c.customerName,
            }));
            setCustomers(formatted);
        });

        getInvoices().then((res) => {
            const formatted = (res.data || []).map((i) => ({
                value: i.id,
                label: i.invoiceNumber,
                customerId: i.customer?.id,
                orderId: i.salesOrder?.id,
            }));
            setInvoices(formatted);
        });
    }, []);

    useEffect(() => {
        if (id) {
            setLoading(true);
            getSalesReturnById(id)
                .then((res) => {
                    const returnData = res.data;
                    setReturnNumber(returnData.returnNumber);
                    setReturnDate(returnData.returnDate);
                    setReferenceNumber(returnData.referenceNumber);
                    setCustomerId(returnData.customer?.id);
                    setInvoiceId(returnData.invoice?.id);
                    setOrderId(returnData.salesOrder?.id);
                    setRemarks(returnData.remarks);
                    setItems(
                        returnData.items.map((item) => ({
                            product: {
                                label: `${item.product.productId} - ${item.product.productName}`,
                                value: item.product.id,
                            },
                            returnQuantity: item.returnQuantity,
                            pricePerUnit: item.pricePerUnit,
                            gstPercent: item.gstPercent,
                            remarks: item.remarks,
                        }))
                    );
                })
                .finally(() => setLoading(false));
        } else {
            getNextReturnNumber().then((res) => {
                setReturnNumber(res.data);
            });
        }
    }, [id]);

    // Load invoice details when invoice is selected
    useEffect(() => {
        if (invoiceId) {
            getInvoiceById(invoiceId)
                .then((res) => {
                    const invoiceData = res.data;
                    setInvoiceDetails(invoiceData);
                    setOrderId(invoiceData.salesOrder?.id);

                    // Auto-populate items from invoice
                    if (invoiceData.items && invoiceData.items.length > 0) {
                        const populatedItems = invoiceData.items.map(item => ({
                            product: {
                                label: `${item.product.productId} - ${item.product.productName}`,
                                value: item.product.id,
                            },
                            returnQuantity: item.quantity,
                            pricePerUnit: item.salesOrderItem?.pricePerUnit || 0,
                            gstPercent: item.salesOrderItem?.gstPercent || 18,
                            remarks: "",
                            locationName: item.location?.name,
                        }));
                        setItems(populatedItems);
                    }
                })
                .catch(error => {
                    console.error("Error loading invoice details:", error);
                });
        } else {
            setInvoiceDetails(null);
            // Reset items if no invoice is selected
            if (!isEdit) {
                setItems([{ product: null, returnQuantity: "", pricePerUnit: "", gstPercent: 18, remarks: "" }]);
            }
        }
    }, [invoiceId, isEdit]);

    const filteredInvoices = invoices.filter(i => i.customerId === customerId);

    const handleProductChange = (selectedOption, index) => {
        const updated = [...items];
        updated[index].product = selectedOption;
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
            { product: null, returnQuantity: "", pricePerUnit: "", gstPercent: 18, remarks: "" },
        ]);
    };

    const handleRemoveItem = (index) => {
        if (items.length > 1) {
            setItems(items.filter((_, i) => i !== index));
        }
    };

    const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
        let formattedDate = returnDate;
        if (formattedDate.length === 16) {
            formattedDate += ':00';
        }

        // Build the payload with conditional fields
        const payload = {
            returnNumber,
            returnDate: formattedDate,
            referenceNumber,
            customerId,
            remarks,
            items: items
                .filter((item) => item.product?.value)
                .map((item) => ({
                    productId: item.product.value,
                    returnQuantity: parseFloat(item.returnQuantity || 0),
                    pricePerUnit: parseFloat(item.pricePerUnit || 0),
                    gstPercent: parseFloat(item.gstPercent || 0),
                    remarks: item.remarks,
                    locationName: item.location,
                })),
        };

        // Only add invoiceId if it has a value
        if (invoiceId) {
            payload.invoiceId = invoiceId;
        }

        // Only add salesOrderId if it has a value
        if (orderId) {
            payload.salesOrderId = orderId;
        }

        if (isEdit) {
            await updateSalesReturnStatus(id, payload);
        } else {
            await createSalesReturn(payload);
        }
        navigate("/app/sales-returns");
    } catch (error) {
        console.error("Error saving sales return:", error);
        // You might want to add user feedback here
    } finally {
        setLoading(false);
    }
};

    const loadProductOptions = async (inputValue) => {
        const results = await searchProducts(inputValue);
        return results.map((product) => ({
            label: `${product.productId} - ${product.productName}`,
            value: product.id,
        }));
    };

    const calculateItemTotal = (item) => {
        const qty = parseFloat(item.returnQuantity || 0);
        const rate = parseFloat(item.pricePerUnit || 0);
        const gst = parseFloat(item.gstPercent || 0);

        if (isNaN(qty) || isNaN(rate) || isNaN(gst)) return 0;

        const subtotal = qty * rate;
        const gstAmount = (subtotal * gst) / 100;
        return subtotal + gstAmount;
    };

    const totalAmount = items.reduce((sum, item) => sum + calculateItemTotal(item), 0);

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
                <nav className="flex mb-6" aria-label="Breadcrumb">
                    <ol className="inline-flex items-center space-x-1 md:space-x-2">
                        <li className="inline-flex items-center">
                            <button
                                onClick={() => navigate("/app/sales-returns")}
                                className="inline-flex items-center text-sm font-medium text-gray-600 hover:text-blue-600"
                            >
                                Sales Returns
                            </button>
                        </li>
                        <li>
                            <div className="flex items-center">
                                <ChevronRight className="w-4 h-4 text-gray-400" />
                                <span className="ml-1 text-sm font-medium text-gray-500 md:ml-2">
                                    {isEdit ? `Edit Return #${returnNumber}` : "Create New Return"}
                                </span>
                            </div>
                        </li>
                    </ol>
                </nav>

                <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
                    <div className="px-6 py-4 border-b border-gray-200 flex justify-between items-center bg-gray-50">
                        <div>
                            <h2 className="text-2xl font-bold text-gray-800">
                                {isEdit ? `Edit Sales Return #${returnNumber}` : "Create New Sales Return"}
                            </h2>
                            <p className="text-sm text-gray-500 mt-1">
                                {isEdit ? "Update the sales return details" : "Fill in the details to create a new sales return"}
                            </p>
                        </div>
                        <button
                            onClick={() => navigate("/app/sales-returns")}
                            className="flex items-center text-gray-500 hover:text-gray-700 border border-gray-300 px-4 py-2 rounded-md shadow-sm text-sm bg-white"
                        >
                            <X className="w-4 h-4 mr-2" />
                            Close
                        </button>
                    </div>

                    <form onSubmit={handleSubmit} className="p-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Return Number</label>
                                    <input
                                        type="text"
                                        value={returnNumber}
                                        className="w-full border border-gray-300 rounded-md px-3 py-2 bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        readOnly
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Return Date & Time</label>
                                    <input
                                        type="datetime-local"
                                        value={returnDate}
                                        onChange={(e) => setReturnDate(e.target.value)}
                                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Reference Number</label>
                                    <input
                                        value={referenceNumber}
                                        onChange={(e) => setReferenceNumber(e.target.value)}
                                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        placeholder="Optional reference number"
                                    />
                                </div>
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Customer</label>
                                    <Select
                                        options={customers}
                                        value={customers.find((c) => c.value === customerId) || null}
                                        onChange={(selected) => setCustomerId(selected?.value || "")}
                                        className="react-select-container"
                                        classNamePrefix="react-select"
                                        placeholder="Select customer..."
                                        isClearable
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Invoice Number</label>
                                    <Select
                                        options={filteredInvoices}
                                        value={filteredInvoices.find((i) => i.value === invoiceId) || null}
                                        onChange={(selected) => setInvoiceId(selected?.value || "")}
                                        className="react-select-container"
                                        classNamePrefix="react-select"
                                        placeholder="Select invoice..."
                                        isClearable
                                        isDisabled={!customerId}
                                    />
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Remarks</label>
                                    <textarea
                                        value={remarks}
                                        onChange={(e) => setRemarks(e.target.value)}
                                        className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                        rows={2}
                                        placeholder="Additional notes..."
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="mb-8">
                            <div className="flex justify-between items-center mb-4">
                                <h3 className="text-lg font-semibold text-gray-700">Return Items</h3>
                                <span className="text-sm text-gray-500">
                                    {items.length} item{items.length !== 1 ? 's' : ''}
                                </span>
                            </div>

                            {invoiceDetails && (
                                <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-md">
                                    <p className="text-sm text-blue-700">
                                        Items populated from invoice <strong>{invoiceDetails.invoiceNumber}</strong> dated {invoiceDetails.invoiceDate}
                                    </p>
                                </div>
                            )}

                            <div className="space-y-4">
                                <div className="hidden md:grid grid-cols-12 gap-4 px-4 py-2 bg-gray-100 rounded-md text-xs font-medium text-gray-500 uppercase tracking-wider">
                                    <div className="col-span-5">Product</div>
                                    <div className="text-center">Quantity</div>
                                    <div className="text-center">Price (₹)</div>
                                    <div className="text-center">GST %</div>
                                    <div className="text-center col-span-2">Location</div>
                                    <div className="text-center col-span-2">Total (₹)</div>
                                    <div className="text-center">Action</div>
                                </div>

                                {items.map((item, index) => (
                                    <div key={index} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center bg-gray-50 p-4 rounded-md border border-gray-200">
                                        <div className="md:col-span-5">
                                            <label className="block md:hidden text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Product</label>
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
                                            />
                                        </div>

                                        <div>
                                            <label className="block md:hidden text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Quantity</label>
                                            <input
                                                type="number"
                                                min="0"
                                                step="0.01"
                                                value={item.returnQuantity}
                                                onChange={(e) => handleItemChange(index, "returnQuantity", e.target.value)}
                                                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                placeholder="0"
                                            />
                                        </div>

                                        <div>
                                            <label className="block md:hidden text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Price (₹)</label>
                                            <input
                                                type="number"
                                                min="0"
                                                step="0.01"
                                                value={item.pricePerUnit}
                                                onChange={(e) => handleItemChange(index, "pricePerUnit", e.target.value)}
                                                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                placeholder="0.00"
                                            />
                                        </div>

                                        <div>
                                            <label className="block md:hidden text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">GST %</label>
                                            <input
                                                type="number"
                                                min="0"
                                                max="100"
                                                step="0.01"
                                                value={item.gstPercent}
                                                onChange={(e) => handleItemChange(index, "gstPercent", e.target.value)}
                                                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                                placeholder="18"
                                            />
                                        </div>

                                        <div className="md:col-span-2">
                                            <label className="block md:hidden text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Location</label>
                                            <select
                                                value={item.location}
                                                onChange={e => handleItemChange(index, "location", e.target.value)}
                                                required
                                                className="w-full border border-gray-300 rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                                            >
                                                <option value="">Select</option>
                                                <option value="Mankholi">Mankholi</option>
                                                <option value="Bhiwandi">Bhiwandi</option>
                                                <option value="Thane">Thane</option>
                                            </select>
                                        </div>

                                        <div className="md:col-span-2">
                                            <label className="block md:hidden text-xs font-medium text-gray-500 uppercase tracking-wider mb-1">Total (₹)</label>
                                            <div className="font-medium text-gray-900 py-2 text-center md:text-right bg-white p-2 rounded border border-gray-200">
                                                ₹{calculateItemTotal(item).toLocaleString('en-IN', { maximumFractionDigits: 2 })}
                                            </div>
                                        </div>

                                        <div className="flex justify-center md:justify-end">
                                            <button
                                                type="button"
                                                onClick={() => handleRemoveItem(index)}
                                                disabled={items.length <= 1}
                                                className={`flex items-center justify-center p-2 rounded-md ${items.length <= 1
                                                    ? "text-gray-400 cursor-not-allowed"
                                                    : "text-red-500 hover:text-red-700 hover:bg-red-50"
                                                    } transition-colors`}
                                                title={items.length <= 1 ? "Cannot remove the only item" : "Remove item"}
                                            >
                                                <Trash2 className="w-5 h-5" />
                                            </button>
                                        </div>
                                    </div>
                                ))}

                                <button
                                    type="button"
                                    onClick={handleAddItem}
                                    className="flex items-center text-blue-600 hover:text-blue-800 text-sm font-medium mt-4 p-2 hover:bg-blue-50 rounded-md transition-colors"
                                >
                                    <Plus className="w-4 h-4 mr-2" />
                                    Add another item
                                </button>
                            </div>
                        </div>

                        <div className="flex flex-col md:flex-row justify-between items-center border-t border-gray-200 pt-6 gap-4">
                            <div className="text-lg font-semibold order-2 md:order-1">
                                Total Return Amount: <span className="text-green-600">₹{totalAmount.toLocaleString('en-IN', { maximumFractionDigits: 2 })}</span>
                            </div>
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
                                {isEdit ? "Update Sales Return" : "Create Sales Return"}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}