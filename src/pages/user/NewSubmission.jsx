import { Navigate, useSearchParams } from 'react-router-dom'

const destinations = {
  complaint: '/app/complaints/new',
  feedback: '/app/feedback/new',
  suggestion: '/app/suggestions/new',
}

/**
 * Keeps old links such as /app/new?type=feedback working after the three
 * submission experiences were split into dedicated routes.
 */
export function NewSubmission() {
  const [searchParams] = useSearchParams()
  const type = searchParams.get('type')
  return <Navigate to={destinations[type] || destinations.complaint} replace />
}
