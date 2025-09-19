import { Calendar, Clock, Grid3X3 } from 'lucide-react'
import { Button } from './ui/Button'
import { cn } from '../lib/utils'

type ViewMode = 'days' | 'weeks' | 'months'

interface CalendarTabsProps {
  activeView: ViewMode
  onViewChange: (view: ViewMode) => void
}

export function CalendarTabs({ activeView, onViewChange }: CalendarTabsProps) {
  const views = [
    { id: 'days', label: 'Days', icon: Calendar },
    { id: 'weeks', label: 'Weeks', icon: Clock },
    { id: 'months', label: 'Months', icon: Grid3X3 },
  ] as const

  return (
    <div className="flex space-x-2 glass rounded-xl p-2">
      {views.map((view) => {
        const Icon = view.icon
        return (
          <Button
            key={view.id}
            variant={activeView === view.id ? "default" : "ghost"}
            onClick={() => onViewChange(view.id)}
            className={cn(
              "flex items-center space-x-2 px-4 py-2 rounded-lg transition-all duration-200",
              activeView === view.id
                ? "bg-white text-primary shadow-lg"
                : "text-white hover:bg-white/20"
            )}
          >
            <Icon className="w-4 h-4" />
            <span>{view.label}</span>
          </Button>
        )
      })}
    </div>
  )
}
