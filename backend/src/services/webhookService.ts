import prisma from '../config/prisma';
import { getIO } from '../socket';
import { sendEmail } from './emailService';

const safeEmit = (tenantId: string, event: string, data: any) => {
  try {
    const io = getIO();
    io.to(`tenant:${tenantId}`).emit(event, data);
  } catch (error) {
    console.warn('Socket.io not initialized or error emitting event', error);
  }
};

export const processCallEnded = async (callData: any) => {
  const { call_id, from_number, agent_id, call_analysis } = callData;

  if (!agent_id) {
    console.error('No agent_id provided in call data');
    return;
  }

  const tenant = await prisma.tenant.findUnique({
    where: { retellAgentId: agent_id }
  });

  if (!tenant) {
    console.error('Tenant not found for Retell Agent ID:', agent_id);
    return;
  }

  const name = call_analysis?.user_name || 'Unknown User';
  const email = call_analysis?.user_email || 'unknown@example.com';
  const intent = call_analysis?.user_intent || 'Call inquiry';
  const status = call_analysis?.appointment_booked ? 'booked' : 'pending';

  const lead = await prisma.lead.create({
    data: {
      name,
      phone: from_number,
      email,
      intent,
      status,
      callId: call_id,
      tenantId: tenant.id,
      slotRequested: call_analysis?.appointment_time ? new Date(call_analysis.appointment_time) : null,
      slotAssigned: call_analysis?.appointment_time ? new Date(call_analysis.appointment_time) : null,
    },
  });

  // Emit Real-time Update
  safeEmit(tenant.id, 'lead:created', lead);

  if (call_analysis?.appointment_time) {
    const bookedTime = new Date(call_analysis.appointment_time);
    await prisma.slot.updateMany({
      where: {
        tenantId: tenant.id,
        date: bookedTime,
        status: 'available'
      },
      data: {
        status: 'booked'
      }
    });
    safeEmit(tenant.id, 'slot:booked', { date: bookedTime });

    // Send confirmation email
    await sendEmail(
      email,
      'Your Appointment is Confirmed! 📅',
      `<h1>Hello ${name},</h1>
       <p>We're excited to confirm your appointment for <strong>${bookedTime.toLocaleString()}</strong>.</p>
       <p>If you need to reschedule, please reply to this email.</p>
       <br/>
       <p>Best regards,<br/>The ${tenant.businessName || 'SaaS AI'} Team</p>`
    );
  }

  return lead;
};
