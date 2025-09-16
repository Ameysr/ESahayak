'use client'

import { Button } from '@/components/ui/button'

export default function GlobalError({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <html>
      <body>
        <div className="min-h-screen flex flex-col items-center justify-center text-center p-6">
          <h2 className="text-2xl font-semibold mb-2">App crashed</h2>
          <p className="text-gray-500 mb-6">{error.message || 'An unexpected error occurred.'}</p>
          <div className="flex gap-3">
            <Button onClick={() => reset()}>Try again</Button>
            <Button variant="outline" onClick={() => location.reload()}>Reload</Button>
          </div>
        </div>
      </body>
    </html>
  )
}


