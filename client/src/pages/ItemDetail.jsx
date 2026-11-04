import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api.js';

export default function ItemDetail({ user }) {
  const { id } = useParams();
  const nav = useNavigate();
  const [it, setIt] = useState(null);
  const [comment, setComment] = useState('');
  const [err, setErr] = useState('');

  useEffect(() => { api(`/items/${id}`).then(setIt).catch((e) => setErr(e.message)); }, [id]);

  if (err) return <p className="error">{err}</p>;
  if (!it) return <p className="muted">Loading…</p>;
  const owner = user && it.user && it.user._id === user.id;
  const saved = !!(user && it.savedBy && it.savedBy.some((id) => String(id) === String(user.id)));
  const comments = it.comments || [];

  const toggle = async () => {
    try {
      const nextStatus = it.status === 'open' ? 'claimed' : it.status === 'claimed' ? 'resolved' : 'open';
      const fd = new FormData();
      fd.append('status', nextStatus);
      setIt({ ...(await api(`/items/${id}`, { method: 'PUT', body: fd })), user: it.user, savedBy: it.savedBy || [] });
    } catch (e) { setErr(e.message); }
  };
  const toggleSave = async () => {
    if (!user) return nav('/login');
    try {
      const res = await api(`/items/${id}/favorite`, { method: 'POST' });
      setIt({ ...it, savedBy: res.saved ? [...(it.savedBy || []), user.id] : (it.savedBy || []).filter((uid) => String(uid) !== String(user.id)) });
    } catch (e) { setErr(e.message); }
  };
  const addComment = async (e) => {
    e.preventDefault();
    if (!user) return nav('/login');
    const text = comment.trim();
    if (!text) return;
    try {
      const newComment = await api(`/items/${id}/comments`, { method: 'POST', body: { text } });
      setIt({ ...it, comments: [...comments, newComment] });
      setComment('');
    } catch (e) { setErr(e.message); }
  };
  const remove = async () => {
    if (!confirm('Delete this post permanently?')) return;
    try { await api(`/items/${id}`, { method: 'DELETE' }); nav('/'); } catch (e) { setErr(e.message); }
  };

  return (
    <article className="detail">
      <div className="photo">{it.image ? <img src={it.image} alt={it.title} /> : <span>No photo</span>}</div>
      <div>
        <span className={`tag ${it.type}`}>{it.type === 'lost' ? 'Lost' : 'Found'}</span>
        {it.status === 'claimed' && <span className="tag claimed">Claimed</span>}
        {it.status === 'resolved' && <span className="tag done">Resolved</span>}
        <h1>{it.title}</h1>
        <p className="desc">{it.description || 'No description given.'}</p>
        <dl>
          <dt>Category</dt><dd>{it.category}</dd>
          <dt>Where</dt><dd>{it.location}</dd>
          <dt>When</dt><dd>{new Date(it.date).toLocaleDateString()}</dd>
          <dt>Contact</dt><dd>{it.contact}</dd>
          <dt>Posted by</dt><dd>{it.user?.name}</dd>
        </dl>
        <div className="actions">
          {user && (
            <button className="btn ghost" onClick={toggleSave}>{saved ? 'Unsave' : 'Save post'}</button>
          )}
          {owner && (
            <>
              <Link className="btn" to={`/edit/${it._id}`}>Edit</Link>
              <button className="btn ghost" onClick={toggle}>
                {it.status === 'open' ? 'Mark as claimed' : it.status === 'claimed' ? 'Mark as resolved' : 'Reopen'}
              </button>
              <button className="btn danger" onClick={remove}>Delete</button>
            </>
          )}
        </div>

        <section className="comments-box">
          <h3>Discussion</h3>
          <div className="comments-list">
            {comments.length === 0 ? <p className="muted">No comments yet. Be the first to help.</p> : comments.map((entry, index) => (
              <div key={`${entry.user?._id || entry.user || 'comment'}-${index}`} className="comment-item">
                <strong>{entry.user?.name || 'Someone'}</strong>
                <span>{new Date(entry.createdAt || Date.now()).toLocaleString()}</span>
                <p>{entry.text}</p>
              </div>
            ))}
          </div>
          <form className="comment-form" onSubmit={addComment}>
            <textarea rows={3} value={comment} onChange={(e) => setComment(e.target.value)} placeholder="Leave a helpful note or clue..." />
            <button type="submit" className="btn small">Post comment</button>
          </form>
        </section>
      </div>
    </article>
  );
}
