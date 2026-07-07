import { adminDb } from './firebaseAdmin';

interface AuditLogEntry {
  action: string;
  module: string;
  performedBy: string; // admin user ID
  adminName?: string; // admin user name
  targetId?: string; // the ID of the user/entity being modified
  ipAddress?: string; // IP address from request
  details?: any;
}

export async function createAuditLog(entry: AuditLogEntry) {
  try {
    await adminDb.collection('system_logs').add({
      ...entry,
      createdAt: new Date(),
    });
  } catch (error) {
    console.error('Failed to create audit log:', error);
    // We do not throw to avoid crashing the main transaction, 
    // but in a strict compliance environment, we might want to throw.
  }
}
