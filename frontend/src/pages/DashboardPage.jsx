import { Link } from 'react-router-dom';
import { Building2, Users, Package, CheckSquare, Shield, UserCircle2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function DashboardPage() {
  const { user } = useAuth();

  return (
    <div className="container page-section">
      <div className="card" style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div>
          <span className="badge badge-blue" style={{ marginBottom: '0.5rem' }}>{user?.role}</span>
          <h1 style={{ fontSize: '1.6rem', marginBottom: '0.2rem' }}>
            Welcome to {user?.cityName || 'your new city'}, {user?.name?.split(' ')[0]}!
          </h1>
          <p className="muted" style={{ fontSize: '0.94rem' }}>
            Your SettleHub account and profile are active. Complete your preferences so roommate matching and filters work better.
          </p>
        </div>
        <Link to="/profile" className="btn btn-primary">
          <UserCircle2 size={18} />
          Edit Profile
        </Link>
      </div>

      <div className="grid-3">
        <div className="card">
          <Building2 size={22} color="#1D4ED8" />
          <h3 style={{ margin: '0.6rem 0 0.25rem' }}>PG & Room Finder</h3>
          <p className="muted" style={{ fontSize: '0.9rem', marginBottom: '0.75rem' }}>
            Search verified PGs by area, budget, sharing type, and furnishing.
          </p>
          <span className="badge badge-slate">Coming in P3</span>
        </div>

        <div className="card">
          <Users size={22} color="#0F766E" />
          <h3 style={{ margin: '0.6rem 0 0.25rem' }}>Smart Roommate Finder</h3>
          <p className="muted" style={{ fontSize: '0.9rem', marginBottom: '0.75rem' }}>
            Rank roommates with our rule-based compatibility score out of 100.
          </p>
          <span className="badge badge-slate">Coming in P3</span>
        </div>

        <div className="card">
          <Package size={22} color="#D97706" />
          <h3 style={{ margin: '0.6rem 0 0.25rem' }}>Move-Out Bundle Marketplace</h3>
          <p className="muted" style={{ fontSize: '0.9rem', marginBottom: '0.75rem' }}>
            Buy or sell unwanted essentials together as a stress-free bundle.
          </p>
          <span className="badge badge-slate">Coming in P4</span>
        </div>

        <div className="card">
          <CheckSquare size={22} color="#16A34A" />
          <h3 style={{ margin: '0.6rem 0 0.25rem' }}>Starter Checklist</h3>
          <p className="muted" style={{ fontSize: '0.9rem', marginBottom: '0.75rem' }}>
            Auto-generated tasks and live settling-in progress bar.
          </p>
          <span className="badge badge-slate">Coming in P5</span>
        </div>

        {user?.role === 'ADMIN' && (
          <div className="card">
            <Shield size={22} color="#DC2626" />
            <h3 style={{ margin: '0.6rem 0 0.25rem' }}>Admin Moderation</h3>
            <p className="muted" style={{ fontSize: '0.9rem', marginBottom: '0.75rem' }}>
              Manage users, remove flagged listings, and resolve reports.
            </p>
            <span className="badge badge-slate">Coming in P5</span>
          </div>
        )}
      </div>
    </div>
  );
}
