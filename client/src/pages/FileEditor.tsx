import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import api from '../services/api';
import CodeEditor from '../components/CodeEditor';
import VersionTimeline from '../components/VersionTimeline';
import CommentThread from '../components/CommentThread';

export default function FileEditor() {
    const { fileId } = useParams<{ workspaceId: string; fileId: string }>();
    const [file, setFile] = useState<any>(null);
    const [content, setContent] = useState('');
    const [versions, setVersions] = useState<any[]>([]);
    const [tab, setTab] = useState<'history' | 'comments'>('history');

    useEffect(() => {
        if (!fileId) return;
        api.get(`/files/${fileId}`).then((res) => {
            setFile(res.data);
            const latest = res.data.versions?.[0];
            if (latest) setContent(latest.content);
        });
        api.get(`/versions/file/${fileId}`).then((res) => setVersions(res.data));
    }, [fileId]);

    const handleSave = async (commitMessage: string) => {
        await api.post(`/versions/file/${fileId}`, { content, commitMessage });
        const { data: freshVersions } = await api.get(`/versions/file/${fileId}`);
        setVersions(freshVersions);
    };

    if (!file) return <div className="p-8">Loading...</div>;

    return (
        <div className="flex gap-3">
            {/* Editor — takes remaining space */}
            <div className="flex-1 min-w-0">
                <h2 className="text-xl mb-2">
                    {file.path ? `${file.path}/` : ''}{file.name}
                </h2>
                <CodeEditor
                    value={content}
                    onChange={setContent}
                    onSave={handleSave}
                    fileName={file.name}
                />
            </div>

            {/* Sidebar — fixed 320px, tabbed */}
            <div className="w-80 flex-shrink-0 border-l pl-3">
                <div className="flex border-b mb-3">
                    <button
                        onClick={() => setTab('history')}
                        className={`flex-1 py-2 text-sm font-semibold ${tab === 'history'
                                ? 'border-b-2 border-blue-500 text-blue-600'
                                : 'text-gray-500 hover:text-gray-700'
                            }`}
                    >
                        History ({versions.length})
                    </button>
                    <button
                        onClick={() => setTab('comments')}
                        className={`flex-1 py-2 text-sm font-semibold ${tab === 'comments'
                                ? 'border-b-2 border-blue-500 text-blue-600'
                                : 'text-gray-500 hover:text-gray-700'
                            }`}
                    >
                        Comments
                    </button>
                </div>

                {tab === 'history' ? (
                    <VersionTimeline versions={versions} fileId={fileId!} />
                ) : (
                    <CommentThread fileId={fileId!} />
                )}
            </div>
        </div>
    );
}