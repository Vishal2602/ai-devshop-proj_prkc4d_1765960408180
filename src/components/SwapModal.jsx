import { useState } from 'react';

export default function SwapModal({ chore, household, onSwap, onClose }) {
  const [selectedMember, setSelectedMember] = useState(null);
  const [reason, setReason] = useState('');

  const otherMembers = household.members.filter(m => m.id !== household.currentUser);

  const calculateImpact = (member) => {
    const currentUserPoints = household.members.find(m => m.id === household.currentUser)?.points || 0;
    const targetPoints = member.points || 0;
    const choreEffort = chore.effort || 3;

    const newDiff = Math.abs((currentUserPoints - choreEffort) - (targetPoints + choreEffort));
    const oldDiff = Math.abs(currentUserPoints - targetPoints);

    if (newDiff < oldDiff) return 'improves';
    if (newDiff > oldDiff) return 'worsens';
    return 'neutral';
  };

  const handleSwap = () => {
    if (selectedMember) {
      onSwap({
        choreId: chore.id,
        fromMember: household.currentUser,
        toMember: selectedMember.id,
        reason
      });
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content swap-modal" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="handwritten">Swap Chore</h2>
          <button className="close-btn" onClick={onClose}>&times;</button>
        </div>

        <div className="swap-chore-info">
          <span className="swap-label">Swapping:</span>
          <span className="swap-chore-title">{chore.title}</span>
        </div>

        <div className="swap-members">
          <p className="swap-prompt">Who should take this instead?</p>

          {otherMembers.map(member => {
            const impact = calculateImpact(member);
            return (
              <button
                key={member.id}
                className={`swap-member-card ${selectedMember?.id === member.id ? 'selected' : ''}`}
                onClick={() => setSelectedMember(member)}
              >
                <div className="member-avatar" style={{ backgroundColor: member.color || '#8B7355' }}>
                  {member.name.charAt(0)}
                </div>
                <div className="member-details">
                  <span className="member-name">{member.name}</span>
                  <span className="member-capacity">Capacity: {member.capacity || 'Normal'}</span>
                </div>
                <div className={`fairness-impact ${impact}`}>
                  {impact === 'improves' && <span>Improves balance</span>}
                  {impact === 'worsens' && <span>Shifts load more</span>}
                  {impact === 'neutral' && <span>Neutral</span>}
                </div>
              </button>
            );
          })}
        </div>

        {selectedMember && (
          <div className="swap-reason">
            <label>Add a note (optional)</label>
            <input
              type="text"
              value={reason}
              onChange={e => setReason(e.target.value)}
              placeholder="e.g., Working late tonight"
            />
          </div>
        )}

        <div className="modal-actions">
          <button className="btn secondary" onClick={onClose}>Cancel</button>
          <button
            className="btn primary"
            onClick={handleSwap}
            disabled={!selectedMember}
          >
            Request Swap
          </button>
        </div>
      </div>
    </div>
  );
}
