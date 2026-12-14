import React from 'react'
import CheckoutCompo from './CheckoutCompo'
export const metadata = {
  title: "Checkout",
  description:
    "Complete your order securely and easily with our fast and convenient checkout process.",

  openGraph: {
    title: "Checkout",
    description:
      "Complete your order securely and easily with our fast and convenient checkout process.",
    url: "/checkout",
  },

  alternates: {
    canonical: "/checkout",
  },
};
const CheckoutPage = () => {
  return (
   <CheckoutCompo />
  )
}

export default CheckoutPage