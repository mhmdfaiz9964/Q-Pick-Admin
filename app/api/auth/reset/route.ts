import { NextResponse } from 'next/server';
import { adminDb, adminAuth, FieldValue } from '@/lib/firebaseAdmin';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const { targetUserId, adminId, newPassword } = await request.json();

    if (!targetUserId || !adminId || !newPassword) {
      return NextResponse.json({ error: 'Missing required parameters' }, { status: 400 });
    }

    if (newPassword.length < 6) {
      return NextResponse.json({ error: 'Password must be at least 6 characters' }, { status: 400 });
    }

    const db = adminDb;

    // Verify Admin Privileges
    const adminRef = db.collection('users').doc(adminId);
    const adminDoc = await adminRef.get();
    
    if (!adminDoc.exists) {
      return NextResponse.json({ error: 'Admin user not found' }, { status: 403 });
    }

    const adminData = adminDoc.data();
    const adminRole = adminData?.role;

    if (adminRole !== 'admin' && adminRole !== 'super_admin') {
      return NextResponse.json({ error: 'Insufficient privileges' }, { status: 403 });
    }

    // Verify Target User
    const targetRef = db.collection('users').doc(targetUserId);
    const targetDoc = await targetRef.get();

    if (!targetDoc.exists) {
      return NextResponse.json({ error: 'Target user not found' }, { status: 404 });
    }

    const targetData = targetDoc.data();
    const targetRole = targetData?.role;

    // Rules: only super_admin can reset another admin/super_admin password
    if ((targetRole === 'admin' || targetRole === 'super_admin') && adminRole !== 'super_admin') {
      return NextResponse.json({ error: 'Only super_admin can reset admin passwords' }, { status: 403 });
    }

    // 1. Update Password in Firebase Auth
    await adminAuth.updateUser(targetUserId, {
      password: newPassword
    });

    // 2. Update Firestore: set forcePasswordChange to true
    await targetRef.update({
      forcePasswordChange: true,
      passwordUpdatedAt: FieldValue.serverTimestamp()
    });

    // 3. Create System Log
    await db.collection('system_logs').add({
      action: 'PASSWORD_RESET',
      module: 'Auth',
      performedBy: adminId,
      targetId: targetUserId,
      details: {
        targetRole
      },
      createdAt: FieldValue.serverTimestamp()
    });

    // 4. Send Email & Push Notification
    // Push notification (reusing our existing notification API)
    try {
      if (targetData?.notificationTokens?.length > 0) {
        await fetch(new URL('/api/notifications', request.url).toString(), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            targetRole: targetRole,
            title: 'Password Reset',
            message: 'Your password has been reset by an administrator.',
            data: { type: 'password_reset' }
          })
        });
      }
    } catch (e) {
      console.error('Failed to send push notification for password reset', e);
    }

    // Email logic would be integrated here using a provider (SendGrid, Postmark, Firebase Extension)

    return NextResponse.json({ success: true, message: 'Password reset successfully' });
  } catch (error: any) {
    console.error('Password reset error:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
