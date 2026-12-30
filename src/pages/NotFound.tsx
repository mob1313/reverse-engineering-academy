import { Link } from 'react-router-dom'

export function NotFoundPage() {
  return (
    <div className="py-20 text-center">
      <p className="text-sm uppercase tracking-[0.18em] text-[#3ee0b0]">404</p>
      <h1 className="mt-3 text-4xl font-semibold">This address is not in the listing</h1>
      <Link to="/" className="mt-6 inline-block text-[#7aa2ff]">Return home</Link>
    </div>
  )
}
