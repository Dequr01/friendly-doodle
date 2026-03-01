import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { Plus, Trash2, Calendar as CalendarIcon, Clock } from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Input } from '../components/ui/Input';
import { useToast } from '../context/ToastContext';

interface Slot {
  id: string;
  date: string;
  time: string;
  status: string;
}

const Slots = () => {
  const [slots, setSlots] = useState<Slot[]>([]);
  const [loading, setLoading] = useState(true);
  const [date, setDate] = useState('');
  const [time, setTime] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const { showToast } = useToast();

  const fetchSlots = async () => {
    try {
      const res = await api.get('/slots');
      setSlots(res.data);
    } catch (err) {
      showToast('Failed to fetch slots', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSlots();
  }, []);

  const handleAddSlot = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const dateTime = new Date(`${date}T${time}`);
      await api.post('/slots', { date: dateTime, time: dateTime });
      showToast('Slot added successfully', 'success');
      setDate('');
      setTime('');
      fetchSlots();
    } catch (err) {
      showToast('Failed to add slot', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('Are you sure you want to delete this slot?')) return;
    try {
      await api.delete(`/slots/${id}`);
      showToast('Slot deleted', 'success');
      setSlots(slots.filter(s => s.id !== id));
    } catch (err) {
      showToast('Failed to delete slot', 'error');
    }
  };

  return (
    <div>
      <h1 style={{ fontSize: '1.875rem', fontWeight: '700', marginBottom: '2rem' }}>Availability Slots</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Add Slot Column */}
        <div className="md:col-span-1">
          <Card title="Add New Slot" className="sticky top-24">
            <form onSubmit={handleAddSlot}>
              <Input 
                label="Date" 
                type="date" 
                value={date} 
                onChange={e => setDate(e.target.value)} 
                required 
                min={new Date().toISOString().split('T')[0]}
              />
              <Input 
                label="Time" 
                type="time" 
                value={time} 
                onChange={e => setTime(e.target.value)} 
                required 
              />
              <div style={{ marginTop: '1.5rem' }}>
                <Button type="submit" isLoading={submitting} icon={<Plus size={18} />} style={{ width: '100%' }}>
                  Add Slot
                </Button>
              </div>
            </form>
          </Card>
        </div>

        {/* Slots List Column */}
        <div className="md:col-span-2">
          <Card title="Manage Slots">
            <div className="table-container">
              <table className="table">
                <thead>
                  <tr>
                    <th>Date & Time</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {slots.map((slot) => {
                    const slotDate = new Date(slot.date);
                    const isPast = slotDate < new Date();
                    return (
                      <tr key={slot.id} style={{ opacity: isPast ? 0.6 : 1 }}>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', fontWeight: '500' }}>
                            <CalendarIcon size={16} style={{ marginRight: '0.5rem', color: 'var(--primary)' }} />
                            {slotDate.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })}
                          </div>
                          <div style={{ display: 'flex', alignItems: 'center', fontSize: '0.875rem', color: 'var(--text-muted)', marginTop: '0.25rem' }}>
                            <Clock size={14} style={{ marginRight: '0.5rem' }} />
                            {new Date(slot.time).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </div>
                        </td>
                        <td>
                          <span className={`badge badge-${slot.status === 'booked' ? 'error' : 'success'}`}>
                            {slot.status.toUpperCase()}
                          </span>
                          {isPast && <span className="badge badge-neutral" style={{ marginLeft: '0.5rem' }}>PAST</span>}
                        </td>
                        <td>
                          <Button variant="ghost" onClick={() => handleDelete(slot.id)}>
                            <Trash2 size={16} color="var(--error)" />
                          </Button>
                        </td>
                      </tr>
                    );
                  })}
                  {slots.length === 0 && !loading && (
                    <tr>
                      <td colSpan={3} style={{ textAlign: 'center', padding: '3rem', color: 'var(--text-muted)' }}>
                        No slots available. Add one to get started.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Slots;
