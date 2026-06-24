import { useState, useRef, useCallback } from 'react';
import { saveData } from '../utils/storage';
import { fmtShort, nowStr, uid } from '../utils/helpers';
import { VAT_RATE } from '../data/products';
import { useBreakpoint } from '../utils/useBreakpoint';
import Icon from '../components/Icon';
import ReceiptModal from '../components/ReceiptModal';
import S from '../styles/shared';

export default function ScannerView({ products, history, setHistory, addToast }) {
  const [cart, setCart] = useState([]);
  const [barcodeInput, setBarcodeInput] = useState('');
  const [manualName, setManualName] = useState('');
  const [manualPrice, setManualPrice] = useState('');
  const [manualQty, setManualQty] = useState(1);
  const [tab, setTab] = useState('scan');
  const [discountVal, setDiscountVal] = useState('');
  const [discountType, setDiscountType] = useState('flat');
  const [appliedDiscount, setAppliedDiscount] = useState(0);
  const [appliedDiscountType, setAppliedDiscountType] = useState('flat');
  const [receiptSale, setReceiptSale] = useState(null);
  const [showSummary, setShowSummary] = useState(false);
  const scanRef = useRef(null);
  const { isMobile, isTablet } = useBreakpoint();

  const subtotal = cart.reduce((s, c) => s + c.price * c.qty, 0);
  const discountAmt = appliedDiscount > 0
    ? appliedDiscountType === 'pct'
      ? Math.min(subtotal, (subtotal * appliedDiscount) / 100)
      : Math.min(subtotal, appliedDiscount)
    : 0;
  const taxable = subtotal - discountAmt;
  const vat = taxable * VAT_RATE;
  const total = taxable + vat;
  const itemCount = cart.reduce((s, c) => s + c.qty, 0);

  const handleScan = useCallback(() => {
    const code = barcodeInput.trim();
    if (!code) return;
    const p = products[code];
    if (p) {
      setCart((prev) => {
        const ex = prev.find((c) => c.barcode === code);
        if (ex) return prev.map((c) => (c.barcode === code ? { ...c, qty: c.qty + 1 } : c));
        return [...prev, { id: uid(), barcode: code, name: p.name, price: p.price, qty: 1 }];
      });
      addToast(`Added: ${p.name}`, 'success');
    } else {
      addToast('Barcode not found — try manual entry', 'error');
    }
    setBarcodeInput('');
    scanRef.current?.focus();
  }, [barcodeInput, products, addToast]);

  const addManual = () => {
    const name = manualName.trim();
    const price = parseFloat(manualPrice);
    const qty = parseInt(manualQty) || 1;
    if (!name || isNaN(price) || price < 0) { addToast('Enter a name and valid price', 'error'); return; }
    setCart((prev) => [...prev, { id: uid(), barcode: 'manual', name, price, qty }]);
    addToast(`Added: ${name}`, 'success');
    setManualName(''); setManualPrice(''); setManualQty(1);
  };

  const changeQty = (id, d) => {
    setCart((prev) => prev.map((c) => (c.id === id ? { ...c, qty: c.qty + d } : c)).filter((c) => c.qty > 0));
  };

  const applyDiscount = () => {
    const v = parseFloat(discountVal);
    if (isNaN(v) || v <= 0) { addToast('Enter a valid discount', 'error'); return; }
    setAppliedDiscount(v);
    setAppliedDiscountType(discountType);
    addToast('Discount applied', 'success');
  };

  const checkout = () => {
    if (cart.length === 0) { addToast('Cart is empty', 'error'); return; }
    const sale = { id: uid(), date: nowStr(), items: cart.map((c) => ({ name: c.name, price: c.price, qty: c.qty, barcode: c.barcode })), subtotal, discount: discountAmt, vat, total, itemCount };
    const newHistory = [sale, ...history].slice(0, 200);
    setHistory(newHistory);
    saveData('billscan-history', newHistory);
    setReceiptSale(sale);
    setCart([]); setAppliedDiscount(0); setDiscountVal(''); setBarcodeInput('');
    setShowSummary(false);
    addToast('Sale completed!', 'success');
  };

  // ── Summary panel (shared between mobile sheet and desktop sidebar) ─────────
  const SummaryPanel = () => (
    <>
      <div style={S.card}>
        <div style={S.sectionTitle}>Discount</div>
        <div style={{ display: 'flex', gap: 8, marginTop: 8, flexWrap: 'wrap' }}>
          <input type="number" min="0" value={discountVal} onChange={(e) => setDiscountVal(e.target.value)} placeholder="Amount" style={{ ...S.input, flex: 1, minWidth: 80 }} />
          <select value={discountType} onChange={(e) => setDiscountType(e.target.value)} style={{ ...S.input, width: 80 }}>
            <option value="flat">KES</option>
            <option value="pct">%</option>
          </select>
          <button onClick={applyDiscount} style={{ ...S.primaryBtn, background: '#059669' }}>Apply</button>
        </div>
        {appliedDiscount > 0 && (
          <div style={{ marginTop: 8, fontSize: 12, color: '#059669', fontWeight: 600 }}>
            ✓ {appliedDiscountType === 'pct' ? `${appliedDiscount}%` : `KES ${appliedDiscount}`} applied
          </div>
        )}
      </div>

      <div style={{ ...S.card, marginTop: 12 }}>
        <div style={S.sectionTitle}>Summary</div>
        <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 8 }}>
          <div style={S.summaryRow}><span style={{ color: '#6b7280' }}>Items ({itemCount})</span><span>{fmtShort(subtotal)}</span></div>
          {discountAmt > 0 && <div style={{ ...S.summaryRow, color: '#059669' }}><span>Discount</span><span>-{fmtShort(discountAmt)}</span></div>}
          <div style={S.summaryRow}><span style={{ color: '#6b7280' }}>VAT (16%)</span><span>{fmtShort(vat)}</span></div>
          <div style={{ borderTop: '2px dashed #e5e7eb', paddingTop: 12, marginTop: 4 }}>
            <div style={{ ...S.summaryRow, fontSize: 22, fontWeight: 700, color: '#4f46e5' }}>
              <span style={{ fontSize: 14, color: '#111827', fontWeight: 600 }}>Total</span>
              <span>{fmtShort(total)}</span>
            </div>
          </div>
        </div>
      </div>

      <button onClick={checkout} disabled={cart.length === 0} style={{ ...S.primaryBtn, width: '100%', padding: '14px', fontSize: 15, fontWeight: 700, opacity: cart.length === 0 ? 0.45 : 1, justifyContent: 'center', marginTop: 12 }}>
        <Icon name="receipt" size={20} /> Checkout &amp; receipt
      </button>
    </>
  );

  // ── Cart list ───────────────────────────────────────────────────────────────
  const CartList = () => (
    <div style={{ ...S.card, marginTop: 12 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
        <div style={S.sectionTitle}>Cart <span style={S.badge}>{itemCount}</span></div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          {isMobile && cart.length > 0 && (
            <button onClick={() => setShowSummary(true)} style={{ ...S.primaryBtn, padding: '6px 12px', fontSize: 13 }}>
              {fmtShort(total)} →
            </button>
          )}
          {cart.length > 0 && (
            <button onClick={() => { setCart([]); setAppliedDiscount(0); }} style={S.ghostBtn}>
              <Icon name="trash" size={14} /> Clear
            </button>
          )}
        </div>
      </div>

      {cart.length === 0 ? (
        <div style={S.emptyState}>
          <Icon name="cart" size={36} style={{ opacity: 0.25, marginBottom: 8 }} />
          <div>Scan a barcode or add items manually</div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
          {cart.map((item, i) => (
            <div key={item.id} style={{ display: 'grid', gridTemplateColumns: '28px 1fr auto auto', gap: isMobile ? 8 : 10, alignItems: 'center', padding: '10px 0', borderBottom: '1px solid #f3f4f6' }}>
              <div style={S.itemNum}>{i + 1}</div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 14, fontWeight: 600, color: '#111827', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{item.name}</div>
                <div style={{ fontSize: 12, color: '#9ca3af', fontFamily: 'monospace' }}>
                  {isMobile ? '' : (item.barcode !== 'manual' ? item.barcode + ' · ' : 'Manual · ')}KES {item.price.toFixed(2)}
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                <button onClick={() => changeQty(item.id, -1)} style={S.qtyBtn}>−</button>
                <span style={{ fontSize: 14, fontWeight: 600, minWidth: 20, textAlign: 'center' }}>{item.qty}</span>
                <button onClick={() => changeQty(item.id, 1)} style={S.qtyBtn}>+</button>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#4f46e5', minWidth: isMobile ? 60 : 75, textAlign: 'right' }}>
                  KES {(item.price * item.qty).toFixed(2)}
                </div>
                <button onClick={() => changeQty(item.id, -item.qty)} style={S.iconBtn}><Icon name="x" size={14} /></button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <>
      {/* ── Desktop two-column layout ── */}
      {!isMobile ? (
        <div style={{ display: 'grid', gridTemplateColumns: isTablet ? '1fr 300px' : '1fr 340px', gap: 16, alignItems: 'start' }}>
          {/* Left */}
          <div>
            <div style={S.card}>
              <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
                {['scan', 'manual'].map((t) => (
                  <button key={t} onClick={() => setTab(t)} style={{ ...S.tabBtn, ...(tab === t ? S.tabBtnActive : {}) }}>
                    <Icon name={t === 'scan' ? 'barcode' : 'edit'} size={15} />
                    {t === 'scan' ? 'Barcode scan' : 'Manual entry'}
                  </button>
                ))}
              </div>
              {tab === 'scan' ? (
                <div style={{ display: 'flex', gap: 8 }}>
                  <input ref={scanRef} autoFocus value={barcodeInput} onChange={(e) => setBarcodeInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleScan()} placeholder="Scan or type barcode, then press Enter..." style={S.input} />
                  <button onClick={handleScan} style={S.primaryBtn}><Icon name="scan" size={16} /> Add</button>
                </div>
              ) : (
                <div style={{ display: 'grid', gridTemplateColumns: isTablet ? '1fr 100px 60px auto' : '1fr 120px 72px auto', gap: 8, alignItems: 'end' }}>
                  <div><div style={S.label}>Item name</div><input value={manualName} onChange={(e) => setManualName(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addManual()} placeholder="e.g. Bread" style={S.input} /></div>
                  <div><div style={S.label}>Price (KES)</div><input type="number" min="0" step="0.01" value={manualPrice} onChange={(e) => setManualPrice(e.target.value)} placeholder="0.00" style={S.input} /></div>
                  <div><div style={S.label}>Qty</div><input type="number" min="1" value={manualQty} onChange={(e) => setManualQty(e.target.value)} style={S.input} /></div>
                  <button onClick={addManual} style={{ ...S.primaryBtn, alignSelf: 'flex-end' }}><Icon name="plus" size={16} /> Add</button>
                </div>
              )}
            </div>
            <CartList />
          </div>
          {/* Right summary */}
          <div style={{ position: 'sticky', top: 80 }}>
            <SummaryPanel />
          </div>
        </div>
      ) : (
        /* ── Mobile single-column layout ── */
        <div>
          <div style={S.card}>
            <div style={{ display: 'flex', gap: 8, marginBottom: 12 }}>
              {['scan', 'manual'].map((t) => (
                <button key={t} onClick={() => setTab(t)} style={{ ...S.tabBtn, ...(tab === t ? S.tabBtnActive : {}) }}>
                  <Icon name={t === 'scan' ? 'barcode' : 'edit'} size={15} />
                  {t === 'scan' ? 'Scan' : 'Manual'}
                </button>
              ))}
            </div>
            {tab === 'scan' ? (
              <div style={{ display: 'flex', gap: 8 }}>
                <input ref={scanRef} value={barcodeInput} onChange={(e) => setBarcodeInput(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && handleScan()} placeholder="Type barcode..." style={S.input} />
                <button onClick={handleScan} style={{ ...S.primaryBtn, flexShrink: 0 }}><Icon name="scan" size={16} /></button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                <input value={manualName} onChange={(e) => setManualName(e.target.value)} placeholder="Item name" style={S.input} />
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 80px', gap: 8 }}>
                  <input type="number" min="0" step="0.01" value={manualPrice} onChange={(e) => setManualPrice(e.target.value)} placeholder="Price (KES)" style={S.input} />
                  <input type="number" min="1" value={manualQty} onChange={(e) => setManualQty(e.target.value)} placeholder="Qty" style={S.input} />
                </div>
                <button onClick={addManual} style={{ ...S.primaryBtn, justifyContent: 'center' }}><Icon name="plus" size={16} /> Add item</button>
              </div>
            )}
          </div>
          <CartList />
        </div>
      )}

      {/* ── Mobile summary bottom sheet ── */}
      {isMobile && showSummary && (
        <div style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.4)', zIndex: 150, display: 'flex', alignItems: 'flex-end' }} onClick={() => setShowSummary(false)}>
          <div style={{ background: '#f8f9ff', borderRadius: '20px 20px 0 0', padding: '20px 16px 32px', width: '100%', maxHeight: '80vh', overflowY: 'auto' }} onClick={(e) => e.stopPropagation()}>
            <div style={{ width: 40, height: 4, background: '#e5e7eb', borderRadius: 99, margin: '0 auto 16px' }} />
            <SummaryPanel />
          </div>
        </div>
      )}

      <ReceiptModal sale={receiptSale} onClose={() => setReceiptSale(null)} />
    </>
  );
}
