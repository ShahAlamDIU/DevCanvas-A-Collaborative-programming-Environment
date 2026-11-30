import { Response, NextFunction } from 'express';
import { AuthRequest } from './auth';
import { PrismaClient, Role } from '@prisma/client';

const prisma = new PrismaClient();

export function authorize(...allowedRoles: Role[]) {
    return async (req: AuthRequest, res: Response, next: NextFunction): Promise<void> => {
        let workspaceId: string | undefined =
            req.params.workspaceId || req.params.id || req.body.workspaceId;

        if (!workspaceId && req.params.fileId) {
            const file = await prisma.file.findUnique({ where: { id: req.params.fileId } });
            if (file) workspaceId = file.workspaceId;
        }
        if (!workspaceId && req.params.versionId) {
            const v = await prisma.fileVersion.findUnique({
                where: { id: req.params.versionId },
                include: { file: true },
            });
            if (v) workspaceId = v.file.workspaceId;
        }
        if (!workspaceId && req.params.commentId) {
            const c = await prisma.comment.findUnique({
                where: { id: req.params.commentId },
                include: { file: true },
            });
            if (c) workspaceId = c.file.workspaceId;
        }

        if (!workspaceId) {
            res.status(400).json({ message: 'Workspace ID required' });
            return;
        }

        const membership = await prisma.workspaceMember.findUnique({
            where: { userId_workspaceId: { userId: req.userId!, workspaceId } },
        });

        if (!membership || !allowedRoles.includes(membership.role)) {
            res.status(403).json({ message: 'Forbidden' });
            return;
        }
        next();
    };
}