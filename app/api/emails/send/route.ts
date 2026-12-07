import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';
import { adminDb } from '@/lib/firebaseAdmin';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const { to, subject, template, data } = await request.json();

    if (!to || !subject || !template) {
      return NextResponse.json({ error: 'Missing to, subject, or template' }, { status: 400 });
    }

    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || '587'),
      secure: process.env.SMTP_PORT === '465', // true for 465, false for other ports
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    let htmlContent = '';
    
    // Quick template engine
    switch (template) {
      case 'driver_approved':
        htmlContent = `
          <h2>Welcome to Q-Pick, ${data.name || 'Driver'}!</h2>
          <p>Your driver account has been officially approved.</p>
          <p>You can now go online in the Q-Pick Driver App and start earning.</p>
        `;
        break;
      case 'driver_rejected':
        htmlContent = `
          <h2>Q-Pick Driver Application Update</h2>
          <p>Hi ${data.name || 'Driver'},</p>
          <p>Unfortunately, your application was rejected for the following reason:</p>
          <blockquote style="border-left: 4px solid #ef4444; padding-left: 10px; color: #ef4444;">
            ${data.reason || 'Does not meet our criteria at this time.'}
          </blockquote>
          <p>Please update your documents and try again.</p>
        `;
        break;
      case 'account_suspended':
        htmlContent = `
          <h2>Important: Your Q-Pick Account is Suspended</h2>
          <p>Your account has been suspended for the following reason:</p>
          <blockquote style="border-left: 4px solid #ef4444; padding-left: 10px; color: #ef4444;">
            ${data.reason || 'Violation of terms of service.'}
          </blockquote>
          <p>If you believe this is an error, please contact support.</p>
        `;
        break;
      case 'document_rejected':
        htmlContent = `
          <h2>Action Required: Document Rejected</h2>
          <p>Your submitted document (${data.documentName}) was rejected.</p>
          <p>Reason: ${data.reason}</p>
          <p>Please upload a clear, valid copy in the app.</p>
        `;
        break;
      case 'trip_receipt':
        htmlContent = `
          <h2>Your Q-Pick Trip Receipt</h2>
          <p>Thank you for riding with Q-Pick.</p>
          <p>Total Fare: <b>Rs. ${data.amount}</b></p>
          <p>Distance: ${data.distanceKm} km</p>
          <p>Duration: ${data.durationMin} mins</p>
        `;
        break;
      default:
        htmlContent = `<p>${JSON.stringify(data)}</p>`;
    }

    const mailOptions = {
      from: `"${process.env.SMTP_FROM_NAME || 'Q-Pick Support'}" <${process.env.SMTP_FROM_EMAIL}>`,
      to,
      subject,
      html: htmlContent,
    };

    let success = false;
    let errorMsg = null;

    if (process.env.SMTP_HOST && process.env.SMTP_USER) {
      try {
        await transporter.sendMail(mailOptions);
        success = true;
      } catch (err: any) {
        errorMsg = err.message;
        console.error('SMTP Send Error:', err);
      }
    } else {
      console.warn('SMTP Credentials missing, skipping actual email send.');
      // Simulate success for dev environment if keys missing
      success = true; 
    }

    // Save to Firestore logs
    const logRef = adminDb.collection('email_logs').doc();
    await logRef.set({
      to,
      subject,
      template,
      status: success ? 'sent' : 'failed',
      error: errorMsg,
      sentAt: new Date().toISOString(),
      data: data || {}
    });

    if (success) {
      return NextResponse.json({ success: true, emailId: logRef.id, message: 'Email sent successfully' });
    } else {
      return NextResponse.json({ error: 'Failed to send email', details: errorMsg }, { status: 500 });
    }
  } catch (error: any) {
    console.error('Email API Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
