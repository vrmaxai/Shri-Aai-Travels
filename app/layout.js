/* =====================================================================
   ROOT LAYOUT — Shri Aai Travels And Car Taxi Rental Services (Indore)
   ===================================================================== */

export const metadata = {
  title: "Shri Aai Travels | AI Review Generator",
  description:
    "Share your experience with Shri Aai Travels And Car Taxi Rental Services at Basant Avenue 24, Narayan Bagh, Indore, Madhya Pradesh — 24x7 airport transfers, local Indore taxi, outstation trips, Ujjain-Omkareshwar-Maheshwar-Mandu tours and clean AC sedans, SUVs, Tempo Travellers & buses.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body
        style={{
          margin: 0,
          padding: 0,
          backgroundColor: "#f4f8fc",
        }}
      >
        {children}
      </body>
    </html>
  );
}
