import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { fetchSubscriptions, toggleSubscriptionStatus, deleteSubscription } from '../lib/api'
import { AlertCircle, Trash2, Calendar, CreditCard, Power } from 'lucide-react'
import clsx from 'clsx'

export default function SubscriptionGrid() {
  const queryClient = useQueryClient()
  const { data: subscriptions = [], isLoading } = useQuery({
    queryKey: ['subscriptions'],
    queryFn: fetchSubscriptions
  })

  const checkRenewingSoon = (dateString) => {
    const today = new Date();
    today.setUTCHours(0,0,0,0);
    const renewal = new Date(dateString);
    renewal.setUTCHours(0,0,0,0);
    const diffDays = Math.ceil((renewal.getTime() - today.getTime()) / (1000 * 3600 * 24));
    return diffDays >= 0 && diffDays <= 7;
  }

  const toggleMutation = useMutation({
    mutationFn: toggleSubscriptionStatus,
    onMutate: async ({ id, status }) => {
      await queryClient.cancelQueries({ queryKey: ['subscriptions'] })
      await queryClient.cancelQueries({ queryKey: ['metrics'] })

      const previousSubscriptions = queryClient.getQueryData(['subscriptions'])
      const previousMetrics = queryClient.getQueryData(['metrics'])

      queryClient.setQueryData(['subscriptions'], old => 
        old?.map(sub => sub.id === id ? { ...sub, status } : sub)
      )

      queryClient.setQueryData(['metrics'], old => {
        if (!old) return old;
        const sub = previousSubscriptions?.find(s => s.id === id);
        if (!sub) return old;
        
        let newBurn = old.monthlyBurnMinorUnits;
        let newCount = old.upcomingRenewalsCount;
        
        const monthlyCost = sub.billingCycle === 'MONTHLY' ? sub.costMinorUnits : Math.round(sub.costMinorUnits / 12);
        const isSoon = checkRenewingSoon(sub.nextRenewalDate);

        if (status === 'PAUSED') {
          newBurn -= monthlyCost;
          if (isSoon) newCount -= 1;
        } else {
          newBurn += monthlyCost;
          if (isSoon) newCount += 1;
        }
        
        return { monthlyBurnMinorUnits: newBurn, upcomingRenewalsCount: newCount };
      })

      return { previousSubscriptions, previousMetrics }
    },
    onError: (err, variables, context) => {
      // Rollback
      queryClient.setQueryData(['subscriptions'], context.previousSubscriptions)
      queryClient.setQueryData(['metrics'], context.previousMetrics)
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['subscriptions'] })
      queryClient.invalidateQueries({ queryKey: ['metrics'] })
    }
  })

  const deleteMutation = useMutation({
    mutationFn: deleteSubscription,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subscriptions'] })
      queryClient.invalidateQueries({ queryKey: ['metrics'] })
    }
  })

  if (isLoading) {
    return (
      <div className="bg-white/80 backdrop-blur-xl border border-white/40 shadow-2xl rounded-3xl p-8 min-h-[400px] flex items-center justify-center">
        <div className="animate-spin text-indigo-500"><Power size={40} /></div>
      </div>
    )
  }

  if (subscriptions.length === 0) {
    return (
      <div className="bg-white/80 backdrop-blur-xl border border-white/40 shadow-2xl rounded-3xl p-12 text-center">
        <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <CreditCard size={32} className="text-slate-400" />
        </div>
        <h3 className="text-xl font-bold text-slate-800 mb-2">No Subscriptions Yet</h3>
        <p className="text-slate-500">Add your first subscription above to start tracking your burn rate.</p>
      </div>
    )
  }



  return (
    <div className="bg-white/80 backdrop-blur-xl border border-white/40 shadow-2xl rounded-3xl overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-slate-50/50 text-slate-500 text-sm uppercase tracking-wider">
              <th className="px-6 py-4 font-semibold">Service</th>
              <th className="px-6 py-4 font-semibold">Cost</th>
              <th className="px-6 py-4 font-semibold">Billing</th>
              <th className="px-6 py-4 font-semibold">Renewal</th>
              <th className="px-6 py-4 font-semibold text-center">Status</th>
              <th className="px-6 py-4 font-semibold text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {subscriptions.map(sub => {
              const isPaused = sub.status === 'PAUSED'
              const isSoon = checkRenewingSoon(sub.nextRenewalDate)
              
              return (
                <tr 
                  key={sub.id} 
                  className={clsx(
                    "transition-colors duration-200",
                    isPaused ? "opacity-50 bg-slate-50 grayscale" : "hover:bg-slate-50/50"
                  )}
                >
                  <td className="px-6 py-5 font-semibold text-slate-800">
                    <div className="flex items-center gap-3">
                      {sub.serviceName}
                      {!isPaused && isSoon && (
                        <span className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-amber-100 text-amber-700 text-xs font-bold uppercase tracking-wide">
                          <AlertCircle size={12} /> Soon
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="px-6 py-5 font-medium text-slate-600">
                    {(sub.costMinorUnits / 100).toLocaleString('en-IN', { style: 'currency', currency: 'INR' })}
                  </td>
                  <td className="px-6 py-5">
                    <span className="px-3 py-1 bg-slate-100 text-slate-600 rounded-lg text-xs font-semibold tracking-wide">
                      {sub.billingCycle}
                    </span>
                  </td>
                  <td className="px-6 py-5 text-slate-600 flex items-center gap-2">
                    <Calendar size={16} className="text-slate-400" />
                    {new Date(sub.nextRenewalDate).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </td>
                  <td className="px-6 py-5 text-center">
                    <button
                      onClick={() => toggleMutation.mutate({ id: sub.id, status: isPaused ? 'ACTIVE' : 'PAUSED' })}
                      className={clsx(
                        "relative inline-flex h-7 w-12 items-center rounded-full transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2",
                        isPaused ? 'bg-slate-300' : 'bg-emerald-500'
                      )}
                    >
                      <span className={clsx(
                        "inline-block h-5 w-5 transform rounded-full bg-white shadow transition duration-300",
                        isPaused ? 'translate-x-1' : 'translate-x-6'
                      )} />
                    </button>
                  </td>
                  <td className="px-6 py-5 text-right">
                    <button 
                      onClick={() => {
                        if (confirm('Are you sure you want to delete this subscription?')) {
                          deleteMutation.mutate(sub.id)
                        }
                      }}
                      className="p-2 text-slate-400 hover:text-rose-500 hover:bg-rose-50 rounded-lg transition-colors"
                    >
                      <Trash2 size={18} />
                    </button>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
