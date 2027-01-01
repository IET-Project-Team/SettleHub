import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import '../styles/landing.css';

export default function DashboardPage() {
  const { user } = useAuth();

  return (
    <div className="sh-page">
      <div className="sh-wrap page-section">
        <header className="sh-dash-top">
          <div>
            <h1 className="sh-dash-title">
              {user?.cityName ? `${user.cityName} workspace` : 'Your workspace'}
            </h1>
            <div className="sh-dash-meta">
              <span>Signed in as <strong>{user?.name}</strong></span>
              <span>Role: <strong>{user?.role}</strong></span>
              <span>{user?.email}</span>
            </div>
          </div>
          <Link to="/profile" className="btn btn-primary">
            Edit Profile
          </Link>
        </header>

        {user?.role === 'PROVIDER' && (
          <p className="alert" role="status">Provider application · {user.providerReview === 'APPROVED'
            ? 'Approved' : user.providerReview === 'REJECTED' ? 'Declined' : 'Awaiting administrator review'}</p>
        )}
        {user?.role === 'ADMIN' && <Link className="account-link" to="/admin/providers">Review provider applications</Link>}
        <div className="sh-dash-grid">
          <div className="sh-dash-item">
            <div>
              <h3>City & Preferences</h3>
              <p>Update your selected city, preferred area, occupation, and monthly rent budget.</p>
            </div>
            <Link to="/profile" className="sh-dash-phase is-live">Active</Link>
          </div>

          <div className="sh-dash-item">
            <div>
              <h3>PG & Room Finder</h3>
              <p>Search verified PGs by area, rent range, sharing type, and furnishing with visit requests.</p>
            </div>
            <span className="sh-dash-phase">Phase P3</span>
          </div>

          <div className="sh-dash-item">
            <div>
              <h3>Smart Roommate Finder</h3>
              <p>Create your roommate profile and rank matches with rule-based compatibility scoring.</p>
            </div>
            <span className="sh-dash-phase">Phase P3</span>
          </div>

          <div className="sh-dash-item">
            <div>
              <h3>Move-Out Bundle Marketplace</h3>
              <p>Post or browse multi-item move-out bundles, single items, offers, and buyer-seller messages.</p>
            </div>
            <span className="sh-dash-phase">Phase P4</span>
          </div>

          <div className="sh-dash-item">
            <div>
              <h3>New City Starter Checklist</h3>
              <p>Track your auto-generated city tasks and add custom items with live completion percentage.</p>
            </div>
            <span className="sh-dash-phase">Phase P5</span>
          </div>

          {user?.role === 'ADMIN' && (
            <div className="sh-dash-item">
              <div>
                <h3>Admin Moderation</h3>
                <p>Manage user accounts, inspect flagged listings, and resolve reports.</p>
              </div>
              <span className="sh-dash-phase">Phase P5</span>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
