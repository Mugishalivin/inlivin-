import { useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, ArrowUpRight, CalendarDays, Building2, Layers3, Check, MoveUpRight } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Navbar } from "@/components/Navbar";
import depot from "@/assets/rentals/depot.asset.json";
import construction from "@/assets/rentals/construction.asset.json";
import tools from "@/assets/rentals/tools.asset.json";
import lifting from "@/assets/rentals/lifting.asset.json";
import power from "@/assets/rentals/power.asset.json";
import transport from "@/assets/rentals/transport.asset.json";
import production from "@/assets/rentals/production.asset.json";

const categories = [
  { name: "Construction", description: "Excavators, loaders & site equipment", image: construction.url },
  { name: "Tools", description: "The right tools for every job", image: tools.url },
  { name: "Access & lifting", description: "Reach higher. Lift smarter.", image: lifting.url },
  { name: "Power & lighting", description: "Keep your operation running", image: power.url },
  { name: "Transport", description: "Move equipment and materials", image: transport.url },
  { name: "Events & production", description: "Equipment for your next big moment", image: production.url },
];

export default function Index() {
  const { user, loading, role, adminViewMode, authRole } = useAuth();
  const navigate = useNavigate();
  const { hash } = useLocation();
  const reducedMotion = useReducedMotion();
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView({ behavior: "auto" });
  }, [hash]);
  useEffect(() => {
    if (!loading && user) {
      if ((role === "admin" || authRole === "admin") && !adminViewMode) navigate("/continue-as", { replace: true });
      else if ((role === "admin" || authRole === "admin") && adminViewMode === "admin") navigate("/admin/overview", { replace: true });
      else navigate("/feed", { replace: true });
    }
  }, [user, loading, navigate, role, adminViewMode, authRole]);

  return (
    <div className="min-h-screen bg-background text-foreground">
      <Navbar />
      <main>
        <section className="container pb-16 pt-28 md:pb-24 md:pt-36">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-2 lg:gap-16">
            <motion.div initial={reducedMotion ? false : { opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
              <div className="mb-7 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.18em] text-muted-foreground"><span className="h-2 w-2 rounded-full bg-primary" /> Equipment. Access. Possibility.</div>
              <h1 className="max-w-xl font-display text-[2.5rem] min-[440px]:text-5xl font-extrabold leading-[1.06] tracking-tight sm:text-5xl xl:text-6xl">Big projects.<br />Right equipment.<br /><span className="text-primary">Rented.</span></h1>
              <p className="mt-6 max-w-md text-lg leading-relaxed text-muted-foreground">Equipment for the work ahead. Connect with organizations, discuss availability and plan your rental.</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Button asChild size="lg" className="gap-3"><Link to="/#equipment">Explore equipment <ArrowRight size={18} /></Link></Button>
                <Button asChild size="lg" variant="outline"><Link to="/register">Join as a supplier <ArrowUpRight size={18} /></Link></Button>
              </div>
              <div className="mt-8 flex flex-wrap gap-x-6 gap-y-3 text-xs text-muted-foreground"><span className="flex items-center gap-2"><Check size={15} className="text-accent" /> Business-to-business</span><span className="flex items-center gap-2"><Check size={15} className="text-accent" /> Rental-first</span><span className="flex items-center gap-2"><Check size={15} className="text-accent" /> Direct connections</span></div>
            </motion.div>
            <motion.div initial={reducedMotion ? false : { opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 0.6 }} className="relative">
              <div className="overflow-hidden rounded-[2rem] bg-secondary"><img src={depot.url} alt="Commercial equipment depot with construction machinery ready for rental" className="aspect-[4/5] max-h-[640px] w-full object-cover" fetchPriority="high" /></div>
              <div className="absolute bottom-5 left-5 right-5 flex items-center justify-between gap-4 rounded-2xl border border-border bg-background/95 p-5 shadow-xl backdrop-blur"><div><p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Built for business</p><p className="mt-1 font-display font-bold sm:text-lg">Access more. Own less.</p></div><span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-primary text-primary-foreground"><MoveUpRight size={21} /></span></div>
            </motion.div>
          </div>
        </section>

        <div className="border-y border-border bg-card"><div className="container grid gap-6 py-7 sm:grid-cols-3">{[{ icon: Building2, title: "Organizations, connected", text: "A shared space for suppliers and renters." }, { icon: CalendarDays, title: "Your project. Your timeline.", text: "Discuss rental periods and availability." }, { icon: Layers3, title: "Equipment, not ownership", text: "Find what you need for the work at hand." }].map(({ icon: Icon, title, text }) => <div key={title} className="flex gap-4"><Icon className="mt-1 shrink-0 text-primary" size={23} /><div><h2 className="text-sm font-bold">{title}</h2><p className="mt-1 text-sm text-muted-foreground">{text}</p></div></div>)}</div></div>

        <section id="equipment" className="container scroll-mt-24 py-20 md:py-24">
          <div className="mb-9 flex flex-wrap items-end justify-between gap-4"><div><p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-primary">Find your category</p><h2 className="font-display text-3xl font-bold tracking-tight md:text-4xl">Made for the work you do.</h2></div><p className="max-w-xs text-sm text-muted-foreground">Explore equipment categories. Create an account to connect with other businesses.</p></div>
          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{categories.map(category => <Link to="/register" key={category.name} className="group overflow-hidden rounded-2xl border border-border bg-card transition-shadow hover:shadow-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"><div className="overflow-hidden"><img src={category.image} alt={category.name + " rental equipment"} loading="lazy" className="aspect-[16/10] w-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-105" /></div><div className="flex items-center justify-between gap-3 p-5"><div><h3 className="font-display text-lg font-bold">{category.name}</h3><p className="mt-1 text-sm text-muted-foreground">{category.description}</p></div><ArrowUpRight size={20} className="shrink-0 text-primary" /></div></Link>)}</div>
        </section>

        <section id="how-it-works" className="scroll-mt-20 border-y border-border bg-card py-20"><div className="container"><p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-primary">A simpler way forward</p><h2 className="font-display text-3xl font-bold md:text-4xl">From connection to rental.</h2><div className="mt-12 grid gap-8 md:grid-cols-3">{[{ title: "Find your people", text: "Join the platform and connect with businesses that have the equipment you need." }, { title: "Agree on the details", text: "Discuss availability, rental dates, rates and collection or delivery directly with the supplier." }, { title: "Get to work", text: "Confirm your arrangements with the supplier and put the equipment to work." }].map((step, index) => <div key={step.title} className="border-t border-border pt-6"><span className="font-display text-4xl font-bold text-primary/70">0{index + 1}</span><h3 className="mb-3 mt-5 font-display text-xl font-bold">{step.title}</h3><p className="max-w-sm text-sm leading-relaxed text-muted-foreground">{step.text}</p></div>)}</div></div></section>

        <section id="suppliers" className="container scroll-mt-24 py-20"><div className="grid items-center gap-8 rounded-3xl border border-border bg-secondary p-7 md:grid-cols-[1.5fr_1fr] md:p-14"><div><p className="mb-3 text-xs font-semibold uppercase tracking-[0.18em] text-primary">For equipment owners</p><h2 className="max-w-lg font-display text-3xl font-bold tracking-tight md:text-4xl">Your equipment.<br />Their next opportunity.</h2><p className="mt-5 max-w-md text-muted-foreground">Introduce your business and connect with people looking to rent. Keep the conversation, terms and relationship in your hands.</p></div><div className="flex flex-col items-start gap-5 md:items-end"><Building2 size={58} strokeWidth={1} className="text-primary" /><Button asChild size="lg"><Link to="/register">Create your account <ArrowRight size={18} /></Link></Button><span className="text-xs text-muted-foreground">For businesses and independent renters.</span></div></div></section>

        <section className="container pb-20"><div className="mx-auto max-w-3xl"><h2 className="mb-6 font-display text-3xl font-bold">A few things to know.</h2><Accordion type="single" collapsible><AccordionItem value="rent"><AccordionTrigger>Is this a place to buy equipment?</AccordionTrigger><AccordionContent>No. Inlivin is focused on commercial rentals and connecting equipment suppliers with renters, not shopping carts or equipment purchases.</AccordionContent></AccordionItem><AccordionItem value="who"><AccordionTrigger>Who can join?</AccordionTrigger><AccordionContent>Organizations, businesses and individuals looking to offer or find rental equipment can create an account.</AccordionContent></AccordionItem><AccordionItem value="terms"><AccordionTrigger>How are rental terms agreed?</AccordionTrigger><AccordionContent>Discuss dates, pricing, availability, delivery and any deposit requirements with the supplier. Confirm those details before making a rental arrangement.</AccordionContent></AccordionItem></Accordion></div></section>
      </main>
      <footer className="border-t border-border"><div className="container flex flex-col justify-between gap-6 py-9 sm:flex-row"><div><Link to="/" className="font-display text-2xl font-extrabold">inlivin<span className="text-primary">.</span></Link><p className="mt-2 text-xs text-muted-foreground">Equipment for what comes next.</p></div><div className="flex flex-wrap items-center gap-6 text-sm text-muted-foreground"><Link to="/login" className="hover:text-foreground">Sign in</Link><Link to="/docs/privacy" className="hover:text-foreground">Privacy</Link><Link to="/docs/terms" className="hover:text-foreground">Terms</Link><span className="text-xs">© {new Date().getFullYear()} Inlivin</span></div></div></footer>
    </div>
  );
}
