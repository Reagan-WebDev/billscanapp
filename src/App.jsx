import { useState, useEffect, useCallback } from 'react';
import { loadData, saveData } from './utils/storage';
import { uid } from './utils/helpers';
import { DEFAULT_PRODUCTS } from './data/products';
import { useBreakpoint } from './utils/useBreakpoint';
import Icon from './components/Icon';
import Toast from './components/Toast';
import ScannerView from './views/ScannerView';
import HistoryView from './views/HistoryView';
import ProductsView from './views/ProductsView';
import ReportsView from './views/ReportsView';

const VIEWS = [
  { id: 'scan', label: 'Scanner', icon: 'scan' },
  { id: 'history', label: 'History', icon: 'history' },
  { id: 'products', label: 'Products', icon: 'products' },
  { id: 'reports', label: 'Reports', icon: 'reports' },
];

export default function App() {
  const [view, setView] = useState('scan');
  const [products, setProducts] = useState(DEFAULT_PRODUCTS);
  const [history, setHistory] = useState([]);
  const [toasts, setToasts] = useState([]);
  const [loading, setLoading] = useState(true);
  const { isMobile } = useBreakpoint();

  useEffect(() => {
    const savedProducts = loadData('billscan-products', null);
    if (savedProducts) setProducts(savedProducts);
    else saveData('billscan-products', DEFAULT_PRODUCTS);
    const savedHistory = loadData('billscan-history', []);
    setHistory(savedHistory);
    setLoading(false);
  }, []);

  const addToast = useCallback((msg, type = 'info') => {
    const id = uid();
    setToasts((prev) => [...prev, { id, msg, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 3000);
  }, []);

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100vh', flexDirection: 'column', gap: 12, background: '#f8f9ff' }}>
        <div style={{ width: 48, height: 48, borderRadius: 14, background: 'linear-gradient(135deg, #4f46e5, #7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Icon name="barcode" size={26} style={{ color: '#fff' }} />
        </div>
        <div style={{ fontSize: 16, color: '#6b7280' }}>Loading BillScan…</div>
      </div>
    );
  }

  return (
    <div style={{ minHeight: '100vh', background: '#f8f9ff' }}>

      {/* ── Top nav (desktop) ── */}
      {!isMobile && (
        <div style={{ background: '#fff', borderBottom: '1px solid #f0f0ff', padding: '0 24px', display: 'flex', alignItems: 'center', height: 64, position: 'sticky', top: 0, zIndex: 100, boxShadow: '0 1px 3px rgba(79,70,229,0.06)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginRight: 32, flexShrink: 0 }}>
            <div style={{ width: 36, height: 36, borderRadius: 10, background: 'linear-gradient(135deg, #4f46e5, #7c3aed)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <Icon name="barcode" size={20} style={{ color: '#fff' }} />
            </div>
            <span style={{ fontSize: 18, fontWeight: 800, color: '#4f46e5', letterSpacing: -0.5 }}>BillScan</span>
          </div>
          <div style={{ display: 'flex', gap: 4 }}>
            {VIEWS.map((v) => (
              <button key={v.id} onClick={() => setView(v.id)} style={{ display: 'flex', alignItems: 'center', gap: 7, padding: '8px 14px', border: 'none', borderRadius: 9, background: view === v.id ? '#ede9fe' : 'transparent', color: view === v.id ? '#4338ca' : '#6b7280', fontSize: 14, fontWeight: view === v.id ? 700 : 500, cursor: 'pointer', transition: 'all 0.15s' }}>
                <Icon name={v.icon} size={16} />
                {v.label}
              </button>
            ))}
          </div>
          <div style={{ marginLeft: 'auto', fontSize: 12, color: '#9ca3af', flexShrink: 0 }}>
            {Object.keys(products).length} products · {history.length} sales
          </div>
        </div>
      )}

      {/* ── Main content ── */}
      <div style={{ padding: isMobile ? '12px 12px 80px' : '20px 24px', maxWidth: 1100, margin: '0 auto' }}>
        {view === 'scan'     && <ScannerView  products={products} history={history} setHistory={setHistory} addToast={addToast} />}
        {view === 'history'  && <HistoryView  history={history} setHistory={setHistory} addToast={addToast} />}
        {view === 'products' && <ProductsView products={products} setProducts={setProducts} addToast={addToast} />}
        {view === 'reports'  && <ReportsView  history={history} />}
      </div>

      {/* ── Bottom nav (mobile) ── */}
      {isMobile && (
        <div style={{ position: 'fixed', bottom: 0, left: 0, right: 0, background: '#fff', borderTop: '1px solid #f0f0ff', display: 'flex', zIndex: 100, boxShadow: '0 -2px 8px rgba(79,70,229,0.08)' }}>
          {VIEWS.map((v) => (
            <button key={v.id} onClick={() => setView(v.id)} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 3, padding: '10px 4px', border: 'none', background: 'transparent', color: view === v.id ? '#4338ca' : '#9ca3af', fontSize: 10, fontWeight: view === v.id ? 700 : 500, cursor: 'pointer' }}>
              <div style={{ width: 32, height: 32, borderRadius: 10, background: view === v.id ? '#ede9fe' : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.15s' }}>
                <Icon name={v.icon} size={18} />
              </div>
              {v.label}
            </button>
          ))}
        </div>
      )}

      <Toast toasts={toasts} />
    </div>
  );
}
