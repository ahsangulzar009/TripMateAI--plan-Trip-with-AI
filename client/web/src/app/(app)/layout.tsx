
import Authentication from "./_components/Authentication";
import { Suspense } from "react";
import { Loader } from "lucide-react";
import Navbar from "@/app/(app)/_components/Navbar";


export default function InvoiceLayout({ children }: { children: React.ReactNode }) {
  return (
      <Authentication>
        <Suspense fallback={<Loading />}>
          <Navbar />
          {children}
        </Suspense>
      </Authentication>

  )
}

function Loading() {
  return (
    <div className="flex min-h-[80vh] items-center justify-center">
      <Loader className="size-12 animate-spin text-primary" />
    </div>
  );
}