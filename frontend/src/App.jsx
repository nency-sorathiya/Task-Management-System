
import React from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from "react-router-dom";

import AdminLogin from "./admin/AdminLogin";
import UserLogin from "./user/UserLogin";
import UserDashboard from "./user/UserDashboard";
import MyTasks from "./user/MyTasks";
import MyProfile from "./user/MyProfile";
import AdminDashboard from "./admin/AdminDashboard";
import ManageUsers from "./admin/ManageUsers";
import ManageTasks from "./admin/ManageTasks";
import AllTasks from "./admin/AllTasks";
import Reports from "./admin/Reports";
import Settings from "./admin/Settings";

import { TaskDataProvider } from "./admin/TaskDataContext";

function App() {
  return (
    <TaskDataProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Navigate to="/admin/login" />} />
          <Route path="/admin/login" element={<AdminLogin />} />
          <Route path="/user/login" element={<UserLogin />} />
          <Route path="/user/dashboard" element={<UserDashboard />} />
          <Route path="/user/tasks" element={<MyTasks />} />
          <Route path="/user/profile" element={<MyProfile />} />
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/users" element={<ManageUsers />} />
          <Route path="/admin/tasks" element={<ManageTasks />} />
          <Route path="/admin/all-tasks" element={<AllTasks />} />
          <Route path="/admin/reports" element={<Reports />} />
          <Route path="/admin/settings" element={<Settings />} />
        </Routes>
      </BrowserRouter>
    </TaskDataProvider>
  );
}

export default App;
