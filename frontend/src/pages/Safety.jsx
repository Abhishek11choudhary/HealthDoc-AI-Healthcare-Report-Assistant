import React from 'react';

export default function Safety({ onWipe }) {
  return (
    <div className="page narrow">
      <div className="pageHead"><p className="eyebrow">About</p><h1>Safety and privacy</h1></div>
      <div className="card prose">
        <h2>What this is</h2>
        <p>HealthDoc AI is an educational prototype. It reads values printed in a report and compares each one with the reference interval printed next to it.</p>
        <h2>What it is not</h2>
        <p>It is not a medical device. It does not diagnose, recommend treatment or medication, or replace a clinician. Do not use it for emergencies.</p>
        <h2>Your data</h2>
        <ul>
          <li>Use only synthetic or fully de-identified reports.</li>
          <li>Reports and chat are stored in this browser's local storage, not on a server.</li>
          <li>Report text is sent to your local Java and Python services. The default build calls no external AI provider.</li>
        </ul>
        <button className="btn danger" onClick={() => { if (confirm('Delete all saved reports and sign out?')) onWipe(); }}>Delete all my data</button>
      </div>
    </div>
  );
}
