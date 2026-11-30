import { Router, Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { authenticate, AuthRequest } from '../middleware/auth';
import { authorize } from '../middleware/authorize';

const router = Router();
const prisma = new PrismaClient();

router.use(authenticate);

router.get('/', async (req: AuthRequest, res: Response) => {
    const memberships = await prisma.workspaceMember.findMany({
        where: { userId: req.userId },
        include: { workspace: true },
    });
    res.json(memberships.map(m => m.workspace));
});

router.post('/', async (req: AuthRequest, res: Response) => {
    const { name, description } = req.body;
    const workspace = await prisma.workspace.create({
        data: {
            name,
            description,
            ownerId: req.userId!,
            members: { create: { userId: req.userId!, role: 'OWNER' } },
        },
    });
    res.status(201).json(workspace);
});

router.get('/:id', authorize('OWNER', 'EDITOR', 'VIEWER'), async (req: AuthRequest, res: Response) => {
    const workspace = await prisma.workspace.findUnique({
        where: { id: req.params.id },
        include: { members: { include: { user: { select: { id: true, name: true, email: true } } } } },
    });
    if (!workspace) {
        res.status(404).json({ message: 'Workspace not found' });
        return;
    }
    res.json(workspace);
});

router.delete('/:id', authorize('OWNER'), async (req: AuthRequest, res: Response) => {
    await prisma.workspace.delete({ where: { id: req.params.id } });
    res.json({ message: 'Deleted' });
});

router.post('/:id/members', authorize('OWNER'), async (req: AuthRequest, res: Response) => {
    const { email, role } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });
    if (!user) {
        res.status(404).json({ message: 'User not found' });
        return;
    }
    const existing = await prisma.workspaceMember.findUnique({
        where: { userId_workspaceId: { userId: user.id, workspaceId: req.params.id } },
    });
    if (existing) {
        res.status(400).json({ message: 'User already a member' });
        return;
    }
    await prisma.workspaceMember.create({
        data: { userId: user.id, workspaceId: req.params.id, role },
    });
    res.status(201).json({ message: 'Member added' });
});

router.delete('/:id/members/:userId', authorize('OWNER'), async (req: AuthRequest, res: Response) => {
    await prisma.workspaceMember.deleteMany({
        where: { workspaceId: req.params.id, userId: req.params.userId, role: { not: 'OWNER' } },
    });
    res.json({ message: 'Member removed' });
});

export default router;