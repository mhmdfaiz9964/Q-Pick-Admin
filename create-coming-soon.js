const fs = require('fs');
const path = require('path');

const routes = [
  { path: 'vehicle-categories', title: 'Vehicle Categories', desc: 'Manage vehicle types and dimensions.' },
  { path: 'ride-requests', title: 'Ride Requests', desc: 'View all pending and missed ride requests.' },
  { path: 'trips/cancelled', title: 'Cancelled Trips', desc: 'Analyze cancelled trip statistics.' },
  { path: 'trips/history', title: 'Trip History', desc: 'View all past completed trips.' },
  { path: 'tracking/drivers', title: 'Driver Tracking', desc: 'Live GPS tracking for online drivers.' },
  { path: 'tracking/customers', title: 'Customer Tracking', desc: 'Track passenger pickup paths.' },
  { path: 'tracking/heatmap', title: 'Demand Heatmap', desc: 'Visualize high-demand service areas.' },
  { path: 'service-zones', title: 'Service Zones', desc: 'Draw and configure geofenced service areas.' },
  { path: 'withdrawals', title: 'Withdrawal Requests', desc: 'Process driver payout requests.' },
  { path: 'refunds', title: 'Refunds', desc: 'Manage customer refund requests.' },
  { path: 'ratings/drivers', title: 'Driver Ratings', desc: 'Monitor driver performance metrics.' },
  { path: 'ratings/customers', title: 'Customer Ratings', desc: 'Review customer behavior ratings.' },
  { path: 'complaints', title: 'Complaints', desc: 'Handle and resolve platform complaints.' },
  { path: 'support', title: 'Support Tickets', desc: 'Help desk and ticketing system.' },
  { path: 'announcements', title: 'Announcements', desc: 'Broadcast messages to users.' },
  { path: 'campaigns', title: 'Marketing Campaigns', desc: 'Manage promo codes and discounts.' },
  { path: 'reports', title: 'System Reports', desc: 'Generate PDF/Excel analytics reports.' },
  { path: 'analytics/revenue', title: 'Revenue Analytics', desc: 'Deep dive into financial performance.' },
  { path: 'analytics/trips', title: 'Trip Analytics', desc: 'Analyze ride completion rates.' }
];

const template = (title, desc) => `import React from 'react';
import ComingSoon from '@/components/ComingSoon';

export default function Page() {
  return (
    <ComingSoon 
      title="${title}"
      description="${desc}"
      features={[
        "Advanced Data Grid",
        "Export to CSV/Excel",
        "Real-time Updates"
      ]}
    />
  );
}
`;

routes.forEach(route => {
  const fullPath = path.join(__dirname, 'app', '(dashboard)', route.path, 'page.tsx');
  fs.writeFileSync(fullPath, template(route.title, route.desc));
  console.log('Created: ', fullPath);
});
