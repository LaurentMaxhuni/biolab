import "@fontsource-variable/inter";
import "./global.css";
export const metadata = {
  title: "BioLab · Laboratori virtual i biologjisë",
  description: "Simulime dhe eksperimente për klasën XI",
};
export default function Root({ children }: { children: React.ReactNode }) {
  return (
    <html lang="sq" suppressHydrationWarning>
      <body>{children}</body>
    </html>
  );
}
