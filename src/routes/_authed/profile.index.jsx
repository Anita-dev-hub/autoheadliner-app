import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { ChevronRight, ClipboardList, LogOut, Pencil, ShieldCheck } from "lucide-react";
import PageHeader from "@/components/PageHeader";
import CustomButton from "@/components/CustomButton";
import ConfirmDialog from "@/components/ConfirmDialog";
import { Image } from "@/components/ui/image";
import useAsync from "@/hooks/useAsync";
import { getMyStats } from "@/lib/api";
import { useAuth } from "@/lib/AuthContext";

export const Route = createFileRoute("/_authed/profile/")({
  component: ProfilePage,
});

function initials(name) {
  return (name || "AR")
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();
}

function ProfilePage() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const { data: stats } = useAsync(() => (user?.id ? getMyStats(user.id) : { total: 0, completed: 0 }));

  const handleLogout = async () => {
    setBusy(true);
    try {
      await logout();
      navigate({ to: "/login", replace: true });
    } finally {
      setBusy(false);
    }
  };

  const isAdmin = user?.role === "admin";

  return (
    <div className="fade-up">
      <PageHeader title="Профил" subtitle="Лични данни и активност" />

      <div className="px-5 pt-4">
        <div className="rounded-[28px] border border-white/[0.07] bg-[linear-gradient(160deg,rgba(197,164,109,0.12),rgba(255,255,255,0.02))] p-5">
          <div className="flex items-center gap-4">
            <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-full border border-gold/30 bg-graphite">
              {user?.avatar_url ? (
                <Image src={user.avatar_url} alt={user.full_name} fittingType="fill" className="absolute inset-0 h-full w-full" />
              ) : (
                <span className="flex h-full w-full items-center justify-center font-display text-xl text-gold">
                  {initials(user?.full_name)}
                </span>
              )}
            </div>
            <div className="min-w-0">
              <p className="truncate font-display text-[23px] leading-tight text-white">
                {user?.full_name || "Клиент AutoRoof"}
              </p>
              <p className="truncate text-[11.5px] text-white/40">{user?.email}</p>
              {isAdmin && (
                <span className="mt-1.5 inline-flex items-center gap-1 rounded-full border border-gold/30 bg-gold/10 px-2 py-0.5 text-[9.5px] uppercase tracking-[0.14em] text-gold">
                  <ShieldCheck className="h-2.5 w-2.5" />
                  Администратор
                </span>
              )}
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-2.5">
            <div className="rounded-2xl border border-white/[0.07] bg-black/20 px-4 py-3">
              <p className="font-display text-2xl text-white">{stats?.total ?? 0}</p>
              <p className="text-[10px] uppercase tracking-[0.14em] text-white/35">Заявки</p>
            </div>
            <div className="rounded-2xl border border-white/[0.07] bg-black/20 px-4 py-3">
              <p className="font-display text-2xl text-gold">{stats?.completed ?? 0}</p>
              <p className="text-[10px] uppercase tracking-[0.14em] text-white/35">Завършени</p>
            </div>
          </div>
        </div>

        <div className="mt-4 space-y-1.5">
          <div className="rounded-2xl border border-white/[0.07] bg-white/[0.02] px-4 py-3">
            <p className="text-[10px] uppercase tracking-[0.16em] text-white/30">Телефон</p>
            <p className="mt-0.5 text-[13px] text-white/80">{user?.phone || "Не е въведен"}</p>
          </div>
        </div>

        <div className="mt-5 overflow-hidden rounded-3xl border border-white/[0.07] bg-white/[0.02]">
          <Link to="/requests" className="tap flex items-center justify-between px-5 py-4">
            <span className="flex items-center gap-3 text-[13px] text-white/85">
              <ClipboardList className="h-4 w-4 text-gold" />
              Моите заявки
            </span>
            <ChevronRight className="h-4 w-4 text-white/25" />
          </Link>
          <div className="h-px bg-white/[0.06]" />
          <Link to="/profile/edit" className="tap flex items-center justify-between px-5 py-4">
            <span className="flex items-center gap-3 text-[13px] text-white/85">
              <Pencil className="h-4 w-4 text-gold" />
              Редактирай профила
            </span>
            <ChevronRight className="h-4 w-4 text-white/25" />
          </Link>
          {isAdmin && (
            <>
              <div className="h-px bg-white/[0.06]" />
              <Link to="/admin" className="tap flex items-center justify-between px-5 py-4">
                <span className="flex items-center gap-3 text-[13px] text-white/85">
                  <ShieldCheck className="h-4 w-4 text-gold" />
                  Административен панел
                </span>
                <ChevronRight className="h-4 w-4 text-white/25" />
              </Link>
            </>
          )}
        </div>

        <div className="mt-6">
          <CustomButton variant="soft" size="lg" fullWidth icon={LogOut} onClick={() => setConfirmOpen(true)}>
            Изход
          </CustomButton>
        </div>

        <p className="mt-6 text-center text-[10px] uppercase tracking-[0.28em] text-white/20">AutoRoof</p>
      </div>

      <ConfirmDialog
        open={confirmOpen}
        title="Изход от профила?"
        message="Ще бъдете отписани от приложението на това устройство."
        confirmLabel="Изход"
        loading={busy}
        onConfirm={handleLogout}
        onCancel={() => setConfirmOpen(false)}
      />
    </div>
  );
}