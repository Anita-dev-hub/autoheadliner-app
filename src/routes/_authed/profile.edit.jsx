import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { toast } from "sonner";
import { supabase } from "@/api/Client";
import PageHeader from "@/components/PageHeader";
import CustomButton from "@/components/CustomButton";
import CustomInput from "@/components/CustomInput";
import ImageUploader from "@/components/ImageUploader";
import { profileSchema } from "@/lib/validation";
import { useAuth } from "@/lib/AuthContext";

export const Route = createFileRoute("/_authed/profile/edit")({
  component: EditProfilePage,
});

function EditProfilePage() {
  const { user, refresh } = useAuth();
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(profileSchema),
    defaultValues: {
      full_name: user?.full_name || "",
      phone: user?.phone || "",
      avatar_url: user?.avatar_url || "",
    },
  });

  const avatar = watch("avatar_url");

  const onSubmit = async (values) => {
    try {
      await supabase.auth.updateMe({
        full_name: values.full_name,
        phone: values.phone,
        avatar_url: values.avatar_url || "",
      });
      await refresh();
      toast.success("Профилът е обновен.");
      navigate({ to: "/profile" });
    } catch (e) {
      toast.error(e?.message || "Профилът не беше обновен.");
    }
  };

  return (
    <div>
      <PageHeader title="Редактирай профила" back />
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 px-5 pb-44 pt-2" noValidate>
        <ImageUploader
          label="Профилна снимка"
          value={avatar}
          isPrivate={false}
          onChange={(url) => setValue("avatar_url", url, { shouldValidate: true })}
          hint="Публична снимка. Не е задължителна."
        />
        <CustomInput label="Име и фамилия" error={errors.full_name?.message} {...register("full_name")} />
        <CustomInput
          label="Телефон"
          inputMode="tel"
          placeholder="+359 88 123 4567"
          error={errors.phone?.message}
          {...register("phone")}
        />
        <CustomInput label="Имейл" value={user?.email || ""} disabled readOnly hint="Имейлът не може да се променя." />

        <div className="pt-2">
          <CustomButton type="submit" size="lg" fullWidth loading={isSubmitting} disabled={isSubmitting}>
            Запази промените
          </CustomButton>
        </div>
      </form>
    </div>
  );
}