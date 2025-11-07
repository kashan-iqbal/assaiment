import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ErrorBoundary from "./components/Common/ErrorBoundary";
import ProtectedRoute from "./components/Common/ProtectedRoute";
import Navbar from "./components/Layout/Navbar";
import Login from "./components/Auth/Login";
import Register from "./components/Auth/Register";
import PostList from "./components/Posts/PostList";
import PostDetail from "./components/Posts/PostDetail";
import PostForm from "./components/Posts/PostForm";
import Dashboard from "./components/Posts/Dashboard";
import Statistics from "./components/Stats/Statistics";

function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <Router>
          <div style={styles.app}>
            <Navbar />
            <main style={styles.main}>
              <Routes>
                {/* Public routes */}
                <Route path="/" element={<PostList />} />
                <Route path="/posts/:id" element={<PostDetail />} />
                <Route path="/login" element={<Login />} />
                <Route path="/register" element={<Register />} />

                {/* Protected routes */}
                <Route
                  path="/dashboard"
                  element={
                    <ProtectedRoute>
                      <Dashboard />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/posts/create"
                  element={
                    <ProtectedRoute>
                      <PostForm />
                    </ProtectedRoute>
                  }
                />
                <Route
                  path="/posts/edit/:id"
                  element={
                    <ProtectedRoute>
                      <PostForm isEdit />
                    </ProtectedRoute>
                  }
                />

                {/* Admin only routes */}
                <Route
                  path="/stats"
                  element={
                    <ProtectedRoute requiredRole="admin">
                      <Statistics />
                    </ProtectedRoute>
                  }
                />

                {/* Catch all */}
                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
            </main>
          </div>
        </Router>
      </AuthProvider>
    </ErrorBoundary>
  );
}

const styles = {
  app: {
    minHeight: "100vh",
    backgroundColor: "#f5f6fa",
  },
  main: {
    minHeight: "calc(100vh - 60px)",
  },
};

export default App;
