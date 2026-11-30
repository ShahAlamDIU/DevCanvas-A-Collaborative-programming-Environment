import Editor from '@monaco-editor/react';
import { useState } from 'react';

interface Props {
    value: string;
    onChange: (value: string) => void;
    onSave: (message: string) => void;
    fileName?: string;
}

export function langFromName(name = ''): string {
    const ext = name.split('.').pop()?.toLowerCase() ?? '';
    const map: Record<string, string> = {
        ts: 'typescript',
        tsx: 'typescript',
        js: 'javascript',
        jsx: 'javascript',
        mjs: 'javascript',
        cjs: 'javascript',
        html: 'html',
        htm: 'html',
        css: 'css',
        scss: 'scss',
        less: 'less',
        json: 'json',
        md: 'markdown',
        markdown: 'markdown',
        py: 'python',
        rb: 'ruby',
        java: 'java',
        c: 'c',
        cpp: 'cpp',
        h: 'cpp',
        cs: 'csharp',
        go: 'go',
        rs: 'rust',
        php: 'php',
        sh: 'shell',
        bash: 'shell',
        yml: 'yaml',
        yaml: 'yaml',
        xml: 'xml',
        sql: 'sql',
        kt: 'kotlin',
        swift: 'swift',
    };
    return map[ext] || 'plaintext';
}

export default function CodeEditor({ value, onChange, onSave, fileName }: Props) {
    const [msg, setMsg] = useState('Update');
    return (
        <div>
            <div className="flex gap-2 mb-2">
                <input
                    value={msg}
                    onChange={(e) => setMsg(e.target.value)}
                    placeholder="Commit message"
                    className="border p-1 flex-1 rounded"
                />
                <button onClick={() => onSave(msg)} className="bg-blue-500 text-white px-3 rounded">
                    Save Version
                </button>
            </div>
            <Editor
                height="70vh"
                language={langFromName(fileName)}
                theme="vs-dark"
                value={value}
                onChange={(val) => onChange(val || '')}
            />
        </div>
    );
}