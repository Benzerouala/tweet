import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import Navbar from "./components/Navbar";
import Register from "./pages/Register";
import ForgotPassword from "./pages/ForgotPassword";
import ResetPassword from "./pages/ResetPassword";
import Home from "./pages/Home";
import Dashboard from "./pages/Dashboard";
import DashboardHome from "./pages/dashboard/DashboardHome";
import DashboardPosts from "./pages/dashboard/DashboardPosts";
import DashboardNotifications from "./pages/dashboard/DashboardNotifications";
import DashboardMessages from "./pages/dashboard/DashboardMessages";
import DashboardExplore from "./pages/dashboard/DashboardExplore";
import DashboardProfile from "./pages/dashboard/DashboardProfile";

function App() {
  return (
    <Router>
      <Navbar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/dashboard" element={<Dashboard />}>
          <Route index element={<DashboardHome />} />
          <Route path="posts" element={<DashboardPosts />} />
          <Route path="notifications" element={<DashboardNotifications />} />
          <Route path="messages" element={<DashboardMessages />} />
          <Route path="explore" element={<DashboardExplore />} />
          <Route path="profile" element={<DashboardProfile />} />
        </Route>
        <Route path="/register" element={<Register />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}

export default App;
