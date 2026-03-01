import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { Users, CalendarCheck, TrendingUp, Plus, Calendar, Loader2, Sparkles, Brain } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { socket } from '../socket';
import { useToast } from '../context/ToastContext';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

interface DashboardStats {
  leads: number;
  bookedSlots: number;
  pendingLeads: number;
}

interface Lead {
  id: string;
  name: string;
  phone: string;
  status: string;
  intent: string;
  createdAt: string;
}

const Dashboard = () => {
  const [stats, setStats] = useState<DashboardStats>({ leads: 0, bookedSlots: 0, pendingLeads: 0 });
  const [recentLeads, setRecentLeads] = useState<Lead[]>([]);
  const [chartData, setChartData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [aiProcessing, setAiProcessing] = useState<string[]>([]);
  const { showToast } = useToast();

  useEffect(() => {
    const userData = localStorage.getItem('user');
    if (userData) {
      const parsedUser = JSON.parse(userData);
      setUser(parsedUser);
      
      if (!socket.connected) {
        socket.connect();
        socket.emit('join-tenant', parsedUser.tenantId);
      }
    }

    const fetchData = async () => {
      try {
        const [leadsRes, slotsRes, trendsRes] = await Promise.all([
          api.get('/leads'),
          api.get('/slots'),
          api.get('/analytics/trends') // Fetch chart data
        ]);
        
        const leads = leadsRes.data || [];
        const slots = slotsRes.data || [];

        setStats({
          leads: leads.length,
          bookedSlots: slots.filter((s: any) => s.status === 'booked').length,
          pendingLeads: leads.filter((l: any) => l.status === 'pending').length
        });
        setRecentLeads(leads.slice(0, 5));
        setChartData(trendsRes.data || []);
      } catch (err) {
        console.error('Failed to fetch dashboard data', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();

    socket.on('lead:created', (newLead: Lead) => {
      setStats(prev => ({ ...prev, leads: prev.leads + 1 }));
      setRecentLeads(prev => [newLead, ...prev].slice(0, 5));
    });

    socket.on('lead:updated', (updatedLead: Lead) => {
      setRecentLeads(prev => prev.map(l => l.id === updatedLead.id ? updatedLead : l));
    });

    socket.on('ai:processing', (data: { leadId: string, message: string }) => {
      setAiProcessing(prev => [...prev, data.leadId]);
      showToast(`AI: ${data.message}`, 'info');
    });

    socket.on('ai:completed', (data: { leadId: string, status: string, message: string }) => {
      setAiProcessing(prev => prev.filter(id => id !== data.leadId));
      showToast(data.message, data.status === 'high_intent' ? 'success' : 'info');
    });

    return () => {
      socket.off('lead:created');
      socket.off('lead:updated');
      socket.off('ai:processing');
      socket.off('ai:completed');
    };
  }, []);

  const canEdit = user?.role === 'owner' || user?.role === 'admin' || user?.role === 'agent';

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '400px' }}>
        <Loader2 className="animate-spin" color="var(--primary)" size={32} />
      </div>
    );
  }

  return (
    <div className="animate-in">
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.875rem', fontWeight: '700', color: 'var(--text)' }}>Dashboard</h1>
        {canEdit && (
          <div style={{ display: 'flex', gap: '0.75rem' }}>
             <Link to="/leads">
               <Button variant="secondary" icon={<Plus size={16} />}>Add Lead</Button>
             </Link>
          </div>
        )}
      </div>
      
      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6" style={{ marginBottom: '2rem' }}>
        <Card className="hover:shadow-md transition-shadow">
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
            <div>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.5rem' }}>Total Leads</p>
              <h3 style={{ fontSize: '1.875rem', fontWeight: '700' }}>{stats.leads}</h3>
            </div>
            <div style={{ backgroundColor: '#dbeafe', padding: '0.75rem', borderRadius: '12px', color: '#2563eb' }}>
              <Users size={24} />
            </div>
          </div>
          <div style={{ marginTop: '1rem', display: 'flex', alignItems: 'center', fontSize: '0.75rem', color: 'var(--success)' }}>
            <TrendingUp size={14} style={{ marginRight: '0.25rem' }} />
            <span style={{ fontWeight: '500' }}>+12% from last month</span>
          </div>
        </Card>
        
        <Card>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
            <div>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.5rem' }}>Booked Appointments</p>
              <h3 style={{ fontSize: '1.875rem', fontWeight: '700' }}>{stats.bookedSlots}</h3>
            </div>
            <div style={{ backgroundColor: '#dcfce7', padding: '0.75rem', borderRadius: '12px', color: '#16a34a' }}>
              <CalendarCheck size={24} />
            </div>
          </div>
          <div style={{ marginTop: '1rem', display: 'flex', alignItems: 'center', fontSize: '0.75rem', color: 'var(--text-muted)' }}>
             <span>Upcoming schedules</span>
          </div>
        </Card>

        <Card>
          <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between' }}>
            <div>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', fontWeight: '500', marginBottom: '0.5rem' }}>AI Productivity</p>
              <h3 style={{ fontSize: '1.875rem', fontWeight: '700' }}>Active</h3>
            </div>
             <div style={{ backgroundColor: '#f5f3ff', padding: '0.75rem', borderRadius: '12px', color: '#7c3aed' }}>
              <Sparkles size={24} />
            </div>
          </div>
          <div style={{ marginTop: '1rem', display: 'flex', alignItems: 'center', fontSize: '0.75rem', color: '#7c3aed' }}>
            <Brain size={14} style={{ marginRight: '0.4rem' }} />
            <span style={{ fontWeight: '500' }}>Qualification Engine Running</span>
          </div>
        </Card>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6" style={{ marginBottom: '2rem' }}>
         <Card title="Lead Acquisition Trend">
            <div style={{ height: '300px', width: '100%' }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorLeads" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#2563eb" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#2563eb" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} dy={10} />
                  <YAxis axisLine={false} tickLine={false} tick={{fill: '#64748b', fontSize: 12}} />
                  <Tooltip 
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                    cursor={{ stroke: '#cbd5e1', strokeWidth: 1, strokeDasharray: '4 4' }}
                  />
                  <Area type="monotone" dataKey="leads" stroke="#2563eb" strokeWidth={2} fillOpacity={1} fill="url(#colorLeads)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
         </Card>

         <Card title="Recent Activity" actions={<Link to="/leads" style={{ color: 'var(--primary)', fontSize: '0.875rem', fontWeight: '500' }}>View All</Link>}>
          <div className="table-container" style={{ maxHeight: '300px', overflowY: 'auto' }}>
            <table className="table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Status</th>
                  <th>Intent Analysis</th>
                </tr>
              </thead>
              <tbody>
                {recentLeads.map((lead) => (
                  <tr key={lead.id} className={aiProcessing.includes(lead.id) ? 'pulse-bg' : ''}>
                    <td>
                      <div style={{ fontWeight: '500' }}>{lead.name}</div>
                    </td>
                    <td>
                      <span className={`badge badge-${lead.status === 'booked' ? 'success' : lead.status === 'cancelled' ? 'error' : 'warning'}`}>
                        {lead.status.toUpperCase()}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        {aiProcessing.includes(lead.id) ? (
                          <>
                            <Loader2 className="animate-spin" size={14} color="#7c3aed" />
                            <span style={{ fontSize: '0.8rem', color: '#7c3aed', fontWeight: '500' }}>Analyzing...</span>
                          </>
                        ) : (
                          <div style={{ maxWidth: '150px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', fontSize: '0.875rem' }}>
                            {lead.intent || '-'}
                          </div>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Dashboard;
