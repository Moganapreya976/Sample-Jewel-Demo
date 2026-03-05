import { createContext, useContext, useState, useCallback } from 'react'
import { getBag } from '../api.js'

const BagContext = createContext(null)

export function BagProvider({ children }) {
  const [bagCount, setBagCount] = useState(0)

  const refreshBag = useCallback(async (clientId) => {
    try {
      const data = await getBag(clientId)
      const items = Array.isArray(data) ? data : []
      const count = Array.isArray(items)
        ? items.reduce((sum, item) => sum + (item.qty || item.quantity || 1), 0)
        : 0
      setBagCount(count)
    } catch {
      // silently fail on refresh
    }
  }, [])

  return (
    <BagContext.Provider value={{ bagCount, setBagCount, refreshBag }}>
      {children}
    </BagContext.Provider>
  )
}

export function useBag() {
  const ctx = useContext(BagContext)
  if (!ctx) throw new Error('useBag must be used within a BagProvider')
  return ctx
}
