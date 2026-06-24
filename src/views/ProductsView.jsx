import { useState } from 'react';
import { saveData } from '../utils/storage';
import { CATEGORIES } from '../data/products';
import { useBreakpoint } from '../utils/useBreakpoint';
import Icon from '../components/Icon';
import S from '../styles/shared';

export default function ProductsView({ products, setProducts, addToast }) {
  const [search, setSearch]     = useState('');
  const [catFilter, setCatFilter] = useState('All');
  const [editing, setEditing]   = useState(null);
  const [form, setForm]         = useState({ barcode: '', name: '', price: '', category: 'Groceries' });
  const [showForm, setShowForm] = useState(false);
  const { isMobile }            = useBreakpoint();

  const filtered = Object.entries(products).filter(([bc, p]) => {
    const q = search.toLowerCase();
    const matchQ = !q || p.name.toLowerCase().includes(q) || bc.includes(q);
    const matchC = catFilter === 'All' || p.category === catFilter;
    return matchQ && matchC;
  });

  const save = () => {
    const { barcode, name, price, category } = form;
    if (!barcode.trim() || !name.trim() || isNaN(parseFloat(price))) { addToast('Fill all fields correctly', 'error'); return; }
    const updated = { ...products, [barcode.trim()]: { name: name.trim(), price: parseFloat(price), category } };
    setProducts(updated);
    saveData('billscan-products', updated);
    addToast(editing ? 'Product updated' : 'Product added', 'success');
    setForm({ barcode: '', name: '', price: '', category: 'Groceries' });
    setEditing(null); setShowForm(false);
  };

  const del = (bc) => {
    const updated = { ...products };
    delete updated[bc];
    setProducts(updated);
    saveData('billscan-products', updated);
    addToast('Product removed', 'success');
  };

  const startEdit = (bc) => {
    const p = products[bc];
    setForm({ barcode: bc, name: p.name, price: String(p.price), category: p.category || 'Groceries' });
    setEditing(bc); setShowForm(true);
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
        <div style={S.pageTitle}>Products <span style={S.badge}>{Object.keys(products).length}</span></div>
        <button onClick={() => { setEditing(null); setForm({ barcode: '', name: '', price: '', category: 'Groceries' }); setShowForm(true); }} style={S.primaryBtn}>
          <Icon name="plus" size={16} /> {isMobile ? '' : 'Add product'}
        </button>
      </div>

      {showForm && (
        <div style={{ ...S.card, marginBottom: 16, background: '#fafafa', border: '1.5px solid #e0e7ff' }}>
          <div style={{ fontSize: 14, fontWeight: 600, marginBottom: 12 }}>{editing ? 'Edit product' : 'New product'}</div>
          <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: 10 }}>
            <div><div style={S.label}>Barcode</div><input value={form.barcode} disabled={!!editing} onChange={(e) => setForm((f) => ({ ...f, barcode: e.target.value }))} placeholder="e.g. 6001000000001" style={S.input} /></div>
            <div><div style={S.label}>Name</div><input value={form.name} onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))} placeholder="Product name" style={S.input} /></div>
            <div><div style={S.label}>Price (KES)</div><input type="number" min="0" step="0.01" value={form.price} onChange={(e) => setForm((f) => ({ ...f, price: e.target.value }))} placeholder="0.00" style={S.input} /></div>
            <div><div style={S.label}>Category</div><select value={form.category} onChange={(e) => setForm((f) => ({ ...f, category: e.target.value }))} style={S.input}>{CATEGORIES.filter((c) => c !== 'All').map((c) => <option key={c}>{c}</option>)}</select></div>
          </div>
          <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
            <button onClick={save} style={S.primaryBtn}><Icon name="check" size={15} /> Save</button>
            <button onClick={() => setShowForm(false)} style={S.ghostBtn}><Icon name="x" size={15} /> Cancel</button>
          </div>
        </div>
      )}

      {/* Search + filter */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
        <div style={{ position: 'relative', flex: 1, minWidth: 160 }}>
          <Icon name="search" size={16} style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }} />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search name or barcode…" style={{ ...S.input, paddingLeft: 34 }} />
        </div>
        <select value={catFilter} onChange={(e) => setCatFilter(e.target.value)} style={{ ...S.input, width: isMobile ? '100%' : 160 }}>
          {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
        </select>
      </div>

      {filtered.length === 0 ? (
        <div style={S.emptyState}><Icon name="tag" size={36} style={{ opacity: 0.25, marginBottom: 8 }} /><div>No products found</div></div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {filtered.map(([bc, p]) => (
            <div key={bc} style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr auto' : '1fr auto auto auto', gap: isMobile ? 8 : 12, alignItems: 'center', padding: '10px 14px', background: '#fff', borderRadius: 10, border: '1px solid #f3f4f6' }}>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 14, fontWeight: 600, color: '#111827', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{p.name}</div>
                <div style={{ fontSize: 12, color: '#9ca3af', fontFamily: 'monospace' }}>{isMobile ? p.category : bc} · KES {p.price.toFixed(2)}</div>
              </div>
              {!isMobile && (
                <span style={{ fontSize: 11, background: '#ede9fe', color: '#5b21b6', padding: '2px 8px', borderRadius: 20, fontWeight: 500, whiteSpace: 'nowrap' }}>{p.category}</span>
              )}
              {!isMobile && (
                <div style={{ fontSize: 14, fontWeight: 700, color: '#4f46e5', minWidth: 80, textAlign: 'right' }}>KES {p.price.toFixed(2)}</div>
              )}
              <div style={{ display: 'flex', gap: 4 }}>
                <button onClick={() => startEdit(bc)} style={S.iconBtn}><Icon name="edit" size={14} /></button>
                <button onClick={() => del(bc)} style={{ ...S.iconBtn, color: '#ef4444' }}><Icon name="trash" size={14} /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
