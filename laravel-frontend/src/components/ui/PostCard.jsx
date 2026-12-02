import React from 'react';
import './styles/post-card.css';

export default function PostCard({ post }) {
  return (
    <article className="post-item">
      <div className="post-header">
        <span className="post-username">Guest User</span>
        <time className="post-timestamp" dateTime={post.created_at || undefined}>
          {post.created_at
            ? new Date(post.created_at).toLocaleString('en-US')
            : 'Just now'}
        </time>
      </div>
      <p className="post-message">{post.message}</p>
    </article>
  );
}
