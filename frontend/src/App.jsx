import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import VideoBackground from './components/VideoBackground'
import Login from './pages/Login'
import Register from './pages/Register'
import Dashboard from './pages/Dashboard'
import Quiz from './pages/Quiz'
import Leaderboard from './pages/Leaderboard'
import CareerSuggestions from './pages/CareerSuggestions'
import CareerChat from './pages/CareerChat'
import ResumeTips from './pages/ResumeTips'
import TestSelection from './pages/TestSelection'
import Guidelines from './pages/Guidelines'
import ProcturedTest from './pages/ProcturedTest'
import AdminLogin from './pages/AdminLogin'
import AdminDashboard from './pages/AdminDashboard'
import DomainDashboard from './pages/DomainDashboard'
import MockInterview from './pages/MockInterview'
import ProtectedRoute from './components/ProtectedRoute'

export default function App() {
  return (
    <BrowserRouter>
      <VideoBackground src="https://assets.mixkit.co/videos/26773/26773-360.mp4" />

      <Routes>
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
        <Route path="/quiz" element={<ProtectedRoute><Quiz /></ProtectedRoute>} />
        <Route path="/leaderboard" element={<ProtectedRoute><Leaderboard /></ProtectedRoute>} />
        <Route path="/careers" element={<ProtectedRoute><CareerSuggestions /></ProtectedRoute>} />
        <Route path="/chat" element={<ProtectedRoute><CareerChat /></ProtectedRoute>} />
        <Route path="/resume" element={<ProtectedRoute><ResumeTips /></ProtectedRoute>} />
        <Route path="/tests" element={<ProtectedRoute><TestSelection /></ProtectedRoute>} />
        <Route path="/guidelines/:testId" element={<ProtectedRoute><Guidelines /></ProtectedRoute>} />
        <Route path="/test/:testId" element={<ProtectedRoute><ProcturedTest /></ProtectedRoute>} />
        <Route path="/domains" element={<ProtectedRoute><DomainDashboard /></ProtectedRoute>} />
        <Route path="/interview" element={<ProtectedRoute><MockInterview /></ProtectedRoute>} />

        <Route path="/admin/login" element={<AdminLogin />} />
        <Route path="/admin/dashboard" element={<AdminDashboard />} />

        <Route path="*" element={<Navigate to="/login" />} />
      </Routes>
    </BrowserRouter>
  )
}