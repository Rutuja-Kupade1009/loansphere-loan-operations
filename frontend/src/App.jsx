
import { BrowserRouter, Routes, Route } from "react-router-dom";

import CustomerList from "./pages/CustomerList";
import Sidebar from "./components/Sidebar";
import Navbar from "./components/Navbar";
import Dashboard from "./pages/Dashboard";

import AddCustomer from "./pages/AddCustomer";

import AddLoanProduct from "./pages/AddLoanProduct";
import LoanProductList from "./pages/LoanProductList";
import EditLoanProduct from "./pages/EditLoanProduct";
import AddLoanApplication from "./pages/AddLoanApplication";
import LoanApplicationList from "./pages/LoanApplicationList";
import LoanApplicationDetails from "./pages/LoanApplicationDetails";
function App() {
    return (
        <BrowserRouter>
            <div className="app-container">

                <Sidebar />

                <div className="main-content">

                    <Navbar />

                    <Routes>
                        <Route path="/" element={<Dashboard />} />

                        {/* Customer Routes */}
                        <Route path="/customers" element={<CustomerList />} />
                        <Route path="/customers/add" element={<AddCustomer />} />

                        {/* Loan Product Routes */}
                        <Route path="/loan-products" element={<LoanProductList />} />
                        <Route path="/loan-products/add" element={<AddLoanProduct />} />
                        <Route path="/loan-products/edit/:id" element={<EditLoanProduct />} />

                        {/* Loan Application Routes */}
                        <Route
                            path="/applications"
                            element={<LoanApplicationList />}
                        />
                        <Route
                            path="/applications/add"
                            element={<AddLoanApplication />}
                        />
                        <Route
                            path="/applications/:id"
                            element={<LoanApplicationDetails />}
                        />
                    </Routes>

                </div>

            </div>
        </BrowserRouter>
    );
}

export default App;
