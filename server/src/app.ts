import express from 'express';
import cors from 'cors';
import authRoutes from './routes/auth';
import workspaceRoutes from './routes/workspaces';
import fileRoutes from './routes/files';
import versionRoutes from './routes/versions';
import commentRoutes from './routes/comments';
import { errorHandler } from './middleware/errorHandler';

const app = express();

app.use(cors());
app.use(express.json());

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/workspaces', workspaceRoutes);
app.use('/api/v1/files', fileRoutes);
app.use('/api/v1/versions', versionRoutes);
app.use('/api/v1/comments', commentRoutes);

app.use(errorHandler);

export default app;