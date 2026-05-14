import React, { useState } from 'react'
import { ChevronLeft, ChevronRight, CheckCircle2, Play } from 'lucide-react'
import { ProjectInputs, BankabilityProject } from '../../../../lib/bankability/types'
import { getBlankInputs } from '../../../../lib/bankability/defaults'
import { runFinancialModel } from '../../../../lib/bankability/calculations/npv'
import { calculateBankabilityScore } from '../../../../lib/bankability/calculations/bankabilityScore'
import { runSensitivityAnalysis } from '../../../../lib/bankability/calculations/sensitivity'
import StepFundamentals from '../steps/StepFundamentals'
import StepCosts from '../steps/StepCosts'
import StepRevenue from '../steps/StepRevenue'
import StepFinancial from '../steps/StepFinancial'

const STEP_LABELS = ['Fundamentals', 'Costs', 'Revenue & Policy', 'Financial']

interface Props {
  onComplete: (project: BankabilityProject) => void
  onCancel: () => void
}

export default function NewProjectWizard({ onComplete, onCancel }: Props) {
  const [step, setStep] = useState(0)
  const [inputs, setInputs] = useState<ProjectInputs>(getBlankInputs())

  const setFundamentals = (patch: Partial<ProjectInputs['fundamentals']>) =>
    setInputs((p) => ({ ...p, fundamentals: { ...p.fundamentals, ...patch } }))
  const setCosts = (patch: Partial<ProjectInputs['costs']>) =>
    setInputs((p) => ({ ...p, costs: { ...p.costs, ...patch } }))
  const setRevenue = (patch: Partial<ProjectInputs['revenue']>) =>
    setInputs((p) => ({ ...p, revenue: { ...p.revenue, ...patch } }))
  const setFinancial = (patch: Partial<ProjectInputs['financial']>) =>
    setInputs((p) => ({ ...p, financial: { ...p.financial, ...patch } }))

  const canAdvance = () => {
    if (step === 0) return !!inputs.fundamentals.name && inputs.fundamentals.capacity > 0
    if (step === 1) return inputs.costs.capexTotal > 0
    return true
  }

  const runModel = () => {
    const modelResult = runFinancialModel(inputs)
    const bankabilityScore = calculateBankabilityScore(inputs, modelResult)
    const sensitivityResult = runSensitivityAnalysis(inputs)
    const now = new Date().toISOString()
    const project: BankabilityProject = {
      id: `proj-${Date.now()}`,
      status: 'Complete',
      createdAt: now,
      updatedAt: now,
      inputs,
      modelResult,
      bankabilityScore,
      sensitivityResult,
    }
    onComplete(project)
  }

  return (
    <div className="module-card rounded-xl p-6">
      {/* Progress */}
      <div className="flex items-center gap-1 mb-6">
        {STEP_LABELS.map((label, i) => (
          <React.Fragment key={label}>
            <div className={`flex items-center gap-2 ${i <= step ? 'text-green-400' : 'text-white/25'}`}>
              <div className={`w-7 h-7 rounded-full flex items-center justify-center text-[11px] font-bold border-2 ${
                i < step ? 'bg-green-500/25 border-green-500/50' :
                i === step ? 'bg-green-500/10 border-green-500/50' :
                'border-white/10'
              }`}>
                {i < step ? <CheckCircle2 size={14} /> : i + 1}
              </div>
              <span className="text-xs font-semibold">{label}</span>
            </div>
            {i < STEP_LABELS.length - 1 && (
              <div className={`flex-1 h-px mx-1 ${i < step ? 'bg-green-500/50' : 'bg-white/10'}`} />
            )}
          </React.Fragment>
        ))}
      </div>

      {/* Active step */}
      {step === 0 && <StepFundamentals inputs={inputs} onUpdate={setFundamentals} />}
      {step === 1 && <StepCosts inputs={inputs} onUpdate={setCosts} onApplyDefaults={setInputs} />}
      {step === 2 && <StepRevenue inputs={inputs} onUpdate={setRevenue} />}
      {step === 3 && <StepFinancial inputs={inputs} onUpdate={setFinancial} />}

      {/* Footer */}
      <div className="flex items-center justify-between mt-6 pt-5 border-t border-white/8">
        <button onClick={() => step > 0 ? setStep(step - 1) : onCancel()}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-white/60 hover:text-white hover:bg-white/5 transition text-sm font-medium">
          <ChevronLeft size={15} /> {step === 0 ? 'Cancel' : 'Back'}
        </button>

        {step < STEP_LABELS.length - 1 ? (
          <button onClick={() => canAdvance() && setStep(step + 1)}
            disabled={!canAdvance()}
            className={`flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-semibold transition ${
              canAdvance() ? 'bg-green-500/20 text-green-400 border border-green-500/30 hover:bg-green-500/30' : 'bg-white/5 text-white/20 border border-white/5'
            }`}>
            Next: {STEP_LABELS[step + 1]} <ChevronRight size={15} />
          </button>
        ) : (
          <button onClick={runModel}
            className="flex items-center gap-2 px-5 py-2 rounded-lg text-sm font-semibold bg-green-500/25 text-green-400 border border-green-500/40 hover:bg-green-500/35 transition glow-green">
            <Play size={14} /> Run Financial Model
          </button>
        )}
      </div>
    </div>
  )
}
