import { useState } from 'react'
import { Wallet, BookOpen, Dumbbell, Utensils, BookText, BarChart3 } from 'lucide-react'
import clsx from 'clsx'
import './App.css'

// Placeholder components for sections
import FinanceHome from './components/Finance/FinanceHome'
import StudyHome from './components/Study/StudyHome'
import ActivityHome from './components/Activity/ActivityHome'
import FoodHome from './components/Food/FoodHome'
import JournalHome from './components/Journal/JournalHome'
import SummaryHome from './components/Summary/SummaryHome'

function App() {
  const [activeTab, setActiveTab] = useState('finanzas')

  const tabs = [
    { id: 'finanzas', icon: Wallet },
    { id: 'estudio', icon: BookOpen },
    { id: 'actividad', icon: Dumbbell },
    { id: 'alimentacion', icon: Utensils },
    { id: 'diario', icon: BookText },
    { id: 'resumen', icon: BarChart3 },
  ]

  return (
    <div className="mx-auto max-w-[390px] min-h-screen bg-background relative overflow-hidden flex flex-col font-sans">
      
      {/* Main Content Area */}
      <main className="flex-1 overflow-y-auto hide-scrollbar pb-24 relative">
        {activeTab === 'finanzas' && <FinanceHome />}
        {activeTab === 'estudio' && <StudyHome />}
        {activeTab === 'actividad' && <ActivityHome />}
        {activeTab === 'alimentacion' && <FoodHome />}
        {activeTab === 'diario' && <JournalHome />}
        {activeTab === 'resumen' && <SummaryHome />}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 w-full max-w-[390px] bg-surface-container-lowest shadow-[0px_-4px_20px_rgba(31,41,55,0.04)] rounded-t-3xl pb-safe">
        <div className="flex justify-between items-center px-6 py-4">
          {tabs.map((tab) => {
            const Icon = tab.icon
            const isActive = activeTab === tab.id
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className="relative flex flex-col items-center justify-center w-12 h-12 rounded-full transition-all duration-200"
                aria-label={`Ir a ${tab.id}`}
              >
                <Icon 
                  strokeWidth={isActive ? 2 : 1.5}
                  className={clsx(
                    "relative z-10 transition-colors duration-200 w-6 h-6",
                    isActive ? "text-secondary" : "text-outline"
                  )} 
                />
              </button>
            )
          })}
        </div>
      </nav>

    </div>
  )
}

export default App
