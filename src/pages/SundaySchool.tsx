import { Link, Navigate, useParams } from 'react-router-dom'
import { lessons } from '../sunday-school/lessons'
import './SundaySchool.css'

export function SundaySchool() {
  return (
    <>
      <section className="school-hero">
        <div><h1>Sunday School</h1><p>Make space for Scripture, questions and the conversations that deepen our faith.</p><a className="school-hero-link" href="#lessons">Explore the lessons</a></div>
      </section>
      <section className="section school-content" id="lessons">
        <p><Link className="link" to="/sunday-school/manual">Read the shared Sunday school manual</Link></p>
        <div className="school-heading"><div><h2>Explore the lessons</h2><p>Follow this sample learning journey in order, or choose a lesson that speaks to you.</p></div><span>Sample lessons</span></div>
        <div className="school-lessons">
          {lessons.map((lesson) => (
            <article className="school-lesson-card" key={lesson.id}>
              <p>{lesson.scripture}</p><h3>{lesson.title}</h3><p>{lesson.summary}</p>
              <Link to={`/sunday-school/${lesson.id}`}>Read lesson</Link>
            </article>
          ))}
        </div>
        <div className="school-member-note">
          <div>
            <h2>Ready to reflect?</h2>
            <p>Sign in to access member quizzes. Sign-in is not yet available in this preview.</p>
          </div>
          <Link className="btn btn-ghost" to="/login">Sign in for quizzes</Link>
        </div>
      </section>
    </>
  )
}

export function SundaySchoolLesson() {
  const { lessonId } = useParams()
  const lesson = lessons.find((item) => item.id === lessonId)
  if (!lesson) return <Navigate to="/sunday-school" replace />
  const index = lessons.indexOf(lesson)
  const next = lessons[index + 1]
  return (
    <article className="section school-reading">
      <Link className="link" to="/sunday-school">All lessons</Link>
      <p className="school-reading-meta">Sample lesson · {lesson.scripture}</p>
      <h1>{lesson.title}</h1>
      <p className="school-reading-intro">{lesson.summary}</p>
      <h2>Let’s explore</h2><p>{lesson.introduction}</p>
      <div className="school-reflection"><h2>Take a moment</h2><p>{lesson.reflection}</p></div>
      <div className="school-reading-next">
        <div>
          <h2>Put it into practice</h2>
          <p>Sign in to take the member quiz. Sign-in is not yet available in this preview.</p>
        </div>
        <Link className="btn" to="/login">Sign in for the quiz</Link>
      </div>
      {next && <div className="school-reading-next"><div><h2>Continue learning</h2><p>Next in this sample journey: {next.title}.</p></div><Link className="school-outline-link" to={`/sunday-school/${next.id}`}>Read next lesson</Link></div>}
    </article>
  )
}
