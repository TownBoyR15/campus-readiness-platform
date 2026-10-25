import { Navigate } from 'react-router-dom'

export default function ProtectedRoute({ children }) {
  const token = localStorage.getItem('token')

  if (!token || token === 'undefined' || token === 'null') {
    localStorage.removeItem('token')
    return <Navigate to="/login" />
  }

  return children
}