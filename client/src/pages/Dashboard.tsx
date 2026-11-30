import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

interface Workspace { id: string; name: string; description?: string; }

export default function Dashboard() {
    const [workspaces, setWorkspaces] = useState<Workspace[]>([]);
    const [newName, setNewName] = useState('');
    const [newDesc, setNewDesc] = useState('');

    useEffect(() => { fetchWorkspaces(); }, []);

    const fetchWorkspaces = async () => {
        const { data } = await api.get('/workspaces');
        setWorkspaces(data);
    };

    const createWorkspace = async () => {
        if (!newName.trim()) return;
        await api.post('/workspaces', { name: newName, description: newDesc });
        setNewName('');
        setNewDesc('');
        fetchWorkspaces();
    };

    const deleteWorkspace = async (id: string, name: string) => {
        if (!confirm(`Delete workspace "${name}"?\n\nThis permanently deletes all files, versions and comments. Cannot be undone.`)) return;
        try {
            await api.delete(`/workspaces/${id}`);
            fetchWorkspaces();
        } catch (err: any) {
            alert(err.response?.data?.message || 'Failed to delete');
        }
    };

    return (
        <div>
            <h1 className="text-2xl mb-4">Your Workspaces</h1>
            <div className="mb-4 flex gap-2">
                <input value={newName} onChange={e => setNewName(e.target.value)}
                    placeholder="Workspace name" className="border p-2 rounded" />
                <input value={newDesc} onChange={e => setNewDesc(e.target.value)}
                    placeholder="Description (optional)" className="border p-2 rounded" />
                <button onClick={createWorkspace} className="bg-blue-500 text-white p-2 rounded">Create</button>
            </div>
            <ul>
                {workspaces.map(ws => (
                    <li key={ws.id} className="border bg-white p-3 mb-2 rounded flex justify-between items-center">
                        <div>
                            <Link to={`/workspace/${ws.id}`} className="text-blue-600 font-semibold">{ws.name}</Link>
                            {ws.description && <span className="text-gray-600 ml-2">— {ws.description}</span>}
                        </div>
                        <button
                            onClick={() => deleteWorkspace(ws.id, ws.name)}
                            className="text-red-500 hover:text-red-700 text-sm px-2"
                            title="Delete workspace"
                        >
                            Delete
                        </button>
                    </li>
                ))}
                {workspaces.length === 0 && <p className="text-gray-500">No workspaces yet — create one above.</p>}
            </ul>
        </div>
    );
}