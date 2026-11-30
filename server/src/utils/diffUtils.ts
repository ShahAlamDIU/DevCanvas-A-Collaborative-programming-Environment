import { createPatch } from 'diff';

export function generatePatch(fileName: string, oldContent: string, newContent: string): string {
    return createPatch(fileName, oldContent, newContent, 'old', 'new');
}