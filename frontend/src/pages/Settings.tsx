import React, { useEffect, useState } from 'react';
import api from '../services/api';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { useToast } from '../context/ToastContext';

const Settings = () => {
  const [tenant, setTenant] = useState<any>({
    businessName: '',
    retellApiKey: '',
    retellAgentId: '',
    theme: {
      primary: '#2563eb',
      sidebar: '#ffffff',
      logoText: 'SaaS AI',
    },
  });
  const [loading, setLoading] = useState(false);
  const { showToast } = useToast();

  useEffect(() => {
    api.get('/tenants/me').then(res => {
      let themeData = res.data.theme;
      if (typeof themeData === 'string') {
        try {
          themeData = JSON.parse(themeData);
          if (typeof themeData === 'string') {
             themeData = JSON.parse(themeData);
          }
        } catch (e) {
          themeData = { primary: '#2563eb', sidebar: '#ffffff', logoText: 'SaaS AI' };
        }
      }
      
      setTenant({
        businessName: res.data.businessName || '',
        retellApiKey: res.data.retellApiKey || '',
        retellAgentId: res.data.retellAgentId || '',
        theme: themeData || { primary: '#2563eb', sidebar: '#ffffff', logoText: 'SaaS AI' },
      });
    }).catch(() => showToast('Failed to load settings', 'error'));
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const payload = {
        ...tenant,
        theme: JSON.stringify(tenant.theme),
      };
      await api.put('/tenants/me', payload);
      showToast('Settings updated successfully', 'success');
      
      // Update local styles immediately
      document.documentElement.style.setProperty('--primary', tenant.theme.primary);
      document.documentElement.style.setProperty('--white', tenant.theme.sidebar);
    } catch (err) {
      showToast('Failed to update settings', 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleThemeChange = (key: string, value: string) => {
    setTenant({
      ...tenant,
      theme: {
        ...tenant.theme,
        [key]: value,
      }
    });
  };

  return (
    <div style={{ maxWidth: '800px', margin: '0 auto' }}>
      <h1 style={{ fontSize: '1.875rem', fontWeight: '700', marginBottom: '2rem' }}>Settings</h1>

      <Card title="Tenant Configuration">
        <form onSubmit={handleSubmit}>
          <div className="grid gap-4">
            <Input
              label="Business Name"
              value={tenant.businessName}
              onChange={e => setTenant({ ...tenant, businessName: e.target.value })}
              required
            />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Input
                label="Retell API Key"
                type="password"
                value={tenant.retellApiKey}
                onChange={e => setTenant({ ...tenant, retellApiKey: e.target.value })}
                placeholder="sk_..."
              />
              <Input
                label="Retell Agent ID"
                value={tenant.retellAgentId}
                onChange={e => setTenant({ ...tenant, retellAgentId: e.target.value })}
                placeholder="agent_..."
              />
            </div>
          </div>

          <div style={{ margin: '2rem 0', borderTop: '1px solid var(--border)' }}></div>

          <h3 className="text-lg font-semibold mb-4">Theme Customization</h3>
          
          <div className="grid gap-4">
            <Input
              label="Logo Text"
              value={tenant.theme.logoText}
              onChange={e => handleThemeChange('logoText', e.target.value)}
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="form-group">
                <label className="form-label">Primary Color</label>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <input
                    type="color"
                    value={tenant.theme.primary}
                    onChange={e => handleThemeChange('primary', e.target.value)}
                    style={{ 
                      width: '40px', 
                      height: '40px', 
                      padding: '0', 
                      border: '1px solid var(--border)', 
                      borderRadius: '4px',
                      cursor: 'pointer' 
                    }}
                  />
                  <input
                    className="form-control"
                    type="text"
                    value={tenant.theme.primary}
                    onChange={e => handleThemeChange('primary', e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label className="form-label">Sidebar Color</label>
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <input
                    type="color"
                    value={tenant.theme.sidebar}
                    onChange={e => handleThemeChange('sidebar', e.target.value)}
                    style={{ 
                      width: '40px', 
                      height: '40px', 
                      padding: '0', 
                      border: '1px solid var(--border)', 
                      borderRadius: '4px',
                      cursor: 'pointer' 
                    }}
                  />
                  <input
                    className="form-control"
                    type="text"
                    value={tenant.theme.sidebar}
                    onChange={e => handleThemeChange('sidebar', e.target.value)}
                  />
                </div>
              </div>
            </div>
          </div>

          <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'flex-end' }}>
            <Button type="submit" isLoading={loading}>Save Changes</Button>
          </div>
        </form>
      </Card>
    </div>
  );
};

export default Settings;
