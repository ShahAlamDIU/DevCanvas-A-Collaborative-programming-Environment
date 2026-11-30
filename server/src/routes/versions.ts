import { Router, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticate, AuthRequest } from '../middleware/auth';
import { generatePatch } from '../utils/diffUtils';
import { authorize } from '../middleware/authorize';

const router = Router();
const prisma = new PrismaClient();

router.use(authenticate);

router.post('/file/:fileId', authorize('OWNER', 'EDITOR'), async (req: AuthRequest, res: Response) => {
    const { content, commitMessage } = req.body;
    const fileId = req.params.fileId;

    const file = await prisma.file.findUnique({
        where: { id: fileId },
        include: { versions: { orderBy: { versionNumber: 'desc' }, take: 1 } },
    });
    if (!file) {
        res.status(404).json({ message: 'File not found' });
        return;
    }

    const latestVersion = file.versions[0];
    const patch = latestVersion ? generatePatch(file.name, latestVersion.content, content) : null;
    const newVersionNumber = latestVersion ? latestVersion.versionNumber + 1 : 1;

    const version = await prisma.fileVersion.create({
        data: {
            fileId,
            versionNumber: newVersionNumber,
            content,
            patch,
            commitMessage: commitMessage || 'Update',
            authorId: req.userId!,
        },
    });
    res.status(201).json(version);
});

router.get('/file/:fileId', authorize('OWNER', 'EDITOR', 'VIEWER'), async (req: AuthRequest, res: Response) => {
    const versions = await prisma.fileVersion.findMany({
        where: { fileId: req.params.fileId },
        orderBy: { versionNumber: 'desc' },
        select: {
            id: true,
            versionNumber: true,
            commitMessage: true,
            author: { select: { name: true } },
            createdAt: true,
        },
    });
    res.json(versions);
});

router.get('/diff/:fileId', authorize('OWNER', 'EDITOR', 'VIEWER'), async (req: AuthRequest, res: Response) => {
    const { from, to } = req.query;
    const file = await prisma.file.findUnique({
        where: { id: req.params.fileId },
        include: { versions: { where: { versionNumber: { in: [Number(from), Number(to)] } } } },
    });
    if (!file || file.versions.length < 2) {
        res.status(400).json({ message: 'Invalid versions' });
        return;
    }
    const vFrom = file.versions.find(v => v.versionNumber === Number(from));
    const vTo = file.versions.find(v => v.versionNumber === Number(to));
    if (!vFrom || !vTo) {
        res.status(400).json({ message: 'Versions not found' });
        return;
    }
    res.json({ patch: generatePatch(file.name, vFrom.content, vTo.content) });
});

router.get('/:versionId', authorize('OWNER', 'EDITOR', 'VIEWER'), async (req: AuthRequest, res: Response) => {
    const version = await prisma.fileVersion.findUnique({
        where: { id: req.params.versionId },
        include: { file: true },
    });
    if (!version) {
        res.status(404).json({ message: 'Version not found' });
        return;
    }
    res.json(version);
});

export default router;