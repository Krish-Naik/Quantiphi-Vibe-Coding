import { useQuery } from '@tanstack/react-query'
import { fetchMetrics } from '../lib/api'
import { Activity, AlertTriangle } from 'lucide-react'
import clsx from 'clsx'

export default function DashboardMetrics() {
  const { data, isLoading, isError } = useQuery({
    queryKey: ['metrics'],
    queryFn: fetchMetrics,
  })

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8 animate-pulse">
        <div className="h-32 bg-slate-200 rounded-2xl"></div>
        <div className="h-32 bg-slate-200 rounded-2xl"></div>
      </div>
    )
  }

  if (isError) return null;

  const { monthlyBurnMinorUnits, upcomingRenewalsCount } = data || { monthlyBurnMinorUnits: 0, upcomingRenewalsCount: 0 }
  const monthlyBurn = (monthlyBurnMinorUnits / 100).toLocaleString('en-IN', { style: 'currency', currency: 'INR' })

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
      <div className="relative overflow-hidden bg-white/70 backdrop-blur-xl border border-white/50 shadow-xl rounded-3xl p-6 transition-transform hover:-translate-y-1 duration-300">
        <div className="absolute top-0 right-0 p-4 opacity-10">
          <Activity size={80} />
        </div>
        <div className="flex items-center gap-3 mb-4 text-indigo-600">
          <div className="p-3 bg-indigo-100 rounded-xl">
            <Activity size={24} />
          </div>
          <h2 className="text-lg font-semibold tracking-tight">Total Monthly Burn</h2>
        </div>
        <div className="text-4xl font-black text-slate-800 tracking-tighter">
          {monthlyBurn}
        </div>
        <div className="mt-2 text-sm text-slate-500 font-medium">Across active subscriptions</div>
      </div>

      <div className={clsx(
        "relative overflow-hidden bg-white/70 backdrop-blur-xl border border-white/50 shadow-xl rounded-3xl p-6 transition-transform hover:-translate-y-1 duration-300",
        upcomingRenewalsCount > 0 ? "ring-2 ring-amber-400 ring-offset-2" : ""
      )}>
        <div className="absolute top-0 right-0 p-4 opacity-10">
          <AlertTriangle size={80} />
        </div>
        <div className="flex items-center gap-3 mb-4 text-amber-600">
          <div className="p-3 bg-amber-100 rounded-xl">
            <AlertTriangle size={24} />
          </div>
          <h2 className="text-lg font-semibold tracking-tight">Upcoming Renewals</h2>
        </div>
        <div className="text-4xl font-black text-slate-800 tracking-tighter">
          {upcomingRenewalsCount}
        </div>
        <div className="mt-2 text-sm text-slate-500 font-medium">Due within next 7 days</div>
      </div>
    </div>
  )
}
