import { StrictMode, useEffect, useState } from 'react';
import { createRoot } from 'react-dom/client';
// @ts-ignore
import './styles.css';

const API = 'http://localhost:8080/api/equipment';
type Row = Record<string, unknown>;

const LABELS: Record<string, string> = {
    name: 'Nom',
    category: 'Catégorie',
    available: 'Disponible',
    status: 'Statut',
    borrower: 'Emprunteur',
    borrowerFirstName: 'Prénom emprunteur',
    borrowerLastName: 'Nom emprunteur',
    firstName: 'Prénom',
    lastName: 'Nom',
    borrowedAt: 'Date d\'emprunt',
    lastReturnedAt: 'Date de retour',
};

function formatValue(val: unknown): string {
    if (val === null || val === undefined || val === '') return '—';
    if (typeof val === 'boolean') return val ? 'Oui' : 'Non';
    return String(val);
}

// Détermine si l'équipement est disponible (selon le format renvoyé par l'API)
function isRowAvailable(r: Row): boolean {
    if (typeof r.available === 'boolean') return r.available;
    if (typeof r.status === 'string') {
        const s = r.status.toUpperCase();
        if (s === 'AVAILABLE' || s === 'DISPONIBLE') return true;
        if (s === 'BORROWED' || s === 'EMPRUNTE' || s === 'EMPRUNTÉ') return false;
    }
    if ('borrower' in r) return !r.borrower;
    return true;
}

function App() {
    const [rows, setRows] = useState<Row[]>([]);
    const [err, setErr] = useState('');

    // Formulaire de création (POST)
    const [name, setName] = useState('');
    const [category, setCategory] = useState('');

    // Gestion du mode "Emprunter" sur une ligne précise
    const [borrowingId, setBorrowingId] = useState<string | null>(null);
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');

    // Chargement du tableau (GET)
    async function loadEquipment() {
        try {
            const res = await fetch(API);
            const txt = await res.text();
            if (!res.ok) return setErr(`HTTP ${res.status} ${txt}`);
            const data = txt ? JSON.parse(txt) : [];
            setRows(Array.isArray(data) ? data : [data]);
            setErr('');
        } catch (e) {
            setErr((e as Error).message);
        }
    }

    useEffect(() => {
        loadEquipment();
    }, []);

    // Requête générique pour POST / PUT qui recharge le tableau après succès
    async function mutate(url: string, init: RequestInit) {
        try {
            const res = await fetch(url, init);
            const txt = await res.text();
            if (!res.ok) return setErr(`HTTP ${res.status} ${txt}`);
            setErr('');
            await loadEquipment();
            return true;
        } catch (e) {
            setErr((e as Error).message);
            return false;
        }
    }

    async function handleCreate(e: React.FormEvent) {
        e.preventDefault();
        if (!name.trim() || !category.trim()) return;
        const ok = await mutate(API, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name, category }),
        });
        if (ok) {
            setName('');
            setCategory('');
        }
    }

    async function handleBorrow(id: string) {
        if (!firstName.trim() || !lastName.trim()) return;
        const ok = await mutate(`${API}/${id}/borrow`, {
            method: 'PUT',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ firstName, lastName }),
        });
        if (ok) {
            setBorrowingId(null);
            setFirstName('');
            setLastName('');
        }
    }

    async function handleReturn(id: string) {
        await mutate(`${API}/${id}/return`, { method: 'PUT' });
    }

    // On exclut la colonne 'id' de l'affichage
    const cols = rows[0] ? Object.keys(rows[0]).filter((c) => c !== 'id') : [];

    return (
        <main className="container">
            {err && <p className="status error">{err}</p>}

            <table>
                <thead>
                <tr>
                    {cols.length ? (
                        cols.map((c) => <th key={c}>{LABELS[c] ?? c}</th>)
                    ) : (
                        <th>Équipements</th>
                    )}
                    <th>Actions</th>
                </tr>
                </thead>
                <tbody>
                {rows.length ? (
                    rows.map((r, i) => {
                        const rowId = String(r.id ?? '');
                        const isBorrowing = borrowingId === rowId;
                        const available = isRowAvailable(r);

                        return (
                            <tr key={rowId || i}>
                                {cols.map((c) => (
                                    <td key={c}>{formatValue(r[c])}</td>
                                ))}
                                <td className="actions">
                                    {isBorrowing ? (
                                        <div className="inline-form">
                                            <input
                                                placeholder="Prénom"
                                                value={firstName}
                                                onChange={(e) => setFirstName(e.target.value)}
                                            />
                                            <input
                                                placeholder="Nom"
                                                value={lastName}
                                                onChange={(e) => setLastName(e.target.value)}
                                            />
                                            <button onClick={() => handleBorrow(rowId)}>Valider</button>
                                            <button
                                                className="secondary"
                                                onClick={() => setBorrowingId(null)}
                                            >
                                                Annuler
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="inline-form">
                                            {available ? (
                                                <button onClick={() => setBorrowingId(rowId)}>
                                                    Emprunter
                                                </button>
                                            ) : (
                                                <button
                                                    className="secondary"
                                                    onClick={() => handleReturn(rowId)}
                                                >
                                                    Rendre
                                                </button>
                                            )}
                                        </div>
                                    )}
                                </td>
                            </tr>
                        );
                    })
                ) : (
                    <tr>
                        <td colSpan={cols.length + 1}>Aucune donnée</td>
                    </tr>
                )}
                </tbody>
            </table>

            <form className="create-form" onSubmit={handleCreate}>
                <input
                    placeholder="Nom de l'équipement"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                />
                <input
                    placeholder="Catégorie"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                    required
                />
                <button type="submit">Ajouter</button>
            </form>
        </main>
    );
}

createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <App />
    </StrictMode>
);