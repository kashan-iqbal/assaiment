import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import usePosts from '../../hooks/usePosts';
import useAuth from '../../hooks/useAuth';
import Loading from '../Common/Loading';

const Dashboard = () => {
  const { posts, loading, error, fetchMyPosts, deletePost, updatePostStatus } = usePosts();
  const { user } = useAuth();
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    const filters = filter === 'all' ? {} : { status: filter };
    fetchMyPosts(filters);
  }, [filter, fetchMyPosts]);

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this post?')) {
      const result = await deletePost(id);
      if (result.success) {
        fetchMyPosts(filter === 'all' ? {} : { status: filter });
      }
    }
  };

  const handleStatusToggle = async (id, currentStatus) => {
    const newStatus = currentStatus === 'published' ? 'draft' : 'published';
    await updatePostStatus(id, newStatus);
  };

  if (loading) return <Loading />;

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h1>My Dashboard</h1>
        <Link to="/posts/create" style={styles.createButton}>
          Create New Post
        </Link>
      </div>

      <div style={styles.filters}>
        <button
          onClick={() => setFilter('all')}
          style={filter === 'all' ? styles.filterActive : styles.filter}
        >
          All Posts
        </button>
        <button
          onClick={() => setFilter('published')}
          style={filter === 'published' ? styles.filterActive : styles.filter}
        >
          Published
        </button>
        <button
          onClick={() => setFilter('draft')}
          style={filter === 'draft' ? styles.filterActive : styles.filter}
        >
          Drafts
        </button>
      </div>

      {error && <div style={styles.error}>{error}</div>}

      <div style={styles.postList}>
        {posts.length === 0 ? (
          <p>No posts found. Create your first post!</p>
        ) : (
          posts.map((post) => (
            <div key={post._id} style={styles.postItem}>
              <div style={styles.postContent}>
                <h3>{post.title}</h3>
                <p style={styles.excerpt}>{post.content.substring(0, 100)}...</p>
                <div style={styles.postMeta}>
                  <span style={styles.status}>
                    {post.status === 'published' ? '🟢' : '⚪'} {post.status}
                  </span>
                  <span>{new Date(post.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
              <div style={styles.actions}>
                <Link to={`/posts/edit/${post._id}`} style={styles.editButton}>
                  Edit
                </Link>
                <button
                  onClick={() => handleStatusToggle(post._id, post.status)}
                  style={styles.statusButton}
                >
                  {post.status === 'published' ? 'Unpublish' : 'Publish'}
                </button>
                <button
                  onClick={() => handleDelete(post._id)}
                  style={styles.deleteButton}
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

const styles = {
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '2rem',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '2rem',
  },
  createButton: {
    backgroundColor: '#27ae60',
    color: 'white',
    padding: '0.75rem 1.5rem',
    borderRadius: '4px',
    textDecoration: 'none',
    display: 'inline-block',
  },
  filters: {
    display: 'flex',
    gap: '1rem',
    marginBottom: '2rem',
  },
  filter: {
    padding: '0.5rem 1rem',
    backgroundColor: '#ecf0f1',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
  },
  filterActive: {
    padding: '0.5rem 1rem',
    backgroundColor: '#3498db',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
  },
  postList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '1rem',
  },
  postItem: {
    backgroundColor: 'white',
    padding: '1.5rem',
    borderRadius: '8px',
    boxShadow: '0 2px 5px rgba(0,0,0,0.1)',
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  postContent: {
    flex: 1,
  },
  excerpt: {
    color: '#7f8c8d',
    marginTop: '0.5rem',
  },
  postMeta: {
    display: 'flex',
    gap: '1rem',
    marginTop: '0.5rem',
    fontSize: '0.9rem',
    color: '#95a5a6',
  },
  status: {
    textTransform: 'capitalize',
  },
  actions: {
    display: 'flex',
    gap: '0.5rem',
  },
  editButton: {
    padding: '0.5rem 1rem',
    backgroundColor: '#3498db',
    color: 'white',
    borderRadius: '4px',
    textDecoration: 'none',
    display: 'inline-block',
  },
  statusButton: {
    padding: '0.5rem 1rem',
    backgroundColor: '#f39c12',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
  },
  deleteButton: {
    padding: '0.5rem 1rem',
    backgroundColor: '#e74c3c',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
  },
  error: {
    backgroundColor: '#fee',
    color: '#c33',
    padding: '1rem',
    borderRadius: '4px',
    marginBottom: '1rem',
  },
};

export default Dashboard;
