import React from 'react'

interface ModuleHeaderProps {
  title: string
  subtitle: string
  icon: React.ReactNode
  accentColor: string
  statusLabel?: string
  statusColor?: string
}

export default function ModuleHeader({ title, subtitle, icon, accentColor, statusLabel = 'LIVE', statusColor = 'bg-green-500' }: ModuleHeaderProps) {
  return (
    <div className="flex items-center justify-between mb-6">
      <div className="flex items-center gap-4">
        <div className={`w-11 h-11 rounded-xl ${accentColor} flex items-center justify-center`}>
          {icon}
        </div>
        <div>
          <h1 className="text-xl font-bold text-white">{title}</h1>
          <p className="text-white/40 text-sm">{subtitle}</p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <span className={`w-2 h-2 rounded-full ${statusColor} pulse-dot`} />
        <span className="text-white/50 text-xs font-mono">{statusLabel}</span>
        <span className="text-white/20 text-xs font-mono ml-2">13 Apr 2026 15:32</span>
      </div>
    </div>
  )
}
