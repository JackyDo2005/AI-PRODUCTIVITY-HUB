import React from 'react'
import { Calendar, Timer, Bot, Settings, LogOut, User } from 'lucide-react'
import { Button } from './ui/Button'
import { cn } from '../lib/utils'

interface LayoutProps {
  children: React.ReactNode
  activeTab: 'calendar' | 'focus' | 'ai' | 'settings'
  onTabChange: (tab: 'calendar' | 'focus' | 'ai' | 'settings') => void
  user?: any
  onLogout?: () => void
}

const tabs = [
  { id: 'calendar', label: 'Calendar', icon: Calendar },
  { id: 'focus', label: 'Focus Timer', icon: Timer },
  { id: 'ai', label: 'AI Assistant', icon: Bot },
  { id: 'settings', label: 'Settings', icon: Settings },
] as const

export function Layout({ children, activeTab, onTabChange, user, onLogout }: LayoutProps) {
  return (
    <div className="min-h-screen hero-gradient relative">
      <div className="absolute inset-0 bg-black/20" />
      
      {/* Header */}
      <header className="relative z-10 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold text-white mb-2">
                AI Productivity Hub
              </h1>
              <p className="text-white/80 text-lg">
                Smart task management for students
              </p>
              {user && (
                <div className="flex items-center space-x-2 mt-2">
                  <User className="w-4 h-4 text-white/60" />
                  <span className="text-white/60 text-sm">Welcome, {user.name}</span>
                </div>
              )}
            </div>
            
            {/* User Actions */}
            <div className="flex items-center space-x-4">
              {onLogout && (
                <Button
                  onClick={onLogout}
                  variant="outline"
                  size="sm"
                  className="text-white bg-transparent border-white/30 hover:bg-white/20 hover:text-white transition-all duration-200 shadow-sm"
                >
                  <LogOut className="w-4 h-4 mr-2" />
                  Logout
                </Button>
              )}
              
              {/* Navigation Tabs */}
              <nav className="flex space-x-2 glass rounded-xl p-2 shadow-lg">
              {tabs.map((tab) => {
                const Icon = tab.icon
                return (
                  <Button
                    key={tab.id}
                    variant={activeTab === tab.id ? "outline" : "ghost"}
                    className={cn(
                      "flex items-center space-x-2 px-4 py-2 rounded-lg transition-all duration-200 hover:shadow-md",
                      activeTab === tab.id
                        ? "bg-white text-primary shadow-lg hover:shadow-xl hover:bg-white hover:text-primary"
                        : "bg-transparent text-white hover:bg-white/20"
                    )}
                    onClick={() => onTabChange(tab.id)}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="hidden sm:inline">{tab.label}</span>
                  </Button>
                )
              })}
              </nav>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 pb-8">
        <div className="max-w-7xl mx-auto px-6">
          {children}
        </div>
      </main>
    </div>
  )
}
