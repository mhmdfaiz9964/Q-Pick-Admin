import React from 'react';
import ComingSoon from '@/components/ComingSoon';

export default function Page() {
  return (
    <ComingSoon 
      title="Customer Tracking"
      description="Track passenger pickup paths."
      features={[
        "Advanced Data Grid",
        "Export to CSV/Excel",
        "Real-time Updates"
      ]}
    />
  );
}
