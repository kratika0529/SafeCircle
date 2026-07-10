import './globals.css';

export const metadata = {
  title: 'SafeCircle — Stay in the loop with the people who look out for you',
  description:
    'SafeCircle is a private safety network: share your live location with trusted circles and send an SOS in one tap.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="font-body bg-paper text-ink antialiased">{children}</body>
    </html>
  );
}
