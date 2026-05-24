type StatItem = {
  title: string;
  value: string;
  icon: string;
  note: string;
};

type FeatureItem = {
  title: string;
  description: string;
  icon: string;
};

type ModulePageProps = {
  badge: string;
  title: string;
  description: string;
  stats: StatItem[];
  features: FeatureItem[];
};

export default function ModulePage({
  badge,
  title,
  description,
  stats,
  features,
}: ModulePageProps) {
  return (
    <div className="space-y-8">
      <section className="rounded-[2rem] bg-slate-900 p-6 text-white shadow-xl shadow-slate-900/10 lg:p-8">
        <p className="text-sm font-bold uppercase tracking-[0.25em] text-cyan-300">
          {badge}
        </p>

        <h1 className="mt-3 text-3xl font-black leading-tight md:text-4xl">
          {title}
        </h1>

        <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-300 md:text-base">
          {description}
        </p>
      </section>

      <section className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((item) => (
          <div
            key={item.title}
            className="rounded-3xl border border-slate-200 bg-white p-5 shadow-sm"
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-sm font-semibold text-slate-500">
                  {item.title}
                </p>

                <h2 className="mt-2 text-3xl font-black text-slate-900">
                  {item.value}
                </h2>
              </div>

              <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-cyan-50 text-2xl">
                {item.icon}
              </div>
            </div>

            <p className="mt-4 text-sm font-semibold text-slate-500">
              {item.note}
            </p>
          </div>
        ))}
      </section>

      <section className="grid gap-6 lg:grid-cols-2">
        {features.map((item) => (
          <article
            key={item.title}
            className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm"
          >
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-2xl">
              {item.icon}
            </div>

            <h2 className="mt-5 text-xl font-black text-slate-900">
              {item.title}
            </h2>

            <p className="mt-3 text-sm leading-7 text-slate-600">
              {item.description}
            </p>
          </article>
        ))}
      </section>
    </div>
  );
}