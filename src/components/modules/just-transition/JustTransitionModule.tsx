import React from 'react'
import { GraduationCap, Users, TrendingUp, AlertTriangle, CheckCircle2, Briefcase } from 'lucide-react'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, RadarChart, Radar, PolarGrid, PolarAngleAxis, PolarRadiusAxis } from 'recharts'
import ModuleHeader from '../../hub/ModuleHeader'
import { SKILLS_GAPS, WORKFORCE_METRICS, COLLEGE_PROGRAMMES } from '../../../data/hubModuleData'

const priorityConfig: Record<string, { color: string; bg: string }> = {
  critical: { color: 'text-red-400', bg: 'bg-red-500/20' },
  high: { color: 'text-orange-400', bg: 'bg-orange-500/20' },
  medium: { color: 'text-yellow-400', bg: 'bg-yellow-500/20' },
  low: { color: 'text-green-400', bg: 'bg-green-500/20' },
}

const WORKFORCE_CHART_DATA = WORKFORCE_METRICS.map(m => ({
  name: m.sector.split(' ')[0],
  current: m.currentJobs,
  projected: m.projectedJobs2030,
  retraining: m.retrainingNeeded,
}))

const SKILLS_RADAR_DATA = SKILLS_GAPS.map(g => ({
  subject: g.role.split(' ').slice(0, 2).join(' '),
  gap: g.gapPercent,
  supply: Math.round((g.currentSupply / g.projectedDemand) * 100),
}))

export default function JustTransitionModule() {
  const totalCurrentJobs = WORKFORCE_METRICS.reduce((s, m) => s + m.currentJobs, 0)
  const totalProjectedJobs = WORKFORCE_METRICS.reduce((s, m) => s + m.projectedJobs2030, 0)
  const totalRetraining = WORKFORCE_METRICS.reduce((s, m) => s + m.retrainingNeeded, 0)
  const criticalGaps = SKILLS_GAPS.filter(g => g.priority === 'critical').length
  const totalEnrollment = COLLEGE_PROGRAMMES.reduce((s, p) => s + p.enrollmentCurrent, 0)
  const totalTarget = COLLEGE_PROGRAMMES.reduce((s, p) => s + p.enrollmentTarget, 0)

  return (
    <div className="p-6">
      <ModuleHeader
        title="Just Transition & Workforce Intelligence"
        subtitle="Skills alignment, labour forecasting, and college curriculum mapping for the green economy"
        icon={<GraduationCap size={22} className="text-lime-400" />}
        accentColor="bg-lime-500/20"
      />

      {/* KPIs */}
      <div className="grid grid-cols-6 gap-3 mb-6">
        {[
          { label: 'Current Green Jobs', value: totalCurrentJobs.toLocaleString(), sub: 'NE Region', color: 'border-lime-500' },
          { label: 'Projected 2030', value: totalProjectedJobs.toLocaleString(), sub: `${Math.round(((totalProjectedJobs - totalCurrentJobs) / totalCurrentJobs) * 100)}% growth`, color: 'border-green-500' },
          { label: 'Retraining Needed', value: totalRetraining.toLocaleString(), sub: 'Workers to upskill', color: 'border-orange-500' },
          { label: 'Critical Gaps', value: criticalGaps.toString(), sub: 'Skills shortfalls', color: 'border-red-500' },
          { label: 'Enrolled / Target', value: `${totalEnrollment}/${totalTarget}`, sub: `${Math.round((totalEnrollment / totalTarget) * 100)}% capacity`, color: 'border-blue-500' },
          { label: 'Programmes', value: COLLEGE_PROGRAMMES.length.toString(), sub: 'Aligned to projects', color: 'border-purple-500' },
        ].map((kpi) => (
          <div key={kpi.label} className={`metric-card p-3 border-l-2 ${kpi.color}`}>
            <p className="text-white/40 text-[10px] font-medium uppercase tracking-wider">{kpi.label}</p>
            <p className="text-white text-lg font-bold mt-1">{kpi.value}</p>
            <p className="text-white/30 text-[10px] mt-1">{kpi.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-4 mb-6">
        {/* Workforce Growth Chart */}
        <div className="module-card rounded-xl p-5">
          <h3 className="text-white/70 text-sm font-semibold mb-4">Regional Workforce — Current vs Projected 2030</h3>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={WORKFORCE_CHART_DATA}>
              <XAxis dataKey="name" tick={{ fill: '#94A3B8', fontSize: 9 }} />
              <YAxis tick={{ fill: '#94A3B8', fontSize: 10 }} />
              <Tooltip contentStyle={{ background: '#1E293B', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '8px', color: '#fff', fontSize: '12px' }} />
              <Bar dataKey="current" fill="#84CC1640" name="Current Jobs" radius={[4, 4, 0, 0]} />
              <Bar dataKey="projected" fill="#84CC16" name="Projected 2030" radius={[4, 4, 0, 0]} />
              <Bar dataKey="retraining" fill="#F59E0B80" name="Retraining Needed" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Skills Gap Radar */}
        <div className="module-card rounded-xl p-5">
          <h3 className="text-white/70 text-sm font-semibold mb-4">Skills Gap Analysis by Role</h3>
          <ResponsiveContainer width="100%" height={240}>
            <RadarChart data={SKILLS_RADAR_DATA}>
              <PolarGrid stroke="rgba(255,255,255,0.1)" />
              <PolarAngleAxis dataKey="subject" tick={{ fill: '#94A3B8', fontSize: 8 }} />
              <PolarRadiusAxis tick={{ fill: '#94A3B8', fontSize: 9 }} domain={[0, 100]} />
              <Radar name="Gap %" dataKey="gap" stroke="#EF4444" fill="#EF444430" strokeWidth={2} />
              <Radar name="Supply %" dataKey="supply" stroke="#16A34A" fill="#16A34A30" strokeWidth={2} />
            </RadarChart>
          </ResponsiveContainer>
          <div className="flex items-center justify-center gap-6 mt-2 text-[10px]">
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-red-500" /> Gap %</span>
            <span className="flex items-center gap-1"><span className="w-2 h-2 rounded-full bg-green-500" /> Supply %</span>
          </div>
        </div>
      </div>

      {/* Skills Gap Table */}
      <div className="module-card rounded-xl p-5 mb-6">
        <h3 className="text-white/70 text-sm font-semibold mb-4">Detailed Skills Gap Register</h3>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/8">
              {['Sector', 'Role', 'Current Supply', 'Projected Demand', 'Gap', 'Priority', 'Aligned Courses', 'College'].map(h => (
                <th key={h} className="text-left text-white/40 text-xs font-medium py-2 px-2">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {SKILLS_GAPS.map((gap) => {
              const pConf = priorityConfig[gap.priority]
              return (
                <tr key={gap.id} className="border-b border-white/4 hover:bg-white/3 transition-colors">
                  <td className="py-3 px-2 text-white/60 text-xs">{gap.sector}</td>
                  <td className="py-3 px-2 text-white font-medium text-xs">{gap.role}</td>
                  <td className="py-3 px-2 text-white/60 font-mono text-xs">{gap.currentSupply}</td>
                  <td className="py-3 px-2 text-white/60 font-mono text-xs">{gap.projectedDemand}</td>
                  <td className="py-3 px-2">
                    <div className="flex items-center gap-2">
                      <div className="w-14 h-1.5 bg-white/10 rounded-full overflow-hidden">
                        <div className="h-full rounded-full bg-red-500" style={{ width: `${gap.gapPercent}%` }} />
                      </div>
                      <span className="text-red-400 font-mono text-xs font-bold">{gap.gapPercent}%</span>
                    </div>
                  </td>
                  <td className="py-3 px-2">
                    <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${pConf.bg} ${pConf.color}`}>
                      {gap.priority.toUpperCase()}
                    </span>
                  </td>
                  <td className="py-3 px-2">
                    <div className="flex flex-wrap gap-1">
                      {gap.alignedCourses.map(c => (
                        <span key={c} className="text-[8px] bg-lime-500/15 text-lime-400/70 px-1 py-0.5 rounded">{c}</span>
                      ))}
                    </div>
                  </td>
                  <td className="py-3 px-2 text-white/50 text-xs">{gap.college}</td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>

      {/* Workforce Metrics Table */}
      <div className="module-card rounded-xl p-5 mb-6">
        <h3 className="text-white/70 text-sm font-semibold mb-4">Sector Workforce Metrics</h3>
        <div className="grid grid-cols-6 gap-3">
          {WORKFORCE_METRICS.map((metric) => (
            <div key={metric.sector} className="p-3 rounded-lg bg-white/3 border border-white/5">
              <p className="text-white text-xs font-semibold mb-3">{metric.sector}</p>
              <div className="space-y-2 text-[10px]">
                <div className="flex justify-between">
                  <span className="text-white/40">Current</span>
                  <span className="text-white/70 font-mono">{metric.currentJobs.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/40">2030</span>
                  <span className="text-green-400 font-mono font-bold">{metric.projectedJobs2030.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/40">Retrain</span>
                  <span className="text-orange-400 font-mono">{metric.retrainingNeeded.toLocaleString()}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/40">Avg Salary</span>
                  <span className="text-white/60 font-mono">{metric.averageSalary}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-white/40">Green Premium</span>
                  <span className="text-lime-400 font-mono font-bold">{metric.greenPremium}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* College Programmes */}
      <div className="module-card rounded-xl p-5 mb-6">
        <h3 className="text-white/70 text-sm font-semibold mb-4">Clean Energy Technical Excellence — College Programmes</h3>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/8">
              {['College', 'Programme', 'Sector', 'Enrolled', 'Target', 'Capacity', 'Completion', 'Employment', 'Aligned Projects'].map(h => (
                <th key={h} className="text-left text-white/40 text-xs font-medium py-2 px-2">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {COLLEGE_PROGRAMMES.map((prog) => (
              <tr key={prog.id} className="border-b border-white/4 hover:bg-white/3 transition-colors">
                <td className="py-3 px-2 text-white/50 text-xs">{prog.college}</td>
                <td className="py-3 px-2 text-white font-medium text-xs">{prog.programme}</td>
                <td className="py-3 px-2 text-white/60 text-xs">{prog.sector}</td>
                <td className="py-3 px-2 text-white/60 font-mono text-xs">{prog.enrollmentCurrent}</td>
                <td className="py-3 px-2 text-white/60 font-mono text-xs">{prog.enrollmentTarget}</td>
                <td className="py-3 px-2">
                  <div className="flex items-center gap-2">
                    <div className="w-12 h-1.5 bg-white/10 rounded-full overflow-hidden">
                      <div className="h-full rounded-full bg-lime-500" style={{ width: `${(prog.enrollmentCurrent / prog.enrollmentTarget) * 100}%` }} />
                    </div>
                    <span className="text-white/50 font-mono text-[10px]">{Math.round((prog.enrollmentCurrent / prog.enrollmentTarget) * 100)}%</span>
                  </div>
                </td>
                <td className="py-3 px-2 text-green-400 font-mono text-xs">{prog.completionRate}%</td>
                <td className="py-3 px-2 text-blue-400 font-mono text-xs">{prog.employmentRate}%</td>
                <td className="py-3 px-2">
                  <div className="flex flex-wrap gap-1">
                    {prog.alignedProjects.map(p => (
                      <span key={p} className="text-[8px] bg-lime-500/15 text-lime-400/70 px-1 py-0.5 rounded">{p}</span>
                    ))}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Just Transition Framework */}
      <div className="module-card rounded-xl p-4">
        <h4 className="text-white/50 text-xs font-semibold uppercase tracking-wider mb-3">Just Transition Framework</h4>
        <div className="grid grid-cols-3 gap-4 text-[10px]">
          <div className="p-2 bg-lime-500/10 rounded-lg">
            <p className="text-lime-400/80 font-medium mb-1">Skills Pipeline</p>
            <p className="text-white/40 leading-relaxed">
              Maps regional clean energy project pipeline (Byers Gill, Dogger Bank, NZT CCUS)
              to the skills curriculum of Clean Energy Technical Excellence Colleges.
            </p>
          </div>
          <div className="p-2 bg-lime-500/10 rounded-lg">
            <p className="text-lime-400/80 font-medium mb-1">Labour Forecasting</p>
            <p className="text-white/40 leading-relaxed">
              Generates labour requirement forecasts aligned to project delivery schedules,
              supporting regional upskilling and protecting local jobs during transition.
            </p>
          </div>
          <div className="p-2 bg-lime-500/10 rounded-lg">
            <p className="text-lime-400/80 font-medium mb-1">Green Premium</p>
            <p className="text-white/40 leading-relaxed">
              Tracks the wage premium for green skills (+10-25% across sectors),
              demonstrating economic opportunity from the clean energy transition.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
