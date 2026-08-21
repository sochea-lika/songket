import React, { useState } from 'react';
import { useUserGroups } from '../hooks/useApi';
import { GroupList } from '../components/GroupList';

export function AdminDashboard({ userId }: { userId: number }) {
  const { groups, loading, error } = useUserGroups(userId);
  const [showAddGroup, setShowAddGroup] = useState(false);
  const [newGroupName, setNewGroupName] = useState('');

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h2 style={{ fontSize: 18, fontWeight: 700, color: '#fffdf7' }}>Manage Your Groups</h2>
        <button
          onClick={() => setShowAddGroup(!showAddGroup)}
          style={{
            background: '#D4A72C',
            color: '#1a1200',
            border: 'none',
            borderRadius: 8,
            padding: '8px 16px',
            fontWeight: 700,
            cursor: 'pointer',
            fontSize: 12,
          }}
        >
          {showAddGroup ? '✕ Cancel' : '+ Add Group'}
        </button>
      </div>

      {showAddGroup && (
        <div style={{
          background: '#1a1400',
          border: '1px solid #2e2400',
          borderRadius: 12,
          padding: '16px',
          display: 'flex',
          gap: 8,
        }}>
          <input
            type="text"
            value={newGroupName}
            onChange={e => setNewGroupName(e.target.value)}
            placeholder="Group name..."
            style={{
              flex: 1,
              background: '#221b00',
              border: '1px solid #2e2400',
              borderRadius: 8,
              padding: '10px 12px',
              color: '#fffdf7',
              fontSize: 13,
              outline: 'none',
            }}
          />
          <button
            style={{
              background: '#D4A72C',
              color: '#1a1200',
              border: 'none',
              borderRadius: 8,
              padding: '10px 20px',
              fontWeight: 700,
              cursor: 'pointer',
              fontSize: 12,
            }}
          >
            Create
          </button>
        </div>
      )}

      <GroupList groups={groups} loading={loading} error={error} />
    </div>
  );
}
