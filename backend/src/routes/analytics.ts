import { Router, Response } from 'express';
import { authenticateToken } from '../middlewares/auth';
import { AuthRequest } from '../middlewares/auth';
import prisma from '../config/prisma';

const router = Router();

router.use(authenticateToken);

router.get('/trends', async (req: AuthRequest, res: Response) => {
  try {
    const tenantId = req.user!.tenantId;
    
    // Group leads by date (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const leads = await prisma.lead.groupBy({
      by: ['createdAt'],
      where: {
        tenantId,
        createdAt: {
          gte: sevenDaysAgo
        }
      },
      _count: {
        id: true
      }
    });

    // Format for chart: "Mon", "Tue", etc.
    // Note: SQLite/Postgres groupBy date logic varies. 
    // For simplicity in this demo, we fetch and map in JS if the DB is small, 
    // or use raw query for large scale. Here we'll fetch raw leads for the week 
    // and map them to ensure timezone consistency.
    
    const rawLeads = await prisma.lead.findMany({
      where: {
        tenantId,
        createdAt: { gte: sevenDaysAgo }
      },
      select: { createdAt: true }
    });

    const grouped: Record<string, number> = {};
    rawLeads.forEach(l => {
      const date = new Date(l.createdAt).toLocaleDateString('en-US', { weekday: 'short' });
      grouped[date] = (grouped[date] || 0) + 1;
    });

    // Ensure order
    const days = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
    const today = new Date().getDay();
    const orderedData = [];
    
    for (let i = 6; i >= 0; i--) {
        const d = new Date();
        d.setDate(d.getDate() - i);
        const dayName = d.toLocaleDateString('en-US', { weekday: 'short' });
        orderedData.push({
            name: dayName,
            leads: grouped[dayName] || 0
        });
    }

    res.json(orderedData);
  } catch (error: any) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
