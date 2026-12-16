import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from './context/AuthContext.jsx'
import Login from './pages/Login.jsx'
import AdminDashboard from './pages/admin/AdminDashboard.jsx'
import AddEmployee from './pages/admin/AddEmployee.jsx'
import ManageEmployee from './pages/admin/ManageEmployee.jsx'
import ViewAttendance from './pages/admin/ViewAttendance.jsx'
import CalendarView from './pages/admin/CalendarView.jsx'
import SalaryReport from './pages/admin/SalaryReport.jsx'
import EmployeeAttendance from './pages/employee/EmployeeAttendance.jsx'
import Navbar from './components/Navbar.jsx'

export default function App() {
  const { isAdmin } = useAuth()

  return (
    <>
      {isAdmin ? (
        <div className="app-shell">
          <Navbar />
          <main className="main-content">
            <Routes>
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin/add-employee" element={<AddEmployee />} />
              <Route path="/admin/manage-employee" element={<ManageEmployee />} />
              <Route path="/admin/attendance" element={<ViewAttendance />} />
              <Route path="/admin/calendar" element={<CalendarView />} />
              <Route path="/admin/salary" element={<SalaryReport />} />
              <Route path="*" element={<Navigate to="/admin" />} />
            </Routes>
          </main>
        </div>
      ) : (
        <>
          <Navbar />
          <div className="main-content">
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/employee" element={<EmployeeAttendance />} />
              <Route path="*" element={<Navigate to="/login" />} />
            </Routes>
          </div>
        </>
      )}
    </>
  )
}