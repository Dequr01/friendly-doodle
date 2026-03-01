import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { Plus, Search, Trash2, Filter, X } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useToast } from '../context/ToastContext';

interface Lead {
  id: string;
  name: string;
  phone: string;
  email: string;
  intent: string;
  status: string;
  callId?: string;
  createdAt: string;
}

const Leads = () => {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const { showToast } = useToast();

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    email: '',
    intent: ''
  });
  const [submitting, setSubmitting] = useState(false);

  const fetchLeads = async () => {
    try {
      const res = await api.get('/leads');
      setLeads(res.data);
    } catch (err) {
      showToast('Failed to fetch leads', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await api.post('/leads', formData);
      showToast('Lead created successfully', 'success');
      setFormData({ name: '', phone: '', email: '', intent: '' });
      setShowAddForm(false);
      fetchLeads();
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Failed to create lead';
      showToast(msg, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this lead?')) return;
    try {
      await api.delete(`/leads/${id}`);
      showToast('Lead deleted', 'success');
      setLeads(leads.filter(l => l.id !== id));
    } catch (err) {
      showToast('Failed to delete lead', 'error');
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '1.875rem', fontWeight: '700' }}>Leads</h1>
        <Button onClick={() => setShowAddForm(!showAddForm)} icon={showAddForm ? <X size={18} /> : <Plus size={18} />}>
          {showAddForm ? 'Cancel' : 'Add Lead'}
        </Button>
      </div>

      {showAddForm && (
        <Card className="mb-6 animate-in fade-in slide-in-from-top-4" title="New Lead">
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-2 gap-4">
              <Input 
                label="Name" 
                name="name" 
                value={formData.name} 
                onChange={handleInputChange} 
                required 
                placeholder="John Doe"
              />
              <Input 
                label="Phone" 
                name="phone" 
                value={formData.phone} 
                onChange={handleInputChange} 
                required 
                placeholder="+1 234 567 8900"
              />
              <Input 
                label="Email" 
                name="email" 
                type="email"
                value={formData.email} 
                onChange={handleInputChange} 
                required 
                placeholder="john@example.com"
              />
              <Input 
                label="Intent" 
                name="intent" 
                value={formData.intent} 
                onChange={handleInputChange} 
                placeholder="Looking for..."
              />
            </div>
            <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'flex-end' }}>
              <Button type="submit" isLoading={submitting}>Create Lead</Button>
            </div>
          </form>
        </Card>
      )}

      <Card>
        <div style={{ marginBottom: '1rem', display: 'flex', gap: '1rem' }}>
          <div style={{ position: 'relative', flex: 1 }}>
            <Search size={18} style={{ position: 'absolute', left: '12px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input 
              type="text" 
              placeholder="Search leads..." 
              className="form-control" 
              style={{ paddingLeft: '2.5rem' }} 
            />
          </div>
          <Button variant="secondary" icon={<Filter size={18} />}>Filter</Button>
        </div>

        <div className="table-container">
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Contact</th>
                <th>Intent</th>
                <th>Status</th>
                <th>Date</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {leads.map((lead) => (
                <tr key={lead.id}>
                  <td>
                    <div style={{ fontWeight: '500' }}>{lead.name}</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{lead.email}</div>
                  </td>
                  <td>{lead.phone}</td>
                  <td>
                    <div style={{ maxWidth: '200px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {lead.intent || '-'}
                    </div>
                  </td>
                  <td>
                    <span className={`badge badge-${lead.status === 'booked' ? 'success' : lead.status === 'cancelled' ? 'error' : 'warning'}`}>
                      {lead.status.toUpperCase()}
                    </span>
                  </td>
                  <td style={{ color: 'var(--text-muted)' }}>{new Date(lead.createdAt).toLocaleDateString()}</td>
                  <td>
                    <Button variant="ghost" className="text-red-600 hover:text-red-700 hover:bg-red-50" onClick={() => handleDelete(lead.id)}>
                      <Trash2 size={16} color="var(--error)" />
                    </Button>
                  </td>
                </tr>
              ))}
              {leads.length === 0 && !loading && (
                <tr>
                  <td colSpan={6} style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                    No leads found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};

export default Leads;
