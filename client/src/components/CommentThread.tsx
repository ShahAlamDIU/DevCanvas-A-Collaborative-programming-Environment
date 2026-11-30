import { useEffect, useState } from 'react';
import api from '../services/api';

interface Comment { id: string; text: string; author: { name: string }; lineStart?: number; replies?: Comment[]; }

export default function CommentThread({ fileId }: { fileId: string }) {
    const [comments, setComments] = useState<Comment[]>([]);
    const [text, setText] = useState('');

    useEffect(() => {
        api.get(`/comments/file/${fileId}`).then(res => setComments(res.data));
    }, [fileId]);

    const addComment = async () => {
        if (!text.trim()) return;
        await api.post(`/comments/file/${fileId}`, { text });
        setText('');
        const { data } = await api.get(`/comments/file/${fileId}`);
        setComments(data);
    };

    return (
        <div className="mt-4">
            <h4 className="font-bold mb-2">Comments</h4>
            <div className="mb-2">
                <textarea
                    value={text}
                    onChange={e => setText(e.target.value)}
                    className="w-full border p-1 rounded"
                    placeholder="Add a comment..."
                    rows={2}
                />
                <button onClick={addComment} className="bg-green-500 text-white p-1 text-sm rounded">
                    Comment
                </button>
            </div>
            {comments.map(c => (
                <div key={c.id} className="border-t pt-2 mt-2 text-sm">
                    <p><strong>{c.author.name}</strong>: {c.text}</p>
                    {c.replies?.map(r => (
                        <p key={r.id} className="ml-4 text-gray-700">
                            ↳ <strong>{r.author.name}</strong>: {r.text}
                        </p>
                    ))}
                </div>
            ))}
        </div>
    );
}