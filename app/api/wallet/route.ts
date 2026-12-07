import { NextResponse } from 'next/server';
import { adminDb, FieldValue } from '@/lib/firebaseAdmin';

export const dynamic = 'force-dynamic';

export async function POST(request: Request) {
  try {
    const { userId, amount, type, description, adminId } = await request.json();

    if (!userId || amount === undefined || !type || !adminId) {
      return NextResponse.json({ error: 'Missing required parameters' }, { status: 400 });
    }

    const db = adminDb;
    const parsedAmount = parseFloat(amount);

    if (isNaN(parsedAmount)) {
      return NextResponse.json({ error: 'Invalid amount' }, { status: 400 });
    }

    let balanceBefore = 0;
    let balanceAfter = 0;

    await db.runTransaction(async (transaction) => {
      const userRef = db.collection('users').doc(userId);
      const userDoc = await transaction.get(userRef);

      if (!userDoc.exists) {
        throw new Error('User does not exist');
      }

      const userData = userDoc.data();
      balanceBefore = userData?.walletBalance?.totalEarnings || userData?.walletBalance || 0;
      
      if (type === 'credit') {
        balanceAfter = balanceBefore + parsedAmount;
      } else if (type === 'debit') {
        balanceAfter = balanceBefore - parsedAmount;
      } else if (type === 'adjust') {
        balanceAfter = parsedAmount; // For adjust, amount is the new exact balance
      } else {
        throw new Error('Invalid transaction type');
      }

      // Update User Wallet
      // For drivers, we currently store earnings in walletBalance.totalEarnings. 
      // For standard users, it might just be walletBalance. Let's support an object structure.
      const newWalletBalance = typeof userData?.walletBalance === 'object' 
        ? { ...userData.walletBalance, totalEarnings: balanceAfter }
        : { totalEarnings: balanceAfter };

      transaction.update(userRef, {
        walletBalance: newWalletBalance,
        updatedAt: FieldValue.serverTimestamp()
      });

      // Create Wallet Transaction Record
      const txRef = db.collection('wallet_transactions').doc();
      transaction.set(txRef, {
        userId,
        type,
        amount: type === 'adjust' ? (balanceAfter - balanceBefore) : parsedAmount,
        balanceBefore,
        balanceAfter,
        description: description || 'Admin manual adjustment',
        adminId,
        createdAt: FieldValue.serverTimestamp()
      });

      // Create System Log
      const logRef = db.collection('system_logs').doc();
      transaction.set(logRef, {
        action: 'WALLET_UPDATE',
        module: 'Wallet',
        performedBy: adminId,
        targetId: userId,
        details: { type, amount: parsedAmount, balanceBefore, balanceAfter },
        createdAt: FieldValue.serverTimestamp()
      });
    });

    return NextResponse.json({ success: true, balanceAfter });
  } catch (error: any) {
    console.error('Wallet update error:', error);
    return NextResponse.json({ error: error.message || 'Internal Server Error' }, { status: 500 });
  }
}
