import { useState, useEffect } from 'react';
import './App.css';
import Navigation from './components/Navigation';
import TodayView from './components/TodayView';
import ChoresView from './components/ChoresView';
import HouseholdView from './components/HouseholdView';
import InsightsView from './components/InsightsView';
import ProfileView from './components/ProfileView';
import SwapModal from './components/SwapModal';
import CannotDoModal from './components/CannotDoModal';
import Onboarding from './components/Onboarding';

function App() {
  const [isOnboarded, setIsOnboarded] = useState(false);
  const [activeTab, setActiveTab] = useState('today');
  const [household, setHousehold] = useState(null);
  const [chores, setChores] = useState([]);
  const [completionHistory, setCompletionHistory] = useState([]);
  const [swapChore, setSwapChore] = useState(null);
  const [cannotDoChore, setCannotDoChore] = useState(null);
  const [notification, setNotification] = useState(null);

  // Load data from localStorage on mount
  useEffect(() => {
    const savedData = localStorage.getItem('choregenius_data');
    if (savedData) {
      const data = JSON.parse(savedData);
      setHousehold(data.household);
      setChores(data.chores || []);
      setCompletionHistory(data.completionHistory || []);
      setIsOnboarded(true);
    }
  }, []);

  // Save data to localStorage on changes
  useEffect(() => {
    if (isOnboarded && household) {
      localStorage.setItem('choregenius_data', JSON.stringify({
        household,
        chores,
        completionHistory
      }));
    }
  }, [household, chores, completionHistory, isOnboarded]);

  // Assign chores using the smart assignment engine
  const assignChores = (choresList, householdData) => {
    const members = householdData.members;

    return choresList.map(chore => {
      if (chore.assignedTo || chore.completed) return chore;

      // Smart assignment based on fairness, preferences, and capacity
      const memberScores = members.map(member => {
        let score = 100;

        // Fairness debt - prefer members with lower points
        const avgPoints = members.reduce((sum, m) => sum + (m.points || 0), 0) / members.length;
        const debt = (member.points || 0) - avgPoints;
        score -= debt * 2;

        // Capacity adjustment
        if (member.capacity === 'Low') score -= 30;
        if (member.capacity === 'High') score += 20;

        // Preferences
        if (member.preferences?.liked?.includes(chore.room)) score += 15;
        if (member.preferences?.disliked?.includes(chore.room)) score -= 15;
        if (member.preferences?.excluded?.includes(chore.room)) score -= 1000;

        return { member, score };
      });

      // Sort by score and pick the best match
      memberScores.sort((a, b) => b.score - a.score);
      const assignee = memberScores[0]?.member;

      return {
        ...chore,
        assignedTo: assignee?.id || null,
        assignmentReason: assignee ? generateAssignmentReason(assignee, chore) : null
      };
    });
  };

  const generateAssignmentReason = (member, chore) => {
    const reasons = [];
    if (member.preferences?.liked?.includes(chore.room)) {
      reasons.push(`you prefer ${chore.room.toLowerCase()} tasks`);
    }
    if (member.capacity === 'High') {
      reasons.push('you have extra availability');
    }
    if (reasons.length === 0) {
      reasons.push('you had the lowest load');
    }
    return `Assigned to you because ${reasons.join(' and ')}.`;
  };

  const handleOnboardingComplete = (data) => {
    const assignedChores = assignChores(data.chores, data.household);
    setHousehold(data.household);
    setChores(assignedChores);
    setIsOnboarded(true);
    showNotification('Welcome to ChoreGenius!');
  };

  const handleCompleteChore = (choreId) => {
    const chore = chores.find(c => c.id === choreId);
    if (!chore) return;

    // Update chore as completed
    setChores(prev => prev.map(c =>
      c.id === choreId
        ? { ...c, completed: true, completedAt: new Date().toISOString() }
        : c
    ));

    // Add to completion history
    setCompletionHistory(prev => [...prev, {
      choreId,
      userId: household.currentUser,
      date: new Date().toISOString(),
      effort: chore.effort
    }]);

    // Update member points
    setHousehold(prev => ({
      ...prev,
      members: prev.members.map(m =>
        m.id === household.currentUser
          ? {
              ...m,
              points: (m.points || 0) + (chore.effort || 3),
              completedThisWeek: (m.completedThisWeek || 0) + 1,
              streak: (m.streak || 0) + 1
            }
          : m
      )
    }));

    showNotification('Nice work! Chore completed.');
  };

  const handleSwapRequest = (choreId) => {
    const chore = chores.find(c => c.id === choreId);
    if (chore) setSwapChore(chore);
  };

  const handleSwapConfirm = (swapData) => {
    setChores(prev => prev.map(c =>
      c.id === swapData.choreId
        ? { ...c, assignedTo: swapData.toMember, swapPending: true }
        : c
    ));
    setSwapChore(null);
    showNotification('Swap request sent!');
  };

  const handleCannotDo = (choreId) => {
    const chore = chores.find(c => c.id === choreId);
    if (chore) setCannotDoChore(chore);
  };

  const handleCannotDoResolve = (resolution) => {
    if (resolution.resolution === 'swap') {
      // Auto-assign to someone else
      const otherMembers = household.members.filter(m => m.id !== household.currentUser);
      const newAssignee = resolution.swapTo || otherMembers[0]?.id;

      setChores(prev => prev.map(c =>
        c.id === resolution.choreId
          ? { ...c, assignedTo: newAssignee }
          : c
      ));
      showNotification('Chore reassigned!');
    } else if (resolution.resolution === 'reschedule') {
      setChores(prev => prev.map(c =>
        c.id === resolution.choreId
          ? { ...c, rescheduled: true }
          : c
      ));
      showNotification('Chore rescheduled!');
    } else if (resolution.resolution === 'split') {
      const chore = chores.find(c => c.id === resolution.choreId);
      const splitChores = [
        { ...chore, id: Date.now(), title: `${chore.title} - Part 1`, effort: Math.ceil(chore.effort / 2) },
        { ...chore, id: Date.now() + 1, title: `${chore.title} - Part 2`, effort: Math.floor(chore.effort / 2), assignedTo: null }
      ];
      setChores(prev => [
        ...prev.filter(c => c.id !== resolution.choreId),
        ...assignChores(splitChores, household)
      ]);
      showNotification('Chore split into smaller tasks!');
    }
    setCannotDoChore(null);
  };

  const handleAddChore = (chore) => {
    const newChores = assignChores([chore], household);
    setChores(prev => [...prev, ...newChores]);
    showNotification('Chore added!');
  };

  const handleEditChore = (updatedChore) => {
    setChores(prev => prev.map(c =>
      c.id === updatedChore.id ? updatedChore : c
    ));
    showNotification('Chore updated!');
  };

  const handleDeleteChore = (choreId) => {
    setChores(prev => prev.filter(c => c.id !== choreId));
    showNotification('Chore deleted.');
  };

  const handleUpdateHousehold = (updated) => {
    setHousehold(updated);
  };

  const handleUpdateUser = (updatedMember) => {
    setHousehold(prev => ({
      ...prev,
      members: prev.members.map(m =>
        m.id === updatedMember.id ? updatedMember : m
      )
    }));
  };

  const handleUpdateSettings = (settings) => {
    const currentUser = household.members.find(m => m.id === household.currentUser);
    handleUpdateUser({ ...currentUser, ...settings });
  };

  const showNotification = (message) => {
    setNotification(message);
    setTimeout(() => setNotification(null), 3000);
  };

  // Reset daily chores at midnight
  useEffect(() => {
    const checkDate = () => {
      const today = new Date().toDateString();
      const lastCheck = localStorage.getItem('choregenius_lastcheck');

      if (lastCheck !== today) {
        // Reset daily completed chores
        setChores(prev => prev.map(c =>
          c.frequency === 'Daily' && c.completed
            ? { ...c, completed: false, assignedTo: null }
            : c
        ));
        localStorage.setItem('choregenius_lastcheck', today);
      }
    };

    checkDate();
    const interval = setInterval(checkDate, 60000);
    return () => clearInterval(interval);
  }, []);

  if (!isOnboarded) {
    return <Onboarding onComplete={handleOnboardingComplete} />;
  }

  const currentUser = household.members.find(m => m.id === household.currentUser);

  return (
    <div className="app">
      <main className="app-content">
        {activeTab === 'today' && (
          <TodayView
            chores={chores}
            household={household}
            onComplete={handleCompleteChore}
            onCannotDo={handleCannotDo}
            onSwapRequest={handleSwapRequest}
          />
        )}
        {activeTab === 'chores' && (
          <ChoresView
            chores={chores}
            household={household}
            onAddChore={handleAddChore}
            onEditChore={handleEditChore}
            onDeleteChore={handleDeleteChore}
          />
        )}
        {activeTab === 'household' && (
          <HouseholdView
            household={household}
            onUpdateHousehold={handleUpdateHousehold}
          />
        )}
        {activeTab === 'insights' && (
          <InsightsView
            household={household}
            chores={chores}
            completionHistory={completionHistory}
          />
        )}
        {activeTab === 'profile' && (
          <ProfileView
            user={currentUser}
            household={household}
            onUpdateUser={handleUpdateUser}
            onUpdateSettings={handleUpdateSettings}
          />
        )}
      </main>

      <Navigation activeTab={activeTab} onTabChange={setActiveTab} />

      {swapChore && (
        <SwapModal
          chore={swapChore}
          household={household}
          onSwap={handleSwapConfirm}
          onClose={() => setSwapChore(null)}
        />
      )}

      {cannotDoChore && (
        <CannotDoModal
          chore={cannotDoChore}
          household={household}
          onResolve={handleCannotDoResolve}
          onClose={() => setCannotDoChore(null)}
        />
      )}

      {notification && (
        <div className="notification">
          <span className="notification-text">{notification}</span>
        </div>
      )}
    </div>
  );
}

export default App;
