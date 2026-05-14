import React, { useState } from 'react'
import HubSidebar from './components/hub/HubSidebar'
import OnboardingWizard from './components/onboarding/OnboardingWizard'
import RegionalDashboard from './components/dashboard/RegionalDashboard'
import BankabilityModule from './components/modules/bankability/BankabilityModule'
import GridModule from './components/modules/grid/GridModule'
import SupplyChainModule from './components/modules/supplychain/SupplyChainModule'
import PolicyModule from './components/modules/policy/PolicyModule'
import ApiFabricModule from './components/modules/api-fabric/ApiFabricModule'
import CrossModuleIntelligence from './components/intelligence/CrossModuleIntelligence'
import TelemetryModule from './components/modules/telemetry/TelemetryModule'
import ClimateIntelligenceModule from './components/modules/climate-intelligence/ClimateIntelligenceModule'
import DigitalTwinModule from './components/modules/digital-twin/DigitalTwinModule'
import NEYPEDModule from './components/modules/neyped/NEYPEDModule'
import HydrogenDLTModule from './components/modules/hydrogen-dlt/HydrogenDLTModule'
import JustTransitionModule from './components/modules/just-transition/JustTransitionModule'
import { ModuleId } from './types'

export default function App() {
  const [activeModule, setActiveModule] = useState<ModuleId>('dashboard')
  const [showOnboarding, setShowOnboarding] = useState(false)

  function renderModule() {
    switch (activeModule) {
      case 'dashboard':
        return <RegionalDashboard onNavigate={setActiveModule} onOpenOnboarding={() => setShowOnboarding(true)} />
      case 'telemetry':
        return <TelemetryModule />
      case 'climate-intelligence':
        return <ClimateIntelligenceModule />
      case 'digital-twin':
        return <DigitalTwinModule />
      case 'bankability':
        return <BankabilityModule />
      case 'grid':
        return <GridModule />
      case 'neyped':
        return <NEYPEDModule />
      case 'hydrogen-dlt':
        return <HydrogenDLTModule />
      case 'supplychain':
        return <SupplyChainModule />
      case 'policy':
        return <PolicyModule />
      case 'just-transition':
        return <JustTransitionModule />
      case 'api-fabric':
        return <ApiFabricModule />
      case 'intelligence':
        return <CrossModuleIntelligence onNavigate={setActiveModule} />
      default:
        return null
    }
  }

  return (
    <div className="flex min-h-screen bg-hub-navy">
      <HubSidebar activeModule={activeModule} onNavigate={setActiveModule} />
      <main className="ml-64 flex-1 min-h-screen overflow-y-auto">
        {renderModule()}
      </main>
      {showOnboarding && (
        <OnboardingWizard
          onClose={() => setShowOnboarding(false)}
          onNavigateToModule={(mod) => { setActiveModule(mod); setShowOnboarding(false) }}
        />
      )}
    </div>
  )
}
