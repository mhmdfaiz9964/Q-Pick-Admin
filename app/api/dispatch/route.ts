import { NextResponse } from 'next/server';
import * as admin from 'firebase-admin';

// Initialize Firebase Admin if not already initialized
if (!admin.apps.length) {
  try {
    const privateKey = process.env.FIREBASE_PRIVATE_KEY 
      ? process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n')
      : undefined;
      
    admin.initializeApp({
      credential: admin.credential.cert({
        projectId: process.env.FIREBASE_PROJECT_ID,
        clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
        privateKey: privateKey,
      }),
      databaseURL: process.env.NEXT_PUBLIC_FIREBASE_DATABASE_URL
    });
  } catch (error) {
    console.error('Firebase admin initialization error', error);
  }
}

export async function POST(request: Request) {
  try {
    const { tripId, driverId } = await request.json();

    if (!tripId || !driverId) {
      return NextResponse.json({ error: 'Missing tripId or driverId' }, { status: 400 });
    }

    const db = admin.firestore();
    let tripData: any = null;
    let driverData: any = null;
    
    // Manual dispatch requires a transaction to prevent race conditions
    await db.runTransaction(async (transaction) => {
      const tripRef = db.collection('trips').doc(tripId);
      const tripDoc = await transaction.get(tripRef);
      
      if (!tripDoc.exists) {
        throw new Error('Trip does not exist');
      }
      
      if (tripDoc.data()?.status !== 'searching') {
        throw new Error('Trip is no longer in searching state');
      }

      const driverRef = db.collection('users').doc(driverId);
      const driverDoc = await transaction.get(driverRef);

      if (!driverDoc.exists) {
        throw new Error('Driver does not exist');
      }

      if (!driverDoc.data()?.isAvailable) {
        throw new Error('Driver is no longer available');
      }

      // Update trip
      transaction.update(tripRef, {
        status: 'accepted',
        driverId: driverId,
        driverName: driverDoc.data()?.personalInfo?.fullName || 'Driver',
        driverPhone: driverDoc.data()?.personalInfo?.mobile || '',
        vehicleType: driverDoc.data()?.vehicleTypeName || 'N/A',
        updatedAt: admin.firestore.FieldValue.serverTimestamp()
      });

      // Update driver
      transaction.update(driverRef, {
        isAvailable: false,
        currentTripId: tripId
      });
      
      tripData = tripDoc.data();
      driverData = driverDoc.data();
    });

    // Send push notification to Driver
    try {
      await fetch(new URL('/api/notifications', request.url).toString(), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetRole: 'driver',
          title: 'New Trip Assigned',
          message: 'Dispatch center has assigned a trip to you.',
          data: { tripId, type: 'manual_assign' }
        })
      });
    } catch(e) { console.error('Dispatch Driver push failed', e); }

    // Send push notification to Customer
    try {
      if (tripData && tripData.customerId) {
        await fetch(new URL('/api/notifications', request.url).toString(), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            targetRole: 'customer',
            title: 'Driver Found!',
            message: `${driverData?.personalInfo?.fullName || 'A driver'} is on the way.`,
            data: { tripId, type: 'driver_assigned' }
          })
        });
      }
    } catch(e) { console.error('Dispatch Customer push failed', e); }

    return NextResponse.json({ success: true, message: 'Trip manually assigned' });
  } catch (error: any) {
    console.error('Dispatch error:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
