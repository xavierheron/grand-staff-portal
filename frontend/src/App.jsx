import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Admin from "./pages/Admin";
import Employee from "./pages/Employee";
import Employees from "./pages/Employees";
import Schedules from "./pages/Schedules";
import Profile from "./pages/Profile";
import NotFound from "./pages/NotFound";
import ProtectedRoute from "./components/ProtectedRoute";
import SwapRequests from "./pages/SwapRequests";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />

        <Route path="/admin" element={
          <ProtectedRoute role="admin">
            <Admin />
          </ProtectedRoute>
        } />

        <Route path="/admin/schedules" element={
          <ProtectedRoute role="admin">
            <Schedules />
          </ProtectedRoute>
        } />

        <Route path="/admin/employees" element={
          <ProtectedRoute role="admin">
            <Employees />
          </ProtectedRoute>
        } />

        <Route path="/employee" element={
          <ProtectedRoute role="employee">
            <Employee />
          </ProtectedRoute>
        } />

        <Route path="/employee/profile" element={
          <ProtectedRoute role="employee">
            <Profile />
          </ProtectedRoute>
        } />


        <Route path="/admin/swaps" element={
          <ProtectedRoute role="admin">
            <SwapRequests />
          </ProtectedRoute>
        } />

        <Route path="*" element={<NotFound />} />

      </Routes>
    </BrowserRouter>
  );
}