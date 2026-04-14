import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { Sun, Moon, LogOut, LayoutDashboard, BookOpen, Trophy, Settings, Flower2, Menu, X } from 'lucide-react';
import { useState } from 'react';

export default function Layout() {
  const { user, logout } = useAuth();
  const { dark, toggle } = useTheme();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => { logout(); navigate('/login'); };

  const links = [
    { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { to: '/topics', icon: BookOpen, label: 'Quiz Topics' },
    { to: '/result', icon: Trophy, label: 'My Results' },
    ...(user?.role === 'admin' ? [{ to: '/admin', icon: Settings, label: 'Admin Panel' }] : []),
  ];

  const SidebarContent = () => (
    <>
      {/* Logo */}
      <div className="flex items-center gap-3 px-4 py-5 mb-4">
        <div className="w-10 h-10 rounded-2xl flex items-center justify-center text-xl"
          style={{ background: 'linear-gradient(135deg, var(--accent), var(--accent-light))' }}>
          
        </div>
        <div>
          <h1 className="font-display font-bold text-lg leading-tight" style={{ color: 'var(--accent)' }}>QuizBloom</h1>
          <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>Learn & Grow </p>
        </div>
      </div>

      {/* User chip */}
      <div className="mx-4 mb-6 p-3 rounded-xl" style={{ background: 'var(--bg-secondary)', border: '1px solid var(--border)' }}>
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-full flex items-center justify-center text-sm font-bold text-white"
            style={{ background: 'linear-gradient(135deg, var(--accent), #f472b6)' }}>
            {user?.name?.[0]?.toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-sm truncate">{user?.name}</p>
            <p className="text-xs truncate" style={{ color: 'var(--text-secondary)' }}>
              {user?.role === 'admin' ? ' Admin' : ' Student'}
            </p>
          </div>
        </div>
      </div>

      {/* Nav links */}
      <nav className="flex-1 px-3 space-y-1">
        {links.map(({ to, icon: Icon, label }) => (
          <NavLink key={to} to={to} onClick={() => setSidebarOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm transition-all duration-200 ${isActive
                ? 'text-white shadow-md'
                : 'hover:scale-[1.02]'
              }`
            }
            style={({ isActive }) => isActive
              ? { background: 'linear-gradient(135deg, var(--accent), var(--accent-light))', color: 'white' }
              : { color: 'var(--text-secondary)' }
            }
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Bottom actions */}
      <div className="px-3 pb-4 mt-4 space-y-1">
        <button onClick={toggle}
          className="flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm w-full transition-all duration-200 hover:scale-[1.02]"
          style={{ color: 'var(--text-secondary)' }}>
          {dark ? <Sun size={18} /> : <Moon size={18} />}
          {dark ? 'Light Mode' : 'Dark Mode'}
        </button>
        <button onClick={handleLogout}
          className="flex items-center gap-3 px-4 py-3 rounded-xl font-medium text-sm w-full transition-all duration-200 hover:text-red-500">
          <LogOut size={18} />
          Sign Out
        </button>
      </div>
    </>
  );

  return (
    <div className="flex min-h-screen blob-bg">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex flex-col w-64 fixed top-0 left-0 h-full z-30 transition-all"
        style={{ background: 'var(--bg-card)', borderRight: '1px solid var(--border)' }}>
        <SidebarContent />
      </aside>

      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className="lg:hidden fixed inset-0 z-40 flex">
          <div className="fixed inset-0 bg-black/50" onClick={() => setSidebarOpen(false)} />
          <aside className="relative z-50 flex flex-col w-64 h-full animate-slide-up"
            style={{ background: 'var(--bg-card)', borderRight: '1px solid var(--border)' }}>
            <button onClick={() => setSidebarOpen(false)} className="absolute top-4 right-4 p-1 rounded-lg" style={{ color: 'var(--text-secondary)' }}>
              <X size={20} />
            </button>
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 lg:ml-64 flex flex-col min-h-screen">
        {/* Mobile topbar */}
        <header className="lg:hidden flex items-center justify-between px-4 py-3 sticky top-0 z-20"
          style={{ background: 'var(--bg-card)', borderBottom: '1px solid var(--border)' }}>
          <button onClick={() => setSidebarOpen(true)} style={{ color: 'var(--text-secondary)' }}>
            <Menu size={22} />
          </button>
          <div className="flex items-center gap-2">
            <span className="text-lg"></span>
            <span className="font-display font-bold" style={{ color: 'var(--accent)' }}>QuizBloom</span>
          </div>
          <button onClick={toggle} style={{ color: 'var(--text-secondary)' }}>
            {dark ? <Sun size={20} /> : <Moon size={20} />}
          </button>
        </header>

        <main className="flex-1 p-4 lg:p-8 relative z-10">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
