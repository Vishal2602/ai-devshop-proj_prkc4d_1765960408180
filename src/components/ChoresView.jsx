import { useState } from 'react';

export default function ChoresView({ chores, household, onAddChore, onEditChore, onDeleteChore }) {
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingChore, setEditingChore] = useState(null);
  const [filter, setFilter] = useState('all');

  const rooms = ['Kitchen', 'Bathroom', 'Living Room', 'Laundry', 'Trash', 'General'];
  const frequencies = ['Daily', 'Weekly', 'Biweekly', 'Monthly'];

  const filteredChores = filter === 'all'
    ? chores
    : chores.filter(c => c.room === filter);

  const groupedChores = filteredChores.reduce((acc, chore) => {
    if (!acc[chore.room]) acc[chore.room] = [];
    acc[chore.room].push(chore);
    return acc;
  }, {});

  return (
    <div className="chores-view">
      <header className="page-header">
        <h1 className="handwritten">Chores</h1>
        <button className="add-btn primary-action" onClick={() => setShowAddModal(true)}>
          <span>+</span> Add Chore
        </button>
      </header>

      <div className="filter-pills">
        <button
          className={`pill ${filter === 'all' ? 'active' : ''}`}
          onClick={() => setFilter('all')}
        >
          All
        </button>
        {rooms.map(room => (
          <button
            key={room}
            className={`pill ${filter === room ? 'active' : ''}`}
            onClick={() => setFilter(room)}
          >
            {room}
          </button>
        ))}
      </div>

      <div className="chores-catalog">
        {Object.entries(groupedChores).map(([room, roomChores]) => (
          <section key={room} className="room-section">
            <h2 className="room-title">{room}</h2>
            <div className="catalog-list">
              {roomChores.map(chore => (
                <div key={chore.id} className="catalog-card">
                  <div className="catalog-info">
                    <span className="chore-title">{chore.title}</span>
                    <div className="chore-details">
                      <span className="frequency-badge">{chore.frequency}</span>
                      <span className="effort-badge">Effort: {chore.effort}/5</span>
                    </div>
                  </div>
                  <div className="catalog-actions">
                    <button
                      className="icon-btn edit"
                      onClick={() => setEditingChore(chore)}
                      aria-label="Edit chore"
                    >
                      <svg viewBox="0 0 24 24"><path d="M4 20 L4 16 L16 4 L20 8 L8 20 Z M14 6 L18 10" fill="none" stroke="currentColor" strokeWidth="2"/></svg>
                    </button>
                    <button
                      className="icon-btn delete"
                      onClick={() => onDeleteChore(chore.id)}
                      aria-label="Delete chore"
                    >
                      <svg viewBox="0 0 24 24"><path d="M6 6 L18 18 M6 18 L18 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/></svg>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        ))}

        {Object.keys(groupedChores).length === 0 && (
          <div className="empty-state">
            <div className="doodle-sponge">
              <svg viewBox="0 0 80 60" className="sponge-icon">
                <rect x="10" y="15" width="60" height="35" rx="5" fill="none" stroke="currentColor" strokeWidth="2"/>
                <circle cx="25" cy="30" r="4" fill="currentColor" opacity="0.3"/>
                <circle cx="40" cy="25" r="3" fill="currentColor" opacity="0.3"/>
                <circle cx="55" cy="32" r="5" fill="currentColor" opacity="0.3"/>
                <circle cx="30" cy="40" r="3" fill="currentColor" opacity="0.3"/>
                <circle cx="50" cy="42" r="4" fill="currentColor" opacity="0.3"/>
              </svg>
            </div>
            <p className="empty-text">No chores yet</p>
            <p className="empty-subtext">Add some chores to get started</p>
          </div>
        )}
      </div>

      {(showAddModal || editingChore) && (
        <ChoreModal
          chore={editingChore}
          rooms={rooms}
          frequencies={frequencies}
          onSave={(chore) => {
            if (editingChore) {
              onEditChore(chore);
            } else {
              onAddChore(chore);
            }
            setShowAddModal(false);
            setEditingChore(null);
          }}
          onClose={() => {
            setShowAddModal(false);
            setEditingChore(null);
          }}
        />
      )}
    </div>
  );
}

function ChoreModal({ chore, rooms, frequencies, onSave, onClose }) {
  const [title, setTitle] = useState(chore?.title || '');
  const [room, setRoom] = useState(chore?.room || rooms[0]);
  const [frequency, setFrequency] = useState(chore?.frequency || frequencies[1]);
  const [effort, setEffort] = useState(chore?.effort || 3);
  const [instructions, setInstructions] = useState(chore?.instructions || '');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!title.trim()) return;

    onSave({
      id: chore?.id || Date.now(),
      title: title.trim(),
      room,
      frequency,
      effort,
      instructions,
      assignedTo: chore?.assignedTo || null,
      completed: false,
      lastCompleted: chore?.lastCompleted || null
    });
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          <h2 className="handwritten">{chore ? 'Edit Chore' : 'New Chore'}</h2>
          <button className="close-btn" onClick={onClose}>&times;</button>
        </div>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>What needs to be done?</label>
            <input
              type="text"
              value={title}
              onChange={e => setTitle(e.target.value)}
              placeholder="e.g., Wash dishes"
              autoFocus
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Room</label>
              <select value={room} onChange={e => setRoom(e.target.value)}>
                {rooms.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
            <div className="form-group">
              <label>Frequency</label>
              <select value={frequency} onChange={e => setFrequency(e.target.value)}>
                {frequencies.map(f => <option key={f} value={f}>{f}</option>)}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label>Effort Level: {effort}/5</label>
            <input
              type="range"
              min="1"
              max="5"
              value={effort}
              onChange={e => setEffort(Number(e.target.value))}
              className="effort-slider"
            />
            <div className="effort-labels">
              <span>Quick</span>
              <span>Moderate</span>
              <span>Demanding</span>
            </div>
          </div>

          <div className="form-group">
            <label>Instructions (optional)</label>
            <textarea
              value={instructions}
              onChange={e => setInstructions(e.target.value)}
              placeholder="Any specific steps or notes..."
              rows="3"
            />
          </div>

          <div className="modal-actions">
            <button type="button" className="btn secondary" onClick={onClose}>Cancel</button>
            <button type="submit" className="btn primary" disabled={!title.trim()}>
              {chore ? 'Save Changes' : 'Add Chore'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
