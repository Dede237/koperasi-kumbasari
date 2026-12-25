import Navbar from "@/components/Navbar/Navbar";
import Footer from "@/components/Footer/Footer";
import KontakWA from "@/components/KontakWA";

export default function RootLayout({ children }) {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      {children}
      <KontakWA />
      <Footer />
    </div>
  );
}
