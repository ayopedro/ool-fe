import type { HeroPhotoState } from '../useHeroPhoto';

/** The photo cropped as a computer and a phone show it. */
export function HeroPreview({ hero, id }: { hero: HeroPhotoState; id: string }) {
  const { file, custom } = hero;
  const status = file ? 'New photo, not saved yet' : custom ? 'Current photo' : 'Default photo';
  return (
    <section className="homepage-preview" aria-labelledby={`${id}-preview`}>
      <div className="homepage-preview-heading">
        <h2 id={`${id}-preview`}>Hero photo</h2>
        <span className={`homepage-status${file ? ' pending' : ''}`}>{status}</span>
      </div>
      <div className="homepage-frames">
        <figure className="homepage-frame wide">
          <img src={hero.shown} alt={hero.shownAlt} />
          <figcaption>Computer</figcaption>
        </figure>
        <figure className="homepage-frame tall">
          <img src={hero.shown} alt="" />
          <figcaption>Phone</figcaption>
        </figure>
      </div>
      <p className="homepage-hint">
        The previews are cropped the way the homepage crops the photo. Wide landscape photos work
        best. Keep faces and the main subject near the middle, slightly above centre: computers trim
        the top and bottom, and phones trim the sides. The homepage darkens the photo and puts its
        welcome text on top, as shown here.
      </p>
    </section>
  );
}
