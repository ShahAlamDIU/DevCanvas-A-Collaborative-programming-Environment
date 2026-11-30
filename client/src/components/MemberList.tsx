import { useState } from 'react';
import api from '../services/api';
import { useAuth } from '../contexts/AuthContext';

interface Member {
    id: string;
    userId: string;
    role: 'OWNER' | 'EDITOR' | 'VIEWER';
    user: { id: string; name: string; email: string };
}

interface Props {
    members: Member[];
    workspaceId: string;
    onChange: () => void;
}

export default function MemberList({ members, workspaceId, onChange }: Props) {
    const { user } = useAuth();
    const [email, setEmail] = useState('');
    const [role, setRole] = useState<'EDITOR' | 'VIEWER'>('EDITOR');
    const [error, setError] = useState('');

    const myRole = members.find((m) => m.userId === user?.id)?.role;
    const isOwner = myRole === 'OWNER';

    const addMember = async () => {
        setError('');
        try {
            await api.post(`/workspaces/${workspaceId}/members`, { email, role });
            setEmail('');
            onChange();
        } catch (err: any) {
            setError(err.response?.data?.message || 'Failed to add member');
        }
    };

    const removeMember = async (userId: string) => {
        if (!confirm('Remove this member?')) return;
        try {
            await api.delete(`/workspaces/${workspaceId}/members/${userId}`);
            onChange();
        } catch (err: any) {
            alert(err.response?.data?.message || 'Failed to remove');
        }
    };

    return (
        <div className="bg-white rounded border p-4 mt-4">
            <h3 className="font-bold mb-3">Members ({members.length})</h3>
            <ul className="space-y-2">
                {members.map((m) => (
                    <li key={m.id} className="flex justify-between items-center text-sm py-1 border-b last:border-0">
                        <div>
                            <span className="font-medium">{m.user.name}</span>{' '}
                            <span className="text-gray-500">({m.user.email})</span>
                            <span
                                className={`ml-2 px-2 py-0.5 rounded text-xs ${m.role === 'OWNER'
                                        ? 'bg-yellow-100 text-yellow-800'
                                        : m.role === 'EDITOR'
                                            ? 'bg-blue-100 text-blue-800'
                                            : 'bg-gray-100 text-gray-800'
                                    }`}
                            >
                                {m.role}
                            </span>
                        </div>
                        {isOwner && m.role !== 'OWNER' && (
                            <button
                                onClick={() => removeMember(m.userId)}
                                className="text-red-500 text-xs hover:underline"
                            >
                                Remove
                            </button>
                        )}
                    </li>
                ))}
            </ul>

            {isOwner && (
                <div className="mt-4 pt-3 border-t">
                    <p className="text-sm font-medium mb-2">Add member by email</p>
                    <div className="flex gap-2 flex-wrap">
                        <input
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="friend@example.com"
                            className="border p-2 rounded flex-1 min-w-[200px] text-sm"
                        />
                        <select
                            value={role}
                            onChange={(e) => setRole(e.target.value as 'EDITOR' | 'VIEWER')}
                            className="border p-2 rounded text-sm"
                        >
                            <option value="EDITOR">Editor</option>
                            <option value="VIEWER">Viewer</option>
                        </select>
                        <button onClick={addMember} className="bg-green-500 text-white px-4 rounded text-sm">
                            Add
                        </button>
                    </div>
                    {error && <p className="text-red-500 text-xs mt-1">{error}</p>}
                    <p className="text-xs text-gray-500 mt-2">
                        They must already have a DevCanvas account with this email.
                    </p>
                </div>
            )}

            {!isOwner && (
                <p className="text-xs text-gray-500 mt-3 pt-3 border-t">
                    Only the workspace owner can add or remove members.
                </p>
            )}
        </div>
    );
}