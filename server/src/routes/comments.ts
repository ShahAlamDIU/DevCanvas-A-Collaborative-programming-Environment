import { Router, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticate, AuthRequest } from '../middleware/auth';
import { authorize } from '../middleware/authorize';

const router = Router();
const prisma = new PrismaClient();

router.use(authenticate);

router.get('/file/:fileId', authorize('OWNER', 'EDITOR', 'VIEWER'), async (req: AuthRequest, res: Response) => {
    const comments = await prisma.comment.findMany({
        where: { fileId: req.params.fileId, parentId: null },
        include: {
            author: { select: { id: true, name: true } },
            replies: { include: { author: { select: { id: true, name: true } } } },
        },
        orderBy: { createdAt: 'asc' },
    });
    res.json(comments);
});

router.post('/file/:fileId', authorize('OWNER', 'EDITOR', 'VIEWER'), async (req: AuthRequest, res: Response) => {
    const { text, lineStart, lineEnd, parentId } = req.body;
    const comment = await prisma.comment.create({
        data: {
            text,
            lineStart,
            lineEnd,
            fileId: req.params.fileId,
            authorId: req.userId!,
            parentId: parentId || null,
        },
        include: { author: { select: { id: true, name: true } } },
    });
    res.status(201).json(comment);
});

router.delete('/:commentId', async (req: AuthRequest, res: Response) => {
    const comment = await prisma.comment.findUnique({
        where: { id: req.params.commentId },
        include: { file: true },
    });
    if (!comment) {
        res.status(404).json({ message: 'Comment not found' });
        return;
    }
    const membership = await prisma.workspaceMember.findUnique({
        where: { userId_workspaceId: { userId: req.userId!, workspaceId: comment.file.workspaceId } },
    });
    if (!membership || (membership.role !== 'OWNER' && comment.authorId !== req.userId)) {
        res.status(403).json({ message: 'Forbidden' });
        return;
    }
    await prisma.comment.delete({ where: { id: req.params.commentId } });
    res.json({ message: 'Comment deleted' });
});

export default router;
