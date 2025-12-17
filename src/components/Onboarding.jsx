import { useState } from 'react';

export default function Onboarding({ onComplete }) {
  const [step, setStep] = useState(0);
  const [householdName, setHouseholdName] = useState('');
  const [userName, setUserName] = useState('');
  const [selectedRooms, setSelectedRooms] = useState([]);

  const starterPacks = [
    { id: 'kitchen', name: 'Kitchen', icon: '🍳', chores: ['Wash dishes', 'Clean counters', 'Take out trash', 'Wipe stovetop', 'Clean fridge'] },
    { id: 'bathroom', name: 'Bathroom', icon: '🚿', chores: ['Clean toilet', 'Clean shower', 'Wipe sink/mirror', 'Replace towels', 'Mop floor'] },
    { id: 'living', name: 'Living Room', icon: '🛋️', chores: ['Vacuum', 'Dust surfaces', 'Organize clutter', 'Clean windows'] },
    { id: 'laundry', name: 'Laundry', icon: '🧺', chores: ['Do laundry', 'Fold clothes', 'Change sheets', 'Iron clothes'] },
    { id: 'trash', name: 'Trash', icon: '🗑️', chores: ['Take out trash', 'Take out recycling', 'Clean bins'] },
    { id: 'general', name: 'General', icon: '✨', chores: ['Water plants', 'Check mail', 'Tidy entryway'] }
  ];

  const toggleRoom = (roomId) => {
    if (selectedRooms.includes(roomId)) {
      setSelectedRooms(selectedRooms.filter(r => r !== roomId));
    } else {
      setSelectedRooms([...selectedRooms, roomId]);
    }
  };

  const handleComplete = () => {
    const chores = selectedRooms.flatMap(roomId => {
      const pack = starterPacks.find(p => p.id === roomId);
      return pack.chores.map((title, i) => ({
        id: Date.now() + i + roomId.charCodeAt(0),
        title,
        room: pack.name,
        frequency: 'Weekly',
        effort: Math.ceil(Math.random() * 3) + 1,
        assignedTo: null,
        completed: false
      }));
    });

    onComplete({
      household: {
        name: householdName,
        members: [{ id: 1, name: userName, role: 'admin', points: 0, color: '#6B8E6B' }],
        currentUser: 1,
        settings: { cadence: 'Weekly', quietStart: '10:00 PM', quietEnd: '8:00 AM', autoSwap: false }
      },
      chores
    });
  };

  return (
    <div className="onboarding">
      <div className="onboarding-content">
        {step === 0 && (
          <div className="onboarding-step welcome">
            <div className="welcome-illustration">
              <svg viewBox="0 0 120 120" className="welcome-icon">
                <path d="M20 70 L60 30 L100 70 L100 100 L20 100 Z" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
                <rect x="45" y="70" width="30" height="30" fill="none" stroke="currentColor" strokeWidth="3"/>
                <circle cx="60" cy="50" r="8" fill="none" stroke="currentColor" strokeWidth="3"/>
                <path d="M15 70 L60 25 L105 70" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
            </div>
            <h1 className="handwritten welcome-title">Welcome to ChoreGenius</h1>
            <p className="welcome-text">
              A playful way to share household tasks fairly. Let's set up your home in under 2 minutes!
            </p>
            <button className="btn primary large" onClick={() => setStep(1)}>
              Get Started
            </button>
          </div>
        )}

        {step === 1 && (
          <div className="onboarding-step">
            <div className="step-indicator">
              <span className="step-dot active"></span>
              <span className="step-dot"></span>
              <span className="step-dot"></span>
            </div>
            <h2 className="handwritten">What's your name?</h2>
            <p className="step-description">So your housemates know who's who</p>
            <input
              type="text"
              value={userName}
              onChange={e => setUserName(e.target.value)}
              placeholder="Your name"
              className="onboarding-input"
              autoFocus
            />
            <div className="step-actions">
              <button className="btn secondary" onClick={() => setStep(0)}>Back</button>
              <button
                className="btn primary"
                onClick={() => setStep(2)}
                disabled={!userName.trim()}
              >
                Next
              </button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="onboarding-step">
            <div className="step-indicator">
              <span className="step-dot done"></span>
              <span className="step-dot active"></span>
              <span className="step-dot"></span>
            </div>
            <h2 className="handwritten">Name your household</h2>
            <p className="step-description">Give your home a fun name</p>
            <input
              type="text"
              value={householdName}
              onChange={e => setHouseholdName(e.target.value)}
              placeholder="e.g., The Cozy Apartment"
              className="onboarding-input"
              autoFocus
            />
            <div className="step-actions">
              <button className="btn secondary" onClick={() => setStep(1)}>Back</button>
              <button
                className="btn primary"
                onClick={() => setStep(3)}
                disabled={!householdName.trim()}
              >
                Next
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="onboarding-step">
            <div className="step-indicator">
              <span className="step-dot done"></span>
              <span className="step-dot done"></span>
              <span className="step-dot active"></span>
            </div>
            <h2 className="handwritten">Pick your starter chores</h2>
            <p className="step-description">Select the areas you want to manage</p>

            <div className="starter-packs">
              {starterPacks.map(pack => (
                <button
                  key={pack.id}
                  className={`starter-pack ${selectedRooms.includes(pack.id) ? 'selected' : ''}`}
                  onClick={() => toggleRoom(pack.id)}
                >
                  <span className="pack-icon">{pack.icon}</span>
                  <span className="pack-name">{pack.name}</span>
                  <span className="pack-count">{pack.chores.length} chores</span>
                </button>
              ))}
            </div>

            <div className="step-actions">
              <button className="btn secondary" onClick={() => setStep(2)}>Back</button>
              <button
                className="btn primary"
                onClick={handleComplete}
                disabled={selectedRooms.length === 0}
              >
                Let's Go!
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="onboarding-background">
        <div className="bg-doodle doodle-1"></div>
        <div className="bg-doodle doodle-2"></div>
        <div className="bg-doodle doodle-3"></div>
      </div>
    </div>
  );
}
