import { Link, useLocation } from 'react-router-dom';

const links = [
  { path: '/', label: '📊 Dashboard' },
  { path: '/customers', label: '👥 Customers' },
  { path: '/loans', label: '💰 Loans' },
  { path: '/payments', label: '💳 Payments' },
];

export default function Navbar() {
  const location = useLocation();

  return (
    <nav className="bg-blue-700 text-white shadow-lg">
      <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
        <h1 className="text-xl font-bold tracking-wide">
          🏦 ConnectLending
        </h1>
        <div className="flex gap-6">
          {links.map(link => (
            <Link
              key={link.path}
              to={link.path}
              className={`text-sm font-medium hover:text-blue-200 transition ${
                location.pathname === link.path
                  ? 'border-b-2 border-white pb-1'
                  : ''
              }`}
            >
              {link.label}
            </Link>
          ))}
        </div>
      </div>
    </nav>
  );
}