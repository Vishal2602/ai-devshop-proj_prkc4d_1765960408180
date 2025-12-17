import { useState } from 'react';

export default function ProfileView({ user, household, onUpdateUser, onUpdateSettings }) {
  const [showPreferences, setShowPreferences] = useState(false);

  const userMember = household.members.find(m => m.id === user.id) || user;

  return (
    <div className="profile-view">
      <header className="page-header">
        <h1 className="handwritten">Profile</h1>
      </header>

      <section className="profile-card">
        <div className="profile-avatar" style={{ backgroundColor: userMember.color || '#8B7355' }}>
          {userMember.name.charAt(0).toUpperCase()}
        </div>
        <div className="profile-info">
          <h2 className="profile-name">{userMember.name}</h2>
          <p className="profile-role">{userMember.role === 'admin' ? 'Admin' : 'Member'}</p>
          <p className="profile-household">@ {household.name}</p>
        </div>
      </section>

      <section className="stats-summary">
        <div className="stat-box">
          <span className="stat-number">{userMember.points || 0}</span>
          <span className="stat-label">Total Points</span>
        </div>
        <div className="stat-box">
          <span className="stat-number">{userMember.completedThisWeek || 0}</span>
          <span className="stat-label">This Week</span>
        </div>
        <div className="stat-box">
          <span className="stat-number">{userMember.streak || 0}</span>
          <span className="stat-label">Day Streak</span>
        </div>
      </section>

      <section className="profile-settings">
        <h3 className="section-title">My Settings</h3>

        <div className="settings-list">
          <div className="setting-item">
            <span className="setting-label">Current Capacity</span>
            <select
              value={userMember.capacity || 'Normal'}
              onChange={(e) => onUpdateUser({ ...userMember, capacity: e.target.value })}
              className="setting-select"
            >
              <option value="Low">Low - Busy this week</option>
              <option value="Normal">Normal</option>
              <option value="High">High - Extra available</option>
            </select>
          </div>

          <button className="setting-item clickable" onClick={() => setShowPreferences(true)}>
            <span className="setting-label">Chore Preferences</span>
            <span className="setting-arrow">&rsaquo;</span>
          </button>
        </div>
      </section>

      <section className="notification-settings">
        <h3 className="section-title">Notifications</h3>

        <div className="settings-list">
          <div className="setting-item toggle">
            <span className="setting-label">Due Soon Reminders</span>
            <label className="toggle-switch">
              <input
                type="checkbox"
                checked={user.notifications?.dueSoon !== false}
                onChange={(e) => onUpdateSettings({ ...user.notifications, dueSoon: e.target.checked })}
              />
              <span className="toggle-slider"></span>
            </label>
          </div>

          <div className="setting-item toggle">
            <span className="setting-label">Overdue Nudges</span>
            <label className="toggle-switch">
              <input
                type="checkbox"
                checked={user.notifications?.overdue !== false}
                onChange={(e) => onUpdateSettings({ ...user.notifications, overdue: e.target.checked })}
              />
              <span className="toggle-slider"></span>
            </label>
          </div>

          <div className="setting-item toggle">
            <span className="setting-label">Swap Requests</span>
            <label className="toggle-switch">
              <input
                type="checkbox"
                checked={user.notifications?.swaps !== false}
                onChange={(e) => onUpdateSettings({ ...user.notifications, swaps: e.target.checked })}
              />
              <span className="toggle-slider"></span>
            </label>
          </div>

          <div className="setting-item toggle">
            <span className="setting-label">Weekly Recap</span>
            <label className="toggle-switch">
              <input
                type="checkbox"
                checked={user.notifications?.recap !== false}
                onChange={(e) => onUpdateSettings({ ...user.notifications, recap: e.target.checked })}
              />
              <span className="toggle-slider"></span>
            </label>
          </div>
        </div>
      </section>

      <section className="accessibility-settings">
        <h3 className="section-title">Accessibility</h3>

        <div className="settings-list">
          <div className="setting-item toggle">
            <span className="setting-label">High Contrast Mode</span>
            <label className="toggle-switch">
              <input
                type="checkbox"
                checked={user.accessibility?.highContrast || false}
                onChange={(e) => onUpdateSettings({ accessibility: { ...user.accessibility, highContrast: e.target.checked }})}
              />
              <span className="toggle-slider"></span>
            </label>
          </div>

          <div className="setting-item toggle">
            <span className="setting-label">Reduce Motion</span>
            <label className="toggle-switch">
              <input
                type="checkbox"
                checked={user.accessibility?.reduceMotion || false}
                onChange={(e) => onUpdateSettings({ accessibility: { ...user.accessibility, reduceMotion: e.target.checked }})}
              />
              <span className="toggle-slider"></span>
            </label>
          </div>
        </div>
      </section>

      <section className="danger-zone">
        <h3 className="section-title">Account</h3>
        <div className="settings-list">
          <button className="setting-item clickable">
            <span className="setting-label">Export My Data</span>
            <span className="setting-arrow">&rsaquo;</span>
          </button>
          <button className="setting-item clickable danger">
            <span className="setting-label">Leave Household</span>
            <span className="setting-arrow">&rsaquo;</span>
          </button>
        </div>
      </section>

      {showPreferences && (
        <PreferencesModal
          user={userMember}
          household={household}
          onSave={(prefs) => {
            onUpdateUser({ ...userMember, preferences: prefs });
            setShowPreferences(false);
          }}
          onClose={() => setShowPreferences(false)}
        />
      )}
    </div>
  );
}

function PreferencesModal({ user, household, onSave, onClose }) {
  const rooms = ['Kitchen', 'Bathroom', 'Living Room', 'Laundry', 'Trash', 'General'];
  const [liked, setLiked] = useState(user.preferences?.liked || []);
  const [disliked, setDisliked] = useState(user.preferences?.disliked || []);
  const [excluded, setExcluded] = useState(user.preferences?.excluded || []);

  const togglePreference = (room, list, setList) => {
    if (list.includes(room)) {
      setList(list.filter(r => r !== room));
    } else {
      setList([...list, room]);
      // Remove from other lists
      if (list === liked) {
        setDisliked(disliked.filter(r => r !== room));
        setExcluded(excluded.filter(r => r !== room));
      } else if (list === disliked) {
        setLiked(liked.filter(r => r !== room));
        setExcluded(excluded.filter(r => r !== room));
      } else {
        setLiked(liked.filter(r => r !== room));
        setDisliked(disliked.filter(r => r !== room));
      }
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content preferences-modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="handwritten">Chore Preferences</h2>
          <button className="close-btn" onClick={onClose}>&times;</button>
        </div>

        <p className="modal-description">
          Tell us which chores you prefer. This helps the smart assignment engine make better choices.
        </p>

        <div className="preference-sections">
          <div className="preference-section">
            <h4>I prefer these</h4>
            <div className="room-chips">
              {rooms.map(room => (
                <button
                  key={room}
                  className={`chip ${liked.includes(room) ? 'selected positive' : ''}`}
                  onClick={() => togglePreference(room, liked, setLiked)}
                >
                  {room}
                </button>
              ))}
            </div>
          </div>

          <div className="preference-section">
            <h4>I'd rather not</h4>
            <div className="room-chips">
              {rooms.map(room => (
                <button
                  key={room}
                  className={`chip ${disliked.includes(room) ? 'selected negative' : ''}`}
                  onClick={() => togglePreference(room, disliked, setDisliked)}
                >
                  {room}
                </button>
              ))}
            </div>
          </div>

          <div className="preference-section">
            <h4>Exclude me from</h4>
            <div className="room-chips">
              {rooms.map(room => (
                <button
                  key={room}
                  className={`chip ${excluded.includes(room) ? 'selected excluded' : ''}`}
                  onClick={() => togglePreference(room, excluded, setExcluded)}
                >
                  {room}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="modal-actions">
          <button className="btn secondary" onClick={onClose}>Cancel</button>
          <button className="btn primary" onClick={() => onSave({ liked, disliked, excluded })}>
            Save Preferences
          </button>
        </div>
      </div>
    </div>
  );
}
