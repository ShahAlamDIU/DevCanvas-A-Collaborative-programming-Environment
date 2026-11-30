import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../services/api';
import FileTree from '../components/FileTree';
import MemberList from '../components/MemberList';
import { useAuth } from '../contexts/AuthContext';
// If you moved useAuth to hooks: import { useAuth } from '../hooks/useAuth';

interface File { id: string; name: string; path: string; }

export default function WorkspaceDetail() {
    const { id } = useParams<{ id: string }>();
    const { user } = useAuth();
    const [files, setFiles] = useState<File[]>([]);
    const [workspace, setWorkspace] = useState<any>(null);
    const [newFileName, setNewFileName] = useState('');
    const [newPath, setNewPath] = useState('');

    const fetchAll = () => {
        api.get(`/files/workspace/${id}`).then(res => setFiles(res.data));
        api.get(`/workspaces/${id}`).then(res => setWorkspace(res.data));
    };

    useEffect(() => { fetchAll(); }, [id]);

    const myRole = workspace?.members?.find((m: any) => m.userId === user?.id)?.role;
    const canEdit = myRole === 'OWNER' || myRole === 'EDITOR';

    const createFile = async () => {
        if (!newFileName.trim()) return;
        await api.post(`/files/workspace/${id}`, { name: newFileName, path: newPath, content: '' });
        setNewFileName('');
        setNewPath('');
        fetchAll();
    };

    return (
        <div>
            <h2 className="text-xl mb-1">{workspace?.name || 'Workspace'}</h2>
            {workspace?.description && (
                <p className="text-gray-600 mb-4">{workspace.description}</p>
            )}

            {canEdit && (
                <div className="mb-4 flex gap-2">
                    <input value={newFileName} onChange={e => setNewFileName(e.target.value)}
                        placeholder="main.ts" className="border p-2 rounded" />
                    <input value={newPath} onChange={e => setNewPath(e.target.value)}
                        placeholder="src/utils (optional)" className="border p-2 rounded" />
                    <button onClick={createFile} className="bg-green-500 text-white p-2 rounded">Add File</button>
                </div>
            )}

            <FileTree
                files={files}
                workspaceId={id!}
                canEdit={canEdit}
                onChanged={fetchAll}
            />

            {workspace?.members && (
                <MemberList
                    members={workspace.members}
                    workspaceId={id!}
                    onChange={fetchAll}
                />
            )}
        </div>
    );
}