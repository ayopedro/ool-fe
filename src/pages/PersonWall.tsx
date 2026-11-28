import { useState } from 'react'
import { Link, Navigate, useParams } from 'react-router-dom'
import { PreviewComposer } from '../components/PreviewComposer'
import { sampleMembers } from '../data/adminMembers'
import './MemberWall.css'
import './PersonWall.css'

export function PersonWall() {
  const { memberId } = useParams()
  const member = sampleMembers.find((item) => item.id === memberId)
  if (!member) return <Navigate to="/portal" replace />
  return <SamplePersonWall key={member.id} name={member.name} />
}

function SamplePersonWall({ name }: { name: string }) {
  const [messages, setMessages] = useState<string[]>([])
  const firstName = name.split(' ')[0]
  return (
    <div className="person-wall">
      <Link to="/portal" className="link">← Community wall</Link>
      <section className="person-wall-header">
        <span className="wall-avatar person-wall-avatar" aria-hidden="true">{name.split(' ').map((part) => part[0]).join('')}</span>
        <div><p>Example member</p><h1>{name}’s wall</h1><p>A place for kind words and celebration.</p></div>
      </section>
      <section className="person-wall-section">
        <h2>Write on {firstName}’s wall</h2>
        <PreviewComposer label={`Your message for ${firstName}`} messages={messages} onAdd={(message) => setMessages((current) => [...current, message])} />
      </section>
    </div>
  )
}
