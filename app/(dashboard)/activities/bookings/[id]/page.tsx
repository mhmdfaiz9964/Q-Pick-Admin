"use client";

import React, { use } from 'react';
import BookingDetailsView from '@/components/bookings/BookingDetailsView';

export default function ActivityBookingDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const resolvedParams = use(params);
  return <BookingDetailsView bookingId={resolvedParams.id} />;
}
