import { useState } from 'react';

export default function TodayView({ chores, household, onComplete, onCannotDo, onSwapRequest }) {
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
  const myChores = chores.filter(c => c.assignedTo === household.currentUser && !c.completed);
  const completedToday = chores.filter(c => c.assignedTo === household.currentUser && c.completed);

  return (
    <div className="today-view">
      <header className="today-header">
        <h1 className="handwritten">Today</h1>
        <p className="date-label">{today}</p>
      </header>

      {myChores.length === 0 && completedToday.length === 0 && (
        <div className="empty-state">
          <div className="doodle-bucket">
            <svg viewBox="0 0 80 80" className="bucket-icon">
              <path d="M20 30 Q15 30 15 35 L18 60 Q19 65 25 65 L55 65 Q61 65 62 60 L65 35 Q65 30 60 30 Z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              <path d="M25 30 Q40 25 55 30" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              <circle cx="35" cy="45" r="3" fill="currentColor" className="eye blink"/>
              <circle cx="50" cy="45" r="3" fill="currentColor" className="eye blink"/>
              <path d="M38 52 Q42 56 47 52" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
            </svg>
          </div>
          <p className="empty-text">All done for today!</p>
          <p className="empty-subtext">Enjoy your free time</p>
        </div>
      )}

      {myChores.length > 0 && (
        <section className="chore-section">
          <h2 className="section-title">Your Tasks</h2>
          <div className="chore-list">
            {myChores.map(chore => (
              <ChoreCard
                key={chore.id}
                chore={chore}
                onComplete={onComplete}
                onCannotDo={onCannotDo}
                onSwapRequest={onSwapRequest}
              />
            ))}
          </div>
        </section>
      )}

      {completedToday.length > 0 && (
        <section className="chore-section completed-section">
          <h2 className="section-title">Completed</h2>
          <div className="chore-list">
            {completedToday.map(chore => (
              <div key={chore.id} className="chore-card completed">
                <div className="checkmark-done">
                  <svg viewBox="0 0 24 24" className="check-icon drawn">
                    <path d="M4 12 L10 18 L20 6" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
                <div className="chore-info">
                  <span className="chore-title strikethrough">{chore.title}</span>
                  <span className="chore-room">{chore.room}</span>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

function ChoreCard({ chore, onComplete, onCannotDo, onSwapRequest }) {
  const [expanded, setExpanded] = useState(false);
  const [completing, setCompleting] = useState(false);

  const handleComplete = () => {
    setCompleting(true);
    setTimeout(() => {
      onComplete(chore.id);
    }, 600);
  };

  const effortDots = Array(5).fill(0).map((_, i) => (
    <span key={i} className={`effort-dot ${i < chore.effort ? 'filled' : ''}`}></span>
  ));

  return (
    <div className={`chore-card ${expanded ? 'expanded' : ''} ${completing ? 'completing' : ''}`}>
      <div className="card-main" onClick={() => setExpanded(!expanded)}>
        <div className="room-icon">
          <RoomIcon room={chore.room} />
        </div>
        <div className="chore-info">
          <span className="chore-title">{chore.title}</span>
          <div className="chore-meta">
            <span className="chore-room">{chore.room}</span>
            <span className="effort-indicator">{effortDots}</span>
          </div>
        </div>
        <button
          className="complete-btn"
          onClick={(e) => { e.stopPropagation(); handleComplete(); }}
          aria-label="Complete chore"
        >
          <svg viewBox="0 0 24 24" className="check-circle">
            <circle cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeWidth="2"/>
            {completing && <path className="check-draw" d="M7 12 L10 15 L17 8" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>}
          </svg>
        </button>
      </div>

      {expanded && (
        <div className="card-expanded">
          {chore.instructions && (
            <p className="chore-instructions">{chore.instructions}</p>
          )}
          {chore.checklist && chore.checklist.length > 0 && (
            <ul className="chore-checklist">
              {chore.checklist.map((item, i) => (
                <li key={i}>{item}</li>
              ))}
            </ul>
          )}
          <div className="card-actions">
            <button className="action-btn swap-btn" onClick={() => onSwapRequest(chore.id)}>
              <span className="btn-icon">&#8644;</span> Swap
            </button>
            <button className="action-btn cannot-btn" onClick={() => onCannotDo(chore.id)}>
              <span className="btn-icon">&#10005;</span> Can't do this
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function RoomIcon({ room }) {
  const icons = {
    Kitchen: (
      <svg viewBox="0 0 32 32">
        <path d="M8 8 L8 24 M12 8 L12 24 M16 8 L16 14 Q16 16 18 16 L24 16 L24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
      </svg>
    ),
    Bathroom: (
      <svg viewBox="0 0 32 32">
        <path d="M6 16 L26 16 Q28 16 28 18 L28 20 Q28 24 24 24 L8 24 Q4 24 4 20 L4 18 Q4 16 6 16 M8 8 L8 16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
      </svg>
    ),
    'Living Room': (
      <svg viewBox="0 0 32 32">
        <path d="M6 20 L6 14 Q6 10 10 10 L22 10 Q26 10 26 14 L26 20 M4 20 L28 20 L28 24 L4 24 Z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
      </svg>
    ),
    Laundry: (
      <svg viewBox="0 0 32 32">
        <rect x="6" y="4" width="20" height="24" rx="2" fill="none" stroke="currentColor" strokeWidth="2"/>
        <circle cx="16" cy="18" r="6" fill="none" stroke="currentColor" strokeWidth="2"/>
        <circle cx="10" cy="8" r="1" fill="currentColor"/>
      </svg>
    ),
    Trash: (
      <svg viewBox="0 0 32 32">
        <path d="M8 10 L10 26 L22 26 L24 10 M6 10 L26 10 M12 6 L20 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
      </svg>
    ),
    General: (
      <svg viewBox="0 0 32 32">
        <circle cx="16" cy="16" r="10" fill="none" stroke="currentColor" strokeWidth="2"/>
        <path d="M16 10 L16 16 L20 18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
      </svg>
    )
  };
  return icons[room] || icons.General;
}
