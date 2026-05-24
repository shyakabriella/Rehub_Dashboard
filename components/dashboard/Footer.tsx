export default function Footer() {
  return (
    <footer className="border-t border-slate-200 bg-white px-5 py-5 lg:px-8">
      <div className="flex flex-col justify-between gap-2 text-sm text-slate-500 md:flex-row md:items-center">
        <p>
          © {new Date().getFullYear()} RHB — Recovery Help Base.
        </p>

        <p>
          AI-Assisted Alcohol–Drug Addiction Rehab Mobile Application.
        </p>
      </div>
    </footer>
  );
}