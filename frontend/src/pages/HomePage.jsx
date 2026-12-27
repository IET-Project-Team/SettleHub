import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/landing.css';

const SAMPLE_PGS = [
  { id: 1, title: 'Sai Comfort PG', area: 'Hinjewadi', sharing: 'Double', furnished: 'Furnished', rent: 7500 },
  { id: 2, title: 'Green Leaf Residency', area: 'Hinjewadi', sharing: 'Single', furnished: 'Furnished', rent: 11500 },
  { id: 3, title: 'Wakad Metro Stay', area: 'Wakad', sharing: 'Double', furnished: 'Semi-furnished', rent: 8200 },
  { id: 4, title: 'Baner Courtyard Rooms', area: 'Baner', sharing: 'Triple', furnished: 'Furnished', rent: 6400 },
  { id: 5, title: 'Kharadi Tech Hostel', area: 'Kharadi', sharing: 'Double', furnished: 'Furnished', rent: 7800 },
];

const SAMPLE_ROOMMATE = {
  name: 'Priya Nair',
  area: 'Hinjewadi',
  budget: 8500,
  food: 'Veg',
  smoking: 'No',
  sleep: 'Early',
};

const SAMPLE_LISTINGS = [
  {
    id: 'b1',
    type: 'BUNDLE',
    title: 'Hinjewadi Phase 2 Move-Out Combo',
    area: 'Hinjewadi',
    price: 6500,
    original: 11200,
    moveOut: '31 Jan',
    split: true,
    items: ['Single Bed', 'Study Table', 'Office Chair', 'Mattress', 'Pedestal Fan'],
  },
  {
    id: 'b2',
    type: 'BUNDLE',
    title: 'Wakad 1RK Essentials Pack',
    area: 'Wakad',
    price: 9200,
    original: 15800,
    moveOut: '15 Feb',
    split: false,
    items: ['Mini Fridge', 'Induction Stove', '2 Chairs', 'Shoe Rack'],
  },
  {
    id: 's1',
    type: 'SINGLE',
    title: 'Solid Wood Study Table',
    area: 'Baner',
    price: 1400,
    original: 2600,
    moveOut: '20 Jan',
    split: false,
    items: ['Study Table (Good condition)'],
  },
  {
    id: 's2',
    type: 'SINGLE',
    title: 'High-Back Mesh Chair',
    area: 'Kharadi',
    price: 1900,
    original: 4200,
    moveOut: '28 Jan',
    split: false,
    items: ['Adjustable Chair (Like new)'],
  },
];

const DEFAULT_CHECKLIST = [
  { id: 1, name: 'Shortlist a PG or flat near work', category: 'Housing', done: true },
  { id: 2, name: 'Connect with a compatible roommate', category: 'Housing', done: true },
  { id: 3, name: 'Buy a bed, study table, or move-out bundle', category: 'Essentials', done: true },
  { id: 4, name: 'Save a local tiffin or mess contact', category: 'Food', done: true },
  { id: 5, name: 'Mark the nearest hospital and clinic', category: 'Health', done: false },
  { id: 6, name: 'Find a grocery shop within walking distance', category: 'Daily', done: false },
  { id: 7, name: 'Check bus or metro route to your office', category: 'Commute', done: false },
];

export default function HomePage() {
  const { isAuthenticated } = useAuth();

  // Section 3: PG filter preview state
  const [pgArea, setPgArea] = useState('All');
  const [pgSharing, setPgSharing] = useState('All');
  const [pgMaxRent, setPgMaxRent] = useState(12000);

  const filteredPgs = useMemo(() => {
    return SAMPLE_PGS.filter((pg) => {
      if (pgArea !== 'All' && pg.area !== pgArea) return false;
      if (pgSharing !== 'All' && pg.sharing !== pgSharing) return false;
      if (pg.rent > pgMaxRent) return false;
      return true;
    });
  }, [pgArea, pgSharing, pgMaxRent]);

  // Section 4: Live rule-based compatibility calculator (100-point formula)
  const [myArea, setMyArea] = useState('Hinjewadi');
  const [myBudget, setMyBudget] = useState(8000);
  const [myFood, setMyFood] = useState('Veg');
  const [mySmoking, setMySmoking] = useState('No');
  const [mySleep, setMySleep] = useState('Early');

  const scoreBreakdown = useMemo(() => {
    const areaPts = myArea === SAMPLE_ROOMMATE.area ? 25 : 0;
    const diff = Math.abs(myBudget - SAMPLE_ROOMMATE.budget);
    const budgetPts = diff <= 1000 ? 25 : diff <= 2500 ? 15 : 0;
    const foodPts = myFood === SAMPLE_ROOMMATE.food ? 20 : 0;
    const smokingPts = mySmoking === SAMPLE_ROOMMATE.smoking ? 15 : 0;
    const sleepPts = mySleep === SAMPLE_ROOMMATE.sleep ? 15 : 0;
    return {
      total: areaPts + budgetPts + foodPts + smokingPts + sleepPts,
      rows: [
        { label: 'Area', earned: areaPts, max: 25 },
        { label: 'Budget', earned: budgetPts, max: 25 },
        { label: 'Food', earned: foodPts, max: 20 },
        { label: 'Smoking', earned: smokingPts, max: 15 },
        { label: 'Sleep', earned: sleepPts, max: 15 },
      ],
    };
  }, [myArea, myBudget, myFood, mySmoking, mySleep]);

  // Section 5: Marketplace bundle/single filter
  const [mktType, setMktType] = useState('ALL');
  const visibleListings = useMemo(() => {
    if (mktType === 'ALL') return SAMPLE_LISTINGS;
    return SAMPLE_LISTINGS.filter((item) => item.type === mktType);
  }, [mktType]);

  // Section 6: Interactive starter checklist preview
  const [tasks, setTasks] = useState(DEFAULT_CHECKLIST);
  const completedCount = tasks.filter((t) => t.done).length;
  const percentDone = Math.round((completedCount / tasks.length) * 100);

  const toggleTask = (id) => {
    setTasks((prev) => prev.map((t) => (t.id === id ? { ...t, done: !t.done } : t)));
  };

  return (
    <div className="sh-page">
      {/* 1. Opening Hero */}
      <section className="sh-hero">
        <div className="sh-wrap sh-hero-grid">
          <div>
            <h1 className="sh-hero-title">Settle into Pune from one place.</h1>
            <p className="sh-hero-copy">
              SettleHub brings PGs, rule-based roommate matching, move-out bundles,
              and a city starter checklist together for students and newly relocated employees.
            </p>
            <div className="sh-hero-actions">
              <Link to={isAuthenticated ? '/dashboard' : '/register'} className="btn btn-primary">
                {isAuthenticated ? 'Open Dashboard' : 'Create Account'}
              </Link>
              {!isAuthenticated && (
                <Link to="/login" className="btn btn-outline">
                  Sign In
                </Link>
              )}
            </div>
            <div className="sh-hero-meta">
              <span><strong>City launch:</strong> Pune</span>
              <span><strong>Scoring:</strong> Rule-based / 100</span>
              <span><strong>Resale:</strong> Bundle-first</span>
            </div>
          </div>

          <div className="sh-snapshot" aria-label="Sample Pune starter checklist preview">
            <div className="sh-snapshot-head">
              <h2>Pune Starter Checklist</h2>
              <span>{completedCount} / {tasks.length} ({percentDone}%)</span>
            </div>
            <ul className="sh-snapshot-list">
              {tasks.slice(0, 5).map((task) => (
                <li key={task.id}>
                  <span>{task.name}</span>
                  <span className={task.done ? 'sh-state-done' : 'sh-state-open'}>
                    {task.done ? 'Done' : 'Pending'}
                  </span>
                </li>
              ))}
            </ul>
            <div className="sh-meter" aria-hidden="true">
              <span style={{ width: `${percentDone}%` }} />
            </div>
            <span className="sh-sample-note">Sample preview — toggle all 7 tasks below.</span>
          </div>
        </div>
      </section>

      {/* 2. Before vs After */}
      <section className="sh-band sh-band-tint">
        <div className="sh-wrap">
          <h2 className="sh-h2">Replace scattered chats with one clear workflow.</h2>
          <p className="sh-lead">
            Moving cities usually means juggling five apps and dozens of forwarded messages before your first day.
          </p>

          <div className="sh-compare">
            <div className="sh-compare-col">
              <h3>Before SettleHub</h3>
              <ul className="sh-plain-list">
                <li>Scrolling WhatsApp and Facebook groups for PG contacts</li>
                <li>Guessing whether a roommate fits your budget and sleep schedule</li>
                <li>Selling beds, tables, and fans one message at a time when leaving</li>
                <li>Forgetting basic setup steps during the first two weeks</li>
              </ul>
            </div>
            <div className="sh-compare-col is-now">
              <h3>With SettleHub</h3>
              <ul className="sh-plain-list">
                <li>Filter PGs by area, rent, sharing type, and furnishing</li>
                <li>Compare roommates with a transparent score out of 100</li>
                <li>Offload unwanted essentials in a single Move-Out Bundle</li>
                <li>Track an auto-generated checklist until your city setup is done</li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* 3. PG & Room Finder Interactive Preview */}
      <section className="sh-band">
        <div className="sh-wrap">
          <h2 className="sh-h2">Filter PGs by area, sharing, and rent.</h2>
          <p className="sh-lead">
            Try the filter controls below to see how listings narrow down before you send a visit request.
          </p>
          <span className="sh-sample-note">Sample preview data for Pune (full module launches in P3).</span>

          <div className="sh-filter-row">
            <div className="sh-filter-field">
              <label htmlFor="demo-area">Area</label>
              <select id="demo-area" className="form-select" value={pgArea} onChange={(e) => setPgArea(e.target.value)}>
                <option value="All">All areas</option>
                <option value="Hinjewadi">Hinjewadi</option>
                <option value="Wakad">Wakad</option>
                <option value="Baner">Baner</option>
                <option value="Kharadi">Kharadi</option>
              </select>
            </div>
            <div className="sh-filter-field">
              <label htmlFor="demo-sharing">Sharing</label>
              <select id="demo-sharing" className="form-select" value={pgSharing} onChange={(e) => setPgSharing(e.target.value)}>
                <option value="All">Any sharing</option>
                <option value="Single">Single</option>
                <option value="Double">Double</option>
                <option value="Triple">Triple</option>
              </select>
            </div>
            <div className="sh-filter-field">
              <label htmlFor="demo-rent">Max monthly rent: ₹{pgMaxRent.toLocaleString('en-IN')}</label>
              <input
                id="demo-rent"
                type="range"
                min="6000"
                max="12000"
                step="500"
                value={pgMaxRent}
                onChange={(e) => setPgMaxRent(Number(e.target.value))}
              />
            </div>
          </div>

          <p className="sh-result-meta">
            Showing {filteredPgs.length} of {SAMPLE_PGS.length} sample listings
          </p>

          <div className="sh-table-list">
            {filteredPgs.map((pg) => (
              <div key={pg.id} className="sh-row">
                <div>
                  <div className="sh-row-title">{pg.title}</div>
                  <div className="sh-row-sub">{pg.area}, Pune</div>
                </div>
                <div className="sh-row-sub">{pg.sharing} sharing</div>
                <div className="sh-row-sub">{pg.furnished}</div>
                <div className="sh-row-price">
                  ₹{pg.rent.toLocaleString('en-IN')}<span> / mo</span>
                </div>
              </div>
            ))}
            {filteredPgs.length === 0 && (
              <div className="sh-row">
                <div className="sh-row-sub">No sample PGs match those filters. Raise the rent limit or choose another area.</div>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* 4. Smart Roommate Compatibility Lab */}
      <section className="sh-band sh-band-tint">
        <div className="sh-wrap">
          <h2 className="sh-h2">See exactly why a roommate matches.</h2>
          <p className="sh-lead">
            SettleHub scores compatibility deterministically out of 100 points instead of using a black box.
            Adjust your preferences against sample profile <strong>{SAMPLE_ROOMMATE.name}</strong> ({SAMPLE_ROOMMATE.area}, ₹{SAMPLE_ROOMMATE.budget.toLocaleString('en-IN')}, Veg, Non-smoker, Early sleeper).
          </p>

          <div className="sh-split-lab">
            <div className="sh-controls-grid">
              <div className="form-group">
                <label className="form-label" htmlFor="rm-area">Preferred area</label>
                <select id="rm-area" className="form-select" value={myArea} onChange={(e) => setMyArea(e.target.value)}>
                  <option value="Hinjewadi">Hinjewadi</option>
                  <option value="Wakad">Wakad</option>
                  <option value="Kharadi">Kharadi</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="rm-budget">Monthly budget (₹)</label>
                <select id="rm-budget" className="form-select" value={myBudget} onChange={(e) => setMyBudget(Number(e.target.value))}>
                  <option value={8000}>₹8,000</option>
                  <option value={10000}>₹10,000</option>
                  <option value={13000}>₹13,000</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="rm-food">Food preference</label>
                <select id="rm-food" className="form-select" value={myFood} onChange={(e) => setMyFood(e.target.value)}>
                  <option value="Veg">Veg</option>
                  <option value="Non-veg">Non-veg</option>
                  <option value="Eggetarian">Eggetarian</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="rm-smoke">Smoking</label>
                <select id="rm-smoke" className="form-select" value={mySmoking} onChange={(e) => setMySmoking(e.target.value)}>
                  <option value="No">No</option>
                  <option value="Yes">Yes</option>
                </select>
              </div>
              <div className="form-group">
                <label className="form-label" htmlFor="rm-sleep">Sleep schedule</label>
                <select id="rm-sleep" className="form-select" value={mySleep} onChange={(e) => setMySleep(e.target.value)}>
                  <option value="Early">Early</option>
                  <option value="Late">Late</option>
                  <option value="Flexible">Flexible</option>
                </select>
              </div>
            </div>

            <div className="sh-score-panel">
              <div className="sh-score-top">
                <div>
                  <div className="sh-row-sub">Compatibility with {SAMPLE_ROOMMATE.name}</div>
                  <div className="sh-score-num">{scoreBreakdown.total}/100</div>
                </div>
                <span className="sh-sample-note">Rule-based demo</span>
              </div>

              <div className="sh-score-bars">
                {scoreBreakdown.rows.map((row) => (
                  <div key={row.label} className="sh-bar-item">
                    <span>{row.label}</span>
                    <div className="sh-meter">
                      <span style={{ width: `${(row.earned / row.max) * 100}%` }} />
                    </div>
                    <span className="sh-bar-val">{row.earned}/{row.max}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Move-Out Bundles (Scale Shift Dark Band) */}
      <section className="sh-band sh-band-ink">
        <div className="sh-wrap">
          <h2 className="sh-h2">Sell everything at once when leaving a city.</h2>
          <p className="sh-lead">
            Relocating shouldn't mean negotiating ten separate chats for a bed, chair, and fan.
            List them together as a Move-Out Bundle with a deadline, or sell single items when needed.
          </p>

          <div className="sh-seg-tabs" role="tablist" aria-label="Marketplace preview filter">
            {[
              { id: 'ALL', label: 'All listings' },
              { id: 'BUNDLE', label: 'Move-Out Bundles' },
              { id: 'SINGLE', label: 'Single items' },
            ].map((tab) => (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={mktType === tab.id}
                className={`sh-seg-tab ${mktType === tab.id ? 'is-active' : ''}`}
                onClick={() => setMktType(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <div className="sh-bundle-grid">
            {visibleListings.map((item) => {
              const savedPct = Math.round(((item.original - item.price) / item.original) * 100);
              return (
                <article key={item.id} className="sh-bundle-item">
                  <div className="sh-bundle-head">
                    <div>
                      <span className="sh-sample-note" style={{ marginTop: 0 }}>
                        {item.type === 'BUNDLE' ? `Bundle · ${item.items.length} items` : 'Single item'} · {item.area}
                      </span>
                      <h3>{item.title}</h3>
                    </div>
                    <div className="sh-bundle-price">
                      <strong>₹{item.price.toLocaleString('en-IN')}</strong>
                      <s>₹{item.original.toLocaleString('en-IN')}</s>
                    </div>
                  </div>
                  <ul className="sh-bundle-parts">
                    {item.items.map((part) => (
                      <li key={part}>{part}</li>
                    ))}
                  </ul>
                  <div className="sh-bundle-foot">
                    <span>Save {savedPct}% vs original</span>
                    <span>Move-out by {item.moveOut}{item.split ? ' · Open to split' : ''}</span>
                  </div>
                </article>
              );
            })}
          </div>
          <span className="sh-sample-note">Sample preview listings (full marketplace launches in P4).</span>
        </div>
      </section>

      {/* 6. Interactive Starter Checklist */}
      <section className="sh-band">
        <div className="sh-wrap">
          <h2 className="sh-h2">Track every step of moving in.</h2>
          <p className="sh-lead">
            New accounts receive a default checklist for their selected city. Check items below to test how progress updates.
          </p>

          <div className="sh-check-layout">
            <div>
              <div className="sh-progress-big">{percentDone}%</div>
              <p className="sh-row-sub" style={{ marginBottom: '1rem' }}>
                {completedCount} of {tasks.length} tasks completed
              </p>
              <div className="sh-meter" aria-hidden="true">
                <span style={{ width: `${percentDone}%` }} />
              </div>
              <span className="sh-sample-note">Sample Pune checklist (live per-user tracker launches in P5).</span>
            </div>

            <ul className="sh-check-list">
              {tasks.map((task) => (
                <li key={task.id} className={`sh-check-row ${task.done ? 'is-done' : ''}`}>
                  <label>
                    <input
                      type="checkbox"
                      checked={task.done}
                      onChange={() => toggleTask(task.id)}
                    />
                    <span>{task.name}</span>
                  </label>
                  <span className="sh-check-cat">{task.category}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* 7. Three Roles */}
      <section className="sh-band sh-band-tint">
        <div className="sh-wrap">
          <h2 className="sh-h2">Built for three everyday roles.</h2>
          <div className="sh-roles-list">
            <div className="sh-role-col">
              <h3>Relocating users</h3>
              <p>Search PGs, send visit requests, find compatible roommates, buy or sell move-out bundles, and complete your checklist.</p>
            </div>
            <div className="sh-role-col">
              <h3>PG owners and sellers</h3>
              <p>Post rooms with photos and map links, respond to visit requests, and list bundles with a clear move-out date.</p>
            </div>
            <div className="sh-role-col">
              <h3>Admins</h3>
              <p>Review flagged listings, manage user status, and keep city listings clean from a dedicated moderation view.</p>
            </div>
          </div>
        </div>
      </section>

      {/* 8. Closing CTA */}
      <section className="sh-band">
        <div className="sh-wrap sh-cta-row">
          <div>
            <h2 className="sh-h2">Start your Pune setup today.</h2>
            <p className="sh-lead">Create an account and set your city, area, and budget in under a minute.</p>
          </div>
          <div className="sh-hero-actions">
            <Link to={isAuthenticated ? '/dashboard' : '/register'} className="btn btn-primary">
              {isAuthenticated ? 'Open Dashboard' : 'Create Account'}
            </Link>
            {!isAuthenticated && (
              <Link to="/login" className="btn btn-outline">
                Sign In
              </Link>
            )}
          </div>
        </div>
      </section>

      <footer className="sh-footer">
        <div className="sh-wrap sh-footer-inner">
          <span>SettleHub — New City Starter</span>
          <div className="sh-footer-links">
            <Link to="/login">Sign In</Link>
            <Link to="/register">Create Account</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
