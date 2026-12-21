import logo from "../assets/logo.png";

// Shared frame for Login and Register: brand panel on desktop, form only on phones
export default function AuthShell({ title, subtitle, children }) {
  return (
    <div className="min-h-[100dvh] grid md:grid-cols-2">
      <aside className="hidden md:flex flex-col justify-between bg-ink text-white p-12">
        <div className="flex items-center gap-4">
          <img src={logo} alt="" className="w-20 h-20 rounded-full bg-white p-1.5" />
          <span className="font-semibold text-3xl leading-tight">Harmony Medical Centre</span>
        </div>
        <div>
          <h1 className="text-5xl leading-tight mb-4">Your care, kept in one place.</h1>
          <p className="text-white/70 text-lg max-w-md">
            Book appointments, keep every prescription, and see your medical records without carrying paper.
          </p>
        </div>
        <p className="text-sm text-white/50">Secure healthcare portal</p>
      </aside>

      <main className="flex items-center justify-center px-5 py-10">
        <div className="w-full max-w-sm">
          <div className="md:hidden flex items-center gap-3 mb-8">
            <img src={logo} alt="" className="w-16 h-16 rounded-full" />
            <span className="font-semibold text-2xl leading-tight">Harmony Medical Centre</span>
          </div>
          <h2 className="text-3xl mb-1">{title}</h2>
          <p className="text-ink/60 mb-6">{subtitle}</p>
          {children}
        </div>
      </main>
    </div>
  );
}
