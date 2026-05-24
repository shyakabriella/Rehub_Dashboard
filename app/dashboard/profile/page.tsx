export default function ProfilePage() {
  return (
    <div className="space-y-8">
      <section className="rounded-[2rem] bg-slate-900 p-6 text-white shadow-xl shadow-slate-900/10 lg:p-8">
        <p className="text-sm font-bold uppercase tracking-[0.25em] text-cyan-300">
          Profile & Privacy
        </p>

        <h1 className="mt-3 text-3xl font-black leading-tight md:text-4xl">
          User Profile and Privacy Settings
        </h1>

        <p className="mt-4 max-w-3xl text-sm leading-7 text-slate-300 md:text-base">
          Manage account details, recovery profile, anonymity preferences,
          emergency contact information, and privacy settings.
        </p>
      </section>

      <section className="grid gap-6 xl:grid-cols-3">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm xl:col-span-2">
          <h2 className="text-xl font-black text-slate-900">
            Basic Information
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Update personal profile details used by the recovery system.
          </p>

          <form className="mt-6 grid gap-5 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-bold text-slate-700">
                Full Name
              </label>
              <input
                type="text"
                placeholder="Enter full name"
                className="w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-cyan-500 focus:bg-white focus:ring-2 focus:ring-cyan-100"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-bold text-slate-700">
                Email Address
              </label>
              <input
                type="email"
                placeholder="Enter email"
                className="w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-cyan-500 focus:bg-white focus:ring-2 focus:ring-cyan-100"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-bold text-slate-700">
                Phone Number
              </label>
              <input
                type="text"
                placeholder="Enter phone number"
                className="w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-cyan-500 focus:bg-white focus:ring-2 focus:ring-cyan-100"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-bold text-slate-700">
                Recovery Stage
              </label>
              <select className="w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-cyan-500 focus:bg-white focus:ring-2 focus:ring-cyan-100">
                <option>Select stage</option>
                <option>Early recovery</option>
                <option>Ongoing recovery</option>
                <option>Relapse prevention</option>
                <option>Long-term recovery</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-bold text-slate-700">
                Addiction Type
              </label>
              <select className="w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-cyan-500 focus:bg-white focus:ring-2 focus:ring-cyan-100">
                <option>Select type</option>
                <option>Alcohol</option>
                <option>Drug</option>
                <option>Alcohol and drug</option>
                <option>Other</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-bold text-slate-700">
                Recovery Start Date
              </label>
              <input
                type="date"
                className="w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-cyan-500 focus:bg-white focus:ring-2 focus:ring-cyan-100"
              />
            </div>

            <div className="md:col-span-2">
              <label className="mb-2 block text-sm font-bold text-slate-700">
                Main Recovery Goal
              </label>
              <textarea
                rows={4}
                placeholder="Write your main recovery goal"
                className="w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-cyan-500 focus:bg-white focus:ring-2 focus:ring-cyan-100"
              />
            </div>

            <div className="md:col-span-2">
              <button
                type="button"
                className="rounded-2xl bg-cyan-600 px-6 py-3 text-sm font-bold text-white hover:bg-cyan-700"
              >
                Save Profile
              </button>
            </div>
          </form>
        </div>

        <aside className="space-y-6">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-cyan-50 text-2xl">
              🔐
            </div>

            <h2 className="mt-5 text-xl font-black text-slate-900">
              Privacy Mode
            </h2>

            <p className="mt-3 text-sm leading-7 text-slate-600">
              Enable anonymous mode so users can participate in community
              support without showing their real identity.
            </p>

            <label className="mt-5 flex items-center justify-between rounded-2xl bg-slate-50 p-4">
              <span className="text-sm font-bold text-slate-700">
                Anonymous Mode
              </span>

              <input type="checkbox" className="h-5 w-5" />
            </label>
          </div>

          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-2xl">
              🚨
            </div>

            <h2 className="mt-5 text-xl font-black text-slate-900">
              Emergency Contact
            </h2>

            <div className="mt-5 space-y-4">
              <input
                type="text"
                placeholder="Contact name"
                className="w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-cyan-500 focus:bg-white focus:ring-2 focus:ring-cyan-100"
              />

              <input
                type="text"
                placeholder="Contact phone"
                className="w-full rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm outline-none focus:border-cyan-500 focus:bg-white focus:ring-2 focus:ring-cyan-100"
              />

              <button
                type="button"
                className="w-full rounded-2xl bg-slate-900 px-4 py-3 text-sm font-bold text-white hover:bg-slate-800"
              >
                Save Contact
              </button>
            </div>
          </div>
        </aside>
      </section>
    </div>
  );
}