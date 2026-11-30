import { Router, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticate, AuthRequest } from '../middleware/auth';
import { authorize } from '../middleware/authorize';

const router = Router();
const prisma = new PrismaClient();

router.use(authenticate);

router.get('/workspace/:workspaceId', authorize('OWNER', 'EDITOR', 'VIEWER'), async (req: AuthRequest, res: Response) => {
    const { path } = req.query;
    const files = await prisma.file.findMany({
        where: {
            workspaceId: req.params.workspaceId,
            ...(path ? { path: { startsWith: path as string } } : {}),
        },
    });
    res.json(files);
});

router.post('/workspace/:workspaceId', authorize('OWNER', 'EDITOR'), async (req: AuthRequest, res: Response) => {
    const { name, path, content } = req.body;
    const file = await prisma.file.create({
        data: {
            name,
            path: path || '',
            workspaceId: req.params.workspaceId,
            versions: content !== undefined ? {
                create: {
                    versionNumber: 1,
                    content,
                    patch: null,
                    commitMessage: 'Initial commit',
                    authorId: req.userId!,
                },
            } : undefined,
        },
        include: { versions: true },
    });
    res.status(201).json(file);
});

router.get('/:fileId', authorize('OWNER', 'EDITOR', 'VIEWER'), async (req: AuthRequest, res: Response) => {
    const file = await prisma.file.findUnique({
        where: { id: req.params.fileId },
        include: { versions: { orderBy: { versionNumber: 'desc' }, take: 1 } },
    });
    if (!file) {
        res.status(404).json({ message: 'File not found' });
        return;
    }
    res.json(file);
});

router.put('/:fileId', authorize('OWNER', 'EDITOR'), async (req: AuthRequest, res: Response) => {
    const { name, path } = req.body;
    const file = await prisma.file.update({
        where: { id: req.params.fileId },
        data: { name, path },
    });
    res.json(file);
});

router.delete('/:fileId', authorize('OWNER', 'EDITOR'), async (req: AuthRequest, res: Response) => {
    await prisma.file.delete({ where: { id: req.params.fileId } });
    res.json({ message: 'File deleted' });
});

export default router;