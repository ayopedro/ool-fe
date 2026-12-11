import { queryClient } from '../../lib/queryClient';
import { MessageCircleQuestion } from 'lucide-react';
import { useAuth } from '../../auth/useAuth';
import '../components/Questions.css';
import { AskForm } from '../components/AskForm';
import { MyQuestions } from '../components/MyQuestions';
import { PublishedAnswers } from '../components/PublishedAnswers';

/**
 * Ask the pastor or the Sunday school a question. Open to everyone; members can ask anonymously,
 * visitors can leave a name and email for a reply. Answered questions the church chose to share
 * are listed below.
 */
export function AskQuestion({ variant = 'public' }: { variant?: 'public' | 'portal' }) {
  const { user } = useAuth();
  const signedIn = Boolean(user);
  return (
    <div className={variant === 'portal' ? 'ask-page is-portal' : 'ask-page'}>
      {variant === 'public' ? (
        <div className="church-page-hero" data-eyebrow="Question bank">
          <h1>Ask a question.</h1>
          <p>
            About the Bible, faith or life. Ask the pastor, or the Sunday school teachers, and
            we&rsquo;ll do our best to answer.
          </p>
        </div>
      ) : (
        <header className="ask-head">
          <p className="ask-eyebrow">
            <MessageCircleQuestion size={16} aria-hidden="true" />
            Question bank
          </p>
          <h1>Ask a question</h1>
          <p>About the Bible, faith or life. Ask the pastor, or the Sunday school teachers.</p>
        </header>
      )}
      <div className={variant === 'public' ? 'section ask-body' : 'ask-body'}>
        <AskForm
          signedIn={signedIn}
          onSent={() => {
            void queryClient.invalidateQueries({ queryKey: ['questions', 'mine'] });
          }}
        />
        {signedIn && <MyQuestions />}
        <PublishedAnswers />
      </div>
    </div>
  );
}
