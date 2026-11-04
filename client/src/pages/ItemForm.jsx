import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api, CATEGORIES } from '../api.js';

const blank = { title: '', description: '', type: 'lost', category: 'Other', location: '', date: new Date().toISOString().slice(0, 10), contact: '' };

export default function ItemForm() {
  const { id } = useParams();
  const nav = useNavigate();
  const [form, setForm] = useState(blank);
  const [file, setFile] = useState(null);
  const [err, setErr] = useState('');

  useEffect(() => {
    if (id) api(`/items/${id}`).then((it) => setForm({ ...it, date: it.date.slice(0, 10) })).catch((e) => setErr(e.message));
  }, [id]);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    const fd = new FormData();
    ['title', 'description', 'type', 'category', 'location', 'date', 'contact'].forEach((k) => fd.append(k, form[k]));
    if (file) fd.append('image', file);
    try {
      const saved = await api(id ? `/items/${id}` : '/items', { method: id ? 'PUT' : 'POST', body: fd });
      nav(`/item/${saved._id}`);
    } catch (e2) { setErr(e2.message); }
  };

  return (
    <form className="panel" onSubmit={submit}>
      <h2>{id ? 'Edit your post' : 'Post an item'}</h2>
      <div className="seg">
        {['lost', 'found'].map((t) => (
          <label key={t} className={form.type === t ? 'on' : ''}>
            <input type="radio" name="type" checked={form.type === t} onChange={() => setForm({ ...form, type: t })} />
            {t === 'lost' ? 'I lost something' : 'I found something'}
          </label>
        ))}
      </div>
      <label>What is it?<input required value={form.title} onChange={set('title')} placeholder="Black Casio calculator" /></label>
      <label>Description<textarea rows={3} value={form.description} onChange={set('description')} placeholder="Colour, brand, marks, what’s inside" /></label>
      <div className="row">
        <label>Category<select value={form.category} onChange={set('category')}>{CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select></label>
        <label>Date<input type="date" required value={form.date} onChange={set('date')} /></label>
      </div>
      <label>Where on campus?<input required value={form.location} onChange={set('location')} placeholder="Library, 2nd floor" /></label>
      <label>How can people reach you?<input required value={form.contact} onChange={set('contact')} placeholder="Phone or email" /></label>
      <label>Photo (optional)<input type="file" accept="image/*" onChange={(e) => setFile(e.target.files[0])} /></label>
      {err && <p className="error">{err}</p>}
      <button className="btn">{id ? 'Save changes' : 'Publish post'}</button>
    </form>
  );
}
