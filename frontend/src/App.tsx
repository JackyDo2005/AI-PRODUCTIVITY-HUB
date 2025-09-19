import { useState, useEffect } from 'react'
import { Layout } from './components/Layout'
import { CalendarView } from './components/CalendarView'
import { FocusTimer } from './components/FocusTimer'
import { AIAssistant } from './components/AIAssistant'
import { Settings } from './components/Settings'
import { AuthModal } from './components/AuthModal'
import { HeroBackground } from './components/HeroBackground'
import { useTodoStore } from './store/todo-store'
import { apiService } from './lib/api'
import { Button } from './components/ui/Button'
import { Sparkles, Zap, Target, Brain } from 'lucide-react'
import './App.css'
import { ToastProvider } from './components/ui/Toast'

type Tab = 'calendar' | 'focus' | 'ai' | 'settings'

function App() {
  const [activeTab, setActiveTab] = useState<Tab>('calendar')
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false)
  const [user, setUser] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [showPreviewPassword, setShowPreviewPassword] = useState(false)
  const { syncAllData } = useTodoStore()

  // Check for existing auth token on app load
  useEffect(() => {
    const token = localStorage.getItem('auth_token')
    const userData = localStorage.getItem('user_data')
    
    if (token && userData) {
      setUser(JSON.parse(userData))
      loadUserData()
    } else {
      setIsLoading(false)
    }
  }, [])

  const loadUserData = async () => {
    try {
      const [todosResponse, sessionsResponse] = await Promise.all([
        apiService.getTodos(),
        apiService.getFocusSessions()
      ])
      
      // Update store with data from API
      syncAllData((todosResponse as any).todos, (sessionsResponse as any).sessions, {
        theme: 'auto',
        defaultFocusDuration: 25,
        defaultBreakDuration: 5,
        notifications: true,
        soundEnabled: true,
        aiAssistantEnabled: true,
      })
    } catch (error) {
      console.error('Failed to load user data:', error)
    } finally {
      setIsLoading(false)
    }
  }

  const handleAuthSuccess = async (userData: any, token: string) => {
    setUser(userData)
    localStorage.setItem('auth_token', token)
    localStorage.setItem('user_data', JSON.stringify(userData))
    await loadUserData()
  }

  const handleLogout = () => {
    setUser(null)
    localStorage.removeItem('auth_token')
    localStorage.removeItem('user_data')
    // Clear store data
    useTodoStore.getState().todos = []
    useTodoStore.getState().focusSessions = []
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'calendar':
        return <CalendarView />
      case 'focus':
        return <FocusTimer />
      case 'ai':
        return <AIAssistant />
      case 'settings':
        return <Settings />
      default:
        return <CalendarView />
    }
  }

  if (isLoading) {
    return (
      <div className="hero-gradient min-h-screen flex items-center justify-center relative">
        <HeroBackground />
        <div className="relative z-10 text-center">
          <div className="inline-flex items-center space-x-2 mb-4">
            <div className="w-8 h-8 border-4 border-white/30 border-t-white rounded-full animate-spin"></div>
            <span className="text-white text-xl font-medium">Loading your productivity hub</span>
          </div>
          <div className="loading-dots text-white/60"></div>
        </div>
      </div>
    )
  }

  if (!user) {
    return (
      <div className="hero-gradient min-h-screen relative overflow-hidden">
        <HeroBackground />
        
        {/* Main content */}
        <div className="relative z-10 min-h-screen flex items-center justify-center px-4">
          <div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-12 items-center h-screen">
            {/* Left side - Hero content */}
            <div className="text-center lg:text-left space-y-8 fade-in">
              <div className="space-y-4">
                <div className="inline-flex items-center space-x-2 bg-white/10 backdrop-blur-sm rounded-full px-4 py-2 border border-white/20">
                  <Sparkles className="w-4 h-4 text-yellow-300" />
                  <span className="text-white/90 text-sm font-medium">AI-Powered Productivity</span>
                </div>
                
                <h1 className="text-5xl lg:text-7xl font-bold text-white leading-tight">
                  <span className="text-white">AI Productivity</span>
                  <br />
                  <span className="text-white">Hub</span>
                </h1>
                
                <p className="text-xl lg:text-2xl text-white/80 leading-relaxed max-w-2xl">
                  Transform your productivity with AI-powered task management, 
                  smart scheduling, and intelligent insights designed for students.
                </p>
              </div>

              {/* Feature highlights */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 my-8">
                <div className="glass-card rounded-xl p-4 text-center group transition-transform">
                  <Target className="w-8 h-8 text-blue-300 mx-auto mb-2" />
                  <h3 className="text-white font-semibold mb-1">Smart Tasks</h3>
                  <p className="text-white/70 text-sm">AI-powered task extraction and prioritization</p>
                </div>
                <div className="glass-card rounded-xl p-4 text-center group transition-transform">
                  <Zap className="w-8 h-8 text-purple-300 mx-auto mb-2" />
                  <h3 className="text-white font-semibold mb-1">Focus Mode</h3>
                  <p className="text-white/70 text-sm">Pomodoro timer with smart break suggestions</p>
                </div>
                <div className="glass-card rounded-xl p-4 text-center group transition-transform">
                  <Brain className="w-8 h-8 text-pink-300 mx-auto mb-2" />
                  <h3 className="text-white font-semibold mb-1">AI Assistant</h3>
                  <p className="text-white/70 text-sm">Personal productivity coach and advisor</p>
                </div>
              </div>

            </div>

            {/* Right side - Auth modal preview */}
            <div className="flex justify-center lg:justify-end fade-in-delay-1">
              <div className="glass rounded-3xl p-8 max-w-md w-full border border-white/20 shadow-glass">
                <div className="text-center mb-6">
                  <h2 className="text-2xl font-bold text-white mb-2">Welcome Back</h2>
                  <p className="text-white/70">Sign in to access your dashboard</p>
                </div>
                
                <div className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm text-white/80">Email</label>
                    <div className="relative">
                      <div className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-white/60">
                          <svg className="w-4 h-4" fill="lightblue" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 12a4 4 0 10-8 0 4 4 0 008 0zm0 0v1.5a2.5 2.5 0 005 0V12a9 9 0 10-9 9m4.5-1.206a8.959 8.959 0 01-4.5 1.207" />
                        </svg>
                      </div>
                      <input
                        type="email"
                        placeholder="Enter your email"
                        className="w-full pl-10 pr-4 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-white/30 transition-all"
                      />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm text-white/80">Password</label>
                    <div className="relative">
                      <div className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-white/60">
                        <svg className="w-4 h-4" fill="lightblue" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                        </svg>
                      </div>
                      <input
                        type={showPreviewPassword ? 'text' : 'password'}
                        placeholder="Enter your password"
                        className="w-full pl-10 pr-12 py-3 rounded-xl bg-white/10 border border-white/20 text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-white/30 transition-all"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPreviewPassword(!showPreviewPassword)}
                        className="absolute right-3 top-1/2 transform -translate-y-1/2 text-white/60 hover:text-white"
                      >
                        <svg className="w-4 h-4" fill="lightblue" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        </svg>
                      </button>
                    </div>
                  </div>
                  
                  <Button
            onClick={() => setIsAuthModalOpen(true)}
                    className="w-full bg-white text-primary hover:bg-white/90 py-3 rounded-xl font-semibold btn-hover"
                  >
                    Sign In
                  </Button>
                  
                  <div className="text-center">
                    <button 
                      onClick={() => setIsAuthModalOpen(true)}
                      className="text-white/80 hover:text-white text-sm"
                    >
                      Don't have an account? Sign up
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <AuthModal
          isOpen={isAuthModalOpen}
          onClose={() => setIsAuthModalOpen(false)}
          onAuthSuccess={handleAuthSuccess}
        />
      </div>
    )
  }

  return (
    <ToastProvider>
      <Layout 
        activeTab={activeTab} 
        onTabChange={setActiveTab}
        user={user}
        onLogout={handleLogout}
      >
        {renderContent()}
      </Layout>
      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onAuthSuccess={handleAuthSuccess}
      />
    </ToastProvider>
  )
}

export default App