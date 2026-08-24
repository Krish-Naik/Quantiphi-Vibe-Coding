import DashboardMetrics from './components/DashboardMetrics'
import SubscriptionForm from './components/SubscriptionForm'
import SubscriptionGrid from './components/SubscriptionGrid'

function App() {
  return (
    <div className="min-h-screen bg-[conic-gradient(at_top_right,_var(--tw-gradient-stops))] from-slate-100 via-indigo-50/50 to-slate-100 py-12 px-4 sm:px-6 lg:px-8 font-sans">
      <div className="max-w-6xl mx-auto">
        <header className="mb-10 text-center">
          <h1 className="text-4xl md:text-5xl font-black text-slate-800 tracking-tight mb-4">
            Subscription <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-500 to-emerald-500">Tracker</span>
          </h1>
          <p className="text-lg text-slate-500 max-w-2xl mx-auto">
            Manage your recurring SaaS and streaming costs, monitor your monthly burn rate, and never miss a renewal again.
          </p>
        </header>

        <DashboardMetrics />
        <SubscriptionForm />
        
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-slate-800">Active Subscriptions</h2>
          <p className="text-slate-500">Manage and pause your recurring expenses.</p>
        </div>
        <SubscriptionGrid />
      </div>
    </div>
  )
}

export default App
