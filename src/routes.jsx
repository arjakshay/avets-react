import { Routes, Route, Navigate } from "react-router-dom";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import ForgotPassword from "./pages/ForgotPassword";
import VerifyCode from "./pages/VerifyCode";
import SetPassword from "./pages/SetPassword";
import Dashboard from "./pages/Dashboard";
import CustomerList from "./pages/customers/CustomerList";
import CustomerForm from "./pages/customers/CustomerForm";
import CustomerDetail from "./pages/customers/CustomerDetails";
import SupplierList from "./pages/suppliers/SupplierList";
import SupplierForm from "./pages/suppliers/SupplierForm";
import SupplierDetail from "./pages/suppliers/SupplierDetail";
import DashboardLayout from "./Layouts/DashboardLayout";
import ProductList from "./pages/products/ProductList";
import ProductForm from "./pages/products/ProductForm";
import ProductDetail from "./pages/products/ProductDetail";
import PurchaseOrderList from "./pages/purchases/PurchaseOrderList";
import PurchaseOrderForm from "./pages/purchases/PurchaseOrderForm";
import PurchaseReceiptList from "./pages/purchases/PurchaseReceiptList";
import PurchaseReceiptForm from "./pages/purchases/PurchaseReceiptForm";
import PurchaseOrderDetail from "./pages/purchases/PurchaseOrderDetail";
import PurchaseReceiptDetail from "./pages/purchases/PurchaseReceiptDetail";
import SalesOrderList from "./pages/sales/SalesOrderList";
import SalesOrderForm from "./pages/sales/SalesOrderForm";
import SalesOrderDetail from "./pages/sales/SalesOrderDetail";
import DispatchList from "./pages/sales/DispatchList";
import DispatchForm from "./pages/sales/DispatchForm";
import DispatchDetail from "./pages/sales/DispatchDetail";
import DispatchPrint from "./pages/sales/DispatchPrint";
import ResetPassword from "./pages/ResetPassword";
import ContactList from "./pages/contacts/ContactList";
import ContactForm from "./pages/contacts/ContactForm";
import ReportsPage from "./reports/ReportsPage";
import InvoiceList from "./pages/invoice/InvoiceList";
import InvoiceDetail from "./pages/invoice/InvoiceDetail";
import ReportsSection from "./reports/ReportsSection";
import ReportsDashboard from "./reports/ReportsDashboard";
import SalesLeadReport from "./reports/SalesLeadReport";
import PurchaseLeadReport from "./reports/PurchaseLeadReport";
import PurchaseReturnList from "./pages/purchases/PurchaseReturnList";
import PurchaseReturnForm from "./pages/purchases/PurchaseReturnForm";
import PurchaseReturnDetail from "./pages/purchases/PurchaseReturnDetail";
import SalesReturnList from "./pages/sales/SalesReturnList";
import SalesReturnForm from "./pages/sales/SalesReturnForm";
import SalesReturnDetail from "./pages/sales/SalesReturnDetail";

// Import Employee Components
import EmployeeList from "./pages/employees/EmployeeList";
import EmployeeForm from "./pages/employees/EmployeeForm";
import EmployeeDetail from "./pages/employees/EmployeeDetail";
import CreateSalary from "./pages/employees/CreateSalary";
import SalaryList from "./pages/employees/SalaryList";
import SalaryDetail from "./pages/employees/SalaryDetail";
import BankList from "./pages/banks/BankList";
import BankDetail from "./pages/banks/BankDetail";
import BankStatements from "./pages/banks/BankStatements";
import BankStatementUpload from "./pages/banks/BankStatementUpload";
import CreateBankForm from "./pages/banks/CreateBankForm";
import BankTransactions from "./pages/banks/BankTransactions";
import BankTransactionsList from "./pages/banks/BankTransactionsList";
// import BoardView from "./pages/tasks/BoardView";
// import ListView from "./pages/tasks/ListView";
import TaskDetail from "./pages/tasks/TaskDetails";
// import TaskManagement from "./pages/tasks/TaskManagement";
// import TaskForm from "./pages/tasks/TaskForm";
import TaskBoard from "./pages/tasks/TaskBoard";
import TaskDetails from "./pages/tasks/TaskDetails";
import ComingSoon from "./pages/ComingSoon";
import EnquiryList from "./pages/enquiry/EnquiryList";
import EnquiryForm from "./pages/enquiry/EnquiryForm";
import EnquiryDetail from "./pages/enquiry/EnquiryDetail";

export default function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="/forgot-password" element={<ForgotPassword />} />
      <Route path="/verify" element={<VerifyCode />} />
      <Route path="/set-password" element={<SetPassword />} />
      <Route path="/reset-password" element={<ResetPassword />} />

      <Route path="/app" element={<DashboardLayout />}>
        <Route index element={<Navigate to="dashboard" replace />} />
        <Route path="dashboard" element={<Dashboard />} />

        {/* Customers */}
        <Route path="customers" element={<CustomerList />} />
        <Route path="customers/new" element={<CustomerForm />} />
        <Route path="customers/edit/:id" element={<CustomerForm />} />
        <Route path="customers/:id" element={<CustomerDetail />} />

        {/* Suppliers */}
        <Route path="suppliers" element={<SupplierList />} />
        <Route path="suppliers/new" element={<SupplierForm />} />
        <Route path="suppliers/edit/:id" element={<SupplierForm />} />
        <Route path="suppliers/:id" element={<SupplierDetail />} />

        {/* Products */}
        <Route path="products" element={<ProductList />} />
        <Route path="products/new" element={<ProductForm />} />
        <Route path="products/edit/:id" element={<ProductForm />} />
        <Route path="products/:id" element={<ProductDetail />} />

        {/* Contacts */}
        <Route path="contacts" element={<ContactList />} />
        <Route path="contacts/new" element={<ContactForm />} />
        <Route path="contacts/edit/:id" element={<ContactForm />} />

        {/* Employees */}
        <Route path="employees" element={<EmployeeList />} />
        <Route path="employees/new" element={<EmployeeForm />} />
        <Route path="employees/edit/:id" element={<EmployeeForm />} />
        <Route path="employees/:id" element={<EmployeeDetail />} />

        <Route path="employees/:employeeId/salaries" element={<SalaryList />} />
        <Route path="employees/:employeeId/salaries/new" element={<CreateSalary />} />
        <Route path="employees/:employeeId/salaries/:yearMonth" element={<SalaryDetail />} />

        <Route path="finance/banks" element={<BankList />} />
        <Route path="finance/banks/new" element={<CreateBankForm />} />
        <Route path="finance/banks/:id" element={<BankDetail />} />
        <Route path="finance/banks/edit/:id" element={<CreateBankForm />} />
        <Route path="finance/bank-statements/:bankId" element={<BankStatements />} />
        <Route path="finance/bank-statements/upload/:bankId" element={<BankStatementUpload />} />
        <Route path="finance/bank-transactions" element={<BankTransactionsList />} />
        <Route path="finance/bank-transactions/:bankId" element={<BankTransactions />} />

        {/* Purchase Orders */}
        <Route path="purchase-orders" element={<PurchaseOrderList />} />
        <Route path="purchase-orders/new" element={<PurchaseOrderForm />} />
        <Route path="purchase-orders/edit/:id" element={<PurchaseOrderForm />} />
        <Route path="purchase-orders/:id" element={<PurchaseOrderDetail />} />

        {/* Purchase Receipts */}
        <Route path="purchase-receipt" element={<PurchaseReceiptList />} />
        <Route path="receipts/new" element={<PurchaseReceiptForm />} />
        <Route path="receipts/edit/:id" element={<PurchaseReceiptForm />} />
        <Route path="receipts/:id" element={<PurchaseReceiptDetail />} />

        {/* Purchase Returns */}
        <Route path="purchase-returns" element={<PurchaseReturnList />} />
        <Route path="purchase-returns/new" element={<PurchaseReturnForm />} />
        <Route path="purchase-returns/edit/:id" element={<PurchaseReturnForm />} />
        <Route path="purchase-returns/:id" element={<PurchaseReturnDetail />} />

        {/* Sales Orders */}
        <Route path="sales-orders" element={<SalesOrderList />} />
        <Route path="sales-orders/new" element={<SalesOrderForm />} />
        <Route path="sales-orders/edit/:id" element={<SalesOrderForm />} />
        <Route path="sales-orders/:id" element={<SalesOrderDetail />} />

        {/* Dispatch */}
        <Route path="dispatches" element={<DispatchList />} />
        <Route path="dispatches/new" element={<DispatchForm />} />
        <Route path="dispatches/edit/:id" element={<DispatchForm />} />
        <Route path="dispatches/:id" element={<DispatchDetail />} />
        <Route path="dispatches/:id/print" element={<DispatchPrint />} />

        {/* Fixed: Remove /app prefix */}
        <Route path="invoices" element={<InvoiceList />} />
        <Route path="invoices/:id" element={<InvoiceDetail />} />

        {/* Sales Returns */}
        <Route path="sales-returns" element={<SalesReturnList />} />
        <Route path="sales-returns/new" element={<SalesReturnForm />} />
        <Route path="sales-returns/edit/:id" element={<SalesReturnForm />} />
        <Route path="sales-returns/:id" element={<SalesReturnDetail />} />

        {/* Task Management - NEW */}
        <Route path="tasks" element={<TaskBoard />} />
        <Route path="tasks/:id" element={<TaskDetails />} />

        {/* Fixed: Remove /app prefix */}
        <Route path="reports" element={<ReportsDashboard />} />
        <Route path="reports/sales-lead-time" element={<SalesLeadReport />} />
        <Route path="reports/purchase-lead-time" element={<PurchaseLeadReport />} />

        <Route path="enquiries" element={<EnquiryList />} />
        <Route path="enquiries/new" element={<EnquiryForm />} />
        <Route path="enquiries/edit/:id" element={<EnquiryForm />} />
        <Route path="enquiries/:id" element={<EnquiryDetail />} />
      </Route>

      <Route path="*" element={<ComingSoon />} />
    </Routes>
  );
}