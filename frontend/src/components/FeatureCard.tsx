interface FeatureCardProps {
  icon: string;
  title: string;
  description: string;
  accent: string;
  delay?: number;
}

export default function FeatureCard({ icon, title, description, accent, delay = 0 }: FeatureCardProps) {
  return (
    <article
      className="glass-card-hover group p-6 opacity-0 animate-fade-up"
      style={{
        animationDelay: `${delay}ms`,
        animationFillMode: "forwards",
        boxShadow: `0 0 48px -16px ${accent}40`,
      }}
    >
      <div
        className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl text-2xl transition group-hover:scale-110"
        style={{ background: `linear-gradient(135deg, ${accent}33, ${accent}11)`, border: `1px solid ${accent}44` }}
      >
        {icon}
      </div>
      <h3 className="text-lg font-bold text-white">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-slate-400">{description}</p>
    </article>
  );
}
