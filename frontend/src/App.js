import { BrowserRouter, Routes, Route } from "react-router-dom";

// components
import Login from "./components/Login";
import Dashboard from "./components/Dashboard";

// pages
import Signup from "./pages/Signup";
import ForgotPassword from "./pages/ForgotPassword";
import Income from "./pages/Income";
import Expense from "./pages/Expense";
import Transactions from "./pages/Transactions";

function App() {
  return (
    <BrowserRouter>
      <Routes>

        <Route path="/" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/forgot" element={<ForgotPassword />} />

        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/income" element={<Income />} />
        <Route path="/expense" element={<Expense />} />
        <Route path="/transactions" element={<Transactions />} />

      </Routes>
    </BrowserRouter>
  );
}

export default App;