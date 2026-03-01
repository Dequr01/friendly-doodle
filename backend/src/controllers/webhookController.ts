import { Request, Response } from 'express';
import * as webhookService from '../services/webhookService';

export const handleRetellWebhook = async (req: Request, res: Response) => {
  try {
    // Retell usually sends a post-call payload
    const event = req.body;
    console.log('Received Retell Webhook:', event.event);

    if (event.event === 'call_ended') {
      const callData = event.call;
      await webhookService.processCallEnded(callData);
    }

    res.status(200).json({ received: true });
  } catch (error: any) {
    console.error('Webhook error:', error.message);
    res.status(500).json({ message: error.message });
  }
};
