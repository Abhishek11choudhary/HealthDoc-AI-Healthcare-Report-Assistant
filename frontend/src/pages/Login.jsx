import React, { useState } from 'react';

export default function Login({ onLogin }) {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const ok = name.trim().length > 1 && /.+@.+\..+/.test(email);

  return (
    <div className="login">
      <section className="loginHero">
        <div className="brand big"><span className="mark">✚</span> HealthDoc AI</div>
        <h1>Your lab report,<br />in plain language.</h1>
        <ul className="points">
          <li>Upload a PDF or paste text from a report</li>
          <li>See every value against its printed reference range</li>
          <li>Get questions to bring to your clinician</li>
        </ul>
        <p className="fine">Educational prototype. Not a medical device. Use synthetic or de-identified reports only.</p>
      </section>
      <form className="card loginCard" onSubmit={(e) => { e.preventDefault(); if (ok) onLogin({ name: name.trim(), email: email.trim() }); }}>
        <h2>Start a demo session</h2>
        <p className="muted">There is no real account system yet. Your name is kept in this browser only, and no password is needed.</p>
        <label>Name<input value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" /></label>
        <label>Email<input type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" /></label>
        <button className="btn primary wide" disabled={!ok}>Continue</button>
      </form>
    </div>
  );
}
