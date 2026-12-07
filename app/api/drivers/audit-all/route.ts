import { NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebaseAdmin';
import { validateDriverReadiness } from '@/lib/driverValidation';
import { createAuditLog } from '@/lib/auditLogger';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const { adminId, adminName } = await request.json();

    if (!adminId) {
      return NextResponse.json({ error: 'Missing adminId' }, { status: 400 });
    }

    const adminRef = adminDb.collection('users').doc(adminId);
    const adminDoc = await adminRef.get();
    
    if (!adminDoc.exists || !['admin', 'super_admin'].includes(adminDoc.data()?.role)) {
      return NextResponse.json({ error: 'Unauthorized. Admin access required.' }, { status: 403 });
    }

    const driversSnapshot = await adminDb.collection('users').where('role', '==', 'driver').get();
    
    let totalDrivers = driversSnapshot.size;
    const issues: any[] = [];
    const batch = adminDb.batch();
    let batchCount = 0;

    driversSnapshot.forEach((doc) => {
      const driver = doc.data();
      const driverId = doc.id;
      
      const { ready, missing } = validateDriverReadiness(driver);
      
      const isComplete = ready;
      const dataCompletionStatus = isComplete ? 'complete' : 'incomplete';
      
      // Add issue to report if not complete
      if (!isComplete) {
        issues.push({
          driverId,
          driverName: driver.personalInfo?.fullName || 'Unknown',
          status: driver.status,
          missing
        });
      }

      // Update document with completion status flag (soft migration - Item 17)
      if (driver.dataCompletionStatus !== dataCompletionStatus) {
        batch.update(doc.ref, { dataCompletionStatus });
        batchCount++;
      }
    });

    if (batchCount > 0) {
      // Commit in chunks if larger than 500, though this is a simple script
      // For a very large DB, we'd need proper batch chunking
      await batch.commit();
    }

    const ipAddress = request.headers.get('x-forwarded-for') || 'unknown';

    await createAuditLog({
      action: 'RUN_DATA_AUDIT',
      module: 'System Maintenance',
      performedBy: adminId,
      adminName: adminName || adminDoc.data()?.personalInfo?.fullName || 'Admin',
      targetId: 'ALL_DRIVERS',
      ipAddress,
      details: {
        totalDriversAudited: totalDrivers,
        totalIncomplete: issues.length,
        recordsUpdated: batchCount
      }
    });

    return NextResponse.json({ 
      success: true, 
      totalDrivers, 
      incompleteCount: issues.length,
      issues 
    });
  } catch (error: any) {
    console.error('Audit all drivers error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
