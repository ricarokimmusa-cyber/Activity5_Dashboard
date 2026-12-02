import React, { useEffect, useState } from 'react';
import { getPost, storePost } from '../../api/post';
import './styles/post.css';
import PostCard from './PostCard';

export default function Post() {
  const [posts, setPosts] = useState([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    let active = true;
    const fetchPosts = async () => {
      try {
        const response = await getPost();
        if (active) setPosts(response.data.data || []);
      } catch (err) {
        if (active) setError('Could not load posts. Check if the Laravel server is running.');
        console.error('Failed to load posts:', err);
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchPosts();
    return () => { active = false; };
  }, []);

  const submit = async (e) => {
    e.preventDefault();
    const text = message.trim();
    if (!text) {
      setError('Post cannot be empty');
      return;
    }

    setProcessing(true);
    setError('');
    try {
      const response = await storePost({ message: text });
      const newPost = response.data.data;
      setPosts((previous) => [newPost, ...previous]);
      setMessage('');
    } catch (err) {
      const validation = err.response?.data?.errors?.message?.[0];
      setError(validation || err.response?.data?.message || 'Failed to post. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  return (
    <main className="post-container">
      <form onSubmit={submit} className="post-form">
        <textarea
          aria-label="Write a post"
          value={message}
          placeholder="What is happening?"
          className="post-textarea"
          maxLength={255}
          onChange={(e) => {
            setMessage(e.target.value);
            if (error) setError('');
          }}
          disabled={processing}
        />
        {error && <p className="post-error" role="alert">{error}</p>}
        <button
          type="submit"
          className="post-submit-btn"
          disabled={processing || !message.trim()}
        >
          {processing ? 'Posting...' : 'Post'}
        </button>
      </form>
      <section className="post-feed-list" aria-label="Recent posts">
        {loading ? (
          <p className="post-empty-state">Loading posts...</p>
        ) : posts.length ? (
          posts.map((post) => <PostCard key={post.id} post={post} />)
        ) : (
          <p className="post-empty-state">No posts shared yet.</p>
        )}
      </section>
    </main>
  );
}
