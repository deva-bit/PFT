import { useEffect, useMemo, useState } from 'react';
import { useAuth } from './context/AuthContext';
import { hasSupabaseConfig, supabase } from './lib/supabase';

const defaultExpense = { category: '', amount: '', txn_date: '', note: '' };
const defaultSaving = { amount: '', snapshot_date: '' };
const defaultInvestment = { name: '', amount_invested: '', current_value: '' };
const defaultGoal = { title: '', target_amount: '', current_amount: '', target_date: '' };
const navItems = [
  { key: 'Dashboard', icon: 'dashboard' },
  { key: 'Expenses', icon: 'expenses' },
  { key: 'Savings', icon: 'savings' },
  { key: 'Investments', icon: 'investments' },
  { key: 'Goals', icon: 'goals' },
  { key: 'Reports', icon: 'reports' },
];

function currency(value) {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(Number(value || 0));
}

function toDate(value) {
  return value ? new Date(value) : null;
}

function formatPct(value) {
  const rounded = Number.isFinite(value) ? value : 0;
  return `${Math.round(rounded)}%`;
}

function daysBetween(a, b) {
  return Math.ceil((a - b) / (1000 * 60 * 60 * 24));
}

function getPeriodDays(period) {
  if (period === 'week') return 7;
  if (period === 'quarter') return 90;
  return 30;
}

function Icon({ name }) {
  if (name === 'dashboard') return <svg viewBox="0 0 24 24"><path d="M3 3h8v8H3zM13 3h8v5h-8zM13 10h8v11h-8zM3 13h8v8H3z" /></svg>;
  if (name === 'expenses') return <svg viewBox="0 0 24 24"><path d="M4 4h16v4H4zm0 6h10v10H4zm12 2h4v8h-4z" /></svg>;
  if (name === 'savings') return <svg viewBox="0 0 24 24"><path d="M12 2a5 5 0 015 5c0 3-2 4-5 5s-5 2-5 5a5 5 0 0010 0h3a8 8 0 11-16 0c0-5 3-7 8-8 2-.5 3-1.3 3-2.7A2 2 0 0012 5z" /></svg>;
  if (name === 'investments') return <svg viewBox="0 0 24 24"><path d="M4 19h16v2H4zm2-2l4-6 3 4 5-8 2 1-7 11-3-4-2 3z" /></svg>;
  if (name === 'goals') return <svg viewBox="0 0 24 24"><path d="M12 2l7 4v6c0 5-3.5 8-7 10-3.5-2-7-5-7-10V6zm0 5a3 3 0 100 6 3 3 0 000-6z" /></svg>;
  if (name === 'reports') return <svg viewBox="0 0 24 24"><path d="M5 3h10l4 4v14H5zm9 1v4h4M8 12h8v2H8zm0 4h8v2H8z" /></svg>;
  if (name === 'net') return <svg viewBox="0 0 24 24"><path d="M4 17l5-6 4 3 7-8v11H4z" /></svg>;
  if (name === 'cash') return <svg viewBox="0 0 24 24"><path d="M3 6h18v12H3zm4 3h10v6H7z" /></svg>;
  if (name === 'rate') return <svg viewBox="0 0 24 24"><path d="M12 2a10 10 0 1010 10h-2a8 8 0 11-8-8zM11 7h2v6h-2zm0 8h2v2h-2z" /></svg>;
  if (name === 'health') return <svg viewBox="0 0 24 24"><path d="M12 21s-7-4.5-9-9c-2-4.8 2-9 6-7 1.4.7 2.2 1.8 3 3 .8-1.2 1.6-2.3 3-3 4-2 8 2.2 6 7-2 4.5-9 9-9 9z" /></svg>;
  return null;
}

function AuthScreen() {
  const [isSignup, setIsSignup] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const onSubmit = async (event) => {
    event.preventDefault();
    setSubmitting(true);
    setMessage('');
    if (!hasSupabaseConfig) {
      setMessage('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY to .env and restart the app.');
      setSubmitting(false);
      return;
    }

    if (isSignup) {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: fullName } },
      });
      setMessage(error ? error.message : 'Account created. Check your email for verification.');
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) setMessage(error.message);
    }

    setSubmitting(false);
  };

  return (
    <div className="auth-shell">
      <div className="auth-card">
        <h1>Personal Finance Tracker</h1>
        <p>Data-driven multi-user tracker with private records per account.</p>
        <form onSubmit={onSubmit} className="auth-form">
          {isSignup && (
            <label>
              Full name
              <input value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="Your name" required />
            </label>
          )}
          <label>
            Email
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required />
          </label>
          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Min 6 characters"
              minLength={6}
              required
            />
          </label>
          <button type="submit" disabled={submitting}>
            {submitting ? 'Please wait...' : isSignup ? 'Create account' : 'Log in'}
          </button>
        </form>
        <button className="ghost" onClick={() => setIsSignup((prev) => !prev)}>
          {isSignup ? 'Already have an account? Log in' : 'New here? Create account'}
        </button>
        {message && <p className="message">{message}</p>}
      </div>
    </div>
  );
}

function KpiCard({ title, value, trend, tone = 'neutral', icon }) {
  return (
    <article className={`kpi-card ${tone}`}>
      <span className="kpi-title"><Icon name={icon} />{title}</span>
      <strong>{value}</strong>
      <small>{trend}</small>
    </article>
  );
}

function LineChart({ points }) {
  if (!points.length) return <p className="empty">No trend data yet.</p>;
  const width = 360;
  const height = 130;
  const max = Math.max(...points.map((p) => p.value), 0);
  const min = Math.min(...points.map((p) => p.value), 0);
  const range = max - min || 1;
  const coords = points
    .map((point, index) => {
      const x = (index / (points.length - 1 || 1)) * width;
      const y = height - ((point.value - min) / range) * height;
      return `${x},${y}`;
    })
    .join(' ');

  return (
    <div className="line-chart-wrap">
      <svg viewBox={`0 0 ${width} ${height + 10}`}>
        <polyline points={coords} fill="none" stroke="#1d7874" strokeWidth="4" strokeLinecap="round" />
      </svg>
      <div className="axis-row">
        {points.map((point) => (
          <span key={point.label}>{point.label}</span>
        ))}
      </div>
    </div>
  );
}

function Bars({ rows, onSelect, selected }) {
  const max = Math.max(...rows.map((row) => row.value), 1);
  if (!rows.length) return <p className="empty">No category data yet.</p>;
  return (
    <div className="bar-list">
      {rows.map((row) => (
        <button
          type="button"
          key={row.label}
          className={`bar-row interactive ${selected === row.label ? 'active' : ''}`}
          onClick={() => onSelect(selected === row.label ? '' : row.label)}
        >
          <div className="bar-meta">
            <span>{row.label}</span>
            <strong>{currency(row.value)}</strong>
          </div>
          <div className="bar-track">
            <div style={{ width: `${Math.round((row.value / max) * 100)}%` }} />
          </div>
        </button>
      ))}
    </div>
  );
}

function Donut({ pct, label }) {
  const safe = Math.max(0, Math.min(100, Math.round(pct)));
  return (
    <div className="donut-wrap">
      <div className="donut" style={{ background: `conic-gradient(#1d7874 ${safe}%, #d9e2f0 ${safe}% 100%)` }}>
        <div>{safe}%</div>
      </div>
      <p>{label}</p>
    </div>
  );
}

function YearCalendarHeatmap({
  onPrev,
  onNext,
  yearData,
  valueLabel,
}) {
  return (
    <div className="month-calendar">
      <div className="calendar-toolbar">
        <div className="calendar-nav">
          <button type="button" onClick={onPrev}>Prev</button>
          <p className="card-sub">{yearData.label}</p>
          <button type="button" onClick={onNext}>Next</button>
        </div>
      </div>
      <p className="card-sub">{valueLabel}</p>
      <div className="year-grid">
        {yearData.months.map((m) => {
          const intensity = m.total > 0 ? 0.12 + (m.total / (yearData.maxSpend || 1)) * 0.88 : 0.08;
          return (
            <div
              key={m.label}
              className="year-cell"
              style={{ backgroundColor: `rgba(39, 108, 182, ${Math.min(1, intensity)})` }}
              title={`${m.label}: ${currency(m.total)}`}
            >
              <span>{m.label}</span>
              <strong>{currency(m.total)}</strong>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function AppShell() {
  const { user, signOut } = useAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [activeNav, setActiveNav] = useState('Dashboard');
  const [transactions, setTransactions] = useState([]);
  const [savings, setSavings] = useState([]);
  const [investments, setInvestments] = useState([]);
  const [goals, setGoals] = useState([]);

  const [expenseInput, setExpenseInput] = useState(defaultExpense);
  const [savingInput, setSavingInput] = useState(defaultSaving);
  const [investmentInput, setInvestmentInput] = useState(defaultInvestment);
  const [goalInput, setGoalInput] = useState(defaultGoal);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [newCategoryName, setNewCategoryName] = useState('');
  const [categoryChoice, setCategoryChoice] = useState('');
  const [expenseEdit, setExpenseEdit] = useState({ id: '', category: '', amount: '', txn_date: '', note: '' });
  const [savingsEdit, setSavingsEdit] = useState({ id: '', snapshot_date: '', amount: '' });
  const [investmentEdit, setInvestmentEdit] = useState({ id: '', updated_at: '', name: '', amount_invested: '', current_value: '' });
  const [goalQuickUpdate, setGoalQuickUpdate] = useState({});
  const [calendarCursor, setCalendarCursor] = useState(() => new Date());
  const [expenseSearch, setExpenseSearch] = useState('');
  const [expenseSortField, setExpenseSortField] = useState('date');
  const [expenseSortDir, setExpenseSortDir] = useState('desc');
  const [expensePage, setExpensePage] = useState(1);
  const [expensePageSize, setExpensePageSize] = useState(8);
  const [savingsSearch, setSavingsSearch] = useState('');
  const [savingsSortField, setSavingsSortField] = useState('date');
  const [savingsSortDir, setSavingsSortDir] = useState('desc');
  const [savingsPage, setSavingsPage] = useState(1);
  const [savingsPageSize, setSavingsPageSize] = useState(8);
  const [investmentSearch, setInvestmentSearch] = useState('');
  const [investmentSortField, setInvestmentSortField] = useState('date');
  const [investmentSortDir, setInvestmentSortDir] = useState('desc');
  const [investmentPage, setInvestmentPage] = useState(1);
  const [investmentPageSize, setInvestmentPageSize] = useState(8);

  const loadData = async () => {
    setLoading(true);
    setError('');
    const [txnRes, savingsRes, investmentRes, goalsRes] = await Promise.all([
      supabase.from('transactions').select('*').order('txn_date', { ascending: false }).limit(300),
      supabase.from('savings').select('*').order('snapshot_date', { ascending: false }).limit(60),
      supabase.from('investments').select('*').order('updated_at', { ascending: false }).limit(80),
      supabase.from('goals').select('*').order('created_at', { ascending: false }).limit(80),
    ]);

    const firstError = txnRes.error || savingsRes.error || investmentRes.error || goalsRes.error;
    if (firstError) {
      setError(firstError.message);
    } else {
      setTransactions(txnRes.data || []);
      setSavings(savingsRes.data || []);
      setInvestments(investmentRes.data || []);
      setGoals(goalsRes.data || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const now = new Date();
  const period = 'month';
  const periodDays = getPeriodDays(period);
  const periodStart = new Date(now);
  periodStart.setDate(now.getDate() - periodDays + 1);

  const previousStart = new Date(periodStart);
  previousStart.setDate(periodStart.getDate() - periodDays);

  const filteredTx = useMemo(
    () => transactions.filter((tx) => {
      const d = toDate(tx.txn_date);
      return d && d >= periodStart && d <= now;
    }),
    [transactions, periodStart, now]
  );

  const previousTx = useMemo(
    () => transactions.filter((tx) => {
      const d = toDate(tx.txn_date);
      return d && d >= previousStart && d < periodStart;
    }),
    [transactions, previousStart, periodStart]
  );

  const filteredExpenses = useMemo(
    () =>
      filteredTx.filter(
        (tx) => tx.type === 'expense' && (!selectedCategory || tx.category === selectedCategory)
      ),
    [filteredTx, selectedCategory]
  );

  const periodExpenses = useMemo(
    () => filteredTx.filter((tx) => tx.type === 'expense'),
    [filteredTx]
  );

  const expenseTableRows = useMemo(() => {
    const q = expenseSearch.trim().toLowerCase();
    let rows = periodExpenses;
    if (q) {
      rows = rows.filter((r) => {
        const cat = (r.category || '').toLowerCase();
        const note = (r.note || '').toLowerCase();
        return cat.includes(q) || note.includes(q);
      });
    }

    const sorted = [...rows].sort((a, b) => {
      if (expenseSortField === 'amount') {
        return expenseSortDir === 'asc'
          ? Number(a.amount) - Number(b.amount)
          : Number(b.amount) - Number(a.amount);
      }
      const ad = new Date(a.txn_date || 0).getTime();
      const bd = new Date(b.txn_date || 0).getTime();
      return expenseSortDir === 'asc' ? ad - bd : bd - ad;
    });

    return sorted;
  }, [periodExpenses, expenseSearch, expenseSortField, expenseSortDir]);

  const expenseTotalPages = Math.max(1, Math.ceil(expenseTableRows.length / expensePageSize));
  const expensePageRows = useMemo(() => {
    const start = (expensePage - 1) * expensePageSize;
    return expenseTableRows.slice(start, start + expensePageSize);
  }, [expenseTableRows, expensePage, expensePageSize]);

  useEffect(() => {
    if (expensePage > expenseTotalPages) {
      setExpensePage(expenseTotalPages);
    }
  }, [expensePage, expenseTotalPages]);

  const savingsTableRows = useMemo(() => {
    const q = savingsSearch.trim().toLowerCase();
    let rows = savings;
    if (q) {
      rows = rows.filter((r) => (r.snapshot_date || '').toLowerCase().includes(q));
    }
    const sorted = [...rows].sort((a, b) => {
      if (savingsSortField === 'amount') {
        return savingsSortDir === 'asc'
          ? Number(a.amount) - Number(b.amount)
          : Number(b.amount) - Number(a.amount);
      }
      const ad = new Date(a.snapshot_date || 0).getTime();
      const bd = new Date(b.snapshot_date || 0).getTime();
      return savingsSortDir === 'asc' ? ad - bd : bd - ad;
    });
    return sorted;
  }, [savings, savingsSearch, savingsSortField, savingsSortDir]);

  const savingsTotalPages = Math.max(1, Math.ceil(savingsTableRows.length / savingsPageSize));
  const savingsPageRows = useMemo(() => {
    const start = (savingsPage - 1) * savingsPageSize;
    return savingsTableRows.slice(start, start + savingsPageSize);
  }, [savingsTableRows, savingsPage, savingsPageSize]);

  useEffect(() => {
    if (savingsPage > savingsTotalPages) {
      setSavingsPage(savingsTotalPages);
    }
  }, [savingsPage, savingsTotalPages]);

  const investmentTableRows = useMemo(() => {
    const q = investmentSearch.trim().toLowerCase();
    let rows = investments;
    if (q) {
      rows = rows.filter((r) => {
        const name = (r.name || '').toLowerCase();
        return name.includes(q);
      });
    }
    const sorted = [...rows].sort((a, b) => {
      if (investmentSortField === 'amount') {
        return investmentSortDir === 'asc'
          ? Number(a.current_value) - Number(b.current_value)
          : Number(b.current_value) - Number(a.current_value);
      }
      const ad = new Date(a.updated_at || a.created_at || 0).getTime();
      const bd = new Date(b.updated_at || b.created_at || 0).getTime();
      return investmentSortDir === 'asc' ? ad - bd : bd - ad;
    });
    return sorted;
  }, [investments, investmentSearch, investmentSortField, investmentSortDir]);

  const investmentTotalPages = Math.max(1, Math.ceil(investmentTableRows.length / investmentPageSize));
  const investmentPageRows = useMemo(() => {
    const start = (investmentPage - 1) * investmentPageSize;
    return investmentTableRows.slice(start, start + investmentPageSize);
  }, [investmentTableRows, investmentPage, investmentPageSize]);

  useEffect(() => {
    if (investmentPage > investmentTotalPages) {
      setInvestmentPage(investmentTotalPages);
    }
  }, [investmentPage, investmentTotalPages]);

  const metrics = useMemo(() => {
    const income = filteredTx.filter((t) => t.type === 'income').reduce((sum, t) => sum + Number(t.amount), 0);
    const expenses = filteredTx.filter((t) => t.type === 'expense').reduce((sum, t) => sum + Number(t.amount), 0);
    const prevIncome = previousTx.filter((t) => t.type === 'income').reduce((sum, t) => sum + Number(t.amount), 0);
    const prevExpenses = previousTx.filter((t) => t.type === 'expense').reduce((sum, t) => sum + Number(t.amount), 0);

    const latestSavings = savings.length ? Number(savings[0].amount) : 0;
    const invested = investments.reduce((sum, row) => sum + Number(row.amount_invested), 0);
    const currentInvestment = investments.reduce((sum, row) => sum + Number(row.current_value), 0);

    const netWorth = latestSavings + currentInvestment;
    const cashFlow = income - expenses;
    const prevCashFlow = prevIncome - prevExpenses;
    const savingsRate = income > 0 ? ((income - expenses) / income) * 100 : 0;
    const invReturn = invested > 0 ? ((currentInvestment - invested) / invested) * 100 : 0;

    const targetSum = goals.reduce((sum, g) => sum + Number(g.target_amount), 0);
    const currentSum = goals.reduce((sum, g) => sum + Number(g.current_amount), 0);
    const baseGoalProgress = targetSum > 0 ? (currentSum / targetSum) * 100 : 0;
    const overduePenalty = goals.filter((g) => g.target_date && toDate(g.target_date) < now && Number(g.current_amount) < Number(g.target_amount)).length * 10;
    const goalHealth = Math.max(0, Math.min(100, baseGoalProgress - overduePenalty));

    return {
      income,
      expenses,
      prevExpenses,
      netWorth,
      cashFlow,
      prevCashFlow,
      savingsRate,
      invReturn,
      goalHealth,
    };
  }, [filteredTx, previousTx, savings, investments, goals, now]);

  const trendPoints = useMemo(() => {
    const bucketCount = period === 'week' ? 7 : period === 'quarter' ? 12 : 6;
    const step = Math.max(1, Math.floor(periodDays / bucketCount));
    const buckets = [];

    for (let i = bucketCount - 1; i >= 0; i -= 1) {
      const start = new Date(now);
      start.setDate(now.getDate() - i * step - (step - 1));
      const end = new Date(now);
      end.setDate(now.getDate() - i * step);

      const value = transactions.reduce((sum, row) => {
        const d = toDate(row.txn_date);
        if (!d || d < start || d > end) return sum;
        const signed = row.type === 'income' ? Number(row.amount) : -Number(row.amount);
        return sum + signed;
      }, 0);

      buckets.push({
        label: `${end.getMonth() + 1}/${end.getDate()}`,
        value,
      });
    }

    return buckets;
  }, [transactions, now, period, periodDays]);

  const expenseByCategory = useMemo(() => {
    const map = {};
    filteredTx
      .filter((tx) => tx.type === 'expense')
      .forEach((tx) => {
        map[tx.category] = (map[tx.category] || 0) + Number(tx.amount);
      });

    return Object.entries(map)
      .map(([label, value]) => ({ label, value }))
      .sort((a, b) => b.value - a.value)
      .slice(0, 5);
  }, [filteredTx]);

  const allExpenseCategories = useMemo(
    () =>
      Array.from(
        new Set(
          transactions
            .filter((t) => t.type === 'expense')
            .map((t) => (t.category || '').trim())
            .filter(Boolean)
        )
      ).sort((a, b) => a.localeCompare(b)),
    [transactions]
  );

  const expenseYearCalendar = useMemo(() => {
    const year = calendarCursor.getFullYear();
    const months = Array.from({ length: 12 }, (_, m) => {
      const start = new Date(year, m, 1);
      const end = new Date(year, m + 1, 1);
      const total = transactions
        .filter((t) => t.type === 'expense')
        .reduce((sum, t) => {
          const d = toDate(t.txn_date);
          if (!d || d < start || d >= end) return sum;
          return sum + Number(t.amount);
        }, 0);
      return {
        label: start.toLocaleString('en-US', { month: 'short' }),
        total,
      };
    });

    return {
      months,
      maxSpend: Math.max(...months.map((m) => m.total), 0),
      label: String(year),
    };
  }, [transactions, calendarCursor]);

  const savingsYearCalendar = useMemo(() => {
    const year = calendarCursor.getFullYear();
    const months = Array.from({ length: 12 }, (_, m) => {
      const start = new Date(year, m, 1);
      const end = new Date(year, m + 1, 1);
      const total = savings.reduce((sum, row) => {
        const d = toDate(row.snapshot_date);
        if (!d || d < start || d >= end) return sum;
        return sum + Number(row.amount);
      }, 0);
      return { label: start.toLocaleString('en-US', { month: 'short' }), total };
    });
    return { months, maxSpend: Math.max(...months.map((m) => m.total), 0), label: String(year) };
  }, [savings, calendarCursor]);

  const investmentYearCalendar = useMemo(() => {
    const year = calendarCursor.getFullYear();
    const months = Array.from({ length: 12 }, (_, m) => {
      const start = new Date(year, m, 1);
      const end = new Date(year, m + 1, 1);
      const total = investments.reduce((sum, row) => {
        const d = toDate(row.updated_at || row.created_at);
        if (!d || d < start || d >= end) return sum;
        return sum + Number(row.current_value);
      }, 0);
      return { label: start.toLocaleString('en-US', { month: 'short' }), total };
    });
    return { months, maxSpend: Math.max(...months.map((m) => m.total), 0), label: String(year) };
  }, [investments, calendarCursor]);

  const budgetVsActual = useMemo(() => {
    const current = {};
    const previous = {};

    filteredTx.filter((t) => t.type === 'expense').forEach((t) => {
      current[t.category] = (current[t.category] || 0) + Number(t.amount);
    });

    previousTx.filter((t) => t.type === 'expense').forEach((t) => {
      previous[t.category] = (previous[t.category] || 0) + Number(t.amount);
    });

    return Object.keys(current)
      .slice(0, 5)
      .map((category) => {
        const baseline = previous[category] || current[category] * 0.85;
        return {
          category,
          actual: current[category],
          budget: baseline,
          over: current[category] > baseline,
        };
      });
  }, [filteredTx, previousTx]);

  const insights = useMemo(() => {
    const list = [];
    if (metrics.prevExpenses > 0) {
      const change = ((metrics.expenses - metrics.prevExpenses) / metrics.prevExpenses) * 100;
      if (Math.abs(change) >= 10) {
        list.push(
          change > 0
            ? `Expenses are up ${Math.round(change)}% vs previous period. Review top categories now.`
            : `Expenses dropped ${Math.round(Math.abs(change))}% vs previous period. Keep this pace.`
        );
      }
    }

    const nearestGoal = goals
      .filter((g) => g.target_date)
      .sort((a, b) => toDate(a.target_date) - toDate(b.target_date))[0];
    if (nearestGoal) {
      const remaining = Number(nearestGoal.target_amount) - Number(nearestGoal.current_amount);
      const daysLeft = daysBetween(toDate(nearestGoal.target_date), now);
      if (daysLeft > 0 && remaining > 0) {
        list.push(`Goal "${nearestGoal.title}" needs ${currency(remaining)} in ${daysLeft} days.`);
      }
    }

    if (metrics.savingsRate < 20) {
      list.push('Savings rate is below 20%. Consider moving one discretionary category to a weekly cap.');
    }

    return list.slice(0, 3);
  }, [metrics, goals, now]);

  const trivia = useMemo(() => {
    const expenseDays = new Set(filteredTx.filter((t) => t.type === 'expense').map((t) => t.txn_date));
    let streak = 0;
    const cursor = new Date(now);
    for (let i = 0; i < 31; i += 1) {
      const key = cursor.toISOString().slice(0, 10);
      if (expenseDays.has(key)) break;
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    }

    const biggest = filteredTx
      .filter((t) => t.type === 'expense')
      .sort((a, b) => Number(b.amount) - Number(a.amount))[0];

    return {
      streak,
      biggest,
      topCategory: expenseByCategory[0],
    };
  }, [filteredTx, now, expenseByCategory]);

  const upcomingGoals = useMemo(
    () =>
      goals
        .filter((g) => g.target_date)
        .map((g) => ({ ...g, daysLeft: daysBetween(toDate(g.target_date), now) }))
        .filter((g) => g.daysLeft >= 0 && g.daysLeft <= 30)
        .sort((a, b) => a.daysLeft - b.daysLeft)
        .slice(0, 4),
    [goals, now]
  );

  const createRow = async (table, payload, clearFn) => {
    setError('');
    const { error: insertError } = await supabase.from(table).insert(payload);
    if (insertError) {
      setError(insertError.message);
      return;
    }
    clearFn();
    await loadData();
  };

  const deleteRow = async (table, id) => {
    setError('');
    const { error: deleteError } = await supabase.from(table).delete().eq('id', id);
    if (deleteError) {
      setError(deleteError.message);
      return;
    }
    await loadData();
  };

  const updateRow = async (table, id, payload) => {
    setError('');
    const { error: updateError } = await supabase.from(table).update(payload).eq('id', id);
    if (updateError) {
      setError(updateError.message);
      return;
    }
    await loadData();
  };

  const saveWeeklyExpense = async () => {
    const finalCategory = categoryChoice === '__new__' ? newCategoryName.trim() : (expenseInput.category || '').trim();
    if (!finalCategory || !expenseInput.amount) {
      setError('Weekly update needs category and amount.');
      return;
    }
    await createRow(
      'transactions',
      {
        user_id: user.id,
        type: 'expense',
        category: finalCategory,
        amount: Number(expenseInput.amount),
        txn_date: expenseInput.txn_date || new Date().toISOString().slice(0, 10),
        note: expenseInput.note,
      },
      () => {
        setExpenseInput(defaultExpense);
        setNewCategoryName('');
        setCategoryChoice('');
      }
    );
  };

  const dashboardView = (
    <>
      <section className="kpi-grid">
        <KpiCard title="Net Worth" value={currency(metrics.netWorth)} trend={`Cash+Portfolio`} tone="teal" icon="net" />
        <KpiCard title="Cash Flow" value={currency(metrics.cashFlow)} trend={`Prev ${currency(metrics.prevCashFlow)}`} tone={metrics.cashFlow >= 0 ? 'green' : 'red'} icon="cash" />
        <KpiCard title="Savings Rate" value={formatPct(metrics.savingsRate)} trend={`Income ${currency(metrics.income)}`} tone="amber" icon="rate" />
        <KpiCard title="Goal Health" value={formatPct(metrics.goalHealth)} trend="Progress and deadlines" tone="blue" icon="health" />
      </section>

      <section className="content-grid">
        <article className="card wide">
          <h2>Net cashflow trend</h2>
          <LineChart points={trendPoints} />
        </article>

        <article className="card">
          <h2>Investment return</h2>
          <Donut pct={Math.max(0, Math.min(100, metrics.invReturn))} label={`${formatPct(metrics.invReturn)} return vs invested`} />
        </article>

        <article className="card">
          <h2>Top spending categories</h2>
          <Bars rows={expenseByCategory} onSelect={setSelectedCategory} selected={selectedCategory} />
        </article>

        <article className="card wide">
          <h2>Budget vs actual (proxy)</h2>
          <div className="budget-list">
            {budgetVsActual.length === 0 && <p className="empty">Need more expense data for comparisons.</p>}
            {budgetVsActual.map((row) => (
              <div className="budget-row" key={row.category}>
                <span>{row.category}</span>
                <div>
                  <small>Budget {currency(row.budget)}</small>
                  <strong className={row.over ? 'over' : 'ok'}>{currency(row.actual)}</strong>
                </div>
              </div>
            ))}
          </div>
        </article>
      </section>

      <section className="content-grid lower">
        <article className="card insight-card">
          <div className="card-head">
            <span className="badge"><Icon name="dashboard" /></span>
            <h2>Actionable insights</h2>
          </div>
          {insights.length === 0 ? <p className="empty">Add a few weeks of data to generate insights.</p> : null}
          {insights.map((insight) => (
            <p key={insight} className="insight">{insight}</p>
          ))}
        </article>

        <article className="card checkin-card">
          <div className="card-head">
            <span className="badge"><Icon name="expenses" /></span>
            <h2>Weekly check-in</h2>
          </div>
          <p className="card-sub">Fast update in under 1 minute.</p>
          <div className="form-grid checkin-grid">
            <input
              placeholder="Expense category"
              value={expenseInput.category}
              onChange={(e) => setExpenseInput((prev) => ({ ...prev, category: e.target.value }))}
            />
            <input
              type="number"
              min="0"
              step="0.01"
              placeholder="Amount"
              value={expenseInput.amount}
              onChange={(e) => setExpenseInput((prev) => ({ ...prev, amount: e.target.value }))}
            />
            <input
              type="date"
              value={expenseInput.txn_date}
              onChange={(e) => setExpenseInput((prev) => ({ ...prev, txn_date: e.target.value }))}
            />
            <input
              placeholder="Note"
              value={expenseInput.note}
              onChange={(e) => setExpenseInput((prev) => ({ ...prev, note: e.target.value }))}
            />
          </div>
          <button className="primary-cta" onClick={saveWeeklyExpense}>Save weekly expense</button>
        </article>

        <article className="card deadline-card">
          <div className="card-head">
            <span className="badge"><Icon name="goals" /></span>
            <h2>Upcoming goal deadlines</h2>
          </div>
          {upcomingGoals.length === 0 && <p className="empty">No deadlines in next 30 days.</p>}
          {upcomingGoals.map((goal) => (
            <div className="deadline-row" key={goal.id}>
              <span>{goal.title}</span>
              <strong>{goal.daysLeft}d</strong>
            </div>
          ))}
        </article>

        <article className="card trivia-card">
          <div className="card-head">
            <span className="badge"><Icon name="reports" /></span>
            <h2>Data trivia</h2>
          </div>
          <p className="trivia"><span>No-spend streak</span><strong>{trivia.streak} days</strong></p>
          <p className="trivia"><span>Top category</span><strong>{trivia.topCategory ? trivia.topCategory.label : 'n/a'}</strong></p>
          <p className="trivia"><span>Biggest spend</span><strong>{trivia.biggest ? `${trivia.biggest.category} (${currency(trivia.biggest.amount)})` : 'n/a'}</strong></p>
        </article>
      </section>

      <section className="card">
        <div className="section-head">
          <h2>Recent expenses</h2>
          {selectedCategory ? (
            <button type="button" className="chip" onClick={() => setSelectedCategory('')}>
              Filter: {selectedCategory} x
            </button>
          ) : null}
        </div>
        {loading ? (
          <p>Loading...</p>
        ) : (
          <table>
            <thead>
              <tr>
                <th>Date</th>
                <th>Category</th>
                <th>Amount</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filteredExpenses
                .slice(0, 8)
                .map((item) => (
                  <tr key={item.id}>
                    <td>{item.txn_date}</td>
                    <td>{item.category}</td>
                    <td>{currency(item.amount)}</td>
                    <td>
                      <button className="link" onClick={() => deleteRow('transactions', item.id)}>
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        )}
      </section>
    </>
  );

  const expensesView = (
    <>
      <section className="content-grid lower expenses-layout">
        <article className="card">
          <h2>Add expense</h2>
          <div className="form-grid">
            <select
              value={categoryChoice}
              onChange={(e) => {
                const choice = e.target.value;
                setCategoryChoice(choice);
                if (choice && choice !== '__new__') {
                  setExpenseInput((prev) => ({ ...prev, category: choice }));
                }
              }}
            >
              <option value="">Select category</option>
              {allExpenseCategories.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
              <option value="__new__">+ New category</option>
            </select>
            <input
              type="number"
              min="0"
              step="0.01"
              placeholder="Amount"
              value={expenseInput.amount}
              onChange={(e) => setExpenseInput((prev) => ({ ...prev, amount: e.target.value }))}
            />
            {categoryChoice === '__new__' ? (
              <input
                placeholder="New category name"
                value={newCategoryName}
                onChange={(e) => setNewCategoryName(e.target.value)}
              />
            ) : null}
            <input
              type="date"
              value={expenseInput.txn_date}
              onChange={(e) => setExpenseInput((prev) => ({ ...prev, txn_date: e.target.value }))}
            />
            <input
              placeholder="Note"
              value={expenseInput.note}
              onChange={(e) => setExpenseInput((prev) => ({ ...prev, note: e.target.value }))}
            />
          </div>
          <button onClick={saveWeeklyExpense}>Add expense</button>
          <p className="card-sub">
            {metrics.prevExpenses > 0
              ? `Expense trend: ${Math.round(((metrics.expenses - metrics.prevExpenses) / metrics.prevExpenses) * 100)}% vs previous period`
              : 'Add two periods of data to see expense trend alerts.'}
          </p>
        </article>
        <article className="card">
          <h2>Yearly spend calendar</h2>
          <YearCalendarHeatmap
            onPrev={() =>
              setCalendarCursor((prev) => {
                const next = new Date(prev);
                next.setFullYear(prev.getFullYear() - 1);
                return next;
              })
            }
            onNext={() =>
              setCalendarCursor((prev) => {
                const next = new Date(prev);
                next.setFullYear(prev.getFullYear() + 1);
                return next;
              })
            }
            yearData={expenseYearCalendar}
            valueLabel="Expense total per month"
          />
        </article>
      </section>
      <section className="card">
        <h2>Quick edit expenses</h2>
        <div className="table-tools">
          <input
            type="search"
            placeholder="Search by category or note"
            value={expenseSearch}
            onChange={(e) => {
              setExpenseSearch(e.target.value);
              setExpensePage(1);
            }}
          />
          <div className="table-tool-actions">
            <select
              value={expenseSortField}
              onChange={(e) => {
                setExpenseSortField(e.target.value);
                setExpensePage(1);
              }}
            >
              <option value="date">Sort: Date</option>
              <option value="amount">Sort: Amount</option>
            </select>
            <button
              type="button"
              className="ghost"
              onClick={() => setExpenseSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'))}
            >
              {expenseSortDir === 'asc' ? 'Asc' : 'Desc'}
            </button>
            <select
              value={expensePageSize}
              onChange={(e) => {
                setExpensePageSize(Number(e.target.value));
                setExpensePage(1);
              }}
            >
              <option value={6}>6 / page</option>
              <option value={8}>8 / page</option>
              <option value={12}>12 / page</option>
            </select>
          </div>
        </div>
        <div className="table-wrap">
          <table className="interactive-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Category</th>
                <th>Amount</th>
                <th>Note</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {expensePageRows.length === 0 ? (
                <tr>
                  <td colSpan={5}>No expenses found for this search.</td>
                </tr>
              ) : expensePageRows.map((row) => {
                const isEdit = expenseEdit.id === row.id;
                return (
                  <tr key={row.id}>
                  <td>
                    {isEdit ? (
                      <input
                        type="date"
                        value={expenseEdit.txn_date}
                        onChange={(e) => setExpenseEdit((prev) => ({ ...prev, txn_date: e.target.value }))}
                      />
                    ) : (
                      row.txn_date
                    )}
                  </td>
                  <td>
                    {isEdit ? (
                      <select
                        value={expenseEdit.category}
                        onChange={(e) => setExpenseEdit((prev) => ({ ...prev, category: e.target.value }))}
                      >
                        {allExpenseCategories.map((c) => (
                          <option key={c} value={c}>{c}</option>
                        ))}
                      </select>
                    ) : (
                      row.category
                    )}
                  </td>
                  <td>
                    {isEdit ? (
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={expenseEdit.amount}
                        onChange={(e) => setExpenseEdit((prev) => ({ ...prev, amount: e.target.value }))}
                      />
                    ) : (
                      currency(row.amount)
                    )}
                  </td>
                  <td>
                    {isEdit ? (
                      <input
                        value={expenseEdit.note}
                        onChange={(e) => setExpenseEdit((prev) => ({ ...prev, note: e.target.value }))}
                      />
                    ) : (
                      row.note || '-'
                    )}
                  </td>
                  <td className="table-actions">
                    {isEdit ? (
                      <>
                        <button
                          type="button"
                          onClick={async () => {
                            await updateRow('transactions', row.id, {
                              category: expenseEdit.category,
                              amount: Number(expenseEdit.amount),
                              txn_date: expenseEdit.txn_date || row.txn_date,
                              note: expenseEdit.note,
                            });
                            setExpenseEdit({ id: '', category: '', amount: '', txn_date: '', note: '' });
                          }}
                        >
                          Save
                        </button>
                        <button
                          type="button"
                          className="ghost"
                          onClick={() => setExpenseEdit({ id: '', category: '', amount: '', txn_date: '', note: '' })}
                        >
                          Cancel
                        </button>
                      </>
                    ) : (
                      <>
                        <button
                          type="button"
                          className="ghost"
                          onClick={() =>
                            setExpenseEdit({
                              id: row.id,
                              category: row.category,
                              amount: String(row.amount),
                              txn_date: row.txn_date,
                              note: row.note || '',
                            })
                          }
                        >
                          Edit
                        </button>
                        <button type="button" className="link" onClick={() => deleteRow('transactions', row.id)}>
                          Delete
                        </button>
                      </>
                    )}
                  </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="pagination">
          <button type="button" className="ghost" disabled={expensePage <= 1} onClick={() => setExpensePage((p) => Math.max(1, p - 1))}>
            Prev
          </button>
          <span>Page {expensePage} of {expenseTotalPages}</span>
          <button
            type="button"
            className="ghost"
            disabled={expensePage >= expenseTotalPages}
            onClick={() => setExpensePage((p) => Math.min(expenseTotalPages, p + 1))}
          >
            Next
          </button>
        </div>
      </section>
    </>
  );

  const savingsView = (
    <>
      <section className="content-grid lower expenses-layout">
        <article className="card">
          <h2>Add savings snapshot</h2>
          <div className="form-grid single">
            <input
              type="number"
              min="0"
              step="0.01"
              placeholder="Amount"
              value={savingInput.amount}
              onChange={(e) => setSavingInput((prev) => ({ ...prev, amount: e.target.value }))}
            />
            <input
              type="date"
              value={savingInput.snapshot_date}
              onChange={(e) => setSavingInput((prev) => ({ ...prev, snapshot_date: e.target.value }))}
            />
          </div>
          <button
            onClick={() =>
              createRow(
                'savings',
                {
                  user_id: user.id,
                  amount: Number(savingInput.amount),
                  snapshot_date: savingInput.snapshot_date || new Date().toISOString().slice(0, 10),
                },
                () => setSavingInput(defaultSaving)
              )
            }
          >
            Add savings
          </button>
        </article>
        <article className="card">
          <h2>Yearly savings calendar</h2>
          <YearCalendarHeatmap
            onPrev={() => setCalendarCursor((prev) => new Date(prev.getFullYear() - 1, prev.getMonth(), 1))}
            onNext={() => setCalendarCursor((prev) => new Date(prev.getFullYear() + 1, prev.getMonth(), 1))}
            yearData={savingsYearCalendar}
            valueLabel="Savings logged per month"
          />
        </article>
      </section>
      <section className="card">
        <h2>Quick edit savings</h2>
        <div className="table-tools">
          <input
            type="search"
            placeholder="Search by date"
            value={savingsSearch}
            onChange={(e) => {
              setSavingsSearch(e.target.value);
              setSavingsPage(1);
            }}
          />
          <div className="table-tool-actions">
            <select
              value={savingsSortField}
              onChange={(e) => {
                setSavingsSortField(e.target.value);
                setSavingsPage(1);
              }}
            >
              <option value="date">Sort: Date</option>
              <option value="amount">Sort: Amount</option>
            </select>
            <button type="button" className="ghost" onClick={() => setSavingsSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'))}>
              {savingsSortDir === 'asc' ? 'Asc' : 'Desc'}
            </button>
            <select
              value={savingsPageSize}
              onChange={(e) => {
                setSavingsPageSize(Number(e.target.value));
                setSavingsPage(1);
              }}
            >
              <option value={6}>6 / page</option>
              <option value={8}>8 / page</option>
              <option value={12}>12 / page</option>
            </select>
          </div>
        </div>
        <div className="table-wrap">
          <table className="interactive-table">
            <thead>
              <tr>
                <th>Date</th>
                <th>Amount</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {savingsPageRows.length === 0 ? (
                <tr><td colSpan={3}>No savings rows found.</td></tr>
              ) : savingsPageRows.map((row) => {
                const isEdit = savingsEdit.id === row.id;
                return (
                  <tr key={row.id}>
                    <td>
                      {isEdit ? (
                        <input
                          type="date"
                          value={savingsEdit.snapshot_date}
                          onChange={(e) => setSavingsEdit((prev) => ({ ...prev, snapshot_date: e.target.value }))}
                        />
                      ) : (
                        row.snapshot_date
                      )}
                    </td>
                    <td>
                      {isEdit ? (
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={savingsEdit.amount}
                          onChange={(e) => setSavingsEdit((prev) => ({ ...prev, amount: e.target.value }))}
                        />
                      ) : (
                        currency(row.amount)
                      )}
                    </td>
                    <td className="table-actions">
                      {isEdit ? (
                        <>
                          <button
                            type="button"
                            onClick={async () => {
                              await updateRow('savings', row.id, {
                                snapshot_date: savingsEdit.snapshot_date || row.snapshot_date,
                                amount: Number(savingsEdit.amount),
                              });
                              setSavingsEdit({ id: '', snapshot_date: '', amount: '' });
                            }}
                          >
                            Save
                          </button>
                          <button type="button" className="ghost" onClick={() => setSavingsEdit({ id: '', snapshot_date: '', amount: '' })}>
                            Cancel
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            className="ghost"
                            onClick={() => setSavingsEdit({ id: row.id, snapshot_date: row.snapshot_date, amount: String(row.amount) })}
                          >
                            Edit
                          </button>
                          <button type="button" className="link" onClick={() => deleteRow('savings', row.id)}>
                            Delete
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="pagination">
          <button type="button" className="ghost" disabled={savingsPage <= 1} onClick={() => setSavingsPage((p) => Math.max(1, p - 1))}>Prev</button>
          <span>Page {savingsPage} of {savingsTotalPages}</span>
          <button type="button" className="ghost" disabled={savingsPage >= savingsTotalPages} onClick={() => setSavingsPage((p) => Math.min(savingsTotalPages, p + 1))}>Next</button>
        </div>
      </section>
    </>
  );

  const investmentsView = (
    <>
      <section className="content-grid lower expenses-layout">
        <article className="card">
          <h2>Add investment</h2>
          <div className="form-grid single">
            <input
              placeholder="Asset name"
              value={investmentInput.name}
              onChange={(e) => setInvestmentInput((prev) => ({ ...prev, name: e.target.value }))}
            />
            <input
              type="number"
              min="0"
              step="0.01"
              placeholder="Amount invested"
              value={investmentInput.amount_invested}
              onChange={(e) => setInvestmentInput((prev) => ({ ...prev, amount_invested: e.target.value }))}
            />
            <input
              type="number"
              min="0"
              step="0.01"
              placeholder="Current value"
              value={investmentInput.current_value}
              onChange={(e) => setInvestmentInput((prev) => ({ ...prev, current_value: e.target.value }))}
            />
          </div>
          <button
            onClick={() =>
              createRow(
                'investments',
                {
                  user_id: user.id,
                  name: investmentInput.name,
                  amount_invested: Number(investmentInput.amount_invested),
                  current_value: Number(investmentInput.current_value),
                },
                () => setInvestmentInput(defaultInvestment)
              )
            }
          >
            Save investment
          </button>
        </article>
        <article className="card">
          <h2>Yearly investments calendar</h2>
          <YearCalendarHeatmap
            onPrev={() => setCalendarCursor((prev) => new Date(prev.getFullYear() - 1, prev.getMonth(), 1))}
            onNext={() => setCalendarCursor((prev) => new Date(prev.getFullYear() + 1, prev.getMonth(), 1))}
            yearData={investmentYearCalendar}
            valueLabel="Current value logged per month"
          />
        </article>
      </section>
      <section className="card">
        <h2>Quick edit investments</h2>
        <div className="table-tools">
          <input
            type="search"
            placeholder="Search by asset name"
            value={investmentSearch}
            onChange={(e) => {
              setInvestmentSearch(e.target.value);
              setInvestmentPage(1);
            }}
          />
          <div className="table-tool-actions">
            <select
              value={investmentSortField}
              onChange={(e) => {
                setInvestmentSortField(e.target.value);
                setInvestmentPage(1);
              }}
            >
              <option value="date">Sort: Date</option>
              <option value="amount">Sort: Value</option>
            </select>
            <button type="button" className="ghost" onClick={() => setInvestmentSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'))}>
              {investmentSortDir === 'asc' ? 'Asc' : 'Desc'}
            </button>
            <select
              value={investmentPageSize}
              onChange={(e) => {
                setInvestmentPageSize(Number(e.target.value));
                setInvestmentPage(1);
              }}
            >
              <option value={6}>6 / page</option>
              <option value={8}>8 / page</option>
              <option value={12}>12 / page</option>
            </select>
          </div>
        </div>
        <div className="table-wrap">
          <table className="interactive-table">
            <thead>
              <tr>
                <th>Updated</th>
                <th>Asset</th>
                <th>Invested</th>
                <th>Current</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {investmentPageRows.length === 0 ? (
                <tr><td colSpan={5}>No investments found.</td></tr>
              ) : investmentPageRows.map((row) => {
                const isEdit = investmentEdit.id === row.id;
                return (
                  <tr key={row.id}>
                    <td>
                      {isEdit ? (
                        <input
                          type="date"
                          value={(investmentEdit.updated_at || '').slice(0, 10)}
                          onChange={(e) => setInvestmentEdit((prev) => ({ ...prev, updated_at: e.target.value }))}
                        />
                      ) : (
                        (row.updated_at || row.created_at || '').slice(0, 10)
                      )}
                    </td>
                    <td>
                      {isEdit ? (
                        <input
                          value={investmentEdit.name}
                          onChange={(e) => setInvestmentEdit((prev) => ({ ...prev, name: e.target.value }))}
                        />
                      ) : (
                        row.name
                      )}
                    </td>
                    <td>
                      {isEdit ? (
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={investmentEdit.amount_invested}
                          onChange={(e) => setInvestmentEdit((prev) => ({ ...prev, amount_invested: e.target.value }))}
                        />
                      ) : (
                        currency(row.amount_invested)
                      )}
                    </td>
                    <td>
                      {isEdit ? (
                        <input
                          type="number"
                          min="0"
                          step="0.01"
                          value={investmentEdit.current_value}
                          onChange={(e) => setInvestmentEdit((prev) => ({ ...prev, current_value: e.target.value }))}
                        />
                      ) : (
                        currency(row.current_value)
                      )}
                    </td>
                    <td className="table-actions">
                      {isEdit ? (
                        <>
                          <button
                            type="button"
                            onClick={async () => {
                              await updateRow('investments', row.id, {
                                name: investmentEdit.name,
                                amount_invested: Number(investmentEdit.amount_invested),
                                current_value: Number(investmentEdit.current_value),
                                updated_at: investmentEdit.updated_at || row.updated_at,
                              });
                              setInvestmentEdit({ id: '', updated_at: '', name: '', amount_invested: '', current_value: '' });
                            }}
                          >
                            Save
                          </button>
                          <button
                            type="button"
                            className="ghost"
                            onClick={() => setInvestmentEdit({ id: '', updated_at: '', name: '', amount_invested: '', current_value: '' })}
                          >
                            Cancel
                          </button>
                        </>
                      ) : (
                        <>
                          <button
                            type="button"
                            className="ghost"
                            onClick={() =>
                              setInvestmentEdit({
                                id: row.id,
                                updated_at: (row.updated_at || row.created_at || '').slice(0, 10),
                                name: row.name,
                                amount_invested: String(row.amount_invested),
                                current_value: String(row.current_value),
                              })
                            }
                          >
                            Edit
                          </button>
                          <button type="button" className="link" onClick={() => deleteRow('investments', row.id)}>
                            Delete
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="pagination">
          <button type="button" className="ghost" disabled={investmentPage <= 1} onClick={() => setInvestmentPage((p) => Math.max(1, p - 1))}>Prev</button>
          <span>Page {investmentPage} of {investmentTotalPages}</span>
          <button type="button" className="ghost" disabled={investmentPage >= investmentTotalPages} onClick={() => setInvestmentPage((p) => Math.min(investmentTotalPages, p + 1))}>Next</button>
        </div>
      </section>
    </>
  );

  const goalsView = (
    <section className="content-grid lower">
      <article className="card">
        <h2>Add goal</h2>
        <div className="form-grid single">
          <input
            placeholder="Goal title"
            value={goalInput.title}
            onChange={(e) => setGoalInput((prev) => ({ ...prev, title: e.target.value }))}
          />
          <input
            type="number"
            min="1"
            step="0.01"
            placeholder="Target amount"
            value={goalInput.target_amount}
            onChange={(e) => setGoalInput((prev) => ({ ...prev, target_amount: e.target.value }))}
          />
          <input
            type="number"
            min="0"
            step="0.01"
            placeholder="Current amount"
            value={goalInput.current_amount}
            onChange={(e) => setGoalInput((prev) => ({ ...prev, current_amount: e.target.value }))}
          />
          <input
            type="date"
            value={goalInput.target_date}
            onChange={(e) => setGoalInput((prev) => ({ ...prev, target_date: e.target.value }))}
          />
        </div>
        <button
          onClick={() =>
            createRow(
              'goals',
              {
                user_id: user.id,
                title: goalInput.title,
                target_amount: Number(goalInput.target_amount),
                current_amount: Number(goalInput.current_amount || 0),
                target_date: goalInput.target_date || null,
              },
              () => setGoalInput(defaultGoal)
            )
          }
        >
          Save goal
        </button>
      </article>
      <article className="card">
        <h2>Goal progress</h2>
        {goals.slice(0, 8).map((goal) => {
          const pct = goal.target_amount ? Math.min(100, Math.round((goal.current_amount / goal.target_amount) * 100)) : 0;
          const dueDate = goal.target_date ? toDate(goal.target_date) : null;
          const daysLeft = dueDate ? daysBetween(dueDate, now) : null;
          const remaining = Math.max(0, Number(goal.target_amount) - Number(goal.current_amount));
          const monthlyNeed = daysLeft && daysLeft > 0 ? remaining / Math.max(1, Math.ceil(daysLeft / 30)) : remaining;
          const status = daysLeft !== null && daysLeft < 0
            ? 'Overdue'
            : pct >= 75
              ? 'On track'
              : daysLeft !== null && daysLeft < 30
                ? 'At risk'
                : 'In progress';
          return (
            <div key={goal.id} className="goal-row">
              <div className="bar-meta">
                <span>{goal.title}</span>
                <strong>{pct}%</strong>
              </div>
              <p className={`goal-status ${status.toLowerCase().replace(' ', '-')}`}>{status}</p>
              <div className="bar-track">
                <div style={{ width: `${pct}%` }} />
              </div>
              <div className="goal-actions">
                <small>Need {currency(monthlyNeed || 0)} / month</small>
                <div>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    placeholder="Update current"
                    value={goalQuickUpdate[goal.id] || ''}
                    onChange={(e) => setGoalQuickUpdate((prev) => ({ ...prev, [goal.id]: e.target.value }))}
                  />
                  <button
                    type="button"
                    onClick={() =>
                      updateRow('goals', goal.id, {
                        current_amount: Number(goalQuickUpdate[goal.id] || goal.current_amount),
                      })
                    }
                  >
                    Update
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </article>
    </section>
  );

  let page = dashboardView;
  if (activeNav === 'Expenses') page = expensesView;
  if (activeNav === 'Savings') page = savingsView;
  if (activeNav === 'Investments') page = investmentsView;
  if (activeNav === 'Goals') page = goalsView;
  if (activeNav === 'Reports') {
    page = (
      <section className="card">
        <h2>Reports</h2>
        <p className="trivia">Period income: {currency(metrics.income)}</p>
        <p className="trivia">Period expenses: {currency(metrics.expenses)}</p>
        <p className="trivia">Savings rate: {formatPct(metrics.savingsRate)}</p>
      </section>
    );
  }

  return (
    <main className="layout">
      <aside className="sidebar">
        <div className="brand">PFT</div>
        <nav>
          {navItems.map((item) => (
            <button key={item.key} className={`nav-btn ${activeNav === item.key ? 'active' : ''}`} onClick={() => setActiveNav(item.key)}>
              <Icon name={item.icon} />
              <span>{item.key}</span>
            </button>
          ))}
        </nav>
        <button className="ghost" onClick={signOut}>Log out</button>
      </aside>

      <section className="main-panel">
        <header className="top-bar-v2">
          <div>
            <h1>{activeNav}</h1>
            <p>{user?.email}</p>
          </div>
          <div className="top-actions">
            <button className="ghost" onClick={loadData}>Refresh</button>
          </div>
        </header>

        {error && <p className="error-banner">{error}</p>}
        {page}
      </section>
    </main>
  );
}

export default function App() {
  const { loading, session } = useAuth();
  if (loading) return <div className="loading">Loading...</div>;
  return session ? <AppShell /> : <AuthScreen />;
}
