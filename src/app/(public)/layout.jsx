import Navbar from "@/components/Navbar/Navbar";
import Footer from "@/components/Footer/Footer";
import KontakWA from "@/components/KontakWA";
import Kuisioner from "@/components/Kuisioner";

export default function RootLayout({ children }) {
  return (
    <div className="min-h-screen flex flex-col">
      <Navbar />
      {children}
      <div className="fixed right-4 bottom-4 flex flex-col gap-4 items-end">
        <KontakWA />
        <Kuisioner />
      </div>
      <Footer />
    </div>
  );
}
