import { NextResponse } from 'next/server';
import { adminDb } from '@/lib/firebaseAdmin';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, mobile, nic, licenseNum, vehicleNo } = body;

    const checks = [];

    // Check auth by email via Auth service as well to be completely safe, 
    // but checking Firestore is sufficient for the profile duplication check.
    if (email) {
      checks.push(
        adminDb.collection('users').where('personalInfo.email', '==', email).limit(1).get()
          .then(s => ({ field: 'Email Address', empty: s.empty }))
      );
    }
    if (mobile) {
      // In register screen, mobile is stored as "+94 XXXXXXXXX"
      checks.push(
        adminDb.collection('users').where('personalInfo.mobile', '==', mobile).limit(1).get()
          .then(s => ({ field: 'Mobile Number', empty: s.empty }))
      );
    }
    if (nic) {
      checks.push(
        adminDb.collection('users').where('personalInfo.nic', '==', nic).limit(1).get()
          .then(s => ({ field: 'NIC Number', empty: s.empty }))
      );
    }
    if (licenseNum) {
      checks.push(
        adminDb.collection('users').where('driverDetails.drvLicenseNum', '==', licenseNum).limit(1).get()
          .then(s => ({ field: 'Driving License', empty: s.empty }))
      );
    }
    if (vehicleNo) {
      checks.push(
        adminDb.collection('users').where('vehicleDetails.vehicleNo', '==', vehicleNo).limit(1).get()
          .then(s => ({ field: 'Vehicle Registration Number', empty: s.empty }))
      );
    }

    const results = await Promise.all(checks);
    const conflicts = results.filter(r => !r.empty).map(r => r.field);

    if (conflicts.length > 0) {
      return NextResponse.json({ 
        isDuplicate: true, 
        conflicts,
        message: `${conflicts.join(' and ')} already exists in the system.`
      });
    }

    return NextResponse.json({ isDuplicate: false });
  } catch (error: any) {
    console.error('Check duplicates error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
