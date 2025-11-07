import React, { useEffect, useState } from 'react';
import api from '../../utils/api';
import Loading from '../Common/Loading';

const Statistics = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await api.get('/stats/posts');
      setStats(response.data);
      setLoading(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch statistics');
      setLoading(false);
    }
  };

  if (loading) return <Loading />;
  if (error) return <div style={styles.error}>{error}</div>;

  return (
    <div style={styles.container}>
      <h1>Blog Statistics</h1>
      
      <div style={styles.statsGrid}>
        <div style={styles.statCard}>
          <h3>Total Posts</h3>
          <p style={styles.statNumber}>{stats.totalPosts}</p>
        </div>
        <div style={styles.statCard}>
          <h3>Published Posts</h3>
          <p style={styles.statNumber}>{stats.publishedPosts}</p>
        </div>
        <div style={styles.statCard}>
          <h3>Draft Posts</h3>
          <p style={styles.statNumber}>{stats.draftPosts}</p>
        </div>
      </div>

      <div style={styles.topAuthors}>
        <h2>Top Authors</h2>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>Author</th>
              <th style={styles.th}>Email</th>
              <th style={styles.th}>Posts</th>
            </tr>
          </thead>
          <tbody>
            {stats.topAuthors?.map((author) => (
              <tr key={author._id}>
                <td style={styles.td}>{author.name}</td>
                <td style={styles.td}>{author.email}</td>
                <td style={styles.td}>{author.postCount}</td>
              </tr>
            ))}
          </tbody>
        </table>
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
  statsGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))',
    gap: '2rem',
    marginTop: '2rem',
    marginBottom: '3rem',
  },
  statCard: {
    backgroundColor: 'white',
    padding: '2rem',
    borderRadius: '8px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
    textAlign: 'center',
  },
  statNumber: {
    fontSize: '3rem',
    fontWeight: 'bold',
    color: '#3498db',
    margin: '1rem 0 0 0',
  },
  topAuthors: {
    backgroundColor: 'white',
    padding: '2rem',
    borderRadius: '8px',
    boxShadow: '0 2px 10px rgba(0,0,0,0.1)',
  },
  table: {
    width: '100%',
    marginTop: '1rem',
    borderCollapse: 'collapse',
  },
  th: {
    textAlign: 'left',
    padding: '1rem',
    borderBottom: '2px solid #ecf0f1',
    fontWeight: 'bold',
  },
  td: {
    padding: '1rem',
    borderBottom: '1px solid #ecf0f1',
  },
  error: {
    backgroundColor: '#fee',
    color: '#c33',
    padding: '1rem',
    borderRadius: '4px',
    margin: '2rem',
  },
};

export default Statistics;
