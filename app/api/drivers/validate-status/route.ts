import { NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebaseAdmin';
import { validateDriverReadiness } from '@/lib/driverValidation';
import { createAuditLog } from '@/lib/auditLogger';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const { driverId, adminId } = await request.json();

    if (!driverId || !adminId) {
      return NextResponse.json({ error: 'Missing required parameters' }, { status: 400 });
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

    let statusChanged = false;
    let newStatus = driver.status;

    // Item 13: Revert status if an approved document was rejected or required items are missing
    if (driver.status === 'approved' && !ready) {
      newStatus = 'pending_verification';
      statusChanged = true;
      
      await driverRef.update({
        status: newStatus,
        verificationStatus: 'pending'
      });

      await createAuditLog({
        action: 'STATUS_AUTO_REVERT',
        module: 'Driver Validation',
        performedBy: adminId,
        targetId: driverId,
        details: {
          reason: 'Missing or rejected required documents',
          missingItems: missing
        }
      });
      
      // We would also send an email/notification here
    }

    return NextResponse.json({ 
      valid: ready, 
      missingItems: missing, 
      hasRejectedDocs,
      statusChanged, 
      newStatus 
    });
  } catch (error: any) {
    console.error('Validate status error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
