import React from 'react'
import TrackOrderComponent from './components/OrderTrackComponent'
export const metadata = {
  title: "Track Your Order",
  description:
    "Track your order status and check the latest updates on your delivery quickly and easily.",

  openGraph: {
    title: "Track Your Order",
    description:
      "Track your order status and check the latest updates on your delivery quickly and easily.",
    url: "/track-order",
  },

  alternates: {
    canonical: "/track-order",
  },

  robots: {
    index: false,
    follow: false,
  },
};

const TrackOrderPage = () => {
  return (
    <TrackOrderComponent />
  )
}

export default TrackOrderPage