import ReactDiffViewer from 'react-diff-viewer-continued';
import { useEffect } from 'react';

interface Props {
    patch: string;
    from: number;
    to: number;
    onClose: () => void;
}

export default function DiffModal({ patch, from, to, onClose }: Props) {
    const [oldContent, newContent] = parseUnifiedDiff(patch);

    // Close on Escape key
    useEffect(() => {
        const handler = (e: KeyboardEvent) => {
            if (e.key === 'Escape') onClose();
        };
        window.addEventListener('keydown', handler);
        return () => window.removeEventListener('keydown', handler);
    }, [onClose]);

    return (
        <div
            className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4"
            onClick={onClose}
        >
            <div
                className="bg-white rounded-lg shadow-2xl w-full max-w-6xl max-h-[90vh] flex flex-col"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex justify-between items-center p-3 border-b bg-gray-50 rounded-t-lg">
                    <h3 className="font-bold text-lg">
                        Diff: v{from} → v{to}
                    </h3>
                    <button
                        onClick={onClose}
                        className="text-gray-500 hover:text-black text-2xl leading-none px-2"
                        aria-label="Close"
                    >
                        ×
                    </button>
                </div>
                <div className="flex-1 overflow-auto p-2">
                    <ReactDiffViewer
                        oldValue={oldContent}
                        newValue={newContent}
                        splitView={true}
                        useDarkTheme={false}
                    />
                </div>
            </div>
        </div>
    );
}

function parseUnifiedDiff(patch: string): [string, string] {
    const oldLines: string[] = [];
    const newLines: string[] = [];
    const lines = patch.split('\n');
    for (const line of lines) {
        if (
            line.startsWith('---') ||
            line.startsWith('+++') ||
            line.startsWith('Index:') ||
            line.startsWith('===') ||
            line.startsWith('@@') ||
            line.startsWith('\\')
        ) continue;

        if (line.startsWith('-')) oldLines.push(line.substring(1));
        else if (line.startsWith('+')) newLines.push(line.substring(1));
        else if (line.startsWith(' ')) {
            oldLines.push(line.substring(1));
            newLines.push(line.substring(1));
        }
    }
    return [oldLines.join('\n'), newLines.join('\n')];
}