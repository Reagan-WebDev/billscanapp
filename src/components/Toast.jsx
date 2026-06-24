import Icon from './Icon';

export default function Toast({ toasts }) {
  return (
    <div style={{
      position: 'fixed', top: 16, right: 16, zIndex: 9999,
      display: 'flex', flexDirection: 'column', gap: 8,
    }}>
      {toasts.map((t) => (
        <div key={t.id} style={{
          background: t.type === 'error' ? '#fef2f2' : t.type === 'success' ? '#f0fdf4' : '#f0f9ff',
          border: `1px solid ${t.type === 'error' ? '#fca5a5' : t.type === 'success' ? '#86efac' : '#7dd3fc'}`,
          color: t.type === 'error' ? '#991b1b' : t.type === 'success' ? '#166534' : '#075985',
          padding: '10px 16px', borderRadius: 10, fontSize: 13, fontWeight: 500,
          boxShadow: '0 4px 12px rgba(0,0,0,0.08)', maxWidth: 300,
          display: 'flex', alignItems: 'center', gap: 8,
        }}>
          {t.type === 'success' && <Icon name="check" size={15} />}
          {t.type === 'error' && <Icon name="alert" size={15} />}
          {t.msg}
        </div>
      ))}
    </div>
  );
}
