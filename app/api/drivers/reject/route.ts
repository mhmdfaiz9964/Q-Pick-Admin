import { NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebaseAdmin';
import { createAuditLog } from '@/lib/auditLogger';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const { driverId, adminId, adminName, reason } = await request.json();

    if (!driverId || !adminId || !reason) {
      return NextResponse.json({ error: 'Missing required parameters' }, { status: 400 });
    }

    const adminRef = adminDb.collection('users').doc(adminId);
    const adminDoc = await adminRef.get();
    
    if (!adminDoc.exists || !['admin', 'super_admin'].includes(adminDoc.data()?.role)) {
      return NextResponse.json({ error: 'Unauthorized. Admin access required.' }, { status: 403 });
    }

    const driverRef = adminDb.collection('users').doc(driverId);
    const driverDoc = await driverRef.get();

    if (!driverDoc.exists) {
      return NextResponse.json({ error: 'Driver not found' }, { status: 404 });
    }

    const driver = driverDoc.data();
    if (driver?.role !== 'driver') {
      return NextResponse.json({ error: 'User is not a driver' }, { status: 400 });
    }

    const ipAddress = request.headers.get('x-forwarded-for') || 'unknown';

    // Reject the driver
    await driverRef.update({
      status: 'rejected',
      verificationStatus: 'rejected',
      rejectionReason: reason,
      rejectedAt: new Date().toISOString(),
      rejectedBy: adminId
    });

    await createAuditLog({
      action: 'REJECTED_DRIVER',
      module: 'Driver Management',
      performedBy: adminId,
      adminName: adminName || adminDoc.data()?.personalInfo?.fullName || 'Admin',
      targetId: driverId,
      ipAddress,
      details: {
        driverName: driver.personalInfo?.fullName || 'Unknown',
        reason
      }
    });

    // Send email/notification here
    try {
      await fetch(new URL('/api/emails/send', request.url).toString(), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: driver.personalInfo?.email,
          subject: 'Update on Your Q-Pick Account',
          template: 'driver_rejected',
          data: { 
            name: driver.personalInfo?.fullName,
            reason
          }
        })
      });
    } catch (e) {
      console.error('Failed to send rejection email', e);
    }

    return NextResponse.json({ success: true, message: 'Driver rejected successfully' });
  } catch (error: any) {
    console.error('Reject driver error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
