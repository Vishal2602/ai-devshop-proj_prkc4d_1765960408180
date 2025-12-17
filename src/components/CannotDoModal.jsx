import { useState } from 'react';

export default function CannotDoModal({ chore, household, onResolve, onClose }) {
  const [resolution, setResolution] = useState(null);
  const [selectedMember, setSelectedMember] = useState(null);

  const reasons = [
    { id: 'busy', label: 'Too busy today', icon: '⏰' },
    { id: 'sick', label: 'Not feeling well', icon: '🤒' },
    { id: 'away', label: 'Away from home', icon: '🚗' },
    { id: 'supplies', label: 'Missing supplies', icon: '🛒' },
    { id: 'other', label: 'Other reason', icon: '💬' }
  ];

  const resolutions = [
    { id: 'swap', label: 'Swap with someone', description: 'Another member takes it this time' },
    { id: 'reschedule', label: 'Reschedule', description: 'Move to another day this week' },
    { id: 'split', label: 'Split into smaller tasks', description: 'Break it down to make it easier' }
  ];

  const otherMembers = household.members.filter(m => m.id !== household.currentUser);

  const handleResolve = () => {
    onResolve({
      choreId: chore.id,
      resolution,
      swapTo: selectedMember?.id
    });
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content cannot-modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="handwritten">Can't Do This?</h2>
          <button className="close-btn" onClick={onClose}>&times;</button>
        </div>

        <div className="cannot-chore-info">
          <span className="cannot-label">Task:</span>
          <span className="cannot-chore-title">{chore.title}</span>
        </div>

        <p className="modal-description">
          No worries! Let's figure out the best solution.
        </p>

        <div className="resolution-options">
          {resolutions.map(res => (
            <button
              key={res.id}
              className={`resolution-card ${resolution === res.id ? 'selected' : ''}`}
              onClick={() => setResolution(res.id)}
            >
              <span className="resolution-label">{res.label}</span>
              <span className="resolution-desc">{res.description}</span>
            </button>
          ))}
        </div>

        {resolution === 'swap' && (
          <div className="swap-selection">
            <p className="swap-prompt">Who should take this?</p>
            <div className="member-options">
              {otherMembers.map(member => (
                <button
                  key={member.id}
                  className={`member-option ${selectedMember?.id === member.id ? 'selected' : ''}`}
                  onClick={() => setSelectedMember(member)}
                >
                  <div className="member-avatar" style={{ backgroundColor: member.color || '#8B7355' }}>
                    {member.name.charAt(0)}
                  </div>
                  <span>{member.name}</span>
                </button>
              ))}
              <button
                className={`member-option auto ${!selectedMember ? 'selected' : ''}`}
                onClick={() => setSelectedMember(null)}
              >
                <div className="member-avatar auto-avatar">?</div>
                <span>Auto-assign</span>
              </button>
            </div>
          </div>
        )}

        {resolution === 'reschedule' && (
          <div className="reschedule-options">
            <p className="reschedule-prompt">When works better?</p>
            <div className="day-options">
              {['Tomorrow', 'In 2 days', 'This weekend', 'Next week'].map(day => (
                <button key={day} className="day-option">
                  {day}
                </button>
              ))}
            </div>
          </div>
        )}

        {resolution === 'split' && (
          <div className="split-info">
            <p className="split-text">
              We'll break "{chore.title}" into smaller, more manageable tasks that can be spread across the week.
            </p>
          </div>
        )}

        <div className="modal-actions">
          <button className="btn secondary" onClick={onClose}>Cancel</button>
          <button
            className="btn primary"
            onClick={handleResolve}
            disabled={!resolution}
          >
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
}
