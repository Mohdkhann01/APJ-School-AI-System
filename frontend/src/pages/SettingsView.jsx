import React, { useState } from 'react';
import { Lock, Save, AlertCircle, CheckCircle } from 'lucide-react';

import { AUTH_API } from '../apiConfig';

const SettingsView = () => {
  const [passwords, setPasswords] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: ''
  });
  const [status, setStatus] = useState({ type: '', message: '' });

  const handlePasswordChange = async (e) => {
    e.preventDefault();
    if (passwords.newPassword !== passwords.confirmPassword) {
      setStatus({ type: 'error', message: 'New passwords do not match' });
      return;
    }

    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`${AUTH_API}/updatepassword`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          currentPassword: passwords.currentPassword,
          newPassword: passwords.newPassword
        })
      });
      const data = await res.json();
      if (data.success) {
        setStatus({ type: 'success', message: 'Password updated successfully!' });
        setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
      } else {
        setStatus({ type: 'error', message: data.message || 'Failed to update password' });
      }
    } catch (err) {
      console.error('Error updating password:', err);
      setStatus({ type: 'error', message: 'An error occurred. Please try again.' });
    }
  };

  return (
    <div className="animate-fade-in max-w-2xl">
      <div className="mb-6">
        <h2 className="text-2xl font-bold">Account Settings</h2>
        <p className="text-secondary text-sm">Update your security and preferences</p>
      </div>

      <div className="card">
        <div className="flex items-center gap-2 mb-6 text-primary-blue">
          <Lock size={20} />
          <h3 className="font-bold">Change Password</h3>
        </div>

        {status.message && (
          <div className={`p-3 rounded-lg mb-4 flex items-center gap-2 text-sm ${
            status.type === 'success' ? 'bg-green-50 text-green-700' : 'bg-red-50 text-red-700'
          }`}>
            {status.type === 'success' ? <CheckCircle size={18} /> : <AlertCircle size={18} />}
            {status.message}
          </div>
        )}

        <form onSubmit={handlePasswordChange} className="space-y-4">
          <div>
            <label className="text-xs font-bold uppercase text-secondary">Current Password</label>
            <input 
              type="password"
              className="input-field w-full" 
              required
              value={passwords.currentPassword}
              onChange={e => setPasswords({...passwords, currentPassword: e.target.value})}
            />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-xs font-bold uppercase text-secondary">New Password</label>
              <input 
                type="password"
                className="input-field w-full" 
                required
                value={passwords.newPassword}
                onChange={e => setPasswords({...passwords, newPassword: e.target.value})}
              />
            </div>
            <div>
              <label className="text-xs font-bold uppercase text-secondary">Confirm New Password</label>
              <input 
                type="password"
                className="input-field w-full" 
                required
                value={passwords.confirmPassword}
                onChange={e => setPasswords({...passwords, confirmPassword: e.target.value})}
              />
            </div>
          </div>
          <button type="submit" className="btn-accent flex items-center gap-2 mt-4">
            <Save size={18} />
            Update Password
          </button>
        </form>
      </div>
    </div>
  );
};

export default SettingsView;
