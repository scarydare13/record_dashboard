const COLORS = ['av-0','av-1','av-2','av-3','av-4','av-5','av-6','av-7']

export function getAvatarColor(name = '') {
  let h = 0
  for (let i = 0; i < name.length; i++) h = name.charCodeAt(i) + ((h << 5) - h)
  return COLORS[Math.abs(h) % COLORS.length]
}

export function getInitials(name = '') {
  return name.trim().split(/\s+/).slice(0, 2).map(w => w[0] || '').join('').toUpperCase() || '?'
}

export default function Avatar({ name = '', size = 36, className = '' }) {
  return (
    <div
      className={`avatar ${getAvatarColor(name)} ${className}`}
      style={{ width: size, height: size, fontSize: size * 0.33 }}
      aria-hidden="true"
    >
      {getInitials(name)}
    </div>
  )
}
