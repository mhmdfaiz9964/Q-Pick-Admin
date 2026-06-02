import React from 'react';
import ComingSoon from '@/components/ComingSoon';

export default function Page() {
  return (
    <ComingSoon 
      title="Cancelled Trips"
      description="Analyze cancelled trip statistics."
      features={[
        "Advanced Data Grid",
        "Export to CSV/Excel",
        "Real-time Updates"
      ]}
    />
  );
}
