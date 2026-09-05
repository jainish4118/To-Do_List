import { Navigate, Route, Routes } from "react-router-dom";
import Home from "./Home.jsx";
import Register from "./Register.jsx";
import Signup from "./Signup.jsx";

function Protected({ children }) {
  return localStorage.getItem("token") ? children : <Navigate to="/register" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Protected><Home /></Protected>} />
      <Route path="/register" element={<Register />} />
      <Route path="/signup" element={<Signup />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
