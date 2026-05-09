'use client';

import { useState, useEffect, Ref } from 'react';
import { BookOpen, Trash2, ChevronDown, ChevronUp, Plus } from 'lucide-react';
import { useGamification } from '@/contexts/GamificationContext';
import { getTodayKey } from '@/utils/dateUtils';
import CardControls from './CardControls';

type Book = {
    id: string;
    title: string;
    currentPage: number;
    totalPages: number;
    addedDate: string;
    finished: boolean;
};

interface Props {
    collapsed?: boolean;
    pinned?: boolean;
    onToggleCollapse?: () => void;
    onTogglePin?: () => void;
    ref?: Ref<HTMLDivElement>;
}

const STORAGE_KEY = 'reading_books';

function loadBooks(): Book[] {
    try {
        const raw = localStorage.getItem(STORAGE_KEY);
        return raw ? JSON.parse(raw) : [];
    } catch {
        return [];
    }
}

function saveBooks(books: Book[]) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(books));
}

export default function ReadingCard({
    collapsed = false, pinned = false,
    onToggleCollapse, onTogglePin,
    ref,
}: Props) {
    const [books, setBooks] = useState<Book[]>([]);
    const [titleInput, setTitleInput] = useState('');
    const [pagesInput, setPagesInput] = useState('');
    const [showAddForm, setShowAddForm] = useState(false);
    const [showFinished, setShowFinished] = useState(false);
    const [pageInputs, setPageInputs] = useState<Record<string, string>>({});
    const isCollapsed = collapsed && !pinned;
    const { awardXP } = useGamification();

    useEffect(() => {
        setBooks(loadBooks());
    }, []);

    function persist(updated: Book[]) {
        setBooks(updated);
        saveBooks(updated);
    }

    function addBook() {
        const title = titleInput.trim();
        const total = parseInt(pagesInput);
        if (!title || isNaN(total) || total <= 0) return;

        const today = new Date();
        const addedDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, '0')}-${String(today.getDate()).padStart(2, '0')}`;

        const newBook: Book = {
            id: Date.now().toString(),
            title,
            currentPage: 0,
            totalPages: total,
            addedDate,
            finished: false,
        };
        persist([...books, newBook]);
        setTitleInput('');
        setPagesInput('');
        setShowAddForm(false);
    }

    function deleteBook(id: string) {
        persist(books.filter(b => b.id !== id));
    }

    function updatePage(id: string) {
        const raw = pageInputs[id] ?? '';
        const page = parseInt(raw);
        if (isNaN(page) || page < 0) return;
        persist(books.map(b => {
            if (b.id !== id) return b;
            const clamped = Math.min(page, b.totalPages);
            return { ...b, currentPage: clamped, finished: clamped >= b.totalPages };
        }));
        setPageInputs(prev => ({ ...prev, [id]: '' }));
        // Award XP for updating reading progress (once per day)
        awardXP('reading_update', getTodayKey());
    }

    const activeBooks = books.filter(b => !b.finished);
    const finishedBooks = books.filter(b => b.finished);
    const totalPagesRead = books.reduce((s, b) => s + b.currentPage, 0);
    const hasBooks = books.length > 0;

    return (
        <div
            ref={ref}
            className={`card p-5 flex flex-col gap-4 drag-handle-wrapper${pinned ? ' card-pinned' : ''}`}
        >
            {/* Header */}
            <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <div style={{ background: 'rgba(6,182,212,0.12)', borderRadius: 8, padding: '6px' }}>
                        <BookOpen size={15} style={{ color: '#06b6d4' }} />
                    </div>
                    <span className="section-title">Reading</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span className="badge" style={{ background: 'rgba(6,182,212,0.12)', color: '#06b6d4' }}>
                        {activeBooks.length} book{activeBooks.length !== 1 ? 's' : ''}
                    </span>
                    {onToggleCollapse && onTogglePin && (
                        <CardControls collapsed={collapsed} pinned={pinned} onToggleCollapse={onToggleCollapse} onTogglePin={onTogglePin} />
                    )}
                </div>
            </div>

            {!isCollapsed && (
                <>
                    {/* Add book toggle / form */}
                    {(!hasBooks || showAddForm) ? (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                            <input
                                className="input-field"
                                placeholder="Book title…"
                                value={titleInput}
                                onChange={e => setTitleInput(e.target.value)}
                                onKeyDown={e => e.key === 'Enter' && addBook()}
                            />
                            <div style={{ display: 'flex', gap: 8 }}>
                                <input
                                    type="number"
                                    className="input-field"
                                    placeholder="Total pages"
                                    value={pagesInput}
                                    min={1}
                                    onChange={e => setPagesInput(e.target.value)}
                                    onKeyDown={e => e.key === 'Enter' && addBook()}
                                />
                                <button
                                    onClick={addBook}
                                    style={{
                                        background: 'rgba(6,182,212,0.15)', border: '1px solid rgba(6,182,212,0.3)',
                                        borderRadius: 8, padding: '6px 14px', cursor: 'pointer',
                                        color: '#06b6d4', fontSize: 13, fontWeight: 600, whiteSpace: 'nowrap',
                                    }}
                                >
                                    Add book
                                </button>
                            </div>
                            {hasBooks && (
                                <button
                                    onClick={() => setShowAddForm(false)}
                                    style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#4a7a99', fontSize: 11, textAlign: 'left', padding: 0 }}
                                >
                                    Cancel
                                </button>
                            )}
                        </div>
                    ) : (
                        <button
                            onClick={() => setShowAddForm(true)}
                            style={{
                                display: 'flex', alignItems: 'center', gap: 6,
                                background: 'rgba(6,182,212,0.08)', border: '1px dashed rgba(6,182,212,0.3)',
                                borderRadius: 8, padding: '8px 12px', cursor: 'pointer',
                                color: '#4a7a99', fontSize: 12, width: '100%',
                            }}
                        >
                            <Plus size={13} style={{ color: '#06b6d4' }} />
                            Add a book
                        </button>
                    )}

                    {/* Empty state */}
                    {!hasBooks && (
                        <div style={{ textAlign: 'center', color: '#4a7a99', fontSize: 13, padding: '12px 0' }}>
                            No books added yet. Start tracking your reading!
                        </div>
                    )}

                    {/* Active books list */}
                    {activeBooks.length > 0 && (
                        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                            {activeBooks.map(book => {
                                const pct = book.totalPages > 0 ? Math.min(100, (book.currentPage / book.totalPages) * 100) : 0;
                                return (
                                    <div key={book.id} style={{
                                        background: '#0c2d4a', borderRadius: 10, padding: '12px 14px',
                                        border: '1px solid #1e3a55', display: 'flex', flexDirection: 'column', gap: 8,
                                    }}>
                                        {/* Row 1: title + delete */}
                                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                                            <span style={{ color: '#e2f4ff', fontWeight: 500, fontSize: 13, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                                                {book.title}
                                            </span>
                                            <button
                                                onClick={() => deleteBook(book.id)}
                                                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#4a7a99', padding: 0, display: 'flex', alignItems: 'center', flexShrink: 0 }}
                                            >
                                                <Trash2 size={13} />
                                            </button>
                                        </div>

                                        {/* Row 2: progress bar */}
                                        <div style={{ height: 4, background: '#1e3a55', borderRadius: 999, overflow: 'hidden' }}>
                                            <div style={{
                                                height: '100%', borderRadius: 999,
                                                width: `${pct}%`,
                                                background: pct >= 100 ? '#34d399' : '#06b6d4',
                                                transition: 'width 0.4s cubic-bezier(0.4,0,0.2,1)',
                                            }} />
                                        </div>

                                        {/* Row 3: page info */}
                                        <div style={{ fontSize: 11, color: '#4a7a99' }}>
                                            Page {book.currentPage} / {book.totalPages} &nbsp;·&nbsp; {pct.toFixed(0)}% complete
                                        </div>

                                        {/* Row 4: update controls */}
                                        <div style={{ display: 'flex', gap: 6 }}>
                                            <input
                                                type="number"
                                                className="input-field"
                                                placeholder={`Current page (max ${book.totalPages})`}
                                                value={pageInputs[book.id] ?? ''}
                                                min={0}
                                                max={book.totalPages}
                                                onChange={e => setPageInputs(prev => ({ ...prev, [book.id]: e.target.value }))}
                                                onKeyDown={e => e.key === 'Enter' && updatePage(book.id)}
                                                style={{ fontSize: 12, padding: '5px 8px' }}
                                            />
                                            <button
                                                onClick={() => updatePage(book.id)}
                                                style={{
                                                    background: 'rgba(6,182,212,0.12)', border: '1px solid rgba(6,182,212,0.25)',
                                                    borderRadius: 7, padding: '5px 10px', cursor: 'pointer',
                                                    color: '#06b6d4', fontSize: 11, fontWeight: 600, whiteSpace: 'nowrap',
                                                }}
                                            >
                                                Update
                                            </button>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    )}

                    {/* Finished books section */}
                    {finishedBooks.length > 0 && (
                        <div>
                            <button
                                onClick={() => setShowFinished(v => !v)}
                                style={{
                                    display: 'flex', alignItems: 'center', gap: 5,
                                    background: 'none', border: 'none', cursor: 'pointer',
                                    color: '#4a7a99', fontSize: 12, padding: 0,
                                }}
                            >
                                {showFinished ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                                {finishedBooks.length} finished
                            </button>

                            {showFinished && (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 8 }}>
                                    {finishedBooks.map(book => (
                                        <div key={book.id} style={{
                                            background: '#0c2d4a', borderRadius: 10, padding: '10px 14px',
                                            border: '1px solid #1e3a55', opacity: 0.5,
                                            display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 8,
                                        }}>
                                            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                                <span style={{ color: '#34d399', fontSize: 13 }}>✓</span>
                                                <span style={{ color: '#e2f4ff', fontSize: 13, fontWeight: 500 }}>{book.title}</span>
                                            </div>
                                            <button
                                                onClick={() => deleteBook(book.id)}
                                                style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#4a7a99', padding: 0, display: 'flex', alignItems: 'center' }}
                                            >
                                                <Trash2 size={12} />
                                            </button>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {/* Stats row */}
                    {hasBooks && (
                        <div style={{ fontSize: 11, color: '#4a7a99', borderTop: '1px solid #1e3a55', paddingTop: 10 }}>
                            {totalPagesRead.toLocaleString()} pages read total
                            {finishedBooks.length > 0 && ` · ${finishedBooks.length} book${finishedBooks.length !== 1 ? 's' : ''} finished`}
                        </div>
                    )}
                </>
            )}
        </div>
    );
}
