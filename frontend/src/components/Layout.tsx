import React, { useEffect, useState } from 'react';
import { Link, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { LayoutDashboard, Users, Calendar, Settings as SettingsIcon, LogOut, Menu, User as UserIcon, X } from 'lucide-react';
import api from '../services/api';
import { useToast } from '../context/ToastContext';

interface Theme {
  primary?: string;
  sidebar?: string;
  logoText?: string;
}

interface User {
  username: string;
  role: string;
  tenantId: string;
}

const Layout = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { showToast } = useToast();
  const [theme, setTheme] = useState<Theme>({});
  const [isSidebarOpen, setIsSidebarOpen] = useState(window.innerWidth > 768);
  const [isMobile, setIsMobile] = useState(window.innerWidth <= 768);
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const handleResize = () => {
      const mobile = window.innerWidth <= 768;
      setIsMobile(mobile);
      if (!mobile) setIsSidebarOpen(true);
      else setIsSidebarOpen(false);
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      try {
        setUser(JSON.parse(userData));
      } catch (e) {
        // ignore
      }
    }

    api.get('/tenants/me')
      .then(res => {
        if (res.data?.theme) {
          try {
            let themeData = res.data.theme;
            if (typeof themeData === 'string') {
              themeData = JSON.parse(themeData);
              if (typeof themeData === 'string') {
                themeData = JSON.parse(themeData);
              }
            }
            setTheme(themeData);
            if (themeData.primary) document.documentElement.style.setProperty('--primary', themeData.primary);
            if (themeData.sidebar) document.documentElement.style.setProperty('--white', themeData.sidebar);
          } catch (e) {
            console.error('Failed to parse theme', e);
          }
        }
      })
      .catch(err => {
        console.error('Theme fetch error', err);
      });
  }, []);

  // Close sidebar on route change on mobile
  useEffect(() => {
    if (isMobile) setIsSidebarOpen(false);
  }, [location.pathname, isMobile]);

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    showToast('Logged out successfully', 'success');
    navigate('/login');
  };

  const menuItems = [
    { path: '/', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/leads', icon: Users, label: 'Leads' },
    { path: '/slots', icon: Calendar, label: 'Slots' },
  ];

  if (user?.role === 'owner' || user?.role === 'admin') {
    menuItems.push({ path: '/settings', icon: SettingsIcon, label: 'Settings' });
  }

  const toggleSidebar = () => setIsSidebarOpen(!isSidebarOpen);

  return (
    <div className="layout">
      {/* Sidebar Overlay for Mobile */}
      <div 
        className={`sidebar-overlay ${isSidebarOpen && isMobile ? 'open' : ''}`} 
        onClick={() => setIsSidebarOpen(false)}
      />

      {/* Sidebar */}
      <aside className={`sidebar ${isSidebarOpen ? 'open' : ''}`}>
        <div className="sidebar-header">
          <span style={{ flex: 1 }}>{theme.logoText || 'SaaS AI'}</span>
          {isMobile && (
            <button className="btn btn-ghost" onClick={() => setIsSidebarOpen(false)} style={{ padding: '0.25rem' }}>
              <X size={20} />
            </button>
          )}
        </div>
        
        <nav className="sidebar-nav">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = location.pathname === item.path || 
                             (item.path !== '/' && location.pathname.startsWith(item.path));
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`nav-item ${isActive ? 'active' : ''}`}
              >
                <Icon size={20} className="nav-icon" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="sidebar-footer">
          <button onClick={handleLogout} className="btn btn-ghost" style={{ width: '100%', justifyContent: 'flex-start', color: 'var(--error)' }}>
            <LogOut size={20} className="nav-icon" />
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="main-content" style={{ marginLeft: !isMobile && isSidebarOpen ? 'var(--sidebar-width)' : '0' }}>
        <header className="header">
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <button className="btn btn-ghost" onClick={toggleSidebar} style={{ padding: '0.5rem' }}>
              <Menu size={24} />
            </button>
            {isMobile && <span style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '1.1rem' }}>{theme.logoText || 'SaaS AI'}</span>}
          </div>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
             <div className="badge badge-neutral" style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', padding: '0.4rem 0.75rem', height: '32px' }}>
                <UserIcon size={14} />
                <span style={{ fontWeight: 600, fontSize: '0.8rem' }}>{user?.username || 'User'}</span>
             </div>
          </div>
        </header>

        <main className="page-content animate-in">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default Layout;
