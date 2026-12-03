import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Minus, Plus } from "lucide-react";
import CustomButton from "@/components/CustomButton";
import CustomInput from "@/components/CustomInput";
import ImageUploader from "@/components/ImageUploader";
import { formatEuro, formatPrice, pluralizeUnit } from "@/lib/format";
import { requestSchema } from "@/lib/validation";

const MAX_QUANTITY = 50;

const EMPTY = {
  customer_name: "",
  phone: "",
  car_brand: "",
  car_model: "",
  manufacturing_year: "",
  service_id: "",
  quantity: "1",
  material: "",
  description: "",
  appointment_date: "",
  image_url: "",
};

export default function RequestForm({ initialValues, services = [], onSubmit, submitLabel = "Изпрати запитване" }) {
  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: zodResolver(requestSchema),
    defaultValues: { ...EMPTY, ...initialValues },
  });

  const image = watch("image_url");
  const serviceId = watch("service_id");
  const quantity = watch("quantity");

  const selected = services.find((service) => service.id === serviceId);
  const unit = selected?.unit_label || "";
  const unitPrice = Number(selected?.starting_price) || 0;
  const isPerUnit = Boolean(unit) && unitPrice > 0;

  const quantityValue = Number(quantity);
  const qty = Number.isFinite(quantityValue) ? Math.min(MAX_QUANTITY, Math.max(1, Math.trunc(quantityValue))) : 1;

  const changeQuantity = (next) => {
    setValue("quantity", String(Math.min(MAX_QUANTITY, Math.max(1, next))), { shouldValidate: true });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 px-5 pb-44 pt-1" noValidate>
      <input type="hidden" {...register("quantity")} />

      <CustomInput
        label="Име и фамилия"
        placeholder="Мария Иванова"
        autoComplete="name"
        error={errors.customer_name?.message}
        {...register("customer_name")}
      />
      <CustomInput
        label="Телефон"
        placeholder="+359 88 123 4567"
        inputMode="tel"
        autoComplete="tel"
        error={errors.phone?.message}
        {...register("phone")}
      />

      <div className="grid grid-cols-2 gap-3">
        <CustomInput
          label="Марка"
          placeholder="BMW"
          error={errors.car_brand?.message}
          {...register("car_brand")}
        />
        <CustomInput
          label="Модел"
          placeholder="520d"
          error={errors.car_model?.message}
          {...register("car_model")}
        />
      </div>

      <CustomInput
        label="Година на производство"
        placeholder="2014"
        inputMode="numeric"
        maxLength={4}
        error={errors.manufacturing_year?.message}
        {...register("manufacturing_year")}
      />

      <CustomInput label="Вид услуга" as="select" error={errors.service_id?.message} {...register("service_id")}>
        <option value="">Изберете услуга</option>
        {services.map((service) => (
          <option key={service.id} value={service.id}>
            {service.unit_label && Number(service.starting_price) > 0
              ? `${service.name} — ${formatPrice(service.starting_price, service.unit_label)}`
              : service.name}
          </option>
        ))}
      </CustomInput>

      {isPerUnit && (
        <div className="rounded-3xl border border-gold/25 bg-gold/[0.06] p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-[10.5px] uppercase tracking-[0.18em] text-gold/80">Брой {pluralizeUnit(unit)}</p>
              <p className="mt-1 text-[11.5px] text-beige/60">{formatPrice(unitPrice, unit)}</p>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => changeQuantity(qty - 1)}
                disabled={qty <= 1}
                aria-label="Намали броя"
                className="tap flex h-9 w-9 items-center justify-center rounded-full border border-white/12 bg-white/[0.05] text-beige disabled:opacity-40"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-8 text-center font-display text-[20px] text-white">{qty}</span>
              <button
                type="button"
                onClick={() => changeQuantity(qty + 1)}
                disabled={qty >= MAX_QUANTITY}
                aria-label="Увеличи броя"
                className="tap flex h-9 w-9 items-center justify-center rounded-full border border-white/12 bg-white/[0.05] text-beige disabled:opacity-40"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-3">
            <span className="text-[11.5px] text-white/50">
              Крайна сума ({qty} × {formatEuro(unitPrice)})
            </span>
            <span className="text-[15px] font-semibold text-gold">{formatEuro(qty * unitPrice)}</span>
          </div>
          <p className="mt-2 text-[10.5px] leading-relaxed text-white/35">
            Ориентировъчна сума. Уточнява се при оглед на автомобила.
          </p>
        </div>
      )}

      <CustomInput
        label="Предпочитан плат или материал"
        placeholder="Алкантара, светъл бежов нюанс"
        error={errors.material?.message}
        {...register("material")}
      />

      <CustomInput
        label="Описание"
        as="textarea"
        placeholder="Опишете състоянието на тавана и какво желаете да се направи."
        error={errors.description?.message}
        {...register("description")}
      />

      <CustomInput
        label="Предпочитана дата"
        type="date"
        className="[color-scheme:dark]"
        error={errors.appointment_date?.message}
        {...register("appointment_date")}
      />

      <ImageUploader
        label="Снимка на автомобилния таван"
        value={image}
        onChange={(url) => setValue("image_url", url, { shouldValidate: true })}
        hint="Снимката се съхранява частно и се вижда само от вас и от работилницата."
      />

      <div className="pt-2">
        <CustomButton type="submit" size="lg" fullWidth loading={isSubmitting} disabled={isSubmitting}>
          {submitLabel}
        </CustomButton>
      </div>
    </form>
  );
}