'use client'

import { useState, useTransition } from 'react'
import { submitVerification } from '@/app/actions/verify'
import { Button } from '@/components/ui/button'
import { formatMonth, formatCurrencyRaw } from '@/lib/utils'

export default function VerifyClient({ 
  winId, 
  win 
}: { 
  winId: string;
  win: any;
}) {
  const [isPending, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)
  const [file, setFile] = useState<File | null>(null)

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    if (!file) {
      setError('Please select a file')
      return
    }

    const formData = new FormData()
    formData.append('proof', file)

    startTransition(async () => {
      const result = await submitVerification(winId, formData)
      if (!result.success) {
        setError(result.error || 'Something went wrong')
      }
    })
  }

  return (
    <div className="bg-white/[0.03] border border-white/10 rounded-2xl p-8">
      <div className="mb-8 p-5 bg-green-500/5 border border-green-500/10 rounded-2xl">
        <p className="text-gray-400 text-xs uppercase tracking-wider font-bold mb-1">Winning Result</p>
        <p className="text-white font-semibold">
          {formatMonth(win.draw.draw_month, win.draw.draw_year)} Draw
        </p>
        <p className="text-2xl font-bold text-yellow-400 mt-2">
          {formatCurrencyRaw(win.prize_amount)}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {error && (
          <p className="text-red-400 text-sm bg-red-400/10 border border-red-400/20 p-3 rounded-xl">
            {error}
          </p>
        )}

        <div className="space-y-2">
          <label className="block text-sm font-medium text-gray-300">
            Scorecard photo
          </label>
          <div className="relative group">
            <input
              type="file"
              accept="image/*"
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
              required
            />
            <div className={`border-2 border-dashed rounded-2xl p-10 text-center transition-colors ${file ? 'border-green-500/50 bg-green-500/5' : 'border-white/10 group-hover:border-white/20 bg-white/5'}`}>
              <div className="flex flex-col items-center">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-500 mb-3"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="17 8 12 3 7 8"></polyline><line x1="12" y1="3" x2="12" y2="15"></line></svg>
                <p className="text-white text-sm font-medium">
                  {file ? file.name : 'Click or drag to upload photo'}
                </p>
                <p className="text-gray-500 text-xs mt-1">PNG, JPG, or WEBP up to 5MB</p>
              </div>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3">
          <Button type="submit" loading={isPending} className="w-full">
            Submit for verification
          </Button>
          <Button variant="ghost" type="button" onClick={() => window.history.back()}>
            Cancel
          </Button>
        </div>
      </form>
    </div>
  )
}
