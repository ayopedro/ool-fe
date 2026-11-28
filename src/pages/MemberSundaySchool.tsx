import { Link, Navigate, useParams } from 'react-router-dom'
import { PracticeQuiz } from '../components/PracticeQuiz'
import { lessons } from '../sunday-school/lessons'
import './SundaySchool.css'

export function MemberSundaySchool() {
  return (
    <div className="school-portal">
      <h1>Sunday School</h1>
      <p className="school-lead">Read, reflect and practise what you’re learning. These are sample lessons and quizzes.</p>
      <p className="school-notice">This preview is public. Quiz answers stay on your device.</p>
      <div className="school-portal-list">
        {lessons.map((lesson) => (
          <article key={lesson.id}>
            <div><span>{lesson.scripture}</span><h2>{lesson.title}</h2><p>{lesson.summary}</p></div>
            <div className="school-portal-actions"><Link className="link" to={`/sunday-school/${lesson.id}`}>Read lesson</Link><Link className="school-outline-link" to={`/portal/sunday-school/${lesson.id}`}>Practice quiz</Link></div>
          </article>
        ))}
      </div>
    </div>
  )
}

export function MemberSundaySchoolQuiz() {
  const { lessonId } = useParams()
  const lesson = lessons.find((item) => item.id === lessonId)
  if (!lesson) return <Navigate to="/portal/sunday-school" replace />
  return <PracticeQuiz key={lesson.id} lesson={lesson} />
}
