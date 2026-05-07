export default function StatCard({ title, value, subtitle, trend, glowColor = '#C9A84C' }) {
    return (
      <div style={{
        background: 'var(--bg-card)',
        border: '1px solid var(--border-subtle)',
        borderRadius: 16,
        padding: '18px 20px',
        position: 'relative',
        overflow: 'hidden'
      }}>
        <div style={{
          position: 'absolute', top: -16, right: -16,
          width: 64, height: 64, borderRadius: '50%',
          background: glowColor, opacity: 0.12
        }} />
        <div style={{ fontSize: 10, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1.5, marginBottom: 10 }}>
          {title}
        </div>
        <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--text-primary)', letterSpacing: -0.5 }}>
          {value}
        </div>
        {subtitle && <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>{subtitle}</div>}
        {trend && <div style={{ fontSize: 11, color: glowColor, marginTop: 6, fontWeight: 500 }}>{trend}</div>}
      </div>
    );
  }