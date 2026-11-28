import { Link } from 'react-router-dom'
import { lessons } from '../sunday-school/lessons'
import './SundaySchool.css'

export function AdminSundaySchool() {
  return (
    <div className="school-admin">
      <div className="school-admin-heading">
        <div><h1>Sunday School</h1><p className="school-lead">Organise lessons and practice quizzes for your church family.</p></div>
        <button className="btn btn-small" type="button" disabled>Add lesson</button>
      </div>
      <p className="school-notice">Sample content only. Adding, editing and publishing lessons require a connected backend.</p>
      <p className="school-notice"><Link className="link" to="/admin/sunday-school/manual">Manage the shared Sunday school manual</Link></p>
      <div className="school-portal-list">
        {lessons.map((lesson) => (
          <article key={lesson.id}>
            <div><span>{lesson.scripture} · {lesson.questions.length} sample questions</span><h2>{lesson.title}</h2><p>{lesson.summary}</p></div>
            <div className="school-portal-actions">
              <Link className="link" to={`/sunday-school/${lesson.id}`}>View lesson</Link>
              <button className="btn btn-ghost btn-small" type="button" disabled>Edit lesson</button>
              <button className="btn btn-ghost btn-small" type="button" disabled>Manage quiz</button>
            </div>
          </article>
        ))}
      </div>
    </div>
  )
}
