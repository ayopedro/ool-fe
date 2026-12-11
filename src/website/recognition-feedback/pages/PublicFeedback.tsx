import { FeedbackForm } from '../../../common/recognition-feedback/components/FeedbackForm';

/** Public page: anyone can send private feedback. */
export function PublicFeedback() {
  return (
    <>
      <div className="church-page-hero" data-eyebrow="Feedback">
        <h1>We&rsquo;d love to hear from you.</h1>
        <p>Tell us what&rsquo;s working and what we could do better.</p>
      </div>
      <section className="section public-feedback">
        <FeedbackForm />
      </section>
    </>
  );
}
