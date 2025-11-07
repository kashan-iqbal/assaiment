import { useState, useCallback } from 'react';
import api from '../utils/api';

const usePosts = () => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState(null);

  const fetchPosts = useCallback(async (filters = {}) => {
    try {
      setLoading(true);
      setError(null);
      const params = new URLSearchParams(filters).toString();
      const response = await api.get(`/posts?${params}`);
      setPosts(response.data.posts);
      setPagination(response.data.pagination);
      return { success: true };
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to fetch posts';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchMyPosts = useCallback(async (filters = {}) => {
    try {
      setLoading(true);
      setError(null);
      const params = new URLSearchParams(filters).toString();
      const response = await api.get(`/posts/my/posts?${params}`);
      setPosts(response.data.posts);
      setPagination(response.data.pagination);
      return { success: true };
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to fetch posts';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  }, []);

  const createPost = async (postData) => {
    try {
      setError(null);
      const response = await api.post('/posts', postData);
      setPosts(prev => [response.data, ...prev]);
      return { success: true, data: response.data };
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to create post';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  const updatePost = async (id, postData) => {
    try {
      setError(null);
      const response = await api.put(`/posts/${id}`, postData);
      setPosts(prev => prev.map(post => post._id === id ? response.data : post));
      return { success: true, data: response.data };
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to update post';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  const deletePost = async (id) => {
    try {
      setError(null);
      await api.delete(`/posts/${id}`);
      setPosts(prev => prev.filter(post => post._id !== id));
      return { success: true };
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to delete post';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  const updatePostStatus = async (id, status) => {
    try {
      setError(null);
      const response = await api.patch(`/posts/${id}/status`, { status });
      setPosts(prev => prev.map(post => post._id === id ? response.data : post));
      return { success: true, data: response.data };
    } catch (err) {
      const errorMessage = err.response?.data?.message || 'Failed to update status';
      setError(errorMessage);
      return { success: false, error: errorMessage };
    }
  };

  return {
    posts,
    loading,
    error,
    pagination,
    fetchPosts,
    fetchMyPosts,
    createPost,
    updatePost,
    deletePost,
    updatePostStatus,
  };
};

export default usePosts;
