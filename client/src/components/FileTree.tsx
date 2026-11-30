import { Link } from 'react-router-dom';
import api from '../services/api';

interface File { id: string; name: string; path: string; }
interface Props {
    files: File[];
    workspaceId: string;
    canEdit?: boolean;
    onChanged?: () => void;
}

function iconFor(name: string): string {
    const ext = name.split('.').pop()?.toLowerCase() ?? '';
    const icons: Record<string, string> = {
        ts: '🟦', tsx: '🟦', js: '🟨', jsx: '🟨',
        html: '🟧', htm: '🟧', css: '🟪', scss: '🟪',
        json: '🟫', md: '⬜', py: '🐍', go: '🐹', rs: '🦀',
        java: '☕', cpp: '🔷', c: '🔷', sh: '⬛', yml: '🟩', yaml: '🟩',
    };
    return icons[ext] || '📄';
}

export default function FileTree({ files, workspaceId, canEdit, onChanged }: Props) {
    if (files.length === 0) return <p className="text-gray-500">No files yet.</p>;

    const deleteFile = async (fileId: string, fileName: string) => {
        if (!confirm(`Delete file "${fileName}"?\n\nAll its versions and comments will be deleted. Cannot be undone.`)) return;
        try {
            await api.delete(`/files/${fileId}`);
            onChanged?.();
        } catch (err: any) {
            alert(err.response?.data?.message || 'Failed to delete');
        }
    };

    return (
        <ul className="bg-white rounded border divide-y">
            {files.map(file => (
                <li key={file.id} className="p-2 flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <span>{iconFor(file.name)}</span>
                        <Link
                            to={`/workspace/${workspaceId}/file/${file.id}`}
                            className="text-blue-600 hover:underline"
                        >
                            {file.path ? `${file.path}/` : ''}{file.name}
                        </Link>
                    </div>
                    {canEdit && (
                        <button
                            onClick={() => deleteFile(file.id, file.name)}
                            className="text-red-500 hover:text-red-700 text-xs px-2"
                            title="Delete file"
                        >
                            Delete
                        </button>
                    )}
                </li>
            ))}
        </ul>
    );
}