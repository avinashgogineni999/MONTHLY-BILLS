import React, { useState, useEffect, useMemo, useRef } from 'react';
import { initializeApp, getApps, getApp } from 'firebase/app';
import {
  getFirestore,
  doc,
  setDoc,
  onSnapshot,
  serverTimestamp,
} from 'firebase/firestore';
import {
  LayoutDashboard,
  ArrowLeftRight,
  BellRing,
  PieChart,
  Plus,
  Wallet,
  TrendingUp,
  TrendingDown,
  CreditCard,
  Smartphone,
  Banknote,
  Building2,
  Trash2,
  CheckCircle2,
  Calendar,
  Filter,
  Sparkles,
  Home,
  Briefcase,
  User,
  Plane,
  AlertTriangle,
  Repeat,
  BadgeIndianRupee,
  Layers3,
  Percent,
  ShieldCheck,
  Search,
  Download,
  Cloud,
  CloudOff,
  RefreshCw,
  Users,
} from 'lucide-react';

// --- FIREBASE CONFIG (Set via .env, Vite env variables, or window.__FIREBASE_CONFIG__) ---

const getEnvVar = (key) => {
  try {
    if (typeof window !== 'undefined' && window.__FIREBASE_CONFIG__?.[key]) {
      return window.__FIREBASE_CONFIG__[key];
    }
    if (typeof process !== 'undefined' && process.env?.[key]) {
      return process.env[key];
    }
  } catch {
    // Ignore environment lookup errors in restricted runtimes
  }
  return '';
};

const FIREBASE_CONFIG = {
  apiKey: getEnvVar('VITE_FIREBASE_API_KEY'),
  authDomain: getEnvVar('VITE_FIREBASE_AUTH_DOMAIN'),
  projectId: getEnvVar('VITE_FIREBASE_PROJECT_ID'),
  storageBucket: getEnvVar('VITE_FIREBASE_STORAGE_BUCKET'),
  messagingSenderId: getEnvVar('VITE_FIREBASE_MESSAGING_SENDER_ID'),
  appId: getEnvVar('VITE_FIREBASE_APP_ID'),
};

const isFirebaseConfigured = Boolean(
  FIREBASE_CONFIG.apiKey && FIREBASE_CONFIG.projectId
);

let firestoreDb = null;
if (isFirebaseConfigured) {
  try {
    const app = getApps().length ? getApp() : initializeApp(FIREBASE_CONFIG);
    firestoreDb = getFirestore(app);
  } catch {
    firestoreDb = null;
  }
}

// --- INITIAL SAMPLE DATA (Indian Fintech Context in ₹) ---

const INITIAL_WORKSPACES = [
  {
    id: 'ws-personal',
    name: 'Personal',
    type: 'Personal',
    color: 'indigo',
    icon: 'User',
    budget: 35000,
  },
  {
    id: 'ws-home',
    name: 'Home & Bills',
    type: 'Home / Family',
    color: 'emerald',
    icon: 'Home',
    budget: 45000,
  },
  {
    id: 'ws-office',
    name: 'Office & Freelance',
    type: 'Office / Business',
    color: 'amber',
    icon: 'Briefcase',
    budget: 25000,
  },
];

const INITIAL_CREDIT_CARDS = [
  {
    id: 'cc-hdfc',
    name: 'HDFC Millennia',
    bank: 'HDFC Bank',
    last4: '4821',
    limit: 150000,
    billingDay: 20,
    dueDay: 10,
    workspaceId: 'ws-personal',
    color: 'indigo',
  },
  {
    id: 'cc-icici',
    name: 'ICICI Amazon Pay',
    bank: 'ICICI Bank',
    last4: '9104',
    limit: 200000,
    billingDay: 15,
    dueDay: 5,
    workspaceId: 'ws-home',
    color: 'emerald',
  },
];

const INITIAL_TRANSACTIONS = [
  {
    id: 'tx-1',
    type: 'income',
    title: 'Monthly Salary',
    amount: 85000,
    category: 'Salary',
    workspaceId: 'ws-personal',
    paymentMode: 'Net Banking',
    date: '2026-11-01',
  },
  {
    id: 'tx-2',
    type: 'income',
    title: 'Client UI Retainer',
    amount: 32000,
    category: 'Freelance',
    workspaceId: 'ws-office',
    paymentMode: 'UPI',
    date: '2026-11-03',
  },
  {
    id: 'tx-3',
    type: 'expense',
    title: 'Apartment Rent',
    amount: 22000,
    category: 'Rent',
    workspaceId: 'ws-home',
    paymentMode: 'UPI',
    date: '2026-11-05',
  },
  {
    id: 'tx-4',
    type: 'expense',
    title: 'Electricity Bill (TSSPDCL)',
    amount: 2450,
    category: 'Utilities',
    workspaceId: 'ws-home',
    paymentMode: 'UPI',
    date: '2026-11-08',
  },
  {
    id: 'tx-5',
    type: 'expense',
    title: 'Supermarket Monthly Ration',
    amount: 6800,
    category: 'Groceries',
    workspaceId: 'ws-home',
    paymentMode: 'Card',
    cardId: 'cc-icici',
    isEmi: false,
    date: '2026-11-11',
  },
  {
    id: 'tx-6',
    type: 'expense',
    title: 'Noise Cancelling Headphones',
    amount: 14999,
    category: 'Electronics',
    workspaceId: 'ws-personal',
    paymentMode: 'Card',
    cardId: 'cc-hdfc',
    isEmi: true,
    emiMonths: 6,
    date: '2026-11-14',
  },
  {
    id: 'tx-7',
    type: 'expense',
    title: 'Cloud Hosting & Domain',
    amount: 3200,
    category: 'Software & Tools',
    workspaceId: 'ws-office',
    paymentMode: 'Card',
    cardId: 'cc-hdfc',
    isEmi: false,
    date: '2026-11-16',
  },
  {
    id: 'tx-8',
    type: 'expense',
    title: 'Local Auto & Metro Commute',
    amount: 1850,
    category: 'Transport',
    workspaceId: 'ws-personal',
    paymentMode: 'Cash',
    date: '2026-11-19',
  },
  {
    id: 'tx-9',
    type: 'expense',
    title: 'Weekend Family Dinner',
    amount: 2900,
    category: 'Dining',
    workspaceId: 'ws-personal',
    paymentMode: 'Card',
    cardId: 'cc-hdfc',
    isEmi: false,
    date: '2026-11-21',
  },
  {
    id: 'tx-10',
    type: 'expense',
    title: 'Fresh Fruits & Vegetables',
    amount: 1420,
    category: 'Groceries',
    workspaceId: 'ws-home',
    paymentMode: 'Card',
    cardId: 'cc-icici',
    isEmi: false,
    date: '2026-11-23',
  },
  {
    id: 'tx-11',
    type: 'income',
    title: 'October Salary',
    amount: 85000,
    category: 'Salary',
    workspaceId: 'ws-personal',
    paymentMode: 'Net Banking',
    date: '2026-10-01',
  },
  {
    id: 'tx-12',
    type: 'expense',
    title: 'October Apartment Rent',
    amount: 22000,
    category: 'Rent',
    workspaceId: 'ws-home',
    paymentMode: 'UPI',
    date: '2026-10-05',
  },
  {
    id: 'tx-13',
    type: 'expense',
    title: 'Diwali Shopping & Gifts',
    amount: 14500,
    category: 'Shopping',
    workspaceId: 'ws-personal',
    paymentMode: 'Card',
    cardId: 'cc-hdfc',
    isEmi: false,
    date: '2026-10-24',
  },
];

const INITIAL_REMINDERS = [
  {
    id: 'rem-1',
    title: 'Home Broadband & Fiber Bill',
    amount: 1199,
    dueDate: '2026-11-30',
    category: 'Utilities',
    workspaceId: 'ws-home',
    paymentMode: 'UPI',
    recurring: true,
    paid: false,
  },
  {
    id: 'rem-2',
    title: 'Mobile Postpaid Plan',
    amount: 799,
    dueDate: '2026-12-02',
    category: 'Utilities',
    workspaceId: 'ws-personal',
    paymentMode: 'UPI',
    recurring: true,
    paid: false,
  },
  {
    id: 'rem-3',
    title: 'Term & Health Insurance',
    amount: 4500,
    dueDate: '2026-12-07',
    category: 'Insurance',
    workspaceId: 'ws-home',
    paymentMode: 'Net Banking',
    recurring: true,
    paid: false,
  },
];

const PAYMENT_MODES = ['UPI', 'Card', 'Cash', 'Net Banking', 'Wallet'];

const EXPENSE_CATEGORIES = [
  'Rent',
  'Groceries',
  'Utilities',
  'Dining',
  'Transport',
  'Shopping',
  'Electronics',
  'Insurance',
  'Healthcare',
  'Software & Tools',
  'Other',
];

const INCOME_CATEGORIES = [
  'Salary',
  'Freelance',
  'Business',
  'Dividends & Interest',
  'Rental Income',
  'Bonus / Gift',
];

const COLOR_THEMES = {
  indigo: {
    bg: 'bg-indigo-600',
    lightBg: 'bg-indigo-50',
    text: 'text-indigo-700',
    border: 'border-indigo-200',
    ring: 'ring-indigo-500',
    badge: 'bg-indigo-100 text-indigo-800',
    gradient: 'from-indigo-600 to-violet-600',
  },
  emerald: {
    bg: 'bg-emerald-600',
    lightBg: 'bg-emerald-50',
    text: 'text-emerald-700',
    border: 'border-emerald-200',
    ring: 'ring-emerald-500',
    badge: 'bg-emerald-100 text-emerald-800',
    gradient: 'from-emerald-600 to-teal-600',
  },
  amber: {
    bg: 'bg-amber-600',
    lightBg: 'bg-amber-50',
    text: 'text-amber-700',
    border: 'border-amber-200',
    ring: 'ring-amber-500',
    badge: 'bg-amber-100 text-amber-800',
    gradient: 'from-amber-500 to-orange-600',
  },
  rose: {
    bg: 'bg-rose-600',
    lightBg: 'bg-rose-50',
    text: 'text-rose-700',
    border: 'border-rose-200',
    ring: 'ring-rose-500',
    badge: 'bg-rose-100 text-rose-800',
    gradient: 'from-rose-600 to-pink-600',
  },
  sky: {
    bg: 'bg-sky-600',
    lightBg: 'bg-sky-50',
    text: 'text-sky-700',
    border: 'border-sky-200',
    ring: 'ring-sky-500',
    badge: 'bg-sky-100 text-sky-800',
    gradient: 'from-sky-600 to-cyan-600',
  },
};

// --- HELPER FUNCTIONS ---

const formatINR = (amount) => {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount || 0);
};

const formatMonthLabel = (ym) => {
  if (!ym || ym === 'all') return 'All Months';
  const [year, month] = ym.split('-');
  const date = new Date(Number(year), Number(month) - 1, 1);
  if (Number.isNaN(date.getTime())) return ym;
  return date.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });
};

const sanitizeFamilyCode = (code) => {
  const cleaned = String(code || '')
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]/g, '');
  return cleaned || 'my-family-bills';
};

const WorkspaceIcon = ({ name, className = 'w-5 h-5' }) => {
  switch (name) {
    case 'Home':
      return <Home className={className} />;
    case 'Briefcase':
      return <Briefcase className={className} />;
    case 'Plane':
      return <Plane className={className} />;
    case 'Sparkles':
      return <Sparkles className={className} />;
    default:
      return <User className={className} />;
  }
};

const PaymentModeBadge = ({ mode, cardName, isEmi, emiMonths }) => {
  const getIcon = () => {
    switch (mode) {
      case 'UPI':
        return <Smartphone className="w-3.5 h-3.5" />;
      case 'Card':
        return <CreditCard className="w-3.5 h-3.5" />;
      case 'Cash':
        return <Banknote className="w-3.5 h-3.5" />;
      case 'Net Banking':
        return <Building2 className="w-3.5 h-3.5" />;
      default:
        return <Wallet className="w-3.5 h-3.5" />;
    }
  };

  const getStyle = () => {
    switch (mode) {
      case 'UPI':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'Card':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'Cash':
        return 'bg-lime-50 text-lime-700 border-lime-200';
      case 'Net Banking':
        return 'bg-cyan-50 text-cyan-700 border-cyan-200';
      default:
        return 'bg-slate-100 text-slate-700 border-slate-200';
    }
  };

  return (
    <span className="inline-flex flex-wrap items-center gap-1">
      <span
        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium border ${getStyle()}`}
      >
        {getIcon()}
        {mode}
        {mode === 'Card' && cardName ? ` · ${cardName}` : ''}
      </span>
      {isEmi && (
        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-semibold bg-amber-100 text-amber-800 border border-amber-200">
          EMI {emiMonths ? `(${emiMonths}m)` : ''}
        </span>
      )}
    </span>
  );
};

function usePersistedState(key, initialValue) {
  const [state, setState] = useState(() => {
    try {
      const saved = window.localStorage.getItem(key);
      return saved ? JSON.parse(saved) : initialValue;
    } catch {
      return initialValue;
    }
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [key, state]);

  return [state, setState];
}

// --- MAIN APPLICATION ---

export function App() {
  const [activeTab, setActiveTab] = useState('dashboard');

  const [familyCode, setFamilyCode] = usePersistedState(
    'mb_family_code_v1',
    'our-home-bills'
  );
  const [familyCodeInput, setFamilyCodeInput] = useState(familyCode);
  const [syncStatus, setSyncStatus] = useState(
    firestoreDb ? 'connecting' : 'local'
  );

  const [workspaces, setWorkspaces] = usePersistedState(
    'mb_workspaces_v2',
    INITIAL_WORKSPACES
  );
  const [creditCards, setCreditCards] = usePersistedState(
    'mb_credit_cards_v1',
    INITIAL_CREDIT_CARDS
  );
  const [transactions, setTransactions] = usePersistedState(
    'mb_transactions_v2',
    INITIAL_TRANSACTIONS
  );
  const [reminders, setReminders] = usePersistedState(
    'mb_reminders_v2',
    INITIAL_REMINDERS
  );

  const [selectedWorkspaceId, setSelectedWorkspaceId] = useState('all');
  const [selectedMonth, setSelectedMonth] = useState('2026-11');
  const [analysisWorkspaceId, setAnalysisWorkspaceId] = useState('ws-personal');

  const [isWorkspaceModalOpen, setIsWorkspaceModalOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState(null);

  const isRemoteUpdateRef = useRef(false);
  const lastRemoteSignatureRef = useRef('');

  const showToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(null);
    }, 3000);
  };

  // --- REAL-TIME FIREBASE FIRESTORE SYNC ---
  useEffect(() => {
    if (!firestoreDb) {
      setSyncStatus('local');
      return;
    }

    const cleanCode = sanitizeFamilyCode(familyCode);
    const docRef = doc(firestoreDb, 'family_budgets', cleanCode);
    setSyncStatus('connecting');

    const unsubscribe = onSnapshot(
      docRef,
      (snapshot) => {
        if (snapshot.exists()) {
          const payload = snapshot.data() || {};
          const incomingWs = Array.isArray(payload.workspaces)
            ? payload.workspaces
            : INITIAL_WORKSPACES;
          const incomingCards = Array.isArray(payload.creditCards)
            ? payload.creditCards
            : INITIAL_CREDIT_CARDS;
          const incomingTx = Array.isArray(payload.transactions)
            ? payload.transactions
            : INITIAL_TRANSACTIONS;
          const incomingRem = Array.isArray(payload.reminders)
            ? payload.reminders
            : INITIAL_REMINDERS;

          const sig = JSON.stringify({
            ws: incomingWs,
            cards: incomingCards,
            tx: incomingTx,
            rem: incomingRem,
          });

          if (sig !== lastRemoteSignatureRef.current) {
            lastRemoteSignatureRef.current = sig;
            isRemoteUpdateRef.current = true;
            setWorkspaces(incomingWs);
            setCreditCards(incomingCards);
            setTransactions(incomingTx);
            setReminders(incomingRem);
            setTimeout(() => {
              isRemoteUpdateRef.current = false;
            }, 60);
          }
          setSyncStatus('synced');
        } else {
          // Initialize cloud document with current local state for this family group
          setDoc(
            docRef,
            {
              familyCode: cleanCode,
              workspaces,
              creditCards,
              transactions,
              reminders,
              updatedAt: serverTimestamp(),
            },
            { merge: true }
          )
            .then(() => setSyncStatus('synced'))
            .catch(() => setSyncStatus('error'));
        }
      },
      () => {
        setSyncStatus('error');
      }
    );

    return () => unsubscribe();
  }, [familyCode]);

  // Push local changes to Firestore whenever data changes from this device
  useEffect(() => {
    if (!firestoreDb) return;
    if (isRemoteUpdateRef.current) return;

    const cleanCode = sanitizeFamilyCode(familyCode);
    const currentSig = JSON.stringify({
      ws: workspaces,
      cards: creditCards,
      tx: transactions,
      rem: reminders,
    });

    if (currentSig === lastRemoteSignatureRef.current) return;
    lastRemoteSignatureRef.current = currentSig;

    const docRef = doc(firestoreDb, 'family_budgets', cleanCode);
    setSyncStatus('syncing');
    setDoc(
      docRef,
      {
        familyCode: cleanCode,
        workspaces,
        creditCards,
        transactions,
        reminders,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    )
      .then(() => setSyncStatus('synced'))
      .catch(() => setSyncStatus('error'));
  }, [workspaces, creditCards, transactions, reminders, familyCode]);

  const handleApplyFamilyCode = (e) => {
    e.preventDefault();
    const cleaned = sanitizeFamilyCode(familyCodeInput);
    setFamilyCode(cleaned);
    setFamilyCodeInput(cleaned);
    showToast(`Switched family sync room to "${cleaned}"`);
  };

  const availableMonths = useMemo(() => {
    const monthSet = new Set(['2026-11', '2026-10']);
    transactions.forEach((tx) => {
      if (tx.date && tx.date.length >= 7) {
        monthSet.add(tx.date.slice(0, 7));
      }
    });
    return Array.from(monthSet).sort((a, b) => b.localeCompare(a));
  }, [transactions]);

  const workspaceStatsMap = useMemo(() => {
    const map = {};
    workspaces.forEach((ws) => {
      map[ws.id] = { income: 0, spent: 0, balance: 0, count: 0 };
    });

    transactions.forEach((tx) => {
      if (
        selectedMonth !== 'all' &&
        tx.date &&
        !tx.date.startsWith(selectedMonth)
      ) {
        return;
      }
      if (!map[tx.workspaceId]) {
        map[tx.workspaceId] = { income: 0, spent: 0, balance: 0, count: 0 };
      }
      if (tx.type === 'income') {
        map[tx.workspaceId].income += Number(tx.amount);
      } else if (tx.type === 'expense') {
        map[tx.workspaceId].spent += Number(tx.amount);
      }
      map[tx.workspaceId].balance =
        map[tx.workspaceId].income - map[tx.workspaceId].spent;
      map[tx.workspaceId].count += 1;
    });
    return map;
  }, [workspaces, transactions, selectedMonth]);

  const cardStatsMap = useMemo(() => {
    const map = {};
    creditCards.forEach((card) => {
      map[card.id] = {
        totalSpent: 0,
        totalSettled: 0,
        outstanding: 0,
        availableLimit: Number(card.limit) || 0,
        utilizationPct: 0,
        txCount: 0,
      };
    });

    transactions.forEach((tx) => {
      if (!tx.cardId || !map[tx.cardId]) return;
      const amt = Number(tx.amount) || 0;
      if (tx.type === 'expense' && tx.paymentMode === 'Card') {
        map[tx.cardId].totalSpent += amt;
        map[tx.cardId].txCount += 1;
      } else if (tx.type === 'card_settlement') {
        map[tx.cardId].totalSettled += amt;
      }
    });

    creditCards.forEach((card) => {
      const s = map[card.id];
      s.outstanding = Math.max(0, s.totalSpent - s.totalSettled);
      s.availableLimit = Math.max(0, (Number(card.limit) || 0) - s.outstanding);
      s.utilizationPct =
        Number(card.limit) > 0
          ? Math.min(100, Math.round((s.outstanding / Number(card.limit)) * 100))
          : 0;
    });

    return map;
  }, [creditCards, transactions]);

  const allReminders = useMemo(() => {
    const cardReminders = creditCards
      .map((card) => {
        const stats = cardStatsMap[card.id] || { outstanding: 0 };
        const [yr, mo] =
          selectedMonth !== 'all' ? selectedMonth.split('-') : ['2026', '11'];
        const paddedDay = String(card.dueDay || 10).padStart(2, '0');
        return {
          id: `cc-rem-${card.id}`,
          isCardBill: true,
          cardId: card.id,
          cardName: `${card.name} (••${card.last4})`,
          title: `${card.name} Card Statement Due`,
          amount: stats.outstanding,
          dueDate: `${yr}-${mo}-${paddedDay}`,
          category: 'Credit Card Bill',
          workspaceId: card.workspaceId || 'ws-personal',
          paymentMode: 'Net Banking',
          recurring: true,
          paid: stats.outstanding <= 0,
        };
      })
      .filter((r) => r.amount > 0);

    return [...cardReminders, ...reminders];
  }, [creditCards, cardStatsMap, reminders, selectedMonth]);

  const dashboardFilteredTransactions = useMemo(() => {
    const sorted = [...transactions].sort(
      (a, b) => new Date(b.date) - new Date(a.date)
    );
    return sorted.filter((tx) => {
      if (
        selectedMonth !== 'all' &&
        tx.date &&
        !tx.date.startsWith(selectedMonth)
      ) {
        return false;
      }
      if (
        selectedWorkspaceId !== 'all' &&
        tx.workspaceId !== selectedWorkspaceId
      ) {
        return false;
      }
      return true;
    });
  }, [transactions, selectedWorkspaceId
