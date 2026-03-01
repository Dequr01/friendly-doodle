import prisma from '../config/prisma';
import { getIO } from '../socket';

/**
 * AI Service for Lead Qualification and Analysis
 * In a real-world scenario, this would call OpenAI/Anthropic/Retell
 * Here we provide a robust mock that simulates AI processing
 */

const safeEmit = (tenantId: string, event: string, data: any) => {
  try {
    const io = getIO();
    io.to(`tenant:${tenantId}`).emit(event, data);
  } catch (e) {
    // Socket not ready
  }
};

export const qualifyLead = async (leadId: string, tenantId: string) => {
  // 1. Initial "AI Processing" state
  safeEmit(tenantId, 'ai:processing', { leadId, message: 'AI is analyzing lead intent...' });

  // 2. Simulate AI processing time (e.g., 5 seconds)
  setTimeout(async () => {
    try {
      const lead = await prisma.lead.findUnique({ where: { id: leadId } });
      if (!lead) return;

      // Logic: Mocking qualification based on intent keywords or random for demo
      const intents = ['buy', 'purchase', 'schedule', 'demo', 'pricing'];
      const isQualified = intents.some(word => lead.intent?.toLowerCase().includes(word)) || Math.random() > 0.5;

      const updatedLead = await prisma.lead.update({
        where: { id: leadId },
        data: {
          status: isQualified ? 'booked' : 'pending', // Or add a 'qualified' status to schema
          intent: lead.intent ? `${lead.intent} (AI Qualified: ${isQualified ? 'High' : 'Low'})` : `AI Qualified: ${isQualified ? 'High' : 'Low'}`
        }
      });

      // 3. Emit "AI Completed"
      safeEmit(tenantId, 'lead:updated', updatedLead);
      safeEmit(tenantId, 'ai:completed', { 
        leadId, 
        status: isQualified ? 'high_intent' : 'low_intent',
        message: isQualified ? 'High intent detected! Move to sales.' : 'Lead archived (low intent).'
      });

    } catch (error) {
      console.error('AI Processing Error:', error);
    }
  }, 5000);
};
