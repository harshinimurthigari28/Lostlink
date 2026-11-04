import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { api, CATEGORIES } from '../api.js';

const defaultFilters = { q: '', type: '', category: '', status: 'open', sort: 'newest' };

export default function Home() {
  const [params] = useSearchParams();
  const mine = params.get('mine');
  const saved = params.get('saved');
  const [items, setItems] = useState([]);
  const [stats, setStats] = useState({ total: 0, lost: 0, found: 0, open: 0, resolved: 0, recent: 0, byCategory: [] });
  const [f, setF] = useState(defaultFilters);
  const [err, setErr] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    setErr('');
    const qs = new URLSearchParams(Object.entries(f).filter(([, v]) => v && v !== 'newest')).toString();
    const requests = saved
      ? [api('/items/saved/list'), api('/items/stats')]
      : mine
        ? [api('/items/mine/list?sort=' + (f.sort || 'newest')), api('/items/stats')]
        : [api(`/items?${qs}&sort=${f.sort || 'newest'}`), api('/items/stats')];

    Promise.all(requests)
      .then(([itemsRes, statsRes]) => {
        setItems(itemsRes);
        setStats(statsRes);
      })
      .catch((e) => setErr(e.message))
      .finally(() => setLoading(false));
  }, [f, mine, saved]);

  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const clearFilters = () => setF(defaultFilters);

  return (
    <>
      <section className="hero">
        <h1>Lost something on campus? Found something that isn’t yours?</h1>
        <p>Post it here. Someone is probably looking.</p>
      </section>

      {!mine && !saved && (
        <div className="stats-grid">
          <div className="stat-card"><span>Total posts</span><strong>{stats.total}</strong></div>
          <div className="stat-card"><span>Lost</span><strong>{stats.lost}</strong></div>
          <div className="stat-card"><span>Found</span><strong>{stats.found}</strong></div>
          <div className="stat-card"><span>Open</span><strong>{stats.open}</strong></div>
          <div className="stat-card"><span>Claimed</span><strong>{stats.claimed || 0}</strong></div>
          <div className="stat-card"><span>Resolved</span><strong>{stats.resolved}</strong></div>
          <div className="stat-card"><span>Last 7 days</span><strong>{stats.recent}</strong></div>
        </div>
      )}

      {!mine && !saved && (
        <div className="filters">
          <input placeholder="Search title, place, description" value={f.q} onChange={set('q')} />
          <select value={f.type} onChange={set('type')}>
            <option value="">Lost &amp; found</option><option value="lost">Lost</option><option value="found">Found</option>
          </select>
          <select value={f.category} onChange={set('category')}>
            <option value="">All categories</option>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}
          </select>
          <select value={f.status} onChange={set('status')}>
            <option value="open">Still open</option>
            <option value="claimed">Claimed</option>
            <option value="resolved">Resolved</option>
            <option value="">Any status</option>
          </select>
          <select value={f.sort} onChange={set('sort')}>
            <option value="newest">Newest first</option>
            <option value="oldest">Oldest first</option>
            <option value="title">Title A–Z</option>
            <option value="location">Location A–Z</option>
          </select>
          <button type="button" className="btn ghost small" onClick={clearFilters}>Clear filters</button>
        </div>
      )}

      {!mine && !saved && stats.byCategory.length > 0 && (
        <div className="category-strip">
          {stats.byCategory.map((item) => (
            <span key={item._id} className="category-pill">{item._id}: {item.count}</span>
          ))}
        </div>
      )}

      {mine && <h2 className="section">Your posts</h2>}
      {saved && <h2 className="section">Saved posts</h2>}
      {err && <p className="error">{err}</p>}
      {loading ? <p className="muted">Loading…</p> : items.length === 0 ? (
        <p className="muted empty">Nothing here yet. <Link to="/new">Post the first item.</Link></p>
      ) : (
        <div className="grid">
          {items.map((it) => (
            <Link to={`/item/${it._id}`} key={it._id} className={`card ${it.status}`}>
              <div className="thumb">{it.image ? <img src={it.image} alt={it.title} /> : <span>No photo</span>}</div>
              <div className="body">
                <span className={`tag ${it.type}`}>{it.type === 'lost' ? 'Lost' : 'Found'}</span>
                {it.status === 'claimed' && <span className="tag claimed">Claimed</span>}
                {it.status === 'resolved' && <span className="tag done">Resolved</span>}
                <h3>{it.title}</h3>
                <p>{it.location} · {new Date(it.date).toLocaleDateString()}</p>
              </div>
            </Link>
          ))}
        </div>
      )}
    </>
  );
}
