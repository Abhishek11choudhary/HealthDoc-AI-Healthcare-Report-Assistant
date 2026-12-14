import React, { useEffect, useState } from 'react';
import Login from './pages/Login.jsx';
import Analyze from './pages/Analyze.jsx';
import Report from './pages/Report.jsx';
import History from './pages/History.jsx';
import Safety from './pages/Safety.jsx';
import { getUser, setUser, clearAll } from './lib/storage.js';

function useHash() {
  const [h, setH] = useState(window.location.hash || '#/');
  useEffect(() => {
    const f = () => { setH(window.location.hash || '#/'); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', f);
    return () => window.removeEventListener('hashchange', f);
  }, []);
  return h;
}

export default function App() {
  const [user, setU] = useState(getUser);
  const hash = useHash();

  if (!user) return <Login onLogin={(u) => { setUser(u); setU(u); }} />;

  const [, route, arg] = hash.split('/');
  let page;
  if (route === 'report' && arg) page = <Report key={arg} id={arg} />;
  else if (route === 'history') page = <History />;
  else if (route === 'about') page = <Safety onWipe={() => { clearAll(); setU(null); window.location.hash = '#/'; }} />;
  else page = <Analyze user={user} />;

  const nav = (r, label) => <a href={`#/${r}`} className={(route || '') === r ? 'on' : ''}>{label}</a>;

  return (
    <>
      <header className="top noprint">
        <a className="brand" href="#/"><span className="mark">✚</span> <span className="bt">HealthDoc AI</span></a>
        <nav>{nav('', 'New')}{nav('history', 'History')}{nav('about', 'Safety')}</nav>
        <div className="who">
          <span className="avatar" aria-hidden>{user.name[0].toUpperCase()}</span>
          <button className="btn ghost" onClick={() => { setUser(null); setU(null); }}>Sign out</button>
        </div>
      </header>
      <main>{page}</main>
      <footer className="foot">Educational prototype · Not for diagnosis, treatment, or emergency decisions.</footer>
    </>
  );
}
