import { Link, Navigate, useParams } from 'react-router-dom';
import { useContent } from '../../common/content/ContentContext';
import { EditorialStatus } from '../components/EditorialStatus';
import { RichArticle } from '../../common/site/components/RichArticle';
import { ArticleDownload } from '../../common/site/components/ArticleDownload';
import './Editorial.css';

export function PostDetail() {
  const { id } = useParams();
  const {
    content: { posts },
    richBodies,
    editorialStatus,
  } = useContent();
  const post = posts.find((item) => item.id === id);
  if (editorialStatus === 'loading' || editorialStatus === 'error')
    return (
      <div className="section page-top">
        <EditorialStatus />
      </div>
    );
  if (!post) return <Navigate to="/" replace />;
  const body = richBodies[`posts/${post.id}`];

  return (
    <article className="section page-top">
      <Link to="/" className="link">
        Back to home
      </Link>
      <h1>{post.title}</h1>
      {post.author && <p className="article-byline">By {post.author}</p>}
      <time className="muted" dateTime={post.date}>
        {post.date}
      </time>
      {post.image && (
        <img className="post-detail-image" src={post.image} alt={post.imageAlt || ''} />
      )}
      <p className="lead" style={{ whiteSpace: 'pre-wrap' }}>
        {body ? post.excerpt : post.body || post.excerpt}
      </p>
      <ArticleDownload entry={post} />
      {body && <RichArticle value={body} />}
      {post.url && (
        <p>
          <a className="link" href={post.url}>
            Read the original article
          </a>
        </p>
      )}
    </article>
  );
}
