import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
// @ts-ignore
import './styles.css';

const API = 'http://localhost:8080/api/equipment';
type Row = Record<string, unknown>; //data en json

function Table({ rows, err }: { rows: Row[]; err: string }) {
  const cols = rows[0] ? Object.keys(rows[0]) : [];
  return (
      <>
        {err && <p className="status error">{err}</p>}
        <table>
          <thead><tr>{cols.length ? cols.map((c) => <th key={c}>{c}</th>) : <th>Résultat</th>}</tr></thead>
          <tbody>
          {rows.length ? rows.map((r, i) => (
              <tr key={i}>{cols.map((c) => <td key={c}>{String(r[c] ?? '—')}</td>)}</tr>
          )) : <tr><td>Aucune donnée</td></tr>}
          </tbody>
        </table>
      </>
  );
}

function App() {
  const [getState, setGetState] = useState<{ rows: Row[]; err: string }>({ rows: [], err: '' });
  const [postState, setPostState] = useState<{ rows: Row[]; err: string }>({ rows: [], err: '' });
  const [borrowState, setBorrowState] = useState<{ rows: Row[]; err: string }>({ rows: [], err: '' });
  const [returnState, setReturnState] = useState<{ rows: Row[]; err: string }>({ rows: [], err: '' });
  const [name, setName] = useState(''); const [category, setCategory] = useState('');
  const [id, setId] = useState(''); const [firstName, setFirstName] = useState(''); const [lastName, setLastName] = useState('');

  async function req(url: string, init: RequestInit | undefined, set: typeof setGetState) {
    try {
      const res = await fetch(url, init);
      const txt = await res.text();
      if (!res.ok) return set({ rows: [], err: `HTTP ${res.status} ${txt}` });
      const data = txt ? JSON.parse(txt) : [];
      set({ rows: Array.isArray(data) ? data : [data], err: '' });
    } catch (e) {
      set({ rows: [], err: (e as Error).message });
    }
  }

  return (
      <main className="container">
        <button onClick={() => req(API, undefined, setGetState)}>GET</button>
        <Table {...getState} />

        <input placeholder="name" value={name} onChange={(e) => setName(e.target.value)} />
        <input placeholder="category" value={category} onChange={(e) => setCategory(e.target.value)} />
        <button onClick={() => req(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, category }) }, setPostState)}>POST</button>
        <Table {...postState} />

        <input placeholder="id" value={id} onChange={(e) => setId(e.target.value)} />
        <input placeholder="firstName" value={firstName} onChange={(e) => setFirstName(e.target.value)} />
        <input placeholder="lastName" value={lastName} onChange={(e) => setLastName(e.target.value)} />
        <button onClick={() => req(`${API}/${id}/borrow`, { method: 'PUT', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ firstName, lastName }) }, setBorrowState)}>PUT borrow</button>
        <Table {...borrowState} />

        <input placeholder="id" value={id} onChange={(e) => setId(e.target.value)} />
        <button onClick={() => req(`${API}/${id}/return`, { method: 'PUT' }, setReturnState)}>PUT return</button>
        <Table {...returnState} />
      </main>
  );
}

createRoot(document.getElementById('root')!).render(<StrictMode><App /></StrictMode>);