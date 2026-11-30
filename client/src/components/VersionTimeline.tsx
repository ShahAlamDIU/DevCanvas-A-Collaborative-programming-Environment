import { useState } from 'react';
import api from '../services/api';
import DiffModal from './DiffModal';

interface Version {
    id: string;
    versionNumber: number;
    commitMessage?: string;
    author: { name: string };
    createdAt: string;
}

export default function VersionTimeline({ versions, fileId }: { versions: Version[]; fileId: string }) {
    const [selected, setSelected] = useState<number[]>([]);
    const [diff, setDiff] = useState<{ patch: string; from: number; to: number } | null>(null);

    const toggleSelect = (v: number) => {
        if (selected.includes(v)) setSelected(selected.filter((s) => s !== v));
        else if (selected.length < 2) setSelected([...selected, v]);
        else setSelected([selected[1], v]);
    };

    const openDiff = async () => {
        const [from, to] = [...selected].sort((a, b) => a - b);
        const { data } = await api.get(`/versions/diff/${fileId}?from=${from}&to=${to}`);
        setDiff({ patch: data.patch, from, to });
    };

    const sorted = [...selected].sort((a, b) => a - b);

    return (
        <div>
            <div className="flex justify-between items-center mb-2">
                <h4 className="font-bold">Version History</h4>
                <span className="text-xs text-gray-500">{versions.length} total</span>
            </div>

            <ul className="space-y-1 max-h-96 overflow-y-auto pr-1">
                {versions.map((v) => (
                    <li
                        key={v.id}
                        onClick={() => toggleSelect(v.versionNumber)}
                        className={`cursor-pointer p-2 rounded border text-sm transition ${selected.includes(v.versionNumber)
                                ? 'bg-blue-100 border-blue-400'
                                : 'bg-white border-gray-200 hover:bg-gray-50'
                            }`}
                    >
                        <div className="flex justify-between items-center">
                            <span className="font-semibold">v{v.versionNumber}</span>
                            <span className="text-xs text-gray-500">
                                {new Date(v.createdAt).toLocaleDateString()}
                            </span>
                        </div>
                        <div className="text-gray-700 truncate">{v.commitMessage || 'Update'}</div>
                        <div className="text-xs text-gray-500">by {v.author.name}</div>
                    </li>
                ))}
                {versions.length === 0 && (
                    <li className="text-gray-500 text-sm p-2">No versions yet — save one!</li>
                )}
            </ul>

            {selected.length === 2 && (
                <button
                    onClick={openDiff}
                    className="mt-3 w-full bg-blue-500 text-white p-2 rounded text-sm hover:bg-blue-600"
                >
                    View Diff (v{sorted[0]} → v{sorted[1]})
                </button>
            )}
            {selected.length === 1 && (
                <p className="mt-2 text-xs text-gray-500">Select one more version to compare.</p>
            )}

            {diff && (
                <DiffModal
                    patch={diff.patch}
                    from={diff.from}
                    to={diff.to}
                    onClose={() => setDiff(null)}
                />
            )}
        </div>
    );
}