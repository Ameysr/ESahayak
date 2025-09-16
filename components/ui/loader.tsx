'use client'

import React from 'react'

interface LoaderProps {
  size?: number // px
}

export function Loader({ size = 48 }: LoaderProps) {
  const ring = Math.max(2, Math.floor(size / 12))
  const style: React.CSSProperties = {
    width: size,
    height: size,
    borderWidth: ring,
  }

  return (
    <div className="inline-block" role="status" aria-live="polite" aria-label="Loading">
      <div
        className="rounded-full border-t-primary border-l-primary/60 border-r-primary/30 border-b-transparent animate-spin"
        style={style}
      />
    </div>
  )
}


