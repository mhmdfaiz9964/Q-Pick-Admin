export function validateDriverReadiness(driver: any): { ready: boolean; missing: string[]; hasRejectedDocs: boolean } {
  const missing: string[] = [];
  let hasRejectedDocs = false;
  
  // 1. Profile Picture
  if (!driver.profilePhotoUrl) missing.push('Profile picture is required');
  
  // 2. KYC Documents
  const requiredDocs = [
    { key: 'nicFront', label: 'NIC Front Photo' },
    { key: 'nicBack', label: 'NIC Back Photo' },
    { key: 'license', label: 'Driving License' },
    { key: 'insurance', label: 'Insurance Document' },
    { key: 'revenueLicense', label: 'Revenue License' },
    { key: 'signature', label: 'Signature' },
    { key: 'vehiclePhoto', label: 'Vehicle Photo' },
  ];
  
  for (const doc of requiredDocs) {
    const status = driver.kycDetails?.[doc.key]?.status;
    if (status !== 'approved') {
      if (status === 'rejected') {
        missing.push(`${doc.label} — Rejected`);
        hasRejectedDocs = true;
      } else {
        missing.push(`${doc.label} — Pending or Missing`);
      }
    }
  }
  
  // 3. Vehicle Details
  if (!driver.vehicleDetails?.vehicleNo) missing.push('Vehicle registration number');
  if (!driver.vehicleDetails?.vehicleTypeId) missing.push('Vehicle type');
  if (!driver.vehicleDetails?.vehicleModel) missing.push('Vehicle model');
  
  // 4. Bank Details
  if (!driver.bankDetails?.bankName) missing.push('Bank name');
  if (!driver.bankDetails?.bankBranch) missing.push('Bank branch');
  if (!driver.bankDetails?.accountNumber) missing.push('Account number');
  if (!driver.bankDetails?.accountHolder) missing.push('Account holder name');
  
  // 5. Personal Info
  if (!driver.personalInfo?.whatsapp) missing.push('WhatsApp number');
  if (!driver.personalInfo?.mobile) missing.push('Contact number');
  
  return { ready: missing.length === 0, missing, hasRejectedDocs };
}
