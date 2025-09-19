import { Settings as SettingsIcon, Bell, Volume2, Bot } from 'lucide-react'
import { Button } from './ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from './ui/Card'
import { useTodoStore } from '../store/todo-store'
import { cn } from '../lib/utils'

export function Settings() {
  const { preferences, updatePreferences } = useTodoStore()

  return (
    <div className="max-w-2xl mx-auto">
      <Card className="glass border-white/20">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2 text-white">
            <SettingsIcon className="w-6 h-6" />
            <span>Settings</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">

          {/* Focus Timer Settings */}
          <div>
            <h3 className="text-lg font-semibold text-white mb-3">Focus Timer</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-white/80">Default Focus Duration (minutes)</span>
                <input
                  type="number"
                  value={preferences.defaultFocusDuration}
                  onChange={(e) => updatePreferences({ 
                    defaultFocusDuration: parseInt(e.target.value) || 25 
                  })}
                  className="w-20 p-2 rounded bg-white/10 border border-white/20 text-white text-center"
                  min="1"
                  max="120"
                />
              </div>
              <div className="flex items-center justify-between">
                <span className="text-white/80">Default Break Duration (minutes)</span>
                <input
                  type="number"
                  value={preferences.defaultBreakDuration}
                  onChange={(e) => updatePreferences({ 
                    defaultBreakDuration: parseInt(e.target.value) || 5 
                  })}
                  className="w-20 p-2 rounded bg-white/10 border border-white/20 text-white text-center"
                  min="1"
                  max="60"
                />
              </div>
            </div>
          </div>

          {/* Notification Settings */}
          <div>
            <h3 className="text-lg font-semibold text-white mb-3">Notifications</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Bell className="w-4 h-4 text-white/80" />
                  <span className="text-white/80">Enable Notifications</span>
                </div>
                <Button
                  variant={preferences.notifications ? "default" : "outline"}
                  size="sm"
                  onClick={() => updatePreferences({ 
                    notifications: !preferences.notifications 
                  })}
                  className={cn(
                    preferences.notifications
                      ? "bg-white text-primary"
                      : "text-white border-white/30 hover:bg-white/20"
                  )}
                >
                  {preferences.notifications ? 'On' : 'Off'}
                </Button>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Volume2 className="w-4 h-4 text-white/80" />
                  <span className="text-white/80">Sound Effects</span>
                </div>
                <Button
                  variant={preferences.soundEnabled ? "default" : "outline"}
                  size="sm"
                  onClick={() => updatePreferences({ 
                    soundEnabled: !preferences.soundEnabled 
                  })}
                  className={cn(
                    preferences.soundEnabled
                      ? "bg-white text-primary"
                      : "text-white border-white/30 hover:bg-white/20"
                  )}
                >
                  {preferences.soundEnabled ? 'On' : 'Off'}
                </Button>
              </div>
            </div>
          </div>

          {/* AI Settings */}
          <div>
            <h3 className="text-lg font-semibold text-white mb-3">AI Assistant</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Bot className="w-4 h-4 text-white/80" />
                  <span className="text-white/80">Enable AI Assistant</span>
                </div>
                <Button
                  variant={preferences.aiAssistantEnabled ? "default" : "outline"}
                  size="sm"
                  onClick={() => updatePreferences({ 
                    aiAssistantEnabled: !preferences.aiAssistantEnabled 
                  })}
                  className={cn(
                    preferences.aiAssistantEnabled
                      ? "bg-white text-primary"
                      : "text-white border-white/30 hover:bg-white/20"
                  )}
                >
                  {preferences.aiAssistantEnabled ? 'On' : 'Off'}
                </Button>
              </div>
            </div>
          </div>

          {/* App Info */}
          <div className="pt-4 border-t border-white/20">
            <div className="text-center text-white/60 text-sm">
              <p>AI Productivity Hub v1.0.0</p>
              <p>Built for NAVER Vietnam AI Hackathon</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
