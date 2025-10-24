import React, { forwardRef } from "react";

const InvoicePrint = forwardRef(({ invoice, dispatch }, ref) => {
  if (!invoice) return null;

  const formatCurrency = (amount) =>
    `₹${Number(amount || 0).toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;

  const items = invoice.items || [];
  const customer = invoice.customer || {};
  const shippingAddress = invoice.shippingAddress || {};

  const subtotal = invoice.taxableValue || items.reduce(
    (sum, item) => {
      const qty = parseFloat(item.quantity || 0);
      const rate = parseFloat(item.unitPrice || 0);
      return sum + (qty * rate);
    },
    0
  );
  
  const gst = invoice.gstValue || items.reduce(
    (sum, item) => {
      const qty = parseFloat(item.quantity || 0);
      const rate = parseFloat(item.unitPrice || 0);
      const gstPercent = parseFloat(item.gstPercent) || 0;
      return sum + (qty * rate * gstPercent / 100);
    },
    0
  );
  
  const totalAmount = invoice.totalValue || subtotal + gst;

  // Enhanced number to words function with proper formatting
  function numberToWords(num) {
    if (num === 0) return "zero";
    if (!num || isNaN(num)) return "";

    const a = [
      "", "one", "two", "three", "four", "five", "six", "seven",
      "eight", "nine", "ten", "eleven", "twelve", "thirteen",
      "fourteen", "fifteen", "sixteen", "seventeen", "eighteen", "nineteen"
    ];
    const b = [
      "", "", "twenty", "thirty", "forty", "fifty",
      "sixty", "seventy", "eighty", "ninety"
    ];

    function inWords(n) {
      if (n === 0) return "";
      let str = "";
      if (n > 19) {
        str += b[Math.floor(n / 10)];
        if (n % 10 > 0) {
          str += " " + a[n % 10];
        }
      } else {
        str += a[n];
      }
      return str.trim();
    }

    function convertToWords(num) {
      if (num === 0) return "";
      let result = "";

      // Crores
      if (num >= 10000000) {
        const crores = Math.floor(num / 10000000);
        result += convertToWords(crores) + " crore ";
        num %= 10000000;
      }
      
      // Lakhs
      if (num >= 100000) {
        const lakhs = Math.floor(num / 100000);
        result += convertToWords(lakhs) + " lakh ";
        num %= 100000;
      }
      
      // Thousands
      if (num >= 1000) {
        const thousands = Math.floor(num / 1000);
        result += convertToWords(thousands) + " thousand ";
        num %= 1000;
      }
      
      // Hundreds
      if (num >= 100) {
        const hundreds = Math.floor(num / 100);
        result += convertToWords(hundreds) + " hundred ";
        num %= 100;
      }
      
      // Tens and units
      if (num > 0) {
        if (result !== "") result += "and ";
        result += inWords(num);
      }
      
      return result.trim();
    }

    const words = convertToWords(num);
    return words.charAt(0).toUpperCase() + words.slice(1);
  }

  const rupees = Math.floor(totalAmount);
  const totalInWords = `Rupees ${numberToWords(rupees)} only`;

  // Format date properly
  const formatDate = (dateString) => {
    if (!dateString) return "";
    try {
      const date = new Date(dateString);
      return isNaN(date) ? dateString : date.toLocaleDateString('en-IN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric'
      });
    } catch {
      return dateString;
    }
  };

  // Fallback for missing logos
  const handleImageError = (e, fallbackText) => {
    e.target.style.display = 'none';
    const parent = e.target.parentNode;
    const fallback = document.createElement('div');
    fallback.textContent = fallbackText;
    fallback.style.cssText = 'font-size: 12px; color: #666; text-align: center; padding: 10px;';
    parent.appendChild(fallback);
  };

  // Check if dispatch has transport details
  const hasDispatchTransportDetails = dispatch && (
    dispatch.transport || 
    dispatch.loadingPackagingForwarding || 
    dispatch.unloadingStorage
  );

  return (
    <div
      ref={ref}
      style={{
        fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
        fontSize: "13px",
        padding: "20px",
        width: "794px", // A4 width in pixels
        minHeight: "1123px", // A4 height in pixels
        backgroundColor: "#fff",
        color: "#333",
        lineHeight: "1.5",
        margin: "0 auto",
        boxShadow: "0 0 10px rgba(0, 0, 0, 0.1)",
        boxSizing: "border-box",
        position: "relative",
      }}
      className="invoice"
    >
      {/* Header with Logos and Company Info */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "15px",
          paddingBottom: "15px",
          borderBottom: "2px solid #e0e0e0",
        }}
      >
        <div style={{ width: "25%", textAlign: "left", minHeight: "70px" }}>
          <img 
            src="/kruger-left.png" 
            alt="Kruger Logo" 
            style={{ 
              height: "70px",
              filter: "grayscale(100%) contrast(120%)",
              maxWidth: "100%",
              objectFit: "contain"
            }} 
            onError={(e) => handleImageError(e, "Kruger Logo")}
          />
        </div>
        <div
          style={{
            width: "50%",
            textAlign: "center",
            lineHeight: "1.4",
          }}
        >
          <h2 style={{ 
            fontSize: "20px", 
            fontWeight: "600", 
            margin: "0 0 5px 0",
            color: "#1a3a6c",
            letterSpacing: "0.5px"
          }}>
            AVETS ENGINEERING INDIA PVT. LTD.
          </h2>
          <div style={{ fontSize: "12px", color: "#555" }}>
            (Distributor of Kruger Ventilation Industries (I) Pvt Ltd)
          </div>
          <div style={{ fontSize: "12px", color: "#555" }}>
            Gala No.14, Bldg.B1, Print
          </div>
          <div style={{ fontSize: "12px", color: "#555" }}>
            world Bhatale Village, Vehele, Mankoli Road,
          </div>
          <div style={{ fontSize: "12px", color: "#555" }}>
            Mankoli, Bhiwandi, Maharashtra 421302
          </div>
        </div>
        <div style={{ width: "25%", textAlign: "right", minHeight: "40px" }}>
          <img 
            src="/avets-right.png" 
            alt="Avets Logo" 
            style={{ 
              height: "40px",
              filter: "grayscale(100%) contrast(120%)",
              maxWidth: "100%",
              objectFit: "contain"
            }} 
            onError={(e) => handleImageError(e, "Avets Logo")}
          />
        </div>
      </div>

      {/* Invoice Title in Box */}
      <div
        style={{
          border: "1px solid #1a3a6c",
          padding: "10px",
          marginBottom: "15px",
          fontWeight: "bold",
          fontSize: "16px",
          textAlign: "center",
          width: "100%",
          boxSizing: "border-box",
          backgroundColor: "#f8f9fa",
          color: "#1a3a6c",
          borderRadius: "4px",
        }}
      >
        TAX INVOICE
      </div>

      {/* Combined Box for Customer, Shipping and Invoice Info */}
      <div
        style={{
          border: "1px solid #ddd",
          padding: "12px",
          marginBottom: "15px",
          display: "flex",
          justifyContent: "space-between",
          gap: "15px",
          fontSize: "12px",
          boxSizing: "border-box",
          borderRadius: "4px",
          backgroundColor: "#fafafa",
        }}
      >
        {/* Customer Details */}
        <div style={{ 
          flex: 1, 
          borderRight: "1px dashed #ccc", 
          paddingRight: "15px" 
        }}>
          <strong style={{ color: "#1a3a6c" }}>Customer Details:</strong><br />
          M/S. {customer.customerName || customer.name || "-"}<br />
          <strong style={{ color: "#1a3a6c" }}>Billing Address:</strong><br />
          {customer.address || "-"}<br />
          {customer.city || "-"}<br />
          GSTIN: {customer.gstId || "-"}<br />
          Contact: {customer.contactNo || "-"}
        </div>

        {/* Shipping Address */}
        <div style={{ 
          flex: 1, 
          borderRight: "1px dashed #ccc", 
          paddingRight: "15px" 
        }}>
          <strong style={{ color: "#1a3a6c" }}>Shipping Address:</strong><br />
          {shippingAddress.address || customer.address || "-"}<br />
          {shippingAddress.city || customer.city || "-"}<br />
          {shippingAddress.state || customer.state || "-"}<br />
          {shippingAddress.pincode || customer.pincode || "-"}<br />
          Contact: {shippingAddress.contactNo || customer.contactNo || "-"}
        </div>

        {/* Invoice Number, Order Ref, Date */}
        <div style={{ flex: 1 }}>
          <div><strong style={{ color: "#1a3a6c" }}>Invoice No:</strong> {invoice.invoiceNumber || "-"}</div>
          <div><strong style={{ color: "#1a3a6c" }}>Date:</strong> {formatDate(invoice.invoiceDate) || "-"}</div>
          {invoice.orderReference && (
            <div><strong style={{ color: "#1a3a6c" }}>Order Reference:</strong> {invoice.orderReference}</div>
          )}
          {invoice.salesOrderDate && (
            <div><strong style={{ color: "#1a3a6c" }}>Sales Order Date:</strong> {invoice.salesOrderDate}</div>
          )}
        </div>
      </div>

      {/* Items Table */}
      <table style={{ 
        width: "100%", 
        borderCollapse: "collapse", 
        marginBottom: "15px",
        fontSize: "12px",
        boxShadow: "0 1px 3px rgba(0,0,0,0.1)"
      }}>
        <thead>
          <tr style={{ backgroundColor: "#fff", color: "#1a3a6c" }}>
            <th style={{...cellStyle, textAlign: "center", padding: "10px", width: "5%"}}>Sr No</th>
            <th style={{...cellStyle, textAlign: "center", padding: "10px", width: "35%"}}>Product Description</th>
            <th style={{...cellStyle, textAlign: "center", padding: "10px", width: "10%"}}>UOM</th>
            <th style={{...cellStyle, textAlign: "center", padding: "10px", width: "10%"}}>Qty</th>
            <th style={{...cellStyle, textAlign: "center", padding: "10px", width: "10%"}}>Rate</th>
            <th style={{...cellStyle, textAlign: "center", padding: "10px", width: "10%"}}>GST %</th>
            <th style={{...cellStyle, textAlign: "center", padding: "10px", width: "20%"}}>Amount</th>
          </tr>
        </thead>
        <tbody>
          {items.length > 0 ? items.map((item, idx) => {
            const productName = item.product?.productName || "-";
            const qty = parseFloat(item.quantity || 0);
            const rate = parseFloat(item.unitPrice || 0);
            const gstPercent = item.gstPercent || 0;
            const amount = qty * rate;

            return (
              <tr key={idx} style={{ 
                backgroundColor: idx % 2 === 0 ? "#fff" : "#f9f9f9",
                borderBottom: "1px solid #eee"
              }}>
                <td style={{...cellStyle, textAlign: "center", padding: "10px"}}>{idx + 1}</td>
                <td style={{...cellStyle, padding: "10px"}}>
                  <div>{productName}</div>
                  {item.remarks && <div><strong>Remarks:</strong> {item.remarks}</div>}
                </td>
                <td style={{...cellStyle, textAlign: "center", padding: "10px"}}>{item.product?.uom || "-"}</td>
                <td style={{...cellStyle, textAlign: "center", padding: "10px"}}>{qty}</td>
                <td style={{...cellStyle, textAlign: "right", padding: "10px"}}>{formatCurrency(rate)}</td>
                <td style={{...cellStyle, textAlign: "center", padding: "10px"}}>{gstPercent}%</td>
                <td style={{...cellStyle, textAlign: "right", padding: "10px"}}>
                  {formatCurrency(amount)}
                </td>
              </tr>
            );
          }) : (
            <tr>
              <td style={{...cellStyle, textAlign: "center", padding: "10px"}}>1</td>
              <td style={{...cellStyle, padding: "10px"}}>No items</td>
              <td style={{...cellStyle, textAlign: "center", padding: "10px"}}>-</td>
              <td style={{...cellStyle, textAlign: "center", padding: "10px"}}>0</td>
              <td style={{...cellStyle, textAlign: "right", padding: "10px"}}>{formatCurrency(0)}</td>
              <td style={{...cellStyle, textAlign: "center", padding: "10px"}}>0%</td>
              <td style={{...cellStyle, textAlign: "right", padding: "10px"}}>{formatCurrency(0)}</td>
            </tr>
          )}
        </tbody>
      </table>

      {/* Transport & Logistics Details Section - Using dispatch data */}
      {hasDispatchTransportDetails && (
        <div
          style={{
            border: "1px solid #ddd",
            padding: "12px",
            marginBottom: "15px",
            backgroundColor: "#f8f9fa",
            borderRadius: "4px",
          }}
        >
          <h4 style={{ 
            margin: "0 0 10px 0", 
            color: "#1a3a6c", 
            fontSize: "14px",
            fontWeight: "600",
            borderBottom: "1px solid #ddd",
            paddingBottom: "5px"
          }}>
            Loading, Unloading and Transport Details
          </h4>
          
          <div style={{ display: "flex", gap: "15px", fontSize: "12px" }}>
            {/* Transport */}
            <div style={{ flex: 1 }}>
              <strong style={{ color: "#1a3a6c" }}>Transport:</strong>
              <div style={{ 
                minHeight: "40px", 
                padding: "8px",
                backgroundColor: "#fff",
                border: "1px solid #ccc",
                borderRadius: "3px",
                marginTop: "5px"
              }}>
                {dispatch.transport || "________________________________"}
              </div>
            </div>

            {/* Loading/Packaging/Forwarding */}
            <div style={{ flex: 1 }}>
              <strong style={{ color: "#1a3a6c" }}>Loading/Packaging/Forwarding:</strong>
              <div style={{ 
                minHeight: "40px", 
                padding: "8px",
                backgroundColor: "#fff",
                border: "1px solid #ccc",
                borderRadius: "3px",
                marginTop: "5px"
              }}>
                {dispatch.loadingPackagingForwarding || "________________________________"}
              </div>
            </div>

            {/* Unloading & Storage */}
            <div style={{ flex: 1 }}>
              <strong style={{ color: "#1a3a6c" }}>Unloading & Storage:</strong>
              <div style={{ 
                minHeight: "40px", 
                padding: "8px",
                backgroundColor: "#fff",
                border: "1px solid #ccc",
                borderRadius: "3px",
                marginTop: "5px"
              }}>
                {dispatch.unloadingStorage || "________________________________"}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Additional Information Section - Show if dispatch exists but no transport details */}
      {dispatch && !hasDispatchTransportDetails && (
        <div
          style={{
            border: "1px solid #ddd",
            padding: "12px",
            marginBottom: "15px",
            backgroundColor: "#f8f9fa",
            borderRadius: "4px",
          }}
        >
          <h4 style={{ 
            margin: "0 0 10px 0", 
            color: "#1a3a6c", 
            fontSize: "14px",
            fontWeight: "600",
            borderBottom: "1px solid #ddd",
            paddingBottom: "5px"
          }}>
            Additional Information
          </h4>
          
          <div style={{ display: "flex", gap: "15px", fontSize: "12px" }}>
            <div style={{ flex: 1 }}>
              <strong style={{ color: "#1a3a6c" }}>Transport</strong>
              <div style={{ 
                minHeight: "40px", 
                padding: "8px",
                backgroundColor: "#fff",
                border: "1px solid #ccc",
                borderRadius: "3px",
                marginTop: "5px"
              }}>
                {dispatch.transport || "Not specified"}
              </div>
            </div>
            <div style={{ flex: 1 }}>
              <strong style={{ color: "#1a3a6c" }}>Loading/Packaging/Forwarding</strong>
              <div style={{ 
                minHeight: "40px", 
                padding: "8px",
                backgroundColor: "#fff",
                border: "1px solid #ccc",
                borderRadius: "3px",
                marginTop: "5px"
              }}>
                {dispatch.loadingPackagingForwarding || "Not specified"}
              </div>
            </div>
            <div style={{ flex: 1 }}>
              <strong style={{ color: "#1a3a6c" }}>Unloading & Storage</strong>
              <div style={{ 
                minHeight: "40px", 
                padding: "8px",
                backgroundColor: "#fff",
                border: "1px solid #ccc",
                borderRadius: "3px",
                marginTop: "5px"
              }}>
                {dispatch.unloadingStorage || "Not specified"}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Totals in Box */}
      <div
        style={{
          border: "1px solid #ddd",
          padding: "15px",
          fontWeight: "bold",
          fontSize: "13px",
          marginBottom: "15px",
          backgroundColor: "#f8f9fa",
          borderRadius: "4px",
        }}
      >
        <p style={{ display: "flex", justifyContent: "space-between", margin: "8px 0" }}>
          <span>Taxable Value:</span>
          <span>{formatCurrency(subtotal)}</span>
        </p>
        <p style={{ display: "flex", justifyContent: "space-between", margin: "8px 0" }}>
          <span>GST @ 18%:</span>
          <span>{formatCurrency(gst)}</span>
        </p>
        <p style={{ 
          display: "flex", 
          justifyContent: "space-between", 
          margin: "8px 0",
          borderTop: "1px solid #ddd",
          paddingTop: "10px",
          fontSize: "14px",
          color: "#1a3a6c"
        }}>
          <span>Invoice Total:</span>
          <span>{formatCurrency(totalAmount)}</span>
        </p>
        <p style={{ margin: "8px 0", paddingTop: "10px", borderTop: "1px solid #eee" }}>
          <strong>Total Invoice Value (in words):</strong> {totalInWords}
        </p>
      </div>

      {/* QR Code for Payment */}
      <div style={{ 
        border: "1px solid #ddd",
        padding: "15px",
        marginBottom: "15px",
        backgroundColor: "#f8f9fa",
        borderRadius: "4px",
        textAlign: "center"
      }}>
        <h3 style={{ 
          color: "#1a3a6c", 
          margin: "0 0 10px 0",
          fontSize: "14px",
          fontWeight: "600"
        }}>
          Scan QR Code for Payment
        </h3>
        <div style={{
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: "20px",
          flexWrap: "wrap"
        }}>
          <div style={{
            backgroundColor: "#fff",
            padding: "10px",
            borderRadius: "8px",
            border: "1px solid #ccc",
            display: "inline-block"
          }}>
            <img 
              src="/payment-qr-code.png" 
              alt="Payment QR Code" 
              style={{ 
                width: "150px",
                height: "150px",
                display: "block",
                margin: "0 auto"
              }} 
              onError={(e) => {
                e.target.style.display = 'none';
                const parent = e.target.parentNode;
                const fallback = document.createElement('div');
                fallback.textContent = "QR Code not available";
                fallback.style.cssText = 'font-size: 12px; color: #666; text-align: center; padding: 20px;';
                parent.appendChild(fallback);
              }}
            />
          </div>
          <div style={{
            textAlign: "left",
            fontSize: "12px",
            maxWidth: "200px"
          }}>
            <p style={{ margin: "5px 0", fontWeight: "600", color: "#1a3a6c" }}>
              Payment Instructions:
            </p>
            <p style={{ margin: "5px 0" }}>
              • Scan QR code with any UPI app
            </p>
            <p style={{ margin: "5px 0" }}>
              • Enter invoice amount: <strong>{formatCurrency(totalAmount)}</strong>
            </p>
            <p style={{ margin: "5px 0" }}>
              • Add invoice number in remarks
            </p>
            <p style={{ margin: "5px 0" }}>
              • Save payment confirmation
            </p>
          </div>
        </div>
        <p style={{ 
          margin: "10px 0 0 0", 
          fontSize: "11px", 
          color: "#666",
          fontStyle: "italic"
        }}>
          UPI ID: avetsengg@icici | Bank: ICICI Bank
        </p>
      </div>

      {/* Static Notes */}
      <div style={{ 
        padding: "12px", 
        backgroundColor: "#fff9e6", 
        borderRadius: "4px",
        marginBottom: "15px",
        border: "1px solid #ffe58f"
      }}>
        <p style={{ margin: "5px 0" }}>
          <strong style={{ color: "#1a3a6c" }}>Note:</strong> Kindly dispatch material in this order only on AVETS Engineering India Pvt. Ltd. documents & not on Kruger documents
        </p>
        <p style={{ margin: "5px 0" }}>
          <strong style={{ color: "#1a3a6c" }}>Payment Terms:</strong> {customer.paymentDetails || "As per agreement"}
        </p>
        <p style={{ margin: "5px 0" }}>
          <strong style={{ color: "#1a3a6c" }}>Delivery:</strong> {invoice.deliveryTerms || "As per schedule"}
        </p>
      </div>

      {/* Bank Details */}
      <div style={{ 
        padding: "12px", 
        backgroundColor: "#f0f7ff", 
        borderRadius: "4px",
        marginBottom: "15px",
        border: "1px solid #cce5ff"
      }}>
        <h3 style={{ color: "#1a3a6c", margin: "0 0 10px 0" }}>Bank Details</h3>
        <p style={{ margin: "5px 0" }}>
          <strong>Bank Name:</strong> ICICI Bank
        </p>
        <p style={{ margin: "5px 0" }}>
          <strong>Account Name:</strong> Avets Engineering India Pvt. Ltd.
        </p>
        <p style={{ margin: "5px 0" }}>
          <strong>Account Number:</strong> 008805005429
        </p>
        <p style={{ margin: "5px 0" }}>
          <strong>IFSC Code:</strong> ICIC0000950
        </p>
        <p style={{ margin: "5px 0" }}>
          <strong>UPI:</strong> avetsengg@icici
        </p>
      </div>

      {/* Company GST and PAN */}
      <div style={{ 
        padding: "12px", 
        backgroundColor: "#f0f7ff", 
        borderRadius: "4px",
        marginBottom: "15px",
        border: "1px solid #cce5ff"
      }}>
        <p style={{ margin: "3px 0" }}>
          <strong style={{ color: "#1a3a6c" }}>GST No:</strong> {"27AASCA8285A1ZD"}
          {<><br /><strong style={{ color: "#1a3a6c" }}>PAN No:</strong> {"AASCA8285A"}</>}
        </p>
      </div>

      {/* Footer single box with vertical divider */}
      <div
        style={{
          display: "flex",
          border: "1px solid #ddd",
          marginTop: "20px",
          fontSize: "12px",
          borderRadius: "4px",
          overflow: "hidden",
        }}
      >
        {/* Left side */}
        <div
          style={{
            flex: 1,
            padding: "12px",
            boxSizing: "border-box",
            borderRight: "1px solid #ddd",
            backgroundColor: "#f8f9fa",
          }}
        >
          <strong style={{ color: "#1a3a6c" }}>Customer Signature</strong>
          <br /><br />
          <p></p>
          Name: {customer.customerName || customer.name || "-"}<br />
        </div>

        {/* Right side */}
        <div
          style={{
            flex: 1,
            padding: "12px",
            boxSizing: "border-box",
            backgroundColor: "#f8f9fa",
          }}
        >
          <strong style={{ color: "#1a3a6c" }}>For AVETS Engineering India Pvt. Ltd.</strong>
          <br /><br />
          <p></p>
          Authorized Signatory<br />
        </div>
      </div>

      {/* Centered box below */}
      <div
        style={{
          border: "1px solid #ddd",
          padding: "10px",
          marginTop: "10px",
          textAlign: "center",
          fontWeight: "bold",
          fontSize: "12px",
          boxSizing: "border-box",
          borderRadius: "4px",
          backgroundColor: "#f8f9fa",
          color: "#666",
        }}
      >
        *This is System Generated Invoice, hence no Signature required*
      </div>
    </div>
  );
});

const cellStyle = {
  border: "1px solid #ddd",
  padding: "8px",
  textAlign: "left",
  fontSize: "13px",
  fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
  color: "#333",
};

export default InvoicePrint;