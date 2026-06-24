import { useState } from 'react';
import { saveData } from '../utils/storage';
import Icon from '../components/Icon';
import ReceiptModal from '../components/ReceiptModal';
import S from '../styles/shared';

export default function HistoryView({ history, setHistory, addToast }) {
  const [selected, setSelected] = useState(null);

  const clearHistory = () => {
    setHistory([]);
    saveData('billscan-history', []);
    addToast('History cleared', 'success');
  };

  return (
    <div>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: 16,
        }}
      >
        <div style={S.pageTitle}>Sales history</div>
        {history.length > 0 && (
          <button onClick={clearHistory} style={S.ghostBtn}>
            <Icon name="trash" size={14} /> Clear all
          </button>
        )}
      </div>

      {history.length === 0 ? (
        <div style={S.emptyState}>
          <Icon name="history" size={36} style={{ opacity: 0.25, marginBottom: 8 }} />
          <div>No sales yet — complete a checkout to see history here</div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {history.map((sale) => (
            <div
              key={sale.id}
              style={{ ...S.card, cursor: 'pointer' }}
              onClick={() => setSelected(selected?.id === sale.id ? null : sale)}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 600, color: '#111827' }}>
                    #{sale.id.slice(-6).toUpperCase()}
                  </div>
                  <div style={{ fontSize: 12, color: '#9ca3af' }}>
                    {sale.date} · {sale.itemCount} item{sale.itemCount !== 1 ? 's' : ''}
                  </div>
                </div>
                <div style={{ fontSize: 18, fontWeight: 700, color: '#4f46e5' }}>
                  KES {sale.total.toFixed(2)}
                </div>
              </div>

              {selected?.id === sale.id && (
                <div style={{ marginTop: 12, borderTop: '1px solid #f3f4f6', paddingTop: 12 }}>
                  {sale.items.map((item, i) => (
                    <div
                      key={i}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: 13,
                        marginBottom: 4,
                        color: '#374151',
                      }}
                    >
                      <span>
                        {item.name} × {item.qty}
                      </span>
                      <span>KES {(item.price * item.qty).toFixed(2)}</span>
                    </div>
                  ))}
                  <div
                    style={{
                      borderTop: '1px dashed #e5e7eb',
                      marginTop: 8,
                      paddingTop: 8,
                      fontSize: 12,
                      color: '#6b7280',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: 3,
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>Subtotal</span>
                      <span>KES {sale.subtotal.toFixed(2)}</span>
                    </div>
                    {sale.discount > 0 && (
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          color: '#059669',
                        }}
                      >
                        <span>Discount</span>
                        <span>-KES {sale.discount.toFixed(2)}</span>
                      </div>
                    )}
                    <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                      <span>VAT (16%)</span>
                      <span>KES {sale.vat.toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <ReceiptModal sale={selected} onClose={() => setSelected(null)} />
    </div>
  );
}
