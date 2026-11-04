import { useState } from 'react';
import { Link, Route, Routes, Navigate, useNavigate } from 'react-router-dom';
import { getUser, clearSession } from './api.js';
import Home from './pages/Home.jsx';
import Auth from './pages/Auth.jsx';
import ItemForm from './pages/ItemForm.jsx';
import ItemDetail from './pages/ItemDetail.jsx';

export default function App() {
  const [user, setUser] = useState(getUser());
  const nav = useNavigate();
  const logout = () => { clearSession(); setUser(null); nav('/'); };
  return (
    <>
      <header className="top">
        <Link to="/" className="brand">Lost<span>Link</span></Link>
        <nav>
          {user ? (
            <>
              <Link to="/?mine=1">My posts</Link>
              <Link to="/?saved=1">Saved</Link>
              <Link to="/new" className="btn small">Post an item</Link>
              <button className="link" onClick={logout}>Log out ({user.name.split(' ')[0]})</button>
            </>
          ) : (
            <>
              <Link to="/login">Log in</Link>
              <Link to="/register" className="btn small">Sign up</Link>
            </>
          )}
        </nav>
      </header>
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Auth mode="login" onAuth={setUser} />} />
          <Route path="/register" element={<Auth mode="register" onAuth={setUser} />} />
          <Route path="/new" element={user ? <ItemForm /> : <Navigate to="/login" />} />
          <Route path="/edit/:id" element={user ? <ItemForm /> : <Navigate to="/login" />} />
          <Route path="/item/:id" element={<ItemDetail user={user} />} />
        </Routes>
      </main>
    </>
  );
}
