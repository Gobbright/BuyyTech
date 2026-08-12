import { Link } from 'react-router-dom'

export default function SupportPageShell({
  eyebrow,
  title,
  description,
  actions = [],
  children,
}) {
  return (
    <main className="min-h-screen bg-white text-slate-950">
      <section className="px-4 py-8 sm:px-6 lg:px-8 xl:px-10 2xl:px-14">
        <div className="mx-auto max-w-6xl">
          <div className="overflow-hidden rounded-[34px] border border-sky-100 bg-[linear-gradient(135deg,rgba(255,255,255,0.96),rgba(236,248,255,0.94))] shadow-[0_22px_55px_rgba(14,116,144,0.08)]">
            <div className="border-b border-sky-100 px-6 py-10 sm:px-8 lg:px-10">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-blue-600">{eyebrow}</p>
              <h1 className="mt-3 max-w-3xl text-[32px] font-bold tracking-[-0.05em] text-slate-950 sm:text-[38px]">
                {title}
              </h1>
              <p className="mt-4 max-w-3xl text-[15px] leading-7 text-slate-600">{description}</p>

              {actions.length > 0 ? (
                <div className="mt-6 flex flex-wrap gap-3">
                  {actions.map((action) => (
                    <Link
                      key={action.to}
                      to={action.to}
                      className={`inline-flex rounded-[16px] px-5 py-3 text-sm font-semibold transition ${
                        action.variant === 'secondary'
                          ? 'border border-sky-200 bg-white text-slate-700 hover:border-blue-300 hover:text-blue-700'
                          : 'bg-blue-600 text-white shadow-[0_12px_24px_rgba(37,99,235,0.18)] hover:bg-blue-700'
                      }`}
                    >
                      {action.label}
                    </Link>
                  ))}
                </div>
              ) : null}
            </div>

            <div className="px-6 py-8 sm:px-8 lg:px-10">{children}</div>
          </div>
        </div>
      </section>
    </main>
  )
}
