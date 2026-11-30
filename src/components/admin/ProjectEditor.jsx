import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { X } from "lucide-react";
import CustomButton from "@/components/CustomButton";
import CustomInput from "@/components/CustomInput";
import ImageUploader from "@/components/ImageUploader";
import { projectSchema } from "@/lib/validation";

export default function ProjectEditor({ project, onClose, onSave }) {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(projectSchema),
    defaultValues: {
      car_brand: project?.car_brand || "",
      car_model: project?.car_model || "",
      manufacturing_year: project?.manufacturing_year != null ? String(project.manufacturing_year) : "",
      service_type: project?.service_type || "",
      material: project?.material || "",
      description: project?.description || "",
      completed_at: project?.completed_at || "",
      before_image_url: project?.before_image_url || "",
      after_image_url: project?.after_image_url || "",
    },
  });

  const before = watch("before_image_url");
  const after = watch("after_image_url");

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-charcoal">
      <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/[0.06] bg-charcoal/90 px-5 pt-[max(0.9rem,env(safe-area-inset-top))] pb-3 backdrop-blur-xl">
        <h1 className="font-heading text-[17px] font-semibold text-white">
          {project ? "Редакция на проект" : "Нов проект"}
        </h1>
        <button
          type="button"
          onClick={onClose}
          className="tap flex h-9 w-9 items-center justify-center rounded-full bg-white/[0.07] text-beige"
          aria-label="Затвори"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <form onSubmit={handleSubmit(onSave)} className="space-y-4 px-5 pb-40 pt-4" noValidate>
        <div className="grid grid-cols-2 gap-3">
          <CustomInput label="Марка" error={errors.car_brand?.message} {...register("car_brand")} />
          <CustomInput label="Модел" error={errors.car_model?.message} {...register("car_model")} />
        </div>
        <CustomInput
          label="Година на производство"
          inputMode="numeric"
          maxLength={4}
          error={errors.manufacturing_year?.message}
          {...register("manufacturing_year")}
        />
        <CustomInput label="Вид услуга" placeholder="Претапициране на таван" {...register("service_type")} />
        <CustomInput label="Използван материал" placeholder="Алкантара, графит" {...register("material")} />
        <CustomInput label="Описание" as="textarea" rows={4} {...register("description")} />
        <CustomInput
          label="Дата на завършване"
          type="date"
          className="[color-scheme:dark]"
          {...register("completed_at")}
        />

        <ImageUploader
          label="Снимка преди"
          value={before}
          isPrivate={false}
          onChange={(url) => setValue("before_image_url", url, { shouldValidate: true })}
          hint="Публична снимка."
        />
        <ImageUploader
          label="Снимка след"
          value={after}
          isPrivate={false}
          onChange={(url) => setValue("after_image_url", url, { shouldValidate: true })}
          hint="Публична снимка."
        />

        <CustomButton type="submit" size="lg" fullWidth loading={isSubmitting} disabled={isSubmitting}>
          Запази проекта
        </CustomButton>
      </form>
    </div>
  );
}