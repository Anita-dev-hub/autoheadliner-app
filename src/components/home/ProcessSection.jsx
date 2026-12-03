import { Image } from "@/components/ui/image";
import SectionHeading from "@/components/SectionHeading";
import { IMAGES, PROCESS_STEPS } from "@/constants/brand";

export default function ProcessSection() {
  return (
    <section className="pt-12">
      <SectionHeading
        overline="Процес"
        title="Как се работи"
        description="Пет ясни стъпки от демонтажа до готовия интериор."
      />
      <div className="mx-5 overflow-hidden rounded-3xl border border-white/[0.07]">
        <div className="relative h-40">
          <Image src={IMAGES.hands} alt="Работа с автомобилен плат" fittingType="fill" className="absolute inset-0 h-full w-full" />
          <div className="absolute inset-0 bg-gradient-to-t from-charcoal via-charcoal/30 to-transparent" />
        </div>
        <ol className="divide-y divide-white/[0.06] bg-white/[0.02]">
          {PROCESS_STEPS.map((step, i) => (
            <li key={step.title} className="flex gap-4 px-5 py-4">
              <span className="mt-0.5 font-display text-lg text-gold/70">0{i + 1}</span>
              <div>
                <p className="text-[13.5px] font-semibold text-white">{step.title}</p>
                <p className="mt-1 text-[12px] leading-relaxed text-white/45">{step.text}</p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}