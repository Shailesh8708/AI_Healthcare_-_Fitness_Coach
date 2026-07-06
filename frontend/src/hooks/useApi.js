import { useState, useCallback } from 'react'
import axios from 'axios'

export default function useApi(endpoint) {
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const execute = useCallback(async (payload) => {
    setLoading(true)
    setError(null)
    try {
      const res = await axios.post(endpoint, payload)
      setData(res.data)
      return res.data
    } catch (err) {
      const msg = err.response?.data?.error || err.message || 'Request failed'
      setError(msg)
      throw err
    } finally {
      setLoading(false)
    }
  }, [endpoint])

  return { data, loading, error, execute }
}
