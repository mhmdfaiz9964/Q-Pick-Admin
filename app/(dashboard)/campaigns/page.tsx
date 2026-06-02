import React from 'react';
import ComingSoon from '@/components/ComingSoon';

export default function Page() {
  return (
    <ComingSoon 
      title="Marketing Campaigns"
      description="Manage promo codes and discounts."
      features={[
        "Advanced Data Grid",
        "Export to CSV/Excel",
        "Real-time Updates"
      ]}
    />
  );
}
