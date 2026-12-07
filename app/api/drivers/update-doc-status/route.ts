import { NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebaseAdmin';
import { createAuditLog } from '@/lib/auditLogger';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const { driverId, adminId, adminName, docKey, status, reason } = await request.json();

    if (!driverId || !adminId || !docKey || !status) {
      return NextResponse.json({ 
        error: 'Missing required parameters', 
        received: { driverId, adminId, docKey, status } 
      }, { status: 400 });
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

    const driver = driverDoc.data() || {};

    const currentDocData = driver.kycDetails?.[docKey] || {};
    let currentUrl = currentDocData.url || currentDocData.imageUrl || currentDocData.fileUrl || '';

    // Fallback to legacy schema URLs if not found in kycDetails
    if (!currentUrl) {
      if (docKey === 'nicFront') currentUrl = driver.nicFront || driver.nicFrontUrl || '';
      if (docKey === 'nicBack') currentUrl = driver.nicBack || driver.nicBackUrl || '';
      if (docKey === 'licenseFront') currentUrl = driver.licenseFront || driver.licenseFrontUrl || '';
      if (docKey === 'licenseBack') currentUrl = driver.licenseBack || driver.licenseBackUrl || '';
      if (docKey === 'vehiclePhoto') currentUrl = driver.vehiclePhoto || driver.vehiclePhotoUrl || driver.vehicleDetails?.vehiclePhoto || driver.vehicleDetails?.vehiclePhotoUrl || '';
      if (docKey === 'vehicleBook') currentUrl = driver.vehicleBook || driver.vehicleBookUrl || driver.vehicleDetails?.vehicleBook || driver.vehicleDetails?.vehicleBookUrl || '';
      if (docKey === 'revenueLicense') currentUrl = driver.revenueLicense || driver.revenueLicenseUrl || driver.vehicleDetails?.revenueLicense || '';
      if (docKey === 'vehicleInsurance') currentUrl = driver.vehicleInsurance || driver.vehicleInsuranceUrl || driver.vehicleDetails?.vehicleInsurance || '';
      if (docKey === 'policeClearance') currentUrl = driver.policeClearance || driver.policeClearanceUrl || '';
      if (docKey === 'billingProof') currentUrl = driver.billingProof || driver.billingProofUrl || '';
      if (docKey === 'profilePhoto') currentUrl = driver.profilePhoto || driver.profilePhotoUrl || driver.personalInfo?.profilePhoto || '';
    }

    // Save version history in subcollection (Item 25)
    await driverRef.collection('document_history').add({
      docKey,
      previousUrl: currentUrl,
      previousStatus: currentDocData.status || null,
      previousUploadedAt: currentDocData.uploadedAt || null,
      previousRejectionReason: currentDocData.rejectionReason || null,
      changedBy: adminId,
      changedAt: new Date().toISOString(),
      newStatus: status,
      newReason: reason || null
    });

    const ipAddress = request.headers.get('x-forwarded-for') || 'unknown';

    // Item 15: Always preserve the existing URL when changing status
    const updatePayload: any = {
      [`kycDetails.${docKey}.status`]: status,
    };
    
    if (currentDocData.uploadedAt) {
      updatePayload[`kycDetails.${docKey}.uploadedAt`] = currentDocData.uploadedAt;
    }

    if (currentUrl) {
      updatePayload[`kycDetails.${docKey}.url`] = currentUrl;
    }

    if (status === 'rejected') {
      updatePayload[`kycDetails.${docKey}.rejectionReason`] = reason || 'Document rejected';
    } else {
      // Clear rejection reason if approved
      updatePayload[`kycDetails.${docKey}.rejectionReason`] = '';
    }

    // Vehicle photo special fix
    if (docKey === 'vehiclePhoto' && currentUrl) {
      updatePayload['vehicleDetails.vehiclePhoto'] = currentUrl;
      updatePayload['vehicleDetails.vehiclePhotoUrl'] = currentUrl;
    }

    await driverRef.update(updatePayload);

    await createAuditLog({
      action: 'UPDATE_DOC_STATUS',
      module: 'Driver Management',
      performedBy: adminId,
      adminName: adminName || adminDoc.data()?.personalInfo?.fullName || 'Admin',
      targetId: driverId,
      ipAddress,
      details: {
        docKey,
        status,
        reason: reason || null
      }
    });

    // Notify driver if rejected
    if (status === 'rejected') {
      try {
        await fetch(new URL('/api/emails/send', request.url).toString(), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            to: driver.personalInfo?.email,
            subject: 'Action Required: Document Rejected',
            template: 'document_rejected',
            data: { 
              documentName: docKey,
              reason
            }
          })
        });
      } catch (e) {
        console.error('Failed to send doc rejection email', e);
      }
    }

    // Call the validate-status endpoint to auto-revert if necessary (Item 13)
    let driverStatusAutoReverted = false;
    try {
      const validateRes = await fetch(new URL('/api/drivers/validate-status', request.url).toString(), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ driverId, adminId })
      });
      const validateData = await validateRes.json();
      if (validateData.statusChanged) {
        driverStatusAutoReverted = true;
      }
    } catch (e) {
      console.error('Failed to call validate-status', e);
    }

    return NextResponse.json({ 
      success: true, 
      message: 'Document status updated successfully',
      driverStatusAutoReverted
    });
  } catch (error: any) {
    console.error('Update doc status error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
