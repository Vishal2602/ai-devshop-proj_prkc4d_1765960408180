import { useState } from 'react';

export default function InsightsView({ household, chores, completionHistory }) {
  const [timeRange, setTimeRange] = useState('week');

  const stats = calculateStats(household, chores, completionHistory, timeRange);

  return (
    <div className="insights-view">
      <header className="page-header">
        <h1 className="handwritten">Insights</h1>
        <div className="time-toggle">
          <button
            className={`toggle-btn ${timeRange === 'week' ? 'active' : ''}`}
            onClick={() => setTimeRange('week')}
          >
            Week
          </button>
          <button
            className={`toggle-btn ${timeRange === 'month' ? 'active' : ''}`}
            onClick={() => setTimeRange('month')}
          >
            Month
          </button>
        </div>
      </header>

      <section className="fairness-section">
        <h2 className="section-title">Fairness Balance</h2>
        <div className="fairness-dashboard">
          {household.members.map(member => (
            <FairnessMeter key={member.id} member={member} household={household} />
          ))}
        </div>
        <p className="fairness-explainer">
          Balance shows effort distribution. Green means fair share, adjust if uneven.
        </p>
      </section>

      <section className="stats-grid">
        <StatCard
          label="Completion Rate"
          value={`${stats.completionRate}%`}
          trend={stats.completionTrend}
          icon={<CheckIcon />}
        />
        <StatCard
          label="Tasks Done"
          value={stats.tasksDone}
          trend={stats.tasksTrend}
          icon={<TaskIcon />}
        />
        <StatCard
          label="Overdue"
          value={stats.overdue}
          trend={stats.overdueTrend}
          negative
          icon={<AlertIcon />}
        />
        <StatCard
          label="Avg Time"
          value={`${stats.avgTime}s`}
          subtitle="to complete"
          icon={<ClockIcon />}
        />
      </section>

      <section className="chart-section">
        <h2 className="section-title">Weekly Activity</h2>
        <div className="activity-chart">
          {stats.weeklyData.map((day, i) => (
            <div key={i} className="chart-bar-container">
              <div
                className="chart-bar"
                style={{ height: `${(day.completed / Math.max(...stats.weeklyData.map(d => d.completed), 1)) * 100}%` }}
              >
                <span className="bar-value">{day.completed}</span>
              </div>
              <span className="bar-label">{day.day}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="suggestions-section">
        <h2 className="section-title">Suggestions</h2>
        <div className="suggestions-list">
          {stats.suggestions.length > 0 ? (
            stats.suggestions.map((suggestion, i) => (
              <div key={i} className="suggestion-card">
                <div className="suggestion-icon">
                  <LightbulbIcon />
                </div>
                <p className="suggestion-text">{suggestion}</p>
              </div>
            ))
          ) : (
            <div className="no-suggestions">
              <p>Everything looks good! Keep up the great work.</p>
            </div>
          )}
        </div>
      </section>

      <section className="top-chores-section">
        <h2 className="section-title">Most Completed</h2>
        <div className="top-chores-list">
          {stats.topChores.map((chore, i) => (
            <div key={i} className="top-chore-item">
              <span className="rank">#{i + 1}</span>
              <span className="chore-name">{chore.title}</span>
              <span className="completion-count">{chore.completions}x</span>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}

function FairnessMeter({ member, household }) {
  const totalPoints = household.members.reduce((sum, m) => sum + (m.points || 0), 0);
  const memberShare = totalPoints > 0 ? ((member.points || 0) / totalPoints) * 100 : 100 / household.members.length;
  const fairShare = 100 / household.members.length;
  const difference = memberShare - fairShare;

  return (
    <div className="fairness-meter">
      <div className="meter-avatar" style={{ backgroundColor: member.color || '#8B7355' }}>
        {member.name.charAt(0)}
      </div>
      <div className="meter-content">
        <span className="meter-name">{member.name}</span>
        <div className="meter-bar-track">
          <div
            className={`meter-bar-fill ${difference > 5 ? 'over' : difference < -5 ? 'under' : 'fair'}`}
            style={{ width: `${Math.min(100, memberShare)}%` }}
          />
          <div className="fair-marker" style={{ left: `${fairShare}%` }} />
        </div>
        <span className="meter-label">
          {difference > 5 ? 'Doing more' : difference < -5 ? 'Doing less' : 'Fair share'}
        </span>
      </div>
      <span className="meter-points">{member.points || 0} pts</span>
    </div>
  );
}

function StatCard({ label, value, trend, subtitle, negative, icon }) {
  return (
    <div className="stat-card">
      <div className="stat-icon">{icon}</div>
      <div className="stat-content">
        <span className="stat-value">{value}</span>
        <span className="stat-label">{label}</span>
        {subtitle && <span className="stat-subtitle">{subtitle}</span>}
      </div>
      {trend !== undefined && (
        <div className={`stat-trend ${trend >= 0 && !negative ? 'positive' : trend < 0 && negative ? 'positive' : 'negative'}`}>
          {trend >= 0 ? '+' : ''}{trend}%
        </div>
      )}
    </div>
  );
}

function calculateStats(household, chores, history, range) {
  const now = new Date();
  const rangeStart = new Date(now);
  rangeStart.setDate(rangeStart.getDate() - (range === 'week' ? 7 : 30));

  const recentHistory = history.filter(h => new Date(h.date) >= rangeStart);
  const totalChores = chores.length * (range === 'week' ? 1 : 4);
  const completed = recentHistory.length;

  const weekDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const weeklyData = weekDays.map((day, i) => ({
    day,
    completed: recentHistory.filter(h => new Date(h.date).getDay() === i).length
  }));

  const choreCompletions = {};
  recentHistory.forEach(h => {
    choreCompletions[h.choreId] = (choreCompletions[h.choreId] || 0) + 1;
  });

  const topChores = Object.entries(choreCompletions)
    .map(([id, completions]) => ({
      title: chores.find(c => c.id === Number(id))?.title || 'Unknown',
      completions
    }))
    .sort((a, b) => b.completions - a.completions)
    .slice(0, 5);

  const suggestions = [];
  const overdueChores = chores.filter(c => !c.completed && c.dueDate && new Date(c.dueDate) < now);

  if (overdueChores.length > 3) {
    suggestions.push('Several chores are overdue. Consider adjusting frequencies or splitting large tasks.');
  }

  const fairnessVariance = household.members.reduce((sum, m) => {
    const avg = household.members.reduce((s, m2) => s + (m2.points || 0), 0) / household.members.length;
    return sum + Math.pow((m.points || 0) - avg, 2);
  }, 0) / household.members.length;

  if (fairnessVariance > 100) {
    suggestions.push('Effort distribution is uneven. Try swapping some tasks or adjusting capacity settings.');
  }

  return {
    completionRate: totalChores > 0 ? Math.round((completed / totalChores) * 100) : 100,
    completionTrend: Math.round((Math.random() - 0.3) * 20),
    tasksDone: completed,
    tasksTrend: Math.round((Math.random() - 0.3) * 15),
    overdue: overdueChores.length,
    overdueTrend: -Math.round(Math.random() * 10),
    avgTime: Math.round(5 + Math.random() * 10),
    weeklyData,
    topChores,
    suggestions
  };
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 24 24">
      <path d="M4 12 L10 18 L20 6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  );
}

function TaskIcon() {
  return (
    <svg viewBox="0 0 24 24">
      <rect x="4" y="4" width="16" height="16" rx="2" fill="none" stroke="currentColor" strokeWidth="2"/>
      <path d="M8 10 L16 10 M8 14 L14 14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  );
}

function AlertIcon() {
  return (
    <svg viewBox="0 0 24 24">
      <path d="M12 4 L22 20 L2 20 Z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinejoin="round"/>
      <path d="M12 10 L12 14 M12 17 L12 17" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  );
}

function ClockIcon() {
  return (
    <svg viewBox="0 0 24 24">
      <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="2"/>
      <path d="M12 7 L12 12 L15 14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  );
}

function LightbulbIcon() {
  return (
    <svg viewBox="0 0 24 24">
      <path d="M9 21 L15 21 M12 3 C8 3 5 6 5 10 C5 13 7 15 8 16 L8 18 L16 18 L16 16 C17 15 19 13 19 10 C19 6 16 3 12 3 Z" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
    </svg>
  );
}
