import { Route, Routes } from "react-router-dom"
import Home from "./pages/Home"
import Auth from "./pages/Auth"
import AuthProvider from "./context/AuthContext"
import "./App.css"

function App() {
  return (
    <AuthProvider>
      <div>
      <Routes>
        <Route path="/" element={<Home/>}/>
        <Route path="/auth" element={<Auth/>} />
      </Routes>
      </div>
     </AuthProvider>
  )
}

export default App
