import { NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebaseAdmin';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { targetRole, targetUserIds, title, message, data } = body;

    if (!title || !message || !targetRole) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    let appId = '';
    let restApiKey = '';

    if (targetRole === 'customer') {
      appId = process.env.ONESIGNAL_CUSTOMER_APP_ID || '';
      restApiKey = process.env.ONESIGNAL_CUSTOMER_REST_API_KEY || '';
    } else if (targetRole === 'driver') {
      appId = process.env.ONESIGNAL_DRIVER_APP_ID || '';
      restApiKey = process.env.ONESIGNAL_DRIVER_REST_API_KEY || '';
    } else {
      // Default to driver or admin fallback if needed
      appId = process.env.ONESIGNAL_DRIVER_APP_ID || '';
      restApiKey = process.env.ONESIGNAL_DRIVER_REST_API_KEY || '';
    }

    if (!appId || !restApiKey) {
      console.warn(`OneSignal API keys missing for role: ${targetRole}`);
    }

    const payload: any = {
      app_id: appId,
      headings: { en: title },
      contents: { en: message },
      data: data || {},
    };

    if (targetUserIds && targetUserIds.length > 0) {
      payload.include_external_user_ids = targetUserIds;
    } else {
      payload.included_segments = ['Total Subscriptions'];
    }

    let success = false;
    let apiResponse = null;

    if (appId && restApiKey) {
      const response = await fetch('https://onesignal.com/api/v1/notifications', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Basic ${restApiKey}`,
        },
        body: JSON.stringify(payload),
      });
      apiResponse = await response.json();
      success = response.ok;
    }

    // Always log to Firestore
    const notificationRef = adminDb.collection('notifications').doc();
    await notificationRef.set({
      targetRole,
      targetUserIds: targetUserIds || [],
      title,
      message,
      data: data || {},
      status: success ? 'sent' : 'failed',
      onesignalResponse: apiResponse,
      sentAt: new Date().toISOString(),
    });

    if (success) {
      return NextResponse.json({ success: true, id: notificationRef.id, data: apiResponse });
    } else {
      console.error('OneSignal Error:', apiResponse);
      // Backup Notification System: Queue for retry if failed
      await adminDb.collection('failed_notifications').add({
        notificationId: notificationRef.id,
        payload,
        targetRole,
        createdAt: new Date().toISOString(),
        retries: 0
      });
      return NextResponse.json({ error: 'Notification queued for retry', details: apiResponse }, { status: 202 });
    }
  } catch (error: any) {
    console.error('Notification API Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
