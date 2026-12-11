export default function Loading() {
  return (
    <>
      <div className="page-head">
        <div>
          <div
            style={{
              width: 130,
              height: 10,
              marginBottom: 12,
              borderRadius: 999,
              background: "var(--line)",
            }}
          />
          <div
            style={{
              width: 280,
              height: 30,
              marginBottom: 10,
              borderRadius: 6,
              background: "var(--line)",
            }}
          />
          <div style={{ width: 420, maxWidth: "100%", height: 12, borderRadius: 999, background: "var(--line)" }} />
        </div>
      </div>
      <div className="stat-grid">
        {[0, 1, 2, 3].map((item) => (
          <div className="stat" key={item} style={{ height: 122 }} />
        ))}
      </div>
      <div className="card" style={{ height: 340 }} />
    </>
  );
}
