export default function Navigation({ activeTab, onTabChange }) {
  const tabs = [
    { id: 'today', label: 'Today', icon: <TodayIcon /> },
    { id: 'chores', label: 'Chores', icon: <ChoresIcon /> },
    { id: 'household', label: 'Household', icon: <HouseholdIcon /> },
    { id: 'insights', label: 'Insights', icon: <InsightsIcon /> },
    { id: 'profile', label: 'Profile', icon: <ProfileIcon /> }
  ];

  return (
    <nav className="bottom-nav">
      {tabs.map(tab => (
        <button
          key={tab.id}
          className={`nav-tab ${activeTab === tab.id ? 'active' : ''}`}
          onClick={() => onTabChange(tab.id)}
          aria-label={tab.label}
          aria-current={activeTab === tab.id ? 'page' : undefined}
        >
          <span className="nav-icon">{tab.icon}</span>
          <span className="nav-label">{tab.label}</span>
        </button>
      ))}
    </nav>
  );
}

function TodayIcon() {
  return (
    <svg viewBox="0 0 24 24" className="nav-svg">
      <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="2"/>
      <path d="M12 7 L12 12 L16 14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  );
}

function ChoresIcon() {
  return (
    <svg viewBox="0 0 24 24" className="nav-svg">
      <path d="M4 6 L20 6 M4 12 L20 12 M4 18 L14 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
      <circle cx="18" cy="18" r="3" fill="none" stroke="currentColor" strokeWidth="2"/>
    </svg>
  );
}

function HouseholdIcon() {
  return (
    <svg viewBox="0 0 24 24" className="nav-svg">
      <path d="M4 12 L12 4 L20 12 L20 20 L4 20 Z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"/>
      <rect x="9" y="14" width="6" height="6" fill="none" stroke="currentColor" strokeWidth="2"/>
    </svg>
  );
}

function InsightsIcon() {
  return (
    <svg viewBox="0 0 24 24" className="nav-svg">
      <path d="M4 20 L4 14 L8 14 L8 20 M10 20 L10 10 L14 10 L14 20 M16 20 L16 6 L20 6 L20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

function ProfileIcon() {
  return (
    <svg viewBox="0 0 24 24" className="nav-svg">
      <circle cx="12" cy="8" r="4" fill="none" stroke="currentColor" strokeWidth="2"/>
      <path d="M4 20 C4 16 8 14 12 14 C16 14 20 16 20 20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  );
}
