import React from 'react';
import ComingSoon from '@/components/ComingSoon';

export default function Page() {
  return (
    <ComingSoon 
      title="System Reports"
      description="Generate PDF/Excel analytics reports."
      features={[
        "Advanced Data Grid",
        "Export to CSV/Excel",
        "Real-time Updates"
      ]}
    />
  );
}
