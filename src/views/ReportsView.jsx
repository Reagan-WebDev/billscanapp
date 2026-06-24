import { useBreakpoint } from '../utils/useBreakpoint';
import S from '../styles/shared';

export default function ReportsView({ history }) {
  const { isMobile } = useBreakpoint();

  const totalRevenue = history.reduce((s, h) => s + h.total, 0);
  const totalVat     = history.reduce((s, h) => s + h.vat, 0);
  const totalItems   = history.reduce((s, h) => s + h.itemCount, 0);
  const avgSale      = history.length ? totalRevenue / history.length : 0;

  const itemMap = {};
  history.forEach((sale) => {
    sale.items.forEach((item) => {
      if (!itemMap[item.name]) itemMap[item.name] = { qty: 0, revenue: 0 };
      itemMap[item.name].qty += item.qty;
      itemMap[item.name].revenue += item.price * item.qty;
    });
  });
  const topItems = Object.entries(itemMap).sort((a, b) => b[1].revenue - a[1].revenue).slice(0, 8);

  const dayMap = {};
  history.forEach((sale) => {
    const day = sale.date.split(',')[0];
    dayMap[day] = (dayMap[day] || 0) + sale.total;
  });
  const days   = Object.entries(dayMap).slice(0, 7).reverse();
  const maxDay = Math.max(...days.map((d) => d[1]), 1);

  const metrics = [
    { label: 'Total revenue',  val: `KES ${totalRevenue.toFixed(2)}`, color: '#4f46e5' },
    { label: 'Total sales',    val: history.length,                   color: '#0ea5e9' },
    { label: 'Items sold',     val: totalItems,                       color: '#059669' },
    { label: 'Avg sale value', val: `KES ${avgSale.toFixed(2)}`,      color: '#d97706' },
  ];

  return (
    <div>
      <div style={{ ...S.pageTitle, marginBottom: 16 }}>Reports</div>

      {/* Metric cards — 2 cols on mobile, 4 on desktop */}
      <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr 1fr' : 'repeat(4, 1fr)', gap: 12, marginBottom: 20 }}>
        {metrics.map((m) => (
          <div key={m.label} style={{ background: '#fff', border: '1px solid #f3f4f6', borderRadius: 12, padding: isMobile ? '0.75rem' : '1rem' }}>
            <div style={{ fontSize: 11, color: '#9ca3af', marginBottom: 4 }}>{m.label}</div>
            <div style={{ fontSize: isMobile ? 16 : 20, fontWeight: 700, color: m.color }}>{m.val}</div>
          </div>
        ))}
      </div>

      {/* Charts — stacked on mobile, side-by-side on desktop */}
      <div style={{ display: 'grid', gridTemplateColumns: isMobile ? '1fr' : '1fr 1fr', gap: 16 }}>
        {/* Top items */}
        <div style={S.card}>
          <div style={S.sectionTitle}>Top items by revenue</div>
          {topItems.length === 0 ? (
            <div style={{ color: '#9ca3af', fontSize: 13, marginTop: 12 }}>No sales yet</div>
          ) : (
            topItems.map(([name, data], i) => (
              <div key={name} style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 10 }}>
                <div style={{ width: 22, height: 22, borderRadius: '50%', background: '#ede9fe', color: '#5b21b6', fontSize: 11, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>{i + 1}</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 500, color: '#111827', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{name}</div>
                  <div style={{ fontSize: 11, color: '#9ca3af' }}>{data.qty} sold</div>
                </div>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#4f46e5', whiteSpace: 'nowrap' }}>KES {data.revenue.toFixed(2)}</div>
              </div>
            ))
          )}
        </div>

        {/* Daily chart */}
        <div style={S.card}>
          <div style={S.sectionTitle}>Sales by day</div>
          {days.length === 0 ? (
            <div style={{ color: '#9ca3af', fontSize: 13, marginTop: 12 }}>No sales yet</div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginTop: 12 }}>
              {days.map(([day, amt]) => (
                <div key={day} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div style={{ fontSize: 11, color: '#6b7280', width: 70, flexShrink: 0 }}>{day}</div>
                  <div style={{ flex: 1, background: '#f3f4f6', borderRadius: 6, height: 18, overflow: 'hidden' }}>
                    <div style={{ width: `${(amt / maxDay) * 100}%`, height: '100%', background: 'linear-gradient(90deg, #4f46e5, #7c3aed)', borderRadius: 6, transition: 'width 0.4s ease' }} />
                  </div>
                  <div style={{ fontSize: 11, fontWeight: 600, color: '#4f46e5', width: 72, textAlign: 'right', flexShrink: 0 }}>KES {amt.toFixed(0)}</div>
                </div>
              ))}
            </div>
          )}
          <div style={{ marginTop: 16, paddingTop: 12, borderTop: '1px solid #f3f4f6', display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#6b7280' }}>
            <span>Total VAT collected</span>
            <span style={{ fontWeight: 600, color: '#111827' }}>KES {totalVat.toFixed(2)}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
