import { Link } from 'react-router-dom';
import { Building2, Users, Package, CheckSquare } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function HomePage() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="container">
      <section className="hero">
        <span className="badge badge-teal" style={{ marginBottom: '1rem' }}>
          Launching first in Pune
        </span>
        <h1>Your new city, your new beginning.</h1>
        <p>
          SettleHub helps students and newly shifted employees find verified PGs,
          compatible roommates, move-out bundles, and a step-by-step starter checklist — all in one place.
        </p>
        <div className="hero-actions">
          <Link to={isAuthenticated ? '/dashboard' : '/register'} className="btn btn-primary">
            {isAuthenticated ? 'Go to Dashboard' : 'Start Settling In'}
          </Link>
          {!isAuthenticated && (
            <Link to="/login" className="btn btn-outline">
              Sign In
            </Link>
          )}
        </div>
      </section>

      <section className="page-section" style={{ paddingTop: '1rem' }}>
        <div className="grid-3">
          <div className="card">
            <Building2 size={24} color="#1D4ED8" />
            <h3 style={{ margin: '0.75rem 0 0.35rem' }}>PG & Room Finder</h3>
            <p className="muted" style={{ fontSize: '0.92rem' }}>
              Search by area, budget, sharing type, and furnishing with direct owner contact and map links.
            </p>
          </div>
          <div className="card">
            <Users size={24} color="#0F766E" />
            <h3 style={{ margin: '0.75rem 0 0.35rem' }}>Smart Roommate Finder</h3>
            <p className="muted" style={{ fontSize: '0.92rem' }}>
              Get a transparent rule-based compatibility score across area, budget, food, smoking, and sleep habits.
            </p>
          </div>
          <div className="card">
            <Package size={24} color="#D97706" />
            <h3 style={{ margin: '0.75rem 0 0.35rem' }}>Move-Out Bundles</h3>
            <p className="muted" style={{ fontSize: '0.92rem' }}>
              Buy or offload unwanted room essentials in one stress-free bundle instead of selling items one by one.
            </p>
          </div>
          <div className="card">
            <CheckSquare size={24} color="#16A34A" />
            <h3 style={{ margin: '0.75rem 0 0.35rem' }}>City Starter Checklist</h3>
            <p className="muted" style={{ fontSize: '0.92rem' }}>
              Follow an auto-generated checklist for your new city and track your settling-in progress.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
