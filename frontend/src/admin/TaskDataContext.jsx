
import React, { createContext, useContext, useEffect, useState } from "react";

const TaskDataContext = createContext();

const initialUsers = [
  { id: 1, name: "Rahul Sharma", email: "rahul@gmail.com", role: "User", status: "Active" },
  { id: 2, name: "Priya Patel", email: "priya@gmail.com", role: "User", status: "Active" },
  { id: 3, name: "Amit Shah", email: "amit@gmail.com", role: "User", status: "Inactive" },
  { id: 4, name: "Neha Joshi", email: "neha@gmail.com", role: "User", status: "Active" }
];

const initialTasks = [
  {
    id: 1,
    title: "UI/UX Design",
    description: "Create professional website design",
    assignedTo: "Rahul Sharma",
    priority: "High",
    dueDate: "2026-12-20",
    status: "In Progress"
  },
  {
    id: 2,
    title: "Web Development",
    description: "Develop website frontend",
    assignedTo: "Priya Patel",
    priority: "Medium",
    dueDate: "2026-12-22",
    status: "Pending"
  }
];

export function TaskDataProvider({ children }) {
  const [users, setUsers] = useState(() => {
    const saved = localStorage.getItem("taskManagerUsers");
    return saved ? JSON.parse(saved) : initialUsers;
  });

  const [tasks, setTasks] = useState(() => {
    const saved = localStorage.getItem("taskManagerTasks");
    return saved ? JSON.parse(saved) : initialTasks;
  });

  useEffect(() => {
    localStorage.setItem("taskManagerUsers", JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem("taskManagerTasks", JSON.stringify(tasks));
  }, [tasks]);

  return (
    <TaskDataContext.Provider value={{ users, setUsers, tasks, setTasks }}>
      {children}
    </TaskDataContext.Provider>
  );
}

export function useTaskData() {
  return useContext(TaskDataContext);
}
