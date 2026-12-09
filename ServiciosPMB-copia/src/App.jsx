import { Routes, Route } from 'react-router-dom'
import LandingPage from './views/LandingPage'
import AdminPage from './views/AdminPage'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/admin/*" element={<AdminPage />} />
    </Routes>
  )
}
