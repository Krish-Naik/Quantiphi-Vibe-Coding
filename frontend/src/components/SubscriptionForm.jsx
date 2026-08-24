import { useForm } from 'react-hook-form'
import { zodResolver } from '@hookform/resolvers/zod'
import { subscriptionSchema } from '../lib/validations'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import { createSubscription } from '../lib/api'
import { PlusCircle, Loader2 } from 'lucide-react'

export default function SubscriptionForm() {
  const queryClient = useQueryClient()
  const { register, handleSubmit, reset, formState: { errors, isValid } } = useForm({
    resolver: zodResolver(subscriptionSchema),
    mode: 'onChange',
    defaultValues: {
      billingCycle: 'MONTHLY'
    }
  })

  const mutation = useMutation({
    mutationFn: createSubscription,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['subscriptions'] })
      queryClient.invalidateQueries({ queryKey: ['metrics'] })
      reset()
    }
  })

  const onSubmit = (data) => {
    mutation.mutate(data)
  }

  return (
    <div className="bg-white/80 backdrop-blur-xl border border-white/40 shadow-2xl rounded-3xl p-8 mb-10">
      <div className="flex items-center gap-3 mb-6">
        <div className="p-2 bg-emerald-100 text-emerald-600 rounded-lg">
          <PlusCircle size={20} />
        </div>
        <h2 className="text-xl font-bold text-slate-800">Add New Subscription</h2>
      </div>
      
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Service Name</label>
            <input 
              {...register('serviceName')} 
              placeholder="e.g. Netflix" 
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
            />
            {errors.serviceName && <span className="text-xs text-rose-500 font-medium">{errors.serviceName.message}</span>}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Cost (₹)</label>
            <input 
              type="number" 
              step="0.01"
              placeholder="499.00"
              {...register('costMinorUnits', { 
                setValueAs: v => v === '' ? undefined : Math.round(parseFloat(v) * 100) 
              })} 
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
            />
            {errors.costMinorUnits && <span className="text-xs text-rose-500 font-medium">{errors.costMinorUnits.message}</span>}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Billing Cycle</label>
            <select 
              {...register('billingCycle')}
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all appearance-none"
            >
              <option value="MONTHLY">Monthly</option>
              <option value="YEARLY">Yearly</option>
            </select>
            {errors.billingCycle && <span className="text-xs text-rose-500 font-medium">{errors.billingCycle.message}</span>}
          </div>

          <div className="space-y-2">
            <label className="text-sm font-semibold text-slate-700">Next Renewal Date</label>
            <input 
              type="date" 
              {...register('nextRenewalDate')} 
              className="w-full px-4 py-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-all"
            />
            {errors.nextRenewalDate && <span className="text-xs text-rose-500 font-medium">{errors.nextRenewalDate.message}</span>}
          </div>
        </div>

        <div className="flex justify-end pt-2">
          <button 
            type="submit" 
            disabled={!isValid || mutation.isPending}
            className="flex items-center gap-2 px-8 py-3 bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 disabled:cursor-not-allowed text-white font-semibold rounded-xl shadow-lg shadow-indigo-200 transition-all active:scale-95"
          >
            {mutation.isPending ? <Loader2 size={18} className="animate-spin" /> : <PlusCircle size={18} />}
            <span>Add Subscription</span>
          </button>
        </div>
        {mutation.isError && <p className="text-sm text-rose-500 text-right font-medium">Failed to add subscription. Try again.</p>}
      </form>
    </div>
  )
}
