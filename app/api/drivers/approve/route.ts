import { NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebaseAdmin';
import { validateDriverReadiness } from '@/lib/driverValidation';
import { createAuditLog } from '@/lib/auditLogger';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const { driverId, adminId, adminName } = await request.json();

    if (!driverId || !adminId) {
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

    const { ready, missing, hasRejectedDocs } = validateDriverReadiness(driver);

    if (!ready || hasRejectedDocs) {
      return NextResponse.json({ 
        error: 'Driver is not ready for approval or has rejected documents', 
        missingItems: missing 
      }, { status: 400 });
    }

    // IP address extraction could be added here based on headers (x-forwarded-for)
    const ipAddress = request.headers.get('x-forwarded-for') || 'unknown';

    // Approve the driver
    await driverRef.update({
      status: 'approved',
      verificationStatus: 'verified',
      approvedAt: new Date().toISOString(),
      approvedBy: adminId
    });

    await createAuditLog({
      action: 'APPROVED_DRIVER',
      module: 'Driver Management',
      performedBy: adminId,
      adminName: adminName || adminDoc.data()?.personalInfo?.fullName || 'Admin',
      targetId: driverId,
      ipAddress,
      details: {
        driverName: driver.personalInfo?.fullName || 'Unknown'
      }
    });

    // Send email/notification here
    try {
      await fetch(new URL('/api/emails/send', request.url).toString(), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: driver.personalInfo?.email,
          subject: 'Your Q-Pick Account is Approved!',
          template: 'driver_approved',
          data: { name: driver.personalInfo?.fullName }
        })
      });
    } catch (e) {
      console.error('Failed to send approval email', e);
    }

    return NextResponse.json({ success: true, message: 'Driver approved successfully' });
  } catch (error: any) {
    console.error('Approve driver error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
