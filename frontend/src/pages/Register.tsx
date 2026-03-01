import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../services/api';
import { Card } from '../components/ui/Card';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { useToast } from '../context/ToastContext';
import AnimatedBackground from '../components/AnimatedBackground';
import { animate } from 'animejs';

const Register = () => {
  const [form, setForm] = useState({
    username: '',
    password: '',
    businessName: '',
  });
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const { showToast } = useToast();
  const cardRef = useRef(null);

  useEffect(() => {
    if (cardRef.current) {
      animate(cardRef.current, {
        translateY: [20, 0],
        opacity: [0, 1],
        duration: 800,
        easing: 'easeOutExpo'
      });
    }
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      const res = await api.post('/auth/register', form);
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('user', JSON.stringify(res.data.user));
      showToast('Account created successfully', 'success');
      navigate('/');
    } catch (err: any) {
      const msg = err.response?.data?.message || 'Registration failed';
      showToast(msg, 'error');
    } finally {
      setIsLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  return (
    <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '100vh', position: 'relative' }}>
      <AnimatedBackground />
      <div ref={cardRef} style={{ width: '100%', maxWidth: '400px', zIndex: 1 }}>
        <Card>
          <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
            <h1 style={{ fontSize: '2rem', fontWeight: '800', color: 'var(--primary)', letterSpacing: '-0.025em' }}>SaaS AI</h1>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>Start your journey with us.</p>
          </div>

          <form onSubmit={handleSubmit}>
            <Input 
              label="Business Name" 
              name="businessName"
              value={form.businessName} 
              onChange={handleChange} 
              required 
              placeholder="Your Business Name"
            />
            <Input 
              label="Username" 
              name="username"
              value={form.username} 
              onChange={handleChange} 
              required 
              placeholder="Username"
            />
            <Input 
              label="Password" 
              name="password"
              type="password" 
              value={form.password} 
              onChange={handleChange} 
              required 
              placeholder="••••••••"
            />
            <Button type="submit" isLoading={isLoading} style={{ width: '100%', marginTop: '1rem', height: '44px' }}>
              Create Account
            </Button>
          </form>
          
          <div style={{ marginTop: '1.5rem', textAlign: 'center', fontSize: '0.875rem', color: 'var(--text-muted)' }}>
            Already have an account? <Link to="/login" style={{ color: 'var(--primary)', fontWeight: '600' }}>Login</Link>
          </div>
        </Card>
      </div>
    </div>
  );
};

export default Register;
