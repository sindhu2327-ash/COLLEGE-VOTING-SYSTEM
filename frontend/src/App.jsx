import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { Toaster } from "react-hot-toast";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import ProtectedRoute from "./components/ProtectedRoute";
import DashboardLayout from "./components/DashboardLayout";

import LandingPage from "./pages/LandingPage";
import AdminLogin from "./pages/AdminLogin";
import StudentLogin from "./pages/StudentLogin";
import AboutPage from "./pages/AboutPage";
import ContactPage from "./pages/ContactPage";
import NotFoundPage from "./pages/NotFoundPage";

import AdminDashboard from "./pages/admin/AdminDashboard";
import ElectionManagement from "./pages/admin/ElectionManagement";
import CandidateManagement from "./pages/admin/CandidateManagement";
import StudentManagement from "./pages/admin/StudentManagement";
import AdminResults from "./pages/admin/AdminResults";
import AdminSettings from "./pages/admin/AdminSettings";

import StudentDashboard from "./pages/student/StudentDashboard";
import VotingPage from "./pages/student/VotingPage";
import StudentResults from "./pages/student/StudentResults";
import StudentProfile from "./pages/student/StudentProfile";

// Redirects a logged-in user away from public/login pages to their dashboard
const RedirectIfAuthed = ({ children }) => {
  const { user } = useAuth();
  if (user?.role === "student") return <Navigate to="/student/dashboard" replace />;
  if (user?.role === "admin" || user?.role === "superadmin") return <Navigate to="/admin/dashboard" replace />;
  return children;
};

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Toaster
            position="top-right"
            toastOptions={{
              className: "!bg-white dark:!bg-ink-800 !text-ink-900 dark:!text-white !rounded-xl !shadow-glass",
              duration: 4000,
            }}
          />
          <Routes>
            <Route path="/" element={<RedirectIfAuthed><LandingPage /></RedirectIfAuthed>} />
            <Route path="/admin/login" element={<RedirectIfAuthed><AdminLogin /></RedirectIfAuthed>} />
            <Route path="/student/login" element={<RedirectIfAuthed><StudentLogin /></RedirectIfAuthed>} />
            <Route path="/about" element={<AboutPage />} />
            <Route path="/contact" element={<ContactPage />} />

            {/* Admin routes */}
            <Route element={<ProtectedRoute allow={["admin", "superadmin"]} redirectTo="/admin/login" />}>
              <Route element={<DashboardLayout />}>
                <Route path="/admin/dashboard" element={<AdminDashboard />} />
                <Route path="/admin/elections" element={<ElectionManagement />} />
                <Route path="/admin/candidates" element={<CandidateManagement />} />
                <Route path="/admin/students" element={<StudentManagement />} />
                <Route path="/admin/results" element={<AdminResults />} />
                <Route path="/admin/settings" element={<AdminSettings />} />
              </Route>
            </Route>

            {/* Student routes */}
            <Route element={<ProtectedRoute allow={["student"]} redirectTo="/student/login" />}>
              <Route element={<DashboardLayout />}>
                <Route path="/student/dashboard" element={<StudentDashboard />} />
                <Route path="/student/vote" element={<VotingPage />} />
                <Route path="/student/results" element={<StudentResults />} />
                <Route path="/student/profile" element={<StudentProfile />} />
              </Route>
            </Route>

            <Route path="*" element={<NotFoundPage />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
