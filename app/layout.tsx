import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Navbar from "./components/Navbar/Navbar";
import DemoBanner from "./components/DemoBanner";
import { AlertProvider } from "./components/Alert/AlertContext";
import { AlertContainer } from "./components/Alert/AlertContainer";
import { AuthModalProvider } from "./components/Auth/AuthModalContext";
import AuthModal from "./components/Auth/AuthModal";
import LocalDataProvider from "./components/LocalDataProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "Twitch Fantasy League",
  description: "Build your ultimate fantasy baseball team and compete with friends!",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" data-theme="mario2">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased flex flex-col min-h-screen`}
      >
        <LocalDataProvider>
          <AlertProvider>
            <AuthModalProvider>
              <DemoBanner />
              <Navbar visible={true} />
              <AlertContainer />
              <AuthModal /> {/* This renders the modal when needed */}
              <main className="flex-1 pt-[7.75rem]">
                {children}
              </main>
            </AuthModalProvider>
          </AlertProvider>
        </LocalDataProvider>
      </body>
    </html>
  );
}
