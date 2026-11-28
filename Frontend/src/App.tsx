import { Route, Routes } from "react-router-dom"
import Home from "./pages/Home"
import Auth from "./pages/Auth"
import AuthProvider from "./context/AuthContext"
import "./App.css"
import Navbar from "./components/Navbar"
import ProtectedRoute from "./components/ProtectedRoute"
import AdminPanel from "./pages/AdminPanel"
import PublicRoute from "./components/PublicRoute"

function App() {
  return (
    <AuthProvider>
      <div>
      <Navbar/>
        <Routes>
          <Route element={<PublicRoute />}>
            <Route path="/auth" element={<Auth />} />
          </Route>

          <Route element={<ProtectedRoute />}>
            <Route path="/" element={<Home />} />
          </Route>

          <Route element={<ProtectedRoute allowedRoles={["Admin"]} />}>
            <Route path="/admin" element={<AdminPanel />} />
          </Route>
        </Routes>
      </div>
     </AuthProvider>
  )
}

export default App
