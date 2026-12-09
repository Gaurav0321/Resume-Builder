import "./globals.css";
import { AuthProvider } from "../components/AuthProvider";

export const metadata = {
  title: "Resume Builder",
  description: "Build an ATS-friendly resume and download it as a PDF.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <AuthProvider>{children}</AuthProvider>
      </body>
    </html>
  );
}