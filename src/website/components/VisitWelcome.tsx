import { Link } from 'react-router-dom';
import { ChurchPhoneLink } from '../../common/settings/components/ChurchPhone';
import './VisitWelcome.css';
import { Accessibility, Baby, Bus, Smile } from 'lucide-react';

const questions = [
  {
    icon: Smile,
    title: 'What should I expect?',
    text: 'Come as you are and join us for worship. For questions about the service, our church team is happy to help.',
  },
  {
    icon: Baby,
    title: 'Coming with children or teens?',
    text: 'Find out about Blessed Generation and contact us for details before your visit.',
    link: { to: '/groups/children', label: 'Explore Blessed Generation' },
  },
  {
    icon: Bus,
    title: 'Getting here',
    text: 'Use the map and directions below to plan how you’ll get here. Please ask us about parking and public transport.',
  },
  {
    icon: Accessibility,
    title: 'Accessibility and support',
    text: 'Please contact the church about access needs or anything that would make your visit more comfortable.',
  },
];

export function VisitWelcome() {
  return (
    <section className="section visit-welcome" aria-labelledby="visit-welcome-title">
      <div className="visit-welcome-intro">
        <h2 id="visit-welcome-title">Your first visit, made a little easier.</h2>
        <p>
          Whether you&apos;re new to church or new to Southampton, there&apos;s room for you here.
        </p>
        <div className="visit-welcome-actions">
          <Link className="btn" to="/new">
            I&apos;m new here
          </Link>
          <ChurchPhoneLink className="btn btn-ghost">Talk to the church</ChurchPhoneLink>
        </div>
      </div>
      <div className="visit-questions">
        {questions.map((question) => (
          <article key={question.title}>
            <span aria-hidden="true">
              <question.icon size={24} />
            </span>
            <div>
              <h3>{question.title}</h3>
              <p>{question.text}</p>
              {question.link && (
                <Link className="link" to={question.link.to}>
                  {question.link.label}
                </Link>
              )}
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
