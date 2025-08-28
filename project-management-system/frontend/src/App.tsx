import { BrowserRouter as Router, Routes, Route, Navigate, useNavigate } from 'react-router-dom'
import { SignedIn, SignedOut, useAuth } from '@clerk/clerk-react'
import { useEffect } from 'react'
import { Toaster } from 'react-hot-toast'
import LandingPage from './pages/LandingPage'
import Projects from './pages/Projects'
import Layout from './components/Layout'

function AuthRedirect() {
  const { isSignedIn, isLoaded } = useAuth()
  const navigate = useNavigate()
  
  useEffect(() => {
    if (isLoaded && isSignedIn) {
      navigate('/projects')
    }
  }, [isSignedIn, isLoaded, navigate])
  
  return null
}

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-gray-50">
        <Toaster position="top-right" />
        <AuthRedirect />
        
        <SignedOut>
          <Routes>
            <Route path="/*" element={<LandingPage />} />
          </Routes>
        </SignedOut>

        <SignedIn>
          <Layout>
            <Routes>
              <Route path="/" element={<Navigate to="/projects" replace />} />
              <Route path="/projects" element={<Projects />} />
            </Routes>
          </Layout>
        </SignedIn>
      </div>
    </Router>
  )
}

export default App
