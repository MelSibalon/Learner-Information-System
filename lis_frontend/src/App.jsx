import { Routes, Route, Navigate } from 'react-router-dom'
import Layout from './components/Layout'
import Dashboard from './pages/Dashboard'
import Learners from './pages/Learners'
import Academics from './pages/Academics'
import Grades from './pages/Grades'
import Attendance from './pages/Attendance'

function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/learners" element={<Learners />} />
        <Route path="/academics" element={<Academics />} />
        <Route path="/grades" element={<Grades />} />
        <Route path="/attendance" element={<Attendance />} />
      </Routes>
    </Layout>
  )
}

export default App
