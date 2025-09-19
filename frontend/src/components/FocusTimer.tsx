import { useState, useEffect, useRef } from 'react'
import { Play, Pause, RotateCcw, Zap, Volume2, VolumeX } from 'lucide-react'
import { Button } from './ui/Button'
import { Card, CardContent, CardHeader, CardTitle } from './ui/Card'
import { useTodoStore } from '../store/todo-store'
import { cn } from '../lib/utils'

type TimerType = 'pomodoro' | '52-17' | 'custom'

interface TimerConfig {
  work: number
  shortBreak: number
  longBreak: number
  cycles: number
}

const timerConfigs: Record<TimerType, TimerConfig> = {
  pomodoro: { work: 25, shortBreak: 5, longBreak: 15, cycles: 4 },
  '52-17': { work: 52, shortBreak: 17, longBreak: 30, cycles: 3 },
  custom: { work: 30, shortBreak: 10, longBreak: 20, cycles: 4 }
}

export function FocusTimer() {
  const [timerType, setTimerType] = useState<TimerType>('pomodoro')
  const [isRunning, setIsRunning] = useState(false)
  const [isBreak, setIsBreak] = useState(false)
  const [timeLeft, setTimeLeft] = useState(timerConfigs.pomodoro.work * 60)
  const [cyclesCompleted, setCyclesCompleted] = useState(0)
  const [selectedTodo, setSelectedTodo] = useState<string | null>(null)
  const [customHours, setCustomHours] = useState(0)
  const [customMinutes, setCustomMinutes] = useState(30)
  const [customSeconds, setCustomSeconds] = useState(0)
  const [soundEnabled, setSoundEnabled] = useState(true)
  const [showNotification, setShowNotification] = useState(false)
  const [notificationMessage, setNotificationMessage] = useState('')
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)
  const { todos, addFocusSession, preferences } = useTodoStore()

  const config = timerConfigs[timerType]
  const customDuration = customHours * 3600 + customMinutes * 60 + customSeconds
  const workTime = timerType === 'custom' ? customDuration / 60 : config.work
  const progress = ((workTime * 60 - timeLeft) / (workTime * 60)) * 100

  // Sound and notification functions
  const playNotificationSound = () => {
    if (soundEnabled && preferences.soundEnabled) {
      // Create a simple beep sound using Web Audio API
      const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)()
      const oscillator = audioContext.createOscillator()
      const gainNode = audioContext.createGain()
      
      oscillator.connect(gainNode)
      gainNode.connect(audioContext.destination)
      
      oscillator.frequency.setValueAtTime(800, audioContext.currentTime)
      gainNode.gain.setValueAtTime(0.3, audioContext.currentTime)
      gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.5)
      
      oscillator.start(audioContext.currentTime)
      oscillator.stop(audioContext.currentTime + 0.5)
    }
  }

  const showToastNotification = (message: string) => {
    setNotificationMessage(message)
    setShowNotification(true)
    setTimeout(() => setShowNotification(false), 3000)
  }

  const requestNotificationPermission = async () => {
    if ('Notification' in window && Notification.permission === 'default') {
      await Notification.requestPermission()
    }
  }

  const sendBrowserNotification = (message: string) => {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('Focus Timer', {
        body: message,
        icon: '/naver-favicon.ico'
      })
    }
  }

  // Update timer when type changes (only if not running)
  useEffect(() => {
    if (!isRunning) {
      const workTime = timerType === 'custom' ? customDuration / 60 : config.work
      setTimeLeft(workTime * 60)
      setIsBreak(false)
      setCyclesCompleted(0)
    }
  }, [timerType, customDuration])

  useEffect(() => {
    if (isRunning) {
      intervalRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev <= 1) {
            handleTimerComplete()
            return 0
          }
          return prev - 1
        })
      }, 1000)
    } else {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current)
      }
    }
  }, [isRunning])

  const handleTimerComplete = () => {
    setIsRunning(false)
    
    // Play sound and show notifications
    playNotificationSound()
    
    if (!isBreak) {
      setCyclesCompleted(prev => prev + 1)
      setIsBreak(true)
      setTimeLeft(config.shortBreak * 60)
      
      // Notifications for work session completion
      const message = `Focus session completed! Time for a ${config.shortBreak}-minute break.`
      showToastNotification(message)
      sendBrowserNotification(message)
      
      // Add focus session to store
      const workTime = timerType === 'custom' ? customDuration / 60 : config.work
      addFocusSession({
        type: timerType,
        duration: workTime,
        breakDuration: config.shortBreak,
        completed: true,
        todoId: selectedTodo || undefined
      })
    } else {
      setIsBreak(false)
      const workTime = timerType === 'custom' ? customDuration / 60 : config.work
      setTimeLeft(workTime * 60)
      
      // Notifications for break completion
      const message = `Break time is over! Ready to focus again?`
      showToastNotification(message)
      sendBrowserNotification(message)
    }
  }

  const startTimer = async () => {
    await requestNotificationPermission()
    setIsRunning(true)
  }

  const pauseTimer = () => {
    setIsRunning(false)
  }

  const resetTimer = () => {
    setIsRunning(false)
    setIsBreak(false)
    const workTime = timerType === 'custom' ? customDuration / 60 : config.work
    setTimeLeft(workTime * 60)
    setCyclesCompleted(0)
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = seconds % 60
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`
  }


  const getTimerColor = () => {
    if (isBreak) return 'text-green-500'
    if (timeLeft < 300) return 'text-red-500' // Less than 5 minutes
    return 'text-blue-500'
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Timer Controls */}
      <Card className="glass border-white/20">
        <CardHeader>
          <CardTitle className="flex items-center space-x-2 text-white">
            <Zap className="w-6 h-6" />
            <span>Focus Timer</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          {/* Timer Type Selection */}
          <div className="flex justify-center space-x-2 mb-6">
            {Object.keys(timerConfigs).map((type) => (
              <Button
                key={type}
                variant={timerType === type ? "default" : "outline"}
                onClick={() => {
                  setTimerType(type as TimerType)
                }}
                className={cn(
                  "capitalize",
                  timerType === type
                    ? "bg-white text-primary"
                    : "text-white border-white/30 hover:bg-white/20"
                )}
              >
                {type === '52-17' ? '52-17' : type}
              </Button>
            ))}
          </div>

          {/* Custom Duration Input */}
          {timerType === 'custom' && (
            <div className="mb-6">
              <label className="block text-white/80 text-sm font-medium mb-4 text-center">
                Custom Duration
              </label>
              <div className="flex justify-center space-x-4">
                <div className="flex flex-col items-center">
                  <label className="text-white/60 text-xs mb-1">Hours</label>
                  <input
                    type="number"
                    value={customHours}
                    onChange={(e) => setCustomHours(Math.max(0, Math.min(23, parseInt(e.target.value) || 0)))}
                    min="0"
                    max="23"
                    className="w-16 p-2 rounded-lg bg-white/10 border border-white/20 text-white text-center focus:outline-none focus:ring-2 focus:ring-white/30"
                  />
                </div>
                <div className="flex flex-col items-center">
                  <label className="text-white/60 text-xs mb-1">Minutes</label>
                  <input
                    type="number"
                    value={customMinutes}
                    onChange={(e) => setCustomMinutes(Math.max(0, Math.min(59, parseInt(e.target.value) || 0)))}
                    min="0"
                    max="59"
                    className="w-16 p-2 rounded-lg bg-white/10 border border-white/20 text-white text-center focus:outline-none focus:ring-2 focus:ring-white/30"
                  />
                </div>
                <div className="flex flex-col items-center">
                  <label className="text-white/60 text-xs mb-1">Seconds</label>
                  <input
                    type="number"
                    value={customSeconds}
                    onChange={(e) => setCustomSeconds(Math.max(0, Math.min(59, parseInt(e.target.value) || 0)))}
                    min="0"
                    max="59"
                    className="w-16 p-2 rounded-lg bg-white/10 border border-white/20 text-white text-center focus:outline-none focus:ring-2 focus:ring-white/30"
                  />
                </div>
              </div>
              <div className="mt-2 text-white/60 text-sm text-center">
                Total: {Math.floor(customDuration / 3600)}h {Math.floor((customDuration % 3600) / 60)}m {customDuration % 60}s
              </div>
            </div>
          )}

          {/* Main Timer Display */}
          <div className="text-center mb-8">
            <div className="relative inline-block">
              <div className="w-64 h-64 rounded-full border-8 border-white/20 flex items-center justify-center relative">
                <div
                  className="absolute inset-0 rounded-full border-8 border-blue-500 transition-all duration-1000"
                  style={{
                    clipPath: `polygon(50% 50%, 50% 0%, ${50 + 50 * Math.cos((progress * 3.6 - 90) * Math.PI / 180)}% ${50 + 50 * Math.sin((progress * 3.6 - 90) * Math.PI / 180)}%)`,
                    transform: 'rotate(-90deg)'
                  }}
                />
                <div className="text-center z-10">
                  <div className={cn("text-4xl font-bold mb-2", getTimerColor())}>
                    {formatTime(timeLeft)}
                  </div>
                  <div className="text-white/80 text-lg">
                    {isBreak ? 'Break Time' : 'Focus Time'}
                  </div>
                  <div className="text-white/60 text-sm">
                    Cycle {cyclesCompleted + 1} of {config.cycles}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Timer Controls */}
          <div className="flex justify-center space-x-4 mb-6">
            {!isRunning ? (
              <Button
                onClick={startTimer}
                className="bg-green-500 hover:bg-green-600 text-white px-8 py-3 text-lg"
              >
                <Play className="w-5 h-5 mr-2" />
                Start
              </Button>
            ) : (
              <Button
                onClick={pauseTimer}
                className="bg-yellow-500 hover:bg-yellow-600 text-white px-8 py-3 text-lg"
              >
                <Pause className="w-5 h-5 mr-2" />
                Pause
              </Button>
            )}
            <Button
              onClick={resetTimer}
              variant="outline"
              className="text-white border-white/30 hover:bg-white/20 px-8 py-3 text-lg"
            >
              <RotateCcw className="w-5 h-5 mr-2" />
              Reset
            </Button>
            <Button
              onClick={() => setSoundEnabled(!soundEnabled)}
              variant="outline"
              className={cn(
                "px-4 py-3 text-lg",
                soundEnabled 
                  ? "text-white border-white/30 hover:bg-white/20" 
                  : "text-white/60 border-white/20 hover:bg-white/10"
              )}
            >
              {soundEnabled ? <Volume2 className="w-5 h-5" /> : <VolumeX className="w-5 h-5" />}
            </Button>
          </div>

          {/* Todo Selection */}
          <div className="mb-6">
            <label className="block text-white/80 text-sm font-medium mb-2">
              Focus on a specific task (optional)
            </label>
            <select
              value={selectedTodo || ''}
              onChange={(e) => setSelectedTodo(e.target.value || null)}
              className="w-full p-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder-white/60 focus:outline-none focus:ring-2 focus:ring-white/30"
            >
              <option value="">Select a task to focus on</option>
              {todos.filter(t => !t.completed).map(todo => (
                <option key={todo.id} value={todo.id} className="text-gray-900">
                  {todo.title}
                </option>
              ))}
            </select>
          </div>
        </CardContent>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="glass border-white/20">
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-white">{cyclesCompleted}</div>
            <div className="text-white/80 text-sm">Cycles Completed</div>
          </CardContent>
        </Card>
        <Card className="glass border-white/20">
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-white">
              {Math.floor(cyclesCompleted * workTime / 60)}h {cyclesCompleted * workTime % 60}m
            </div>
            <div className="text-white/80 text-sm">Total Focus Time</div>
          </CardContent>
        </Card>
        <Card className="glass border-white/20">
          <CardContent className="p-4 text-center">
            <div className="text-2xl font-bold text-white">
              {isBreak ? 'Break' : 'Focus'}
            </div>
            <div className="text-white/80 text-sm">Current Mode</div>
          </CardContent>
        </Card>
      </div>

      {/* Toast Notification */}
      {showNotification && (
        <div className="fixed top-4 right-4 z-50 animate-slide-down">
          <Card className="glass border-white/20 shadow-2xl bg-green-500/90 backdrop-blur-sm">
            <CardContent className="p-4">
              <div className="flex items-center space-x-2 text-white">
                <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                <span className="font-medium">{notificationMessage}</span>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  )
}
