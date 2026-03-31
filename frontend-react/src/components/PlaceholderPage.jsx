export default function PlaceholderPage({ icon, title }) {
  return (
    <div className="placeholder page">
      <div className="placeholder-emoji">{icon}</div>
      <h2>{title}</h2>
      <p>This section is under development</p>
      <span className="soon-badge">Coming Soon</span>
    </div>
  )
}
