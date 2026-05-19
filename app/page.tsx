'use client'

import dynamic from 'next/dynamic'

const CoffeeTracker = dynamic(() => import('./components/coffee-tracker'), { ssr: false })

export default function Page() {
  return <CoffeeTracker />
}
