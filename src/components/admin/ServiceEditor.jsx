import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { X } from "lucide-react";
import CustomButton from "@/components/CustomButton";
import CustomInput from "@/components/CustomInput";
import ImageUploader from "@/components/ImageUploader";
import { serviceSchema } from "@/lib/validation";

export default function ServiceEditor({ service, onClose, onSave }) {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(serviceSchema),
    defaultValues: {
      name: service?.name || "",
      short_description: service?.short_description || "",
      description: service?.description || "",
      materials: service?.materials || "",
      estimated_duration: service?.estimated_duration || "",
      starting_price: service?.starting_price != null ? String(service.starting_price) : "",
      unit_label: service?.unit_label || "",
      image_url: service?.image_url || "",
      is_active: service?.is_active ?? true,
    },
  });

  const image = watch("image_url");
  const active = watch("is_active");

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-charcoal">
      <div className="sticky top-0 z-10 flex items-center justify-between border-b border-white/[0.06] bg-charcoal/90 px-5 pt-[max(0.9rem,env(safe-area-inset-top))] pb-3 backdrop-blur-xl">
        <h1 className="font-heading text-[17px] font-semibold text-white">
          {service ? "Редакция на услуга" : "Нова услуга"}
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
        <CustomInput label="Име на услугата" error={errors.name?.message} {...register("name")} />
        <CustomInput label="Кратко описание" as="textarea" rows={2} {...register("short_description")} />
        <CustomInput label="Пълно описание" as="textarea" rows={5} {...register("description")} />
        <CustomInput
          label="Налични материали"
          placeholder="Алкантара, велур, автомобилен текстил"
          {...register("materials")}
        />
        <CustomInput label="Срок за изпълнение" placeholder="1–2 дни" {...register("estimated_duration")} />
        <CustomInput
          label="Начална цена (€)"
          placeholder="Оставете празно за „Цена по запитване“"
          inputMode="decimal"
          error={errors.starting_price?.message}
          {...register("starting_price")}
        />
        <CustomInput
          label="Мерна единица (по избор)"
          placeholder="колонка"
          hint="Ако е зададена, цената е за една единица и клиентът избира количество. Празно означава цена за цялата услуга."
          {...register("unit_label")}
        />

        <ImageUploader
          label="Снимка на услугата"
          value={image}
          isPrivate={false}
          onChange={(url) => setValue("image_url", url, { shouldValidate: true })}
          hint="Снимката е публична (достъпна за всички с линка)."
        />

        <button
          type="button"
          onClick={() => setValue("is_active", !active)}
          className="flex w-full items-center justify-between rounded-2xl border border-white/10 bg-white/[0.03] px-4 py-3.5"
        >
          <span className="text-[12.5px] text-white/70">Активна услуга (показва се в каталога)</span>
          <span
            className={`relative h-6 w-11 rounded-full transition-colors ${active ? "bg-gold" : "bg-white/15"}`}
          >
            <span
              className={`absolute top-0.5 h-5 w-5 rounded-full bg-white transition-all ${active ? "left-[22px]" : "left-0.5"}`}
            />
          </span>
        </button>

        <CustomButton type="submit" size="lg" fullWidth loading={isSubmitting} disabled={isSubmitting}>
          Запази услугата
        </CustomButton>
      </form>
    </div>
  );
}