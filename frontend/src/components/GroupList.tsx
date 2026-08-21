import React from 'react';
import { ApiGroup } from '../hooks/useApi';

interface GroupListProps {
  groups: ApiGroup[];
  loading: boolean;
  error: string | null;
  onAddGroup?: () => void;
}

export function GroupList({ groups, loading, error, onAddGroup }: GroupListProps) {
  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '32px 16px', color: '#c8b980' }}>
        📁 Loading your groups...
      </div>
    );
  }

  if (error) {
    return (
      <div style={{
        background: '#1a1400',
        border: '1px solid #e04040',
        borderRadius: 12,
        padding: '16px',
        color: '#e04040',
        fontSize: 12,
      }}>
        ⚠️ {error}
      </div>
    );
  }

  if (!groups.length) {
    return (
      <div style={{
        background: '#1a1400',
        border: '1px solid #2e2400',
        borderRadius: 12,
        padding: '24px 16px',
        textAlign: 'center',
      }}>
        <div style={{ fontSize: 24, marginBottom: 8 }}>📭</div>
        <div style={{ fontSize: 13, color: '#c8b980', marginBottom: 12 }}>No groups yet</div>
        <button
          onClick={onAddGroup}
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
          + Add Group
        </button>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {groups.map(group => (
        <div key={group.id} style={{
          background: '#1a1400',
          border: '1px solid #2e2400',
          borderRadius: 12,
          padding: '14px 16px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}>
          <div>
            <div style={{ fontSize: 14, fontWeight: 600, color: '#fffdf7', marginBottom: 3 }}>{group.name}</div>
            <div style={{ fontSize: 11, color: '#7a6830' }}>{group.members} members • {group.status}</div>
          </div>
          <span style={{
            background: group.status === 'active' ? '#2aaa5a33' : '#7a683033',
            color: group.status === 'active' ? '#2aaa5a' : '#7a6830',
            borderRadius: 6,
            padding: '4px 10px',
            fontSize: 10,
            fontWeight: 700,
          }}>
            {group.status.toUpperCase()}
          </span>
        </div>
      ))}
    </div>
  );
}
