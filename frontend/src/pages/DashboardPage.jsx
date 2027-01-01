import { Link } from 'react-router-dom';
import { ArrowUpRight, BadgeCheck, BriefcaseBusiness, Building2, ChevronRight, CircleUserRound,
  House, IndianRupee, KeyRound, ListChecks, MapPin, Navigation, PackageOpen, Pencil, Settings, ShieldCheck, Users } from 'lucide-react';
import { ProfileLoader, Progress, ProviderStatus } from '../components/ProfileShared';
import Avatar from '../components/Avatar';
import { budgetLabel } from '../profile';
import skyline from '../city.svg';

const upcoming = [
  [House, 'PG & room finder'], [Users, 'Roommate matching'],
  [PackageOpen, 'Move-out bundles'], [ListChecks, 'Starter checklist'],
];

function Workspace({ profile }) {
  const { cityName, preferredArea, occupation, name, userType, email, role } = profile;
  const details = [
    [Building2, 'City', cityName, 'city'],
    [Navigation, 'Preferred area', preferredArea, 'area'],
    [IndianRupee, 'Monthly rent', budgetLabel(profile), 'bmin'],
    [BriefcaseBusiness, userType === 'STUDENT' ? 'Course' : 'Occupation', occupation, 'occ'],
  ];

  return <div className="workspace container">
    <header className="city-hero">
      <img src={skyline} alt="" />
      <div className="hero-copy">
        <span><MapPin size={15} /> {cityName}</span>
        <h1>Welcome, {name.trim().split(/\s+/)[0]}!</h1>
        <p>{profile.completion.percent === 100 ? 'Your profile is complete. Keep your preferences up to date.'
          : 'Add your preferences to plan your move to ' + cityName + '.'}</p>
      </div>
    </header>
    <div className="workspace-grid">
      <section className="panel saved-prefs">
        <div className="panel-title"><h2>Living preferences</h2>
          <Link className="text-action" to="/profile"><Pencil size={15} /> Edit profile</Link>
        </div>
        <div className="saved-grid">
          {details.map(([Icon, label, value, field]) => <Link key={label} to={'/profile#prof-' + field}>
            <span className="icon-tile"><Icon size={20} /></span>
            <span><small>{label}</small><strong>{value || 'Not set'}</strong></span>
            <ChevronRight size={16} />
          </Link>)}
        </div>
        <ProviderStatus profile={profile} />
        {role === 'ADMIN' && <Link className="text-action admin-review" to="/admin/providers">
          <ShieldCheck size={18} /> Review provider applications <ArrowUpRight size={16} />
        </Link>}
      </section>
      <div className="panel personal">
        <div className="account-head">
          <Avatar profile={profile} />
          <div><h2>{name}</h2><p>{email}</p>
            <span className="verified"><BadgeCheck size={15} /> Verified · {role === 'ADMIN' ? 'Administrator' :
              role === 'PROVIDER' ? 'Provider account' : userType === 'STUDENT' ? 'Student' : 'Professional'}</span>
          </div>
        </div>
        <Progress completion={profile.completion} budgetMin={profile.budgetMin} />
        <div className="account-links">
          <Link to="/profile"><CircleUserRound size={18} /> Personal details <ChevronRight size={17} /></Link>
          <Link to="/settings"><Settings size={18} /> Account settings <ChevronRight size={17} /></Link>
          <Link to="/change-password"><KeyRound size={18} /> Change password <ChevronRight size={17} /></Link>
        </div>
      </div>
      <section className="panel upcoming">
        <div className="panel-title"><h2>Coming soon</h2></div>
        <ul>{upcoming.map(([Icon, label]) => <li key={label}><Icon size={18} />{label}</li>)}</ul>
      </section>
    </div>
  </div>;
}

export default function DashboardPage() {
  return <ProfileLoader>{profile => <Workspace profile={profile} />}</ProfileLoader>;
}
