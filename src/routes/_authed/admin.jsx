import { createFileRoute, Link, Outlet } from "@tanstack/react-router";
import { ShieldAlert } from "lucide-react";
import LoadingIndicator from "@/components/LoadingIndicator";
import CustomButton from "@/components/CustomButton";
import { useAuth } from "@/lib/AuthContext";

export const Route = createFileRoute("/_authed/admin")({
  component: AdminLayout,
});

function AdminLayout() {
  const { user, isLoadingAuth } = useAuth();

  if (isLoadingAuth) return <LoadingIndicator />;

  if (user?.role !== "admin") {
    return (
      <div className="flex min-h-[70vh] flex-col items-center justify-center px-8 text-center">
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-full border border-destructive/30 bg-destructive/10">
          <ShieldAlert className="h-6 w-6 text-[#e0a1a1]" />
        </div>
        <p className="font-display text-2xl text-white">Няма достъп</p>
        <p className="mt-2 max-w-[28ch] text-[12.5px] leading-relaxed text-white/45">
          Тази секция е достъпна само за администратора на AutoRoof.
        </p>
        <Link to="/" className="mt-6">
          <CustomButton variant="outline">Към началото</CustomButton>
        </Link>
      </div>
    );
  }

  return <Outlet />;
}