import ReactDiffViewer from 'react-diff-viewer-continued';

export default function DiffViewer({ patch }: { patch: string }) {
    const [oldContent, newContent] = parseUnifiedDiff(patch);
    return <ReactDiffViewer oldValue={oldContent} newValue={newContent} splitView={true} />;
}

function parseUnifiedDiff(patch: string): [string, string] {
    const oldLines: string[] = [];
    const newLines: string[] = [];
    const lines = patch.split('\n');
    for (const line of lines) {
        // Skip file headers, hunk headers, and metadata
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