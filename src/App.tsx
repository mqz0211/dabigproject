import { Routes, Route } from 'react-router'
import Landing from './pages/Landing'
import Student from './pages/Student'
import Teacher from './pages/Teacher'

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/student" element={<Student />} />
      <Route path="/teacher" element={<Teacher />} />
    </Routes>
  )
}
