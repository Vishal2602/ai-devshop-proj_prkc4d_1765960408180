import { useState } from 'react';

export default function HouseholdView({ household, onUpdateHousehold, onInviteMember }) {
  const [showInvite, setShowInvite] = useState(false);
  const [inviteLink, setInviteLink] = useState('');
  const [editingMember, setEditingMember] = useState(null);

  const generateInvite = () => {
    const code = Math.random().toString(36).substring(2, 8).toUpperCase();
    setInviteLink(`choregenius.app/join/${code}`);
    setShowInvite(true);
  };

  const copyInvite = () => {
    navigator.clipboard.writeText(inviteLink);
  };

  return (
    <div className="household-view">
      <header className="page-header">
        <h1 className="handwritten">Household</h1>
      </header>

      <section className="household-info card">
        <div className="household-avatar">
          <svg viewBox="0 0 60 60" className="home-icon">
            <path d="M10 30 L30 10 L50 30 L50 50 L10 50 Z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <rect x="23" y="35" width="14" height="15" fill="none" stroke="currentColor" strokeWidth="2"/>
            <path d="M30 10 L30 5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
          </svg>
        </div>
        <div className="household-details">
          <h2 className="household-name">{household.name}</h2>
          <p className="member-count">{household.members.length} members</p>
        </div>
      </section>

      <section className="members-section">
        <div className="section-header">
          <h2 className="section-title">Members</h2>
          <button className="add-btn" onClick={generateInvite}>
            <span>+</span> Invite
          </button>
        </div>

        <div className="members-list">
          {household.members.map(member => (
            <MemberCard
              key={member.id}
              member={member}
              isCurrentUser={member.id === household.currentUser}
              onEdit={() => setEditingMember(member)}
              household={household}
            />
          ))}
        </div>
      </section>

      <section className="settings-section">
        <h2 className="section-title">Household Settings</h2>
        <div className="settings-list">
          <SettingItem
            label="Assignment Cadence"
            value={household.settings?.cadence || 'Weekly'}
            options={['Daily', 'Weekly', 'Biweekly']}
            onChange={(val) => onUpdateHousehold({ ...household, settings: { ...household.settings, cadence: val }})}
          />
          <SettingItem
            label="Quiet Hours Start"
            value={household.settings?.quietStart || '10:00 PM'}
            options={['8:00 PM', '9:00 PM', '10:00 PM', '11:00 PM']}
            onChange={(val) => onUpdateHousehold({ ...household, settings: { ...household.settings, quietStart: val }})}
          />
          <SettingItem
            label="Quiet Hours End"
            value={household.settings?.quietEnd || '8:00 AM'}
            options={['6:00 AM', '7:00 AM', '8:00 AM', '9:00 AM']}
            onChange={(val) => onUpdateHousehold({ ...household, settings: { ...household.settings, quietEnd: val }})}
          />
          <div className="setting-item toggle">
            <span className="setting-label">Auto-approve swaps</span>
            <label className="toggle-switch">
              <input
                type="checkbox"
                checked={household.settings?.autoSwap || false}
                onChange={(e) => onUpdateHousehold({ ...household, settings: { ...household.settings, autoSwap: e.target.checked }})}
              />
              <span className="toggle-slider"></span>
            </label>
          </div>
        </div>
      </section>

      {showInvite && (
        <div className="modal-overlay" onClick={() => setShowInvite(false)}>
          <div className="modal-content invite-modal" onClick={e => e.stopPropagation()}>
            <div className="modal-header">
              <h2 className="handwritten">Invite Someone</h2>
              <button className="close-btn" onClick={() => setShowInvite(false)}>&times;</button>
            </div>
            <div className="invite-content">
              <p>Share this link to invite someone to your household:</p>
              <div className="invite-link-box">
                <input type="text" value={inviteLink} readOnly />
                <button className="copy-btn" onClick={copyInvite}>Copy</button>
              </div>
              <p className="invite-note">Link expires in 7 days</p>
            </div>
          </div>
        </div>
      )}

      {editingMember && (
        <MemberModal
          member={editingMember}
          onSave={(updated) => {
            const updatedMembers = household.members.map(m =>
              m.id === updated.id ? updated : m
            );
            onUpdateHousehold({ ...household, members: updatedMembers });
            setEditingMember(null);
          }}
          onClose={() => setEditingMember(null)}
        />
      )}
    </div>
  );
}

function MemberCard({ member, isCurrentUser, onEdit, household }) {
  const fairnessScore = calculateFairness(member, household);

  return (
    <div className={`member-card ${isCurrentUser ? 'current' : ''}`}>
      <div className="member-avatar" style={{ backgroundColor: member.color || '#8B7355' }}>
        {member.name.charAt(0).toUpperCase()}
      </div>
      <div className="member-info">
        <div className="member-name">
          {member.name}
          {isCurrentUser && <span className="you-badge">You</span>}
          {member.role === 'admin' && <span className="admin-badge">Admin</span>}
        </div>
        <div className="member-stats">
          <span className="capacity">Capacity: {member.capacity || 'Normal'}</span>
        </div>
      </div>
      <div className="member-fairness">
        <FairnessRing score={fairnessScore} />
      </div>
      <button className="icon-btn" onClick={onEdit} aria-label="Edit member">
        <svg viewBox="0 0 24 24"><path d="M12 8 L12 8 M12 12 L12 12 M12 16 L12 16" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round"/></svg>
      </button>
    </div>
  );
}

function FairnessRing({ score }) {
  const circumference = 2 * Math.PI * 18;
  const offset = circumference - (score / 100) * circumference;

  return (
    <div className="fairness-ring" title={`Fairness: ${score}%`}>
      <svg viewBox="0 0 44 44">
        <circle cx="22" cy="22" r="18" fill="none" stroke="#E8E0D5" strokeWidth="4"/>
        <circle
          cx="22" cy="22" r="18"
          fill="none"
          stroke="#6B8E6B"
          strokeWidth="4"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          transform="rotate(-90 22 22)"
          className="fairness-progress"
        />
      </svg>
      <span className="fairness-value">{score}%</span>
    </div>
  );
}

function calculateFairness(member, household) {
  const totalPoints = household.members.reduce((sum, m) => sum + (m.points || 0), 0);
  const avgPoints = totalPoints / household.members.length || 1;
  const memberPoints = member.points || 0;
  const ratio = memberPoints / avgPoints;
  return Math.min(100, Math.max(0, Math.round(ratio * 50 + 50)));
}

function SettingItem({ label, value, options, onChange }) {
  return (
    <div className="setting-item">
      <span className="setting-label">{label}</span>
      <select value={value} onChange={e => onChange(e.target.value)} className="setting-select">
        {options.map(opt => <option key={opt} value={opt}>{opt}</option>)}
      </select>
    </div>
  );
}

function MemberModal({ member, onSave, onClose }) {
  const [name, setName] = useState(member.name);
  const [capacity, setCapacity] = useState(member.capacity || 'Normal');
  const [role, setRole] = useState(member.role || 'member');

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({ ...member, name, capacity, role });
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="handwritten">Edit Member</h2>
          <button className="close-btn" onClick={onClose}>&times;</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Name</label>
            <input type="text" value={name} onChange={e => setName(e.target.value)} />
          </div>
          <div className="form-group">
            <label>Capacity</label>
            <select value={capacity} onChange={e => setCapacity(e.target.value)}>
              <option value="Low">Low - Busy week</option>
              <option value="Normal">Normal</option>
              <option value="High">High - Extra available</option>
            </select>
          </div>
          <div className="form-group">
            <label>Role</label>
            <select value={role} onChange={e => setRole(e.target.value)}>
              <option value="member">Member</option>
              <option value="admin">Admin</option>
            </select>
          </div>
          <div className="modal-actions">
            <button type="button" className="btn secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn primary">Save</button>
          </div>
        </form>
      </div>
    </div>
  );
}
