import { Link, useParams } from 'react-router-dom'
import { labById } from '../content/labs'
import { LabRouter } from '../labs/LabViews'

export function LabDetailPage() {
  const { id } = useParams()
  const lab = id ? labById(id) : undefined
  if (!lab) {
    return (
      <p>
        Lab not found. <Link to="/labs" className="text-[#3ee0b0]">Back to labs</Link>
      </p>
    )
  }
  return (
    <div>
      <Link to="/labs" className="text-sm text-[#9aa8bb]">← All labs</Link>
      <p className="mt-4 text-xs uppercase tracking-[0.16em] text-[#7aa2ff]">{lab.level}</p>
      <h1 className="mt-2 text-4xl font-semibold">{lab.title}</h1>
      <p className="mt-3 max-w-3xl text-[#9aa8bb]">{lab.summary}</p>
      <div className="mt-8">
        <LabRouter id={lab.id} />
      </div>
    </div>
  )
}
