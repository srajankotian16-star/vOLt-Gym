import { useState } from 'react';
import { useAuth } from '../auth/AuthContext.jsx';
import {
  ArrowIcon,
  BoltIcon,
  BrandMark,
  CalendarIcon,
  CheckIcon,
  ChevronIcon,
  DumbbellIcon,
  FlameIcon,
  LogoutIcon,
} from './Icons.jsx';

const NAV_ITEMS = [
  { key: 'overview', label: 'Overview', icon: BoltIcon },
  { key: 'workouts', label: 'Workouts', icon: DumbbellIcon },
  { key: 'classes', label: 'Classes', icon: CalendarIcon },
  { key: 'progress', label: 'Progress', icon: FlameIcon },
];

const EXERCISES = [
  { id: 'e1', name: 'Barbell Back Squat', detail: '4 sets × 8 reps', tag: 'Legs' },
  { id: 'e2', name: 'Incline Dumbbell Press', detail: '3 sets × 10 reps', tag: 'Chest' },
  { id: 'e3', name: 'Romanian Deadlift', detail: '3 sets × 10 reps', tag: 'Hamstrings' },
  { id: 'e4', name: 'Cable Row', detail: '3 sets × 12 reps', tag: 'Back' },
  { id: 'e5', name: 'Weighted Plank', detail: '3 × 60 seconds', tag: 'Core' },
];

const CLASSES = [
  { id: 'c1', title: 'Strength Lab', time: '07:00 AM', duration: '50 min', coach: 'Coach Mia', level: 'All levels', spots: 6 },
  { id: 'c2', title: 'HIIT Burn', time: '06:30 PM', duration: '35 min', coach: 'Coach Dev', level: 'Intermediate', spots: 3 },
  { id: 'c3', title: 'Mobility Flow', time: '08:00 PM', duration: '45 min', coach: 'Coach Riya', level: 'All levels', spots: 9 },
];

const WEEK = [
  { day: 'M', value: 62 },
  { day: 'T', value: 80 },
  { day: 'W', value: 45 },
  { day: 'T', value: 95 },
  { day: 'F', value: 70 },
  { day: 'S', value: 100 },
  { day: 'S', value: 35 },
];

const RECORDS = [
  { name: 'Back squat', value: '120 kg', detail: 'Personal best · Oct 2026' },
  { name: 'Bench press', value: '85 kg', detail: 'Personal best · Sep 2026' },
  { name: 'Deadlift', value: '150 kg', detail: 'Personal best · Aug 2026' },
];

function Avatar({ user }) {
  const initials = (user.name || 'M')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

  return user.avatar ? (
    <img className="avatar" src={user.avatar} alt="" referrerPolicy="no-referrer" />
  ) : (
    <span className="avatar avatar--initials">{initials}</span>
  );
}

function StatCard({ icon, label, value, tone }) {
  return (
    <div className="stat-card">
      <span className={`stat-icon stat-icon--${tone}`}>{icon}</span>
      <div>
        <span className="stat-label">{label}</span>
        <strong className="stat-value">{value}</strong>
      </div>
    </div>
  );
}

function ExerciseList({ completed, onToggle, compact = false }) {
  return (
    <div className={`exercise-list${compact ? ' exercise-list--compact' : ''}`}>
      {EXERCISES.map((exercise) => {
        const done = completed.has(exercise.id);
        return (
          <button
            key={exercise.id}
            type="button"
            className={`exercise${done ? ' exercise--done' : ''}`}
            onClick={() => onToggle(exercise.id)}
            aria-pressed={done}
          >
            <span className="exercise-check" aria-hidden="true">{done && <CheckIcon size={13} />}</span>
            <span className="exercise-info">
              <strong>{exercise.name}</strong>
              <small>{exercise.detail}</small>
            </span>
            <span className="exercise-tag">{exercise.tag}</span>
          </button>
        );
      })}
    </div>
  );
}

function ClassCard({ item, booked, onToggle }) {
  return (
    <article className="class-card">
      <div className="class-card-top">
        <span className="class-time"><CalendarIcon size={16} /> {item.time}</span>
        <span className="class-spots">{item.spots} spots left</span>
      </div>
      <h3>{item.title}</h3>
      <p>{item.coach} · {item.duration}</p>
      <div className="class-card-bottom">
        <span className="class-level">{item.level}</span>
        <button
          type="button"
          className={`btn btn--small${booked ? ' btn--booked' : ' btn--ghost'}`}
          onClick={() => onToggle(item.id)}
        >
          {booked ? 'Booked ✓' : 'Book class'}
        </button>
      </div>
    </article>
  );
}

export default function Dashboard() {
  const { user, signOut } = useAuth();
  const [active, setActive] = useState('overview');
  const [completed, setCompleted] = useState(new Set());
  const [booked, setBooked] = useState(new Set());

  const firstName = (user.name || 'Member').split(' ')[0];
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' });
  const progress = Math.round((completed.size / EXERCISES.length) * 100);

  const toggleExercise = (id) => {
    setCompleted((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleBooking = (id) => {
    setBooked((current) => {
      const next = new Set(current);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  return (
    <div className="dash-shell">
      <header className="topbar">
        <div className="brand brand--light">
          <span className="brand-icon"><BrandMark size={20} /></span>
          <span>FORGE</span>
        </div>

        <nav className="topnav" aria-label="Dashboard sections">
          {NAV_ITEMS.map(({ key, label, icon: Icon }) => (
            <button
              key={key}
              type="button"
              className={`topnav-item${active === key ? ' topnav-item--active' : ''}`}
              onClick={() => setActive(key)}
            >
              <Icon size={17} />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        <div className="topbar-right">
          <div className="member-chip">
            <Avatar user={user} />
            <div className="member-chip-text">
              <strong>{firstName}</strong>
              <span>{user.provider === 'google' ? 'Google member' : 'Member'}</span>
            </div>
          </div>
          <button type="button" className="icon-btn" onClick={signOut} aria-label="Log out" title="Log out">
            <LogoutIcon />
          </button>
        </div>
      </header>

      <main className="dash-main">
        {active === 'overview' && (
          <div className="dash-page">
            <div className="welcome">
              <div>
                <span className="eyebrow">TODAY · {today.toUpperCase()}</span>
                <h1>Let's get to work, <em>{firstName}.</em></h1>
                <p>Your plan is ready. Show up and do the thing.</p>
              </div>
              <button type="button" className="btn btn--primary btn--compact" onClick={() => setActive('workouts')}>
                Start workout <ArrowIcon />
              </button>
            </div>

            <div className="stat-grid">
              <StatCard icon={<FlameIcon />} label="Current streak" value="12 days" tone="lime" />
              <StatCard icon={<DumbbellIcon />} label="Sessions this month" value="18" tone="blue" />
              <StatCard icon={<BoltIcon />} label="Calories burned" value="6,420" tone="orange" />
              <StatCard icon={<CalendarIcon />} label="Classes booked" value={String(booked.size)} tone="purple" />
            </div>

            <div className="content-grid">
              <section className="panel">
                <div className="panel-head">
                  <div>
                    <h2>Today's workout</h2>
                    <p>Push day · 5 exercises</p>
                  </div>
                  <button type="button" className="link-button" onClick={() => setActive('workouts')}>
                    View plan <ChevronIcon />
                  </button>
                </div>
                <div className="mini-progress">
                  <div className="mini-progress-fill" style={{ width: `${progress}%` }} />
                </div>
                <p className="mini-progress-label">{completed.size} of {EXERCISES.length} exercises done</p>
                <ExerciseList completed={completed} onToggle={toggleExercise} compact />
              </section>

              <section className="panel">
                <div className="panel-head">
                  <div>
                    <h2>Next class</h2>
                    <p>Today · 06:30 PM</p>
                  </div>
                </div>
                <div className="class-feature">
                  <span className="class-feature-badge">HIIT</span>
                  <h3>HIIT Burn</h3>
                  <p>35 minutes of high-intensity intervals with Coach Dev. Bring water and your A-game.</p>
                  <div className="class-feature-meta">
                    <span><CalendarIcon size={16} /> 06:30 PM</span>
                    <span><BoltIcon size={16} /> Intermediate</span>
                  </div>
                  <button
                    type="button"
                    className={`btn btn--full${booked.has('c2') ? ' btn--booked' : ' btn--primary'}`}
                    onClick={() => toggleBooking('c2')}
                  >
                    {booked.has('c2') ? 'Spot reserved ✓' : 'Reserve my spot'}
                  </button>
                </div>
                <button type="button" className="link-button link-button--center" onClick={() => setActive('classes')}>
                  Browse all classes <ChevronIcon />
                </button>
              </section>
            </div>
          </div>
        )}

        {active === 'workouts' && (
          <div className="dash-page">
            <div className="section-head">
              <div>
                <span className="eyebrow">YOUR PROGRAM</span>
                <h1>Push day <em>plan.</em></h1>
                <p>Tap an exercise to mark it complete.</p>
              </div>
              <div className="progress-ring" style={{ '--progress': `${progress * 3.6}deg` }}>
                <span>{progress}%</span>
              </div>
            </div>
            <section className="panel panel--wide">
              <div className="panel-head">
                <div>
                  <h2>Today's exercises</h2>
                  <p>Estimated 55 minutes · Strength focus</p>
                </div>
                <span className="panel-badge">{completed.size}/{EXERCISES.length} done</span>
              </div>
              <ExerciseList completed={completed} onToggle={toggleExercise} />
            </section>
          </div>
        )}

        {active === 'classes' && (
          <div className="dash-page">
            <div className="section-head">
              <div>
                <span className="eyebrow">GROUP TRAINING</span>
                <h1>Upcoming <em>classes.</em></h1>
                <p>Book a spot, show up, and leave better than you came.</p>
              </div>
            </div>
            <div className="class-grid">
              {CLASSES.map((item) => (
                <ClassCard key={item.id} item={item} booked={booked.has(item.id)} onToggle={toggleBooking} />
              ))}
            </div>
          </div>
        )}

        {active === 'progress' && (
          <div className="dash-page">
            <div className="section-head">
              <div>
                <span className="eyebrow">YOUR NUMBERS</span>
                <h1>Progress <em>tracking.</em></h1>
                <p>Consistency beats intensity. Keep the streak alive.</p>
              </div>
            </div>
            <div className="content-grid">
              <section className="panel">
                <div className="panel-head">
                  <div>
                    <h2>Training volume</h2>
                    <p>Relative effort · this week</p>
                  </div>
                </div>
                <div className="chart">
                  {WEEK.map((day, index) => (
                    <div className="chart-col" key={`${day.day}-${index}`}>
                      <div className="chart-bar" style={{ height: `${day.value}%` }}>
                        <span>{day.value}</span>
                      </div>
                      <small>{day.day}</small>
                    </div>
                  ))}
                </div>
              </section>
              <section className="panel">
                <div className="panel-head">
                  <div>
                    <h2>Personal records</h2>
                    <p>Your best lifts so far</p>
                  </div>
                </div>
                <div className="record-list">
                  {RECORDS.map((record) => (
                    <div className="record" key={record.name}>
                      <span className="record-icon"><DumbbellIcon size={18} /></span>
                      <div>
                        <strong>{record.name}</strong>
                        <small>{record.detail}</small>
                      </div>
                      <span className="record-value">{record.value}</span>
                    </div>
                  ))}
                </div>
              </section>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
