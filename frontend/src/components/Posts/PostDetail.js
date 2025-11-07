import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from '../../utils/api';
import useAuth from '../../hooks/useAuth';
import Loading from '../Common/Loading';

const PostDetail = () => {
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [commentText, setCommentText] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const { id } = useParams();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    fetchPost();
    fetchComments();
  }, [id]);

  const fetchPost = async () => {
    try {
      const response = await api.get(`/posts/${id}`);
      setPost(response.data);
      setLoading(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch post');
      setLoading(false);
    }
  };

  const fetchComments = async () => {
    try {
      const response = await api.get(`/posts/${id}/comments`);
      setComments(response.data);
    } catch (err) {
      console.error('Failed to fetch comments');
    }
  };

  const handleCommentSubmit = async (e) => {
    e.preventDefault();
    if (!commentText.trim()) return;

    try {
      const response = await api.post(`/posts/${id}/comments`, {
        content: commentText,
      });
      setComments([response.data, ...comments]);
      setCommentText('');
    } catch (err) {
      setError('Failed to add comment');
    }
  };

  if (loading) return <Loading />;
  if (error) return <div style={styles.error}>{error}</div>;
  if (!post) return <div>Post not found</div>;

  const canEdit = isAuthenticated && (user?.id === post.author?._id || user?.role === 'admin');

  return (
    <div style={styles.container}>
      <article style={styles.article}>
        {canEdit && (
          <div style={styles.editBar}>
            <Link to={`/posts/edit/${post._id}`} style={styles.editLink}>
              Edit Post
            </Link>
          </div>
        )}
        <h1>{post.title}</h1>
        <div style={styles.meta}>
          <span>By {post.author?.name}</span>
          <span>{new Date(post.createdAt).toLocaleDateString()}</span>
          <span style={styles.status}>{post.status}</span>
        </div>
        <div style={styles.tags}>
          {post.tags?.map((tag, idx) => (
            <span key={idx} style={styles.tag}>{tag}</span>
          ))}
        </div>
        <div style={styles.content}>{post.content}</div>
      </article>

      <section style={styles.commentsSection}>
        <h2>Comments ({comments.length})</h2>
        
        {isAuthenticated ? (
          <form onSubmit={handleCommentSubmit} style={styles.commentForm}>
            <textarea
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              placeholder="Add a comment..."
              rows={3}
              style={styles.commentInput}
            />
            <button type="submit" style={styles.commentButton}>
              Post Comment
            </button>
          </form>
        ) : (
          <p>
            <Link to="/login">Login</Link> to leave a comment
          </p>
        )}

        <div style={styles.commentsList}>
          {comments.map((comment) => (
            <div key={comment._id} style={styles.comment}>
              <div style={styles.commentHeader}>
                <strong>{comment.author?.name}</strong>
                <span style={styles.commentDate}>
                  {new Date(comment.createdAt).toLocaleDateString()}
                </span>
              </div>
              <p style={styles.commentContent}>{comment.content}</p>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};

const styles = {
  container: {
    maxWidth: '800px',
    margin: '0 auto',
    padding: '2rem',
  },
  article: {
    backgroundColor: 'white',
    padding: '2rem',
    borderRadius: '8px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
    marginBottom: '2rem',
  },
  editBar: {
    marginBottom: '1rem',
    paddingBottom: '1rem',
    borderBottom: '1px solid #ecf0f1',
  },
  editLink: {
    backgroundColor: '#3498db',
    color: 'white',
    padding: '0.5rem 1rem',
    borderRadius: '4px',
    textDecoration: 'none',
    display: 'inline-block',
  },
  meta: {
    display: 'flex',
    gap: '1rem',
    color: '#7f8c8d',
    fontSize: '0.9rem',
    marginTop: '1rem',
    paddingBottom: '1rem',
    borderBottom: '1px solid #ecf0f1',
  },
  status: {
    textTransform: 'capitalize',
    backgroundColor: '#ecf0f1',
    padding: '0.25rem 0.75rem',
    borderRadius: '12px',
  },
  tags: {
    display: 'flex',
    gap: '0.5rem',
    marginTop: '1rem',
    marginBottom: '1rem',
  },
  tag: {
    backgroundColor: '#3498db',
    color: 'white',
    padding: '0.25rem 0.75rem',
    borderRadius: '12px',
    fontSize: '0.85rem',
  },
  content: {
    lineHeight: 1.8,
    marginTop: '2rem',
    whiteSpace: 'pre-wrap',
  },
  commentsSection: {
    backgroundColor: 'white',
    padding: '2rem',
    borderRadius: '8px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
  },
  commentForm: {
    marginTop: '1rem',
    marginBottom: '2rem',
  },
  commentInput: {
    width: '100%',
    padding: '0.75rem',
    border: '1px solid #ddd',
    borderRadius: '4px',
    fontSize: '1rem',
    fontFamily: 'inherit',
    marginBottom: '0.5rem',
  },
  commentButton: {
    padding: '0.5rem 1rem',
    backgroundColor: '#27ae60',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
  },
  commentsList: {
    marginTop: '1rem',
  },
  comment: {
    padding: '1rem',
    borderBottom: '1px solid #ecf0f1',
  },
  commentHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    marginBottom: '0.5rem',
  },
  commentDate: {
    color: '#95a5a6',
    fontSize: '0.85rem',
  },
  commentContent: {
    lineHeight: 1.6,
  },
  error: {
    backgroundColor: '#fee',
    color: '#c33',
    padding: '1rem',
    borderRadius: '4px',
    margin: '2rem',
  },
};

export default PostDetail;
