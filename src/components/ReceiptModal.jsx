export default function ReceiptModal({ sale, onClose }) {
  if (!sale) return null;

  return (
    <div style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)',
      zIndex: 200, display: 'flex', alignItems: 'center',
      justifyContent: 'center', padding: 16,
    }}>
      <div style={{
        background: '#fff', borderRadius: 16, padding: '1.5rem',
        width: '100%', maxWidth: 360, maxHeight: '85vh',
        overflowY: 'auto', fontFamily: 'monospace',
      }}>
        <div style={{ textAlign: 'center', marginBottom: 16 }}>
          <div style={{ fontSize: 22, fontWeight: 700, color: '#4f46e5', fontFamily: 'Inter, sans-serif' }}>
            BillScan
          </div>
          <div style={{ fontSize: 12, color: '#6b7280', marginTop: 2 }}>{sale.date}</div>
          <div style={{ fontSize: 12, color: '#6b7280' }}>
            Receipt #{sale.id.slice(-6).toUpperCase()}
          </div>
        </div>

        <div style={{
          borderTop: '2px dashed #e5e7eb', borderBottom: '2px dashed #e5e7eb',
          padding: '12px 0', margin: '12px 0',
        }}>
          {sale.items.map((item, i) => (
            <div key={i} style={{
              display: 'flex', justifyContent: 'space-between',
              fontSize: 13, marginBottom: 6,
            }}>
              <span style={{ flex: 1 }}>
                {item.name}
                <br />
                <span style={{ fontSize: 11, color: '#9ca3af' }}>
                  x{item.qty} @ KES {item.price.toFixed(2)}
                </span>
              </span>
              <span style={{ fontWeight: 600 }}>
                KES {(item.price * item.qty).toFixed(2)}
              </span>
            </div>
          ))}
        </div>

        <div style={{ fontSize: 13, display: 'flex', flexDirection: 'column', gap: 4 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: '#6b7280' }}>Subtotal</span>
            <span>KES {sale.subtotal.toFixed(2)}</span>
          </div>
          {sale.discount > 0 && (
            <div style={{ display: 'flex', justifyContent: 'space-between', color: '#059669' }}>
              <span>Discount</span>
              <span>-KES {sale.discount.toFixed(2)}</span>
            </div>
          )}
          <div style={{ display: 'flex', justifyContent: 'space-between' }}>
            <span style={{ color: '#6b7280' }}>VAT (16%)</span>
            <span>KES {sale.vat.toFixed(2)}</span>
          </div>
        </div>

        <div style={{
          borderTop: '2px dashed #e5e7eb', margin: '12px 0 8px',
          paddingTop: 10, display: 'flex', justifyContent: 'space-between',
          fontSize: 18, fontWeight: 700,
        }}>
          <span>TOTAL</span>
          <span style={{ color: '#4f46e5' }}>KES {sale.total.toFixed(2)}</span>
        </div>

        <div style={{ textAlign: 'center', fontSize: 11, color: '#9ca3af', marginBottom: 16 }}>
          Thank you for shopping with us!
        </div>

        <button onClick={onClose} style={{
          width: '100%', padding: '10px', background: '#4f46e5',
          color: '#fff', border: 'none', borderRadius: 10,
          fontSize: 14, fontWeight: 600, cursor: 'pointer',
        }}>
          Close
        </button>
      </div>
    </div>
  );
}
