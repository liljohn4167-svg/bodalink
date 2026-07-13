import Link from 'next/link';
import { Bike, Package, MapPin, Wallet, Star, ShieldCheck, Smartphone, ArrowRight } from 'lucide-react';
import { Logo } from '@/components/ui';
import { InstallButton } from '@/components/InstallButton';

const features = [
  { icon: <Bike size={22} />, title: 'Quick Rides', text: 'Book a boda boda in seconds with live pickup and drop-off.' },
  { icon: <Package size={22} />, title: 'Parcel Delivery', text: 'Send documents and packages across the city with tracking.' },
  { icon: <MapPin size={22} />, title: 'Live GPS Tracking', text: 'Watch your rider move in real time on the map.' },
  { icon: <Wallet size={22} />, title: 'Secure Wallet', text: 'Top up, pay for trips, and track every transaction.' },
  { icon: <Star size={22} />, title: 'Rider Ratings', text: 'Rate and review riders to keep the community safe.' },
  { icon: <ShieldCheck size={22} />, title: 'Verified Riders', text: 'KYC-verified riders with identity and plate checks.' },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white text-ink">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-gray-100 bg-white/90 backdrop-blur">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3">
          <Logo />
          <nav className="hidden items-center gap-6 text-sm font-medium text-gray-600 md:flex">
            <a href="#features">Features</a>
            <a href="#how">How it works</a>
            <a href="#roles">For riders</a>
          </nav>
          <div className="flex items-center gap-2">
            <Link href="/login" className="hidden text-sm font-semibold text-gray-700 hover:text-ink sm:block">
              Log in
            </Link>
            <InstallButton className="!px-3 !py-2 !text-sm" />
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-12 md:grid-cols-2 md:py-20">
        <div>
          <span className="chip bg-brand-light text-brand-dark">Rides · Delivery · Tracking</span>
          <h1 className="mt-4 text-4xl font-extrabold leading-tight md:text-5xl">
            Your city, <span className="text-brand">one tap</span> away.
          </h1>
          <p className="mt-4 text-lg text-muted">
            Bodalink connects you with trusted boda boda riders for transport and parcel delivery. Book, track live, and
            pay securely — all from your phone.
          </p>
          <div className="mt-6 flex flex-wrap items-center gap-3">
            <Link href="/signup" className="btn-primary">
              Get started <ArrowRight size={18} />
            </Link>
            <Link href="/login" className="btn-ghost">
              I already have an account
            </Link>
          </div>
          <div className="mt-6 flex items-center gap-3">
            <InstallButton />
            <span className="text-sm text-muted">Install the app on your home screen</span>
          </div>
        </div>

        {/* Phone mockup */}
        <div className="mx-auto w-full max-w-xs">
          <div className="rounded-[2.5rem] border-[10px] border-ink bg-ink p-2 shadow-soft">
            <div className="overflow-hidden rounded-[1.8rem] bg-white">
              <div className="bg-brand px-4 py-4 text-white">
                <p className="text-xs opacity-80">Good morning,</p>
                <p className="text-lg font-bold">Where to?</p>
              </div>
              <div className="space-y-3 p-4">
                <div className="h-32 rounded-xl bg-gradient-to-br from-brand-light to-white" />
                <div className="rounded-xl border border-gray-100 p-3">
                  <div className="flex items-center gap-2 text-sm font-medium">
                    <MapPin size={16} className="text-brand" /> Pickup: Kenyatta Ave
                  </div>
                  <div className="mt-2 flex items-center gap-2 text-sm font-medium text-gray-500">
                    <MapPin size={16} /> Drop-off: Westlands
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div className="rounded-xl bg-ink p-3 text-center text-white">
                    <Bike size={18} className="mx-auto" />
                    <p className="mt-1 text-xs font-semibold">Ride</p>
                  </div>
                  <div className="rounded-xl bg-gray-100 p-3 text-center text-gray-700">
                    <Package size={18} className="mx-auto" />
                    <p className="mt-1 text-xs font-semibold">Parcel</p>
                  </div>
                </div>
                <div className="rounded-xl bg-brand p-3 text-center text-sm font-bold text-white">Book now · KES 220</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="bg-gray-50 py-14">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="text-center text-3xl font-bold">Everything you need to move</h2>
          <p className="mt-2 text-center text-muted">Built mobile-first for clients, riders and operators.</p>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((f) => (
              <div key={f.title} className="card p-5">
                <div className="grid h-11 w-11 place-items-center rounded-xl bg-brand-light text-brand-dark">{f.icon}</div>
                <h3 className="mt-3 font-semibold">{f.title}</h3>
                <p className="mt-1 text-sm text-muted">{f.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how" className="py-14">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="text-center text-3xl font-bold">How Bodalink works</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-2">
            <div className="card p-6">
              <h3 className="text-lg font-bold text-brand-dark">For clients</h3>
              <ol className="mt-3 space-y-3 text-sm text-muted">
                <li>1. Sign up as a Client and add your location.</li>
                <li>2. Book a ride or parcel with pickup & drop-off.</li>
                <li>3. Track your rider live and pay from your wallet.</li>
                <li>4. Rate your rider to keep the community safe.</li>
              </ol>
            </div>
            <div id="roles" className="card p-6">
              <h3 className="text-lg font-bold text-brand-dark">For riders</h3>
              <ol className="mt-3 space-y-3 text-sm text-muted">
                <li>1. Sign up as a Rider and get verified.</li>
                <li>2. Go online and accept nearby requests.</li>
                <li>3. Navigate with live tracking and complete trips.</li>
                <li>4. Earn daily and withdraw from your wallet.</li>
              </ol>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-ink py-16 text-center text-white">
        <div className="mx-auto max-w-3xl px-4">
          <Smartphone size={36} className="mx-auto text-brand" />
          <h2 className="mt-4 text-3xl font-bold">Install Bodalink today</h2>
          <p className="mt-2 text-gray-300">
            Add Bodalink to your home screen for instant, app-like access on Android and iPhone.
          </p>
          <div className="mt-6 flex justify-center">
            <InstallButton className="!px-6 !py-3" />
          </div>
          <div className="mt-4 flex justify-center gap-3">
            <Link href="/signup" className="btn-primary">
              Create account
            </Link>
            <Link href="/login" className="btn-ghost !bg-white/10 !text-white">
              Log in
            </Link>
          </div>
        </div>
      </section>

      <footer className="border-t border-gray-100 py-8 text-center text-sm text-muted">
        <Logo />
        <p className="mt-2">© {new Date().getFullYear()} Bodalink. All rights reserved.</p>
      </footer>
    </div>
  );
}
