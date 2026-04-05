export default function BottomNav({ activeTab, onTabChange, hasVoteActivity, hasVotingWindow }) {
  const tabs = [
    { id: 'session', emoji: '🎙️', label: 'Sesión' },
    { id: 'songs',   emoji: '🔍',  label: 'Canciones' },
    { id: 'vote',    emoji: '⭐',  label: 'Votar',    badge: hasVoteActivity || hasVotingWindow },
    { id: 'react',   emoji: '👏',  label: 'Aplaudir' },
  ]

  return (
    <nav style={navStyle}>
      {tabs.map(tab => {
        const isActive = activeTab === tab.id
        return (
          <button
            key={tab.id}
            style={{ ...tabStyle, ...(isActive ? tabActiveStyle : {}) }}
            onClick={() => onTabChange(tab.id)}
          >
            {isActive && <div style={indicatorStyle} />}
            <div style={{ position: 'relative', display: 'inline-flex' }}>
              <span style={{ ...iconStyle, ...(isActive ? iconActiveStyle : {}) }}>
                {tab.emoji}
              </span>
              {tab.badge && !isActive && <div style={badgeStyle} />}
            </div>
            <span style={{ ...labelStyle, ...(isActive ? labelActiveStyle : {}) }}>
              {tab.label}
            </span>
          </button>
        )
      })}
    </nav>
  )
}

const navStyle = {
  display: 'flex',
  borderTop: '1px solid #48474e',
  backgroundColor: 'rgba(13, 13, 20, 0.97)',
  backdropFilter: 'blur(16px)',
  WebkitBackdropFilter: 'blur(16px)',
  flexShrink: 0,
  paddingBottom: 'env(safe-area-inset-bottom, 0px)',
}

const tabStyle = {
  flex: 1,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '10px 0 12px',
  gap: '4px',
  background: 'none',
  border: 'none',
  cursor: 'pointer',
  position: 'relative',
  WebkitTapHighlightColor: 'transparent',
}

const tabActiveStyle = {
  background: 'rgba(255, 124, 245, 0.05)',
}

const indicatorStyle = {
  position: 'absolute',
  top: 0,
  left: '50%',
  transform: 'translateX(-50%)',
  width: '36px',
  height: '3px',
  borderRadius: '0 0 4px 4px',
  backgroundColor: '#ff7cf5',
  boxShadow: '0 0 12px rgba(255, 124, 245, 0.7)',
}

const iconStyle = {
  fontSize: '1.35rem',
  lineHeight: 1,
  transition: 'transform 0.2s ease, filter 0.2s ease',
  display: 'block',
}

const iconActiveStyle = {
  transform: 'scale(1.18) translateY(-1px)',
  filter: 'drop-shadow(0 0 6px rgba(255, 124, 245, 0.9))',
}

const labelStyle = {
  fontSize: '0.62rem',
  fontFamily: "'Plus Jakarta Sans', sans-serif",
  fontWeight: '500',
  color: '#76747c',
  letterSpacing: '0.03em',
  transition: 'color 0.2s ease',
}

const labelActiveStyle = {
  color: '#ff7cf5',
  fontWeight: '700',
}

const badgeStyle = {
  position: 'absolute',
  top: '-2px',
  right: '-4px',
  width: '8px',
  height: '8px',
  borderRadius: '50%',
  backgroundColor: '#ff7cf5',
  boxShadow: '0 0 6px rgba(255, 124, 245, 0.8)',
  border: '1.5px solid #0e0e14',
}
