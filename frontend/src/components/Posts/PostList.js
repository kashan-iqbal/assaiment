import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import usePosts from '../../hooks/usePosts';
import Loading from '../Common/Loading';

const PostList = () => {
  const { posts, loading, error, pagination, fetchPosts } = usePosts();
  const [filters, setFilters] = useState({
    search: '',
    page: 1,
    limit: 10,
  });

  useEffect(() => {
    fetchPosts(filters);
  }, [filters, fetchPosts]);

  const handleSearch = (e) => {
    e.preventDefault();
    setFilters({ ...filters, page: 1 });
  };

  const handlePageChange = (newPage) => {
    setFilters({ ...filters, page: newPage });
    window.scrollTo(0, 0);
  };

  if (loading) return <Loading />;

  return (
    <div style={styles.container}>
      <h1>Blog Posts</h1>
      
      <form onSubmit={handleSearch} style={styles.searchForm}>
        <input
          type="text"
          placeholder="Search posts..."
          value={filters.search}
          onChange={(e) => setFilters({ ...filters, search: e.target.value })}
          style={styles.searchInput}
        />
        <button type="submit" style={styles.searchButton}>Search</button>
      </form>

      {error && <div style={styles.error}>{error}</div>}

      <div style={styles.postGrid}>
        {posts.map((post) => (
          <div key={post._id} style={styles.postCard}>
            <h3>{post.title}</h3>
            <p style={styles.author}>By {post.author?.name}</p>
            <p style={styles.excerpt}>
              {post.content.substring(0, 150)}...
            </p>
            <div style={styles.tags}>
              {post.tags?.map((tag, idx) => (
                <span key={idx} style={styles.tag}>{tag}</span>
              ))}
            </div>
            <div style={styles.meta}>
              <span>{new Date(post.createdAt).toLocaleDateString()}</span>
              <Link to={`/posts/${post._id}`} style={styles.readMore}>
                Read More →
              </Link>
            </div>
          </div>
        ))}
      </div>

      {pagination && (
        <div style={styles.pagination}>
          <button
            onClick={() => handlePageChange(filters.page - 1)}
            disabled={!pagination.hasPrev}
            style={styles.pageButton}
          >
            Previous
          </button>
          <span>
            Page {pagination.currentPage} of {pagination.totalPages}
          </span>
          <button
            onClick={() => handlePageChange(filters.page + 1)}
            disabled={!pagination.hasNext}
            style={styles.pageButton}
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

const styles = {
  container: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '2rem',
  },
  searchForm: {
    display: 'flex',
    gap: '1rem',
    marginBottom: '2rem',
  },
  searchInput: {
    flex: 1,
    padding: '0.75rem',
    border: '1px solid #ddd',
    borderRadius: '4px',
    fontSize: '1rem',
  },
  searchButton: {
    padding: '0.75rem 1.5rem',
    backgroundColor: '#3498db',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
  },
  postGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: '2rem',
  },
  postCard: {
    backgroundColor: 'white',
    padding: '1.5rem',
    borderRadius: '8px',
    boxShadow: '0 2px 5px rgba(0,0,0,0.1)',
  },
  author: {
    color: '#7f8c8d',
    fontSize: '0.9rem',
    marginTop: '0.5rem',
  },
  excerpt: {
    marginTop: '1rem',
    lineHeight: 1.6,
  },
  tags: {
    display: 'flex',
    gap: '0.5rem',
    marginTop: '1rem',
    flexWrap: 'wrap',
  },
  tag: {
    backgroundColor: '#ecf0f1',
    padding: '0.25rem 0.75rem',
    borderRadius: '12px',
    fontSize: '0.85rem',
  },
  meta: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: '1rem',
    paddingTop: '1rem',
    borderTop: '1px solid #ecf0f1',
  },
  readMore: {
    color: '#3498db',
    textDecoration: 'none',
    fontWeight: '500',
  },
  pagination: {
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
    gap: '1rem',
    marginTop: '2rem',
  },
  pageButton: {
    padding: '0.5rem 1rem',
    backgroundColor: '#3498db',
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

export default PostList;
