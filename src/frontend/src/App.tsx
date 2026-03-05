import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Toaster } from "@/components/ui/sonner";
import { Textarea } from "@/components/ui/textarea";
import {
  ArrowRight,
  CheckCircle2,
  ChevronRight,
  Loader2,
  Mail,
  MapPin,
  Menu,
  Moon,
  Phone,
  Ruler,
  Shield,
  Sun,
  Wind,
  X,
  Zap,
} from "lucide-react";
import { AnimatePresence, type Variants, motion } from "motion/react";
import {
  Suspense,
  lazy,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { toast } from "sonner";
import ProductsPage from "./components/ProductsPage";
import {
  useGetAllProducts,
  useGetCompanyInfo,
  useInitializeProducts,
  useSubmitInquiry,
} from "./hooks/useQueries";

const HeroScene = lazy(() => import("./components/HeroScene"));
const AboutScene = lazy(() => import("./components/AboutScene"));

// ── Theme system ──────────────────────────────────────────────────────
type Theme = "extra-dark" | "low-dark" | "light";

const THEMES: { value: Theme; label: string; icon: typeof Sun }[] = [
  { value: "light", label: "Light", icon: Sun },
  { value: "low-dark", label: "Low Dark", icon: Moon },
  { value: "extra-dark", label: "Extra Dark", icon: Moon },
];

function getStoredTheme(): Theme {
  try {
    const stored = localStorage.getItem("sr-theme");
    if (stored === "light" || stored === "low-dark" || stored === "extra-dark")
      return stored;
  } catch {
    // ignore
  }
  return "extra-dark";
}

function applyTheme(theme: Theme) {
  document.documentElement.setAttribute("data-theme", theme);
  try {
    localStorage.setItem("sr-theme", theme);
  } catch {
    // ignore
  }
}

function useTheme() {
  const [theme, setThemeState] = useState<Theme>(() => {
    const stored = getStoredTheme();
    applyTheme(stored);
    return stored;
  });

  const setTheme = useCallback((t: Theme) => {
    setThemeState(t);
    applyTheme(t);
  }, []);

  const cycleTheme = useCallback(() => {
    setThemeState((current) => {
      const idx = THEMES.findIndex((t) => t.value === current);
      const next = THEMES[(idx + 1) % THEMES.length].value;
      applyTheme(next);
      return next;
    });
  }, []);

  return { theme, setTheme, cycleTheme };
}

// ── Product image map ──────────────────────────────────────────────────
const productImages: Record<string, string> = {
  "Office/Home Container": "/assets/generated/container-office.dim_800x600.jpg",
  "Porta Cabin": "/assets/generated/porta-cabin.dim_800x600.jpg",
  "Security Cabin": "/assets/generated/security-cabin.dim_800x600.jpg",
  "Toilet Cabin": "/assets/generated/toilet-cabin.dim_800x600.jpg",
  "Bunk House": "/assets/generated/bunk-house.dim_800x600.jpg",
  "Prefabricated Structure":
    "/assets/generated/prefab-structure.dim_800x600.jpg",
};

// ── Fallback products ──────────────────────────────────────────────────
const FALLBACK_PRODUCTS = [
  {
    name: "Office/Home Container",
    description:
      "Versatile MS steel containers converted into functional office or home spaces. Fully customizable with insulation, electrical fittings, and interior finishing.",
    category: "Container",
  },
  {
    name: "Porta Cabin",
    description:
      "Compact, portable cabin structures ideal for site offices, temporary accommodation, and field operations. Quick assembly and easy relocation.",
    category: "Cabin",
  },
  {
    name: "Security Cabin",
    description:
      "Sturdy security guard booths and checkpoint cabins. Built with heavy-duty MS steel for all-weather protection and durability.",
    category: "Cabin",
  },
  {
    name: "Toilet Cabin",
    description:
      "Hygienic portable toilet cabin units for construction sites and outdoor events. Easy installation and maintenance with proper ventilation.",
    category: "Sanitation",
  },
  {
    name: "Bunk House",
    description:
      "Multi-room modular dormitory structures for worker accommodation. Spacious layout with provision for beds, storage, and common areas.",
    category: "Accommodation",
  },
  {
    name: "Prefabricated Structure",
    description:
      "Large-scale prefabricated steel structures for warehouses, factories, and industrial use. Custom engineering for any size or specification.",
    category: "Industrial",
  },
];

// ── Animation variants ─────────────────────────────────────────────────
const fadeUp: Variants = {
  hidden: { opacity: 0, y: 40 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.65, ease: "easeOut" },
  },
};

const staggerContainer: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};

const cardSpringVariants: Variants = {
  hidden: { opacity: 0, y: 60, scale: 0.95 },
  visible: (i: number) => ({
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: "spring",
      stiffness: 100,
      damping: 15,
      delay: i * 0.08,
    },
  }),
};

// ── Stat counter hook ──────────────────────────────────────────────────
function useCountUp(target: number, duration = 1500, start = false) {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (!start) return;
    let startTime: number | null = null;
    const step = (timestamp: number) => {
      if (!startTime) startTime = timestamp;
      const elapsed = timestamp - startTime;
      const progress = Math.min(elapsed / duration, 1);
      // ease out cubic
      const eased = 1 - (1 - progress) ** 3;
      setCount(Math.round(eased * target));
      if (progress < 1) {
        requestAnimationFrame(step);
      }
    };
    requestAnimationFrame(step);
  }, [start, target, duration]);
  return count;
}

// ── 3D Tilt card wrapper ───────────────────────────────────────────────
function TiltCard({
  children,
  className,
  ...props
}: React.HTMLAttributes<HTMLDivElement>) {
  const cardRef = useRef<HTMLDivElement>(null);

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    const card = cardRef.current;
    if (!card) return;
    const rect = card.getBoundingClientRect();
    const centerX = rect.left + rect.width / 2;
    const centerY = rect.top + rect.height / 2;
    const mouseX = e.clientX - centerX;
    const mouseY = e.clientY - centerY;
    const rotateY = (mouseX / (rect.width / 2)) * 8;
    const rotateX = -(mouseY / (rect.height / 2)) * 8;
    card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.02)`;
  }, []);

  const handleMouseLeave = useCallback(() => {
    const card = cardRef.current;
    if (!card) return;
    card.style.transform =
      "perspective(1000px) rotateX(0deg) rotateY(0deg) scale(1)";
  }, []);

  return (
    <div
      ref={cardRef}
      className={className}
      style={{ transition: "transform 0.15s ease-out" }}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      {...props}
    >
      {children}
    </div>
  );
}

// ── Theme Toggle ───────────────────────────────────────────────────────
function ThemeToggle({
  theme,
  cycleTheme,
}: {
  theme: Theme;
  cycleTheme: () => void;
}) {
  const currentTheme = THEMES.find((t) => t.value === theme) ?? THEMES[2];
  const Icon = theme === "light" ? Sun : theme === "low-dark" ? Moon : Moon;

  const nextTheme =
    THEMES[(THEMES.findIndex((t) => t.value === theme) + 1) % THEMES.length];

  return (
    <button
      type="button"
      onClick={cycleTheme}
      data-ocid="theme.toggle"
      title={`Switch to ${nextTheme.label}`}
      className="theme-toggle-btn"
      aria-label={`Current theme: ${currentTheme.label}. Click to switch to ${nextTheme.label}`}
    >
      <motion.div
        key={theme}
        initial={{ scale: 0.5, opacity: 0, rotate: -30 }}
        animate={{ scale: 1, opacity: 1, rotate: 0 }}
        transition={{ duration: 0.2 }}
      >
        <Icon
          className={`h-4 w-4 ${
            theme === "light" ? "text-amber-500" : "text-blue-300"
          }`}
        />
      </motion.div>
      <span className="sr-only">{currentTheme.label}</span>
    </button>
  );
}

// ── Navbar ─────────────────────────────────────────────────────────────
function Navbar({
  companyTagline: _companyTagline,
  onNavigateProducts,
  theme,
  cycleTheme,
  currentPage,
  onNavigateHome,
}: {
  companyTagline?: string;
  onNavigateProducts: () => void;
  onNavigateHome: () => void;
  theme: Theme;
  cycleTheme: () => void;
  currentPage: "home" | "products";
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 60);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollTo = (id: string) => {
    if (currentPage !== "home") {
      onNavigateHome();
      setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
      }, 400);
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    }
    setMobileOpen(false);
  };

  const isLight = theme === "light";

  const navBg = scrolled
    ? isLight
      ? "bg-white/95 backdrop-blur-md border-b border-border shadow-sm"
      : "bg-[oklch(var(--background)/0.95)] backdrop-blur-md border-b border-border"
    : "bg-transparent";

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${navBg}`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 lg:h-20">
          {/* Logo */}
          <button
            type="button"
            onClick={() => onNavigateHome()}
            className="flex items-center gap-3"
          >
            <img
              src="/assets/generated/sr-logo-transparent.dim_300x100.png"
              alt="SR Enterprises"
              className="h-10 w-auto object-contain"
            />
          </button>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-1">
            <button
              type="button"
              onClick={() => onNavigateHome()}
              data-ocid="nav.home.link"
              className={`px-4 py-2 text-sm font-medium transition-colors duration-200 tracking-wide ${
                currentPage === "home"
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-accent"
              }`}
            >
              Home
            </button>
            <button
              type="button"
              onClick={onNavigateProducts}
              data-ocid="nav.products.link"
              className={`px-4 py-2 text-sm font-medium transition-colors duration-200 tracking-wide ${
                currentPage === "products"
                  ? "text-foreground"
                  : "text-muted-foreground hover:text-accent"
              }`}
            >
              Products
            </button>
            {["about", "why-us", "contact"].map((id) => (
              <button
                key={id}
                type="button"
                onClick={() => scrollTo(id)}
                data-ocid={`nav.${id}.link`}
                className="px-4 py-2 text-sm font-medium text-muted-foreground hover:text-accent transition-colors duration-200 tracking-wide capitalize"
              >
                {id === "why-us"
                  ? "Why Us"
                  : id.charAt(0).toUpperCase() + id.slice(1)}
              </button>
            ))}

            {/* Theme toggle */}
            <div className="ml-2">
              <ThemeToggle theme={theme} cycleTheme={cycleTheme} />
            </div>

            <Button
              onClick={() => scrollTo("contact")}
              data-ocid="nav.contact.primary_button"
              className="ml-2 bg-primary hover:bg-primary/90 text-primary-foreground border-0 font-semibold tracking-wide transition-all duration-200"
            >
              Get Quote <ChevronRight className="ml-1 h-4 w-4" />
            </Button>
          </nav>

          {/* Mobile: theme + menu */}
          <div className="flex items-center gap-2 lg:hidden">
            <ThemeToggle theme={theme} cycleTheme={cycleTheme} />
            <button
              type="button"
              className="p-2 text-muted-foreground hover:text-foreground transition-colors"
              onClick={() => setMobileOpen(!mobileOpen)}
              aria-label="Toggle menu"
            >
              {mobileOpen ? <X size={22} /> : <Menu size={22} />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Nav */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="lg:hidden bg-background/98 backdrop-blur-md border-t border-border"
          >
            <div className="px-4 py-4 space-y-1">
              <button
                type="button"
                onClick={() => {
                  onNavigateHome();
                  setMobileOpen(false);
                }}
                data-ocid="nav.mobile.home.link"
                className="block w-full text-left px-4 py-3 text-sm font-medium text-muted-foreground hover:text-accent hover:bg-muted rounded transition-colors"
              >
                Home
              </button>
              <button
                type="button"
                onClick={() => {
                  onNavigateProducts();
                  setMobileOpen(false);
                }}
                data-ocid="nav.mobile.products.link"
                className="block w-full text-left px-4 py-3 text-sm font-medium text-muted-foreground hover:text-accent hover:bg-muted rounded transition-colors"
              >
                Products
              </button>
              {["about", "why-us", "contact"].map((id) => (
                <button
                  key={id}
                  type="button"
                  onClick={() => scrollTo(id)}
                  data-ocid={`nav.mobile.${id}.link`}
                  className="block w-full text-left px-4 py-3 text-sm font-medium text-muted-foreground hover:text-accent hover:bg-muted rounded transition-colors capitalize"
                >
                  {id === "why-us"
                    ? "Why Us"
                    : id.charAt(0).toUpperCase() + id.slice(1)}
                </button>
              ))}
              <div className="pt-2">
                <Button
                  onClick={() => scrollTo("contact")}
                  className="w-full bg-primary hover:bg-primary/90 text-primary-foreground border-0"
                >
                  Get Quote
                </Button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

// ── Product Skeleton ───────────────────────────────────────────────────
function ProductSkeleton() {
  return (
    <div className="rounded overflow-hidden border border-border">
      <div className="h-52 skeleton-shimmer" />
      <div className="p-5 space-y-3">
        <div className="h-4 bg-muted rounded w-1/3 skeleton-shimmer" />
        <div className="h-5 bg-muted rounded w-2/3 skeleton-shimmer" />
        <div className="h-4 bg-muted rounded w-full skeleton-shimmer" />
        <div className="h-4 bg-muted rounded w-5/6 skeleton-shimmer" />
        <div className="h-9 bg-muted rounded w-full mt-2 skeleton-shimmer" />
      </div>
    </div>
  );
}

// ── Hero Section ───────────────────────────────────────────────────────
function HeroSection({
  tagline,
  onNavigateProducts,
}: {
  tagline?: string;
  onNavigateProducts: () => void;
}) {
  const scrollToContact = () => {
    document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <section
      id="home"
      className="relative w-full overflow-hidden"
      style={{ height: "100vh", minHeight: "600px" }}
    >
      {/* 3D Canvas */}
      <div className="absolute inset-0 bg-[var(--hero-bg)]">
        <Suspense
          fallback={
            <div className="w-full h-full flex items-center justify-center">
              <div className="text-center">
                <div className="w-12 h-12 border-2 border-primary border-t-transparent rounded-full animate-spin mx-auto mb-4" />
                <p className="text-muted-foreground text-sm font-medium">
                  Loading 3D Scene...
                </p>
              </div>
            </div>
          }
        >
          <HeroScene />
        </Suspense>
      </div>

      {/* Gradient overlay */}
      <div className="absolute inset-0 bg-gradient-to-t from-[oklch(var(--background))] via-[oklch(var(--background)/0.3)] to-transparent pointer-events-none" />
      <div className="absolute inset-0 bg-gradient-to-r from-[oklch(var(--background)/0.7)] via-transparent to-[oklch(var(--background)/0.4)] pointer-events-none" />

      {/* Hero Content */}
      <div className="relative z-10 h-full flex flex-col justify-center px-4 sm:px-8 lg:px-16 max-w-7xl mx-auto">
        <motion.div
          initial="hidden"
          animate="visible"
          variants={staggerContainer}
          className="max-w-3xl"
        >
          <motion.div variants={fadeUp} className="mb-4">
            <span className="section-label inline-flex items-center gap-2">
              <span className="w-8 h-px bg-accent" />
              Est. Since 2009 · Pan-India Manufacturing
            </span>
          </motion.div>

          <motion.h1
            variants={fadeUp}
            className="font-display font-black leading-[0.9] mb-6"
            style={{ fontSize: "clamp(3rem, 8vw, 6rem)" }}
          >
            <span className="block text-foreground">SR</span>
            <span className="block text-gradient-steel">ENTERPRISES</span>
          </motion.h1>

          <motion.p
            variants={fadeUp}
            className="text-lg sm:text-xl text-muted-foreground mb-3 font-medium max-w-xl leading-relaxed"
          >
            {tagline || "Precision-Built MS Steel Structures for Every Need"}
          </motion.p>

          <motion.p
            variants={fadeUp}
            className="text-sm text-muted-foreground mb-10 max-w-lg opacity-80"
          >
            From portable cabins to large-scale prefabricated structures —
            engineered with heavy-duty mild steel for performance, durability,
            and precision.
          </motion.p>

          <motion.div variants={fadeUp} className="flex flex-wrap gap-4">
            <Button
              onClick={onNavigateProducts}
              data-ocid="hero.primary_button"
              size="lg"
              className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold tracking-wide px-8 py-6 text-base transition-all duration-300 border-0"
            >
              Explore All Products
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            <Button
              onClick={scrollToContact}
              data-ocid="hero.secondary_button"
              variant="outline"
              size="lg"
              className="border-accent text-accent hover:bg-accent/10 font-semibold tracking-wide px-8 py-6 text-base"
            >
              Get Free Quote
            </Button>
          </motion.div>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.5 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
        >
          <span className="text-xs text-muted-foreground tracking-widest uppercase opacity-60">
            Scroll
          </span>
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{
              repeat: Number.POSITIVE_INFINITY,
              duration: 1.5,
              ease: "easeInOut",
            }}
            className="w-0.5 h-8 bg-gradient-to-b from-accent to-transparent"
          />
        </motion.div>
      </div>
    </section>
  );
}

// ── Products Section ───────────────────────────────────────────────────
function ProductsSection({
  products,
  isLoading,
  onViewAll,
}: {
  products: Array<{ name: string; description: string; category: string }>;
  isLoading: boolean;
  onViewAll: () => void;
}) {
  const scrollToContact = () => {
    document.getElementById("contact")?.scrollIntoView({ behavior: "smooth" });
  };

  const displayProducts = products.length > 0 ? products : FALLBACK_PRODUCTS;

  return (
    <section
      id="products"
      className="relative py-20 lg:py-32 bg-background grid-bg"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          variants={staggerContainer}
          className="mb-16"
        >
          <motion.div variants={fadeUp} className="mb-3">
            <span className="section-label">Our Products</span>
          </motion.div>
          <motion.h2
            variants={fadeUp}
            className="font-display text-4xl sm:text-5xl font-black text-foreground mb-4"
          >
            Steel Solutions Built to{" "}
            <span className="text-gradient-accent">Last</span>
          </motion.h2>
          <motion.p
            variants={fadeUp}
            className="text-muted-foreground max-w-2xl text-lg"
          >
            Every structure manufactured with premium IS 2062 grade mild steel,
            precision-welded for strength and longevity.
          </motion.p>
        </motion.div>

        {/* Loading skeletons */}
        {isLoading ? (
          <div
            data-ocid="home.products.loading_state"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {Array.from({ length: 6 }).map((_, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: skeleton placeholders
              <ProductSkeleton key={i} />
            ))}
          </div>
        ) : (
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-60px" }}
            variants={staggerContainer}
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {displayProducts.slice(0, 6).map((product, index) => (
              <motion.div
                key={product.name}
                custom={index}
                variants={cardSpringVariants}
                data-ocid={`products.card.${index + 1}`}
              >
                <TiltCard className="group bg-card border border-border rounded overflow-hidden h-full flex flex-col">
                  {/* Product image */}
                  <div className="relative h-52 overflow-hidden bg-muted">
                    <img
                      src={
                        productImages[product.name] ||
                        "/assets/generated/prefab-structure.dim_800x600.jpg"
                      }
                      alt={product.name}
                      className="w-full h-full object-cover"
                      style={{ transition: "transform 0.5s ease" }}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.transform = "scale(1.05)";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.transform = "scale(1)";
                      }}
                      loading="lazy"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-card/80 to-transparent" />
                    <Badge className="absolute top-3 left-3 bg-primary/90 text-primary-foreground border-0 text-xs font-semibold">
                      {product.category}
                    </Badge>
                  </div>

                  {/* Card content */}
                  <div className="p-5 flex flex-col flex-1">
                    <h3 className="font-display font-bold text-lg text-foreground mb-2 group-hover:text-accent transition-colors">
                      {product.name}
                    </h3>
                    <p className="text-muted-foreground text-sm leading-relaxed mb-4 line-clamp-2 flex-1">
                      {product.description}
                    </p>
                    <Button
                      onClick={scrollToContact}
                      data-ocid={`products.button.${index + 1}`}
                      variant="outline"
                      size="sm"
                      className="w-full border-border text-accent hover:bg-accent/10 hover:border-accent font-medium transition-all"
                    >
                      Get Quote <ChevronRight className="ml-1 h-4 w-4" />
                    </Button>
                  </div>
                </TiltCard>
              </motion.div>
            ))}
          </motion.div>
        )}

        {/* View All CTA */}
        {!isLoading && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.4, duration: 0.5 }}
            className="mt-12 text-center"
          >
            <Button
              onClick={onViewAll}
              data-ocid="home.view_all_products.button"
              size="lg"
              variant="outline"
              className="border-primary text-primary hover:bg-primary/10 font-semibold px-8 gap-2"
            >
              View All Products
              <ArrowRight className="h-5 w-5" />
            </Button>
          </motion.div>
        )}
      </div>
    </section>
  );
}

// ── Animated stat item ─────────────────────────────────────────────────
function StatItem({
  value,
  label,
  inView,
}: {
  value: string;
  label: string;
  inView: boolean;
}) {
  const numericMatch = value.match(/^(\d+)(\+?)$/);
  const isNumeric = !!numericMatch;
  const targetNum = isNumeric ? Number.parseInt(numericMatch![1], 10) : 0;
  const suffix = isNumeric ? numericMatch![2] : "";
  const count = useCountUp(targetNum, 1500, inView && isNumeric);

  return (
    <motion.div
      variants={fadeUp}
      className="bg-card border border-border p-4 rounded"
    >
      <p className="stat-number text-2xl font-black text-accent mb-1">
        {isNumeric ? `${count}${suffix}` : value}
      </p>
      <p className="text-sm text-muted-foreground font-medium">{label}</p>
    </motion.div>
  );
}

// ── About Section ──────────────────────────────────────────────────────
function AboutSection({
  about,
  companyName,
}: {
  about?: string;
  companyName?: string;
}) {
  const [inView, setInView] = useState(false);

  const stats = [
    { value: "500+", label: "Projects Delivered" },
    { value: "15+", label: "Years Experience" },
    { value: "Pan-India", label: "Delivery Network" },
    { value: "ISO Grade", label: "Steel Quality" },
  ];

  return (
    <section
      id="about"
      className="relative py-20 lg:py-32 overflow-hidden"
      style={{ background: "oklch(var(--section-alt, var(--background)))" }}
    >
      {/* Background texture */}
      <div className="absolute inset-0 grid-bg-fine opacity-30 pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
          {/* Text content */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            onViewportEnter={() => setInView(true)}
            viewport={{ once: true, margin: "-80px" }}
            variants={staggerContainer}
          >
            <motion.div variants={fadeUp} className="mb-3">
              <span className="section-label">About Us</span>
            </motion.div>
            <motion.h2
              variants={fadeUp}
              className="font-display text-4xl sm:text-5xl font-black text-foreground mb-6"
            >
              {companyName || "SR Enterprises"}
              <span className="block text-gradient-steel text-2xl sm:text-3xl font-semibold mt-1">
                Building Tomorrow's Infrastructure
              </span>
            </motion.h2>
            <motion.p
              variants={fadeUp}
              className="text-muted-foreground text-base leading-relaxed mb-8"
            >
              {about ||
                "SR Enterprises is a leading manufacturer of high-quality mild steel modular structures based in India. We specialize in designing and fabricating customized containers, cabins, and prefabricated structures for industrial, commercial, and residential applications. Our commitment to quality, timely delivery, and customer satisfaction has made us a trusted name across the industry."}
            </motion.p>

            {/* Stats grid */}
            <motion.div
              variants={staggerContainer}
              className="grid grid-cols-2 gap-4"
            >
              {stats.map((stat) => (
                <StatItem
                  key={stat.label}
                  value={stat.value}
                  label={stat.label}
                  inView={inView}
                />
              ))}
            </motion.div>
          </motion.div>

          {/* 3D Scene */}
          <motion.div
            initial={{ opacity: 0, x: 40 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
            className="h-[380px] lg:h-[480px] rounded border border-border overflow-hidden relative"
          >
            <div className="absolute inset-0 bg-background">
              <Suspense
                fallback={
                  <div className="w-full h-full flex items-center justify-center">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                }
              >
                <AboutScene />
              </Suspense>
            </div>
            {/* Corner decorations */}
            <div className="absolute top-3 left-3 w-5 h-5 border-t-2 border-l-2 border-accent pointer-events-none" />
            <div className="absolute top-3 right-3 w-5 h-5 border-t-2 border-r-2 border-accent pointer-events-none" />
            <div className="absolute bottom-3 left-3 w-5 h-5 border-b-2 border-l-2 border-accent pointer-events-none" />
            <div className="absolute bottom-3 right-3 w-5 h-5 border-b-2 border-r-2 border-accent pointer-events-none" />

            <div className="absolute bottom-4 left-0 right-0 text-center">
              <span className="section-label text-[0.65rem]">
                Precision-Engineered MS Steel
              </span>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

// ── Why Choose Us Section ──────────────────────────────────────────────
function WhyUsSection() {
  const features = [
    {
      icon: Shield,
      title: "Heavy-Duty MS Steel",
      description:
        "Fabricated from IS 2062 grade mild steel, our structures withstand extreme loads, harsh weather, and heavy operational demands without compromise.",
    },
    {
      icon: Wind,
      title: "Weather & Corrosion Resistant",
      description:
        "Multi-layer primer and finish coating with anti-rust treatment ensures longevity in coastal, desert, and high-humidity environments.",
    },
    {
      icon: Ruler,
      title: "Custom Sizes Available",
      description:
        "Every structure is built to your exact specifications. We handle custom layouts, dimensions, and interior configurations for any requirement.",
    },
    {
      icon: Zap,
      title: "Fast Delivery & Installation",
      description:
        "Streamlined manufacturing with modular assembly enables rapid on-site installation. Most structures ready within 7–15 working days.",
    },
  ];

  return (
    <section id="why-us" className="relative py-20 lg:py-32 bg-background">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          variants={staggerContainer}
          className="mb-16"
        >
          <motion.div variants={fadeUp} className="mb-3">
            <span className="section-label">Why Choose SR</span>
          </motion.div>
          <motion.h2
            variants={fadeUp}
            className="font-display text-4xl sm:text-5xl font-black text-foreground mb-4"
          >
            Built Different.{" "}
            <span className="text-gradient-steel">Built Better.</span>
          </motion.h2>
          <motion.p
            variants={fadeUp}
            className="text-muted-foreground max-w-2xl text-lg"
          >
            Our commitment to quality engineering and customer-first approach
            sets us apart from the competition.
          </motion.p>
        </motion.div>

        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-60px" }}
          variants={staggerContainer}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {features.map((feature, index) => (
            <motion.div
              key={feature.title}
              custom={index}
              variants={cardSpringVariants}
              data-ocid={`features.card.${index + 1}`}
              className="group p-6 bg-card border border-border rounded relative overflow-hidden"
              whileHover={{ y: -4, transition: { duration: 0.2 } }}
            >
              {/* Accent line top */}
              <div className="absolute top-0 left-0 right-0 h-0.5 bg-gradient-to-r from-primary to-accent transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300" />

              <div className="w-12 h-12 rounded bg-primary/15 border border-primary/30 flex items-center justify-center mb-5 group-hover:bg-primary/25 transition-colors">
                <feature.icon className="h-6 w-6 text-accent" />
              </div>

              <h3 className="font-display font-bold text-lg text-foreground mb-3 group-hover:text-accent transition-colors">
                {feature.title}
              </h3>
              <p className="text-muted-foreground text-sm leading-relaxed">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

// ── Contact Section ────────────────────────────────────────────────────
function ContactSection({
  companyInfo,
  products,
}: {
  companyInfo?: { address: string; phone: string };
  products: Array<{ name: string }>;
}) {
  const submitInquiry = useSubmitInquiry();
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    productInterest: "",
    message: "",
  });

  const productNames =
    products.length > 0
      ? products.map((p) => p.name)
      : FALLBACK_PRODUCTS.map((p) => p.name);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.productInterest) {
      toast.error("Please fill in all required fields.");
      return;
    }
    try {
      await submitInquiry.mutateAsync(form);
      toast.success("Inquiry submitted! We'll contact you shortly.");
      setForm({
        name: "",
        email: "",
        phone: "",
        productInterest: "",
        message: "",
      });
    } catch {
      toast.error("Submission failed. Please try again or call us directly.");
    }
  };

  const address =
    companyInfo?.address || "Shop no 17, Sector 94, Gurugram, Haryana 122505";
  const phone = companyInfo?.phone || "+91 9990968389";

  return (
    <section
      id="contact"
      className="relative py-20 lg:py-32 bg-background grid-bg"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          variants={staggerContainer}
          className="mb-16"
        >
          <motion.div variants={fadeUp} className="mb-3">
            <span className="section-label">Contact Us</span>
          </motion.div>
          <motion.h2
            variants={fadeUp}
            className="font-display text-4xl sm:text-5xl font-black text-foreground mb-4"
          >
            Get a Free{" "}
            <span className="text-gradient-accent">Custom Quote</span>
          </motion.h2>
          <motion.p
            variants={fadeUp}
            className="text-muted-foreground max-w-2xl text-lg"
          >
            Tell us about your project and we'll provide a detailed quote within
            24 hours.
          </motion.p>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-12">
          {/* Contact Info */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-80px" }}
            variants={staggerContainer}
            className="lg:col-span-2 space-y-6"
          >
            {[
              {
                icon: MapPin,
                label: "Our Location",
                value: address,
              },
              {
                icon: Phone,
                label: "Phone",
                value: phone,
              },
              {
                icon: Mail,
                label: "Email",
                value: "info@srenterprises.cc",
              },
            ].map((item) => (
              <motion.div
                key={item.label}
                variants={fadeUp}
                className="flex gap-4 p-4 bg-card border border-border rounded"
              >
                <div className="w-10 h-10 rounded bg-primary/15 border border-primary/30 flex items-center justify-center flex-shrink-0">
                  <item.icon className="h-5 w-5 text-accent" />
                </div>
                <div>
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-0.5">
                    {item.label}
                  </p>
                  <p className="text-foreground text-sm font-medium">
                    {item.value}
                  </p>
                </div>
              </motion.div>
            ))}

            {/* Business hours */}
            <motion.div
              variants={fadeUp}
              className="p-4 bg-primary/8 border border-primary/25 rounded"
            >
              <p className="text-xs font-semibold text-accent uppercase tracking-wider mb-2">
                Business Hours
              </p>
              <p className="text-sm text-foreground">
                Mon – Sat: 9:00 AM – 7:00 PM
              </p>
              <p className="text-sm text-muted-foreground">Sunday: Closed</p>
            </motion.div>
          </motion.div>

          {/* Inquiry Form */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-80px" }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-3"
          >
            <form
              onSubmit={handleSubmit}
              className="bg-card border border-border rounded p-6 lg:p-8 space-y-5"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <Label
                    htmlFor="name"
                    className="text-xs font-semibold uppercase tracking-wider text-muted-foreground"
                  >
                    Name *
                  </Label>
                  <Input
                    id="name"
                    data-ocid="contact.input"
                    value={form.name}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, name: e.target.value }))
                    }
                    placeholder="Your full name"
                    required
                    className="bg-background border-border text-foreground placeholder:text-muted-foreground focus:border-primary transition-colors"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label
                    htmlFor="email"
                    className="text-xs font-semibold uppercase tracking-wider text-muted-foreground"
                  >
                    Email *
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    data-ocid="contact.email_input"
                    value={form.email}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, email: e.target.value }))
                    }
                    placeholder="your@email.com"
                    required
                    className="bg-background border-border text-foreground placeholder:text-muted-foreground focus:border-primary transition-colors"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                <div className="space-y-1.5">
                  <Label
                    htmlFor="phone"
                    className="text-xs font-semibold uppercase tracking-wider text-muted-foreground"
                  >
                    Phone
                  </Label>
                  <Input
                    id="phone"
                    type="tel"
                    data-ocid="contact.phone_input"
                    value={form.phone}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, phone: e.target.value }))
                    }
                    placeholder="+91 XXXXX XXXXX"
                    className="bg-background border-border text-foreground placeholder:text-muted-foreground focus:border-primary transition-colors"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label
                    htmlFor="product"
                    className="text-xs font-semibold uppercase tracking-wider text-muted-foreground"
                  >
                    Product Interest *
                  </Label>
                  <Select
                    value={form.productInterest}
                    onValueChange={(v) =>
                      setForm((p) => ({ ...p, productInterest: v }))
                    }
                    required
                  >
                    <SelectTrigger
                      id="product"
                      data-ocid="contact.select"
                      className="bg-background border-border text-foreground focus:border-primary"
                    >
                      <SelectValue placeholder="Select product" />
                    </SelectTrigger>
                    <SelectContent className="bg-card border-border">
                      {productNames.map((name) => (
                        <SelectItem
                          key={name}
                          value={name}
                          className="text-foreground hover:bg-muted"
                        >
                          {name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-1.5">
                <Label
                  htmlFor="message"
                  className="text-xs font-semibold uppercase tracking-wider text-muted-foreground"
                >
                  Message
                </Label>
                <Textarea
                  id="message"
                  data-ocid="contact.textarea"
                  value={form.message}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, message: e.target.value }))
                  }
                  placeholder="Describe your requirements, quantity, site location, timeline..."
                  rows={4}
                  className="bg-background border-border text-foreground placeholder:text-muted-foreground focus:border-primary resize-none transition-colors"
                />
              </div>

              {/* Status states */}
              <AnimatePresence mode="wait">
                {submitInquiry.isPending && (
                  <motion.div
                    key="loading"
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    data-ocid="contact.loading_state"
                    className="flex items-center gap-2 text-sm text-accent"
                  >
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Submitting your inquiry...
                  </motion.div>
                )}
                {submitInquiry.isSuccess && (
                  <motion.div
                    key="success"
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    data-ocid="contact.success_state"
                    className="flex items-center gap-2 text-sm text-green-600 bg-green-50 dark:text-green-400 dark:bg-green-400/10 border border-green-200 dark:border-green-400/30 rounded px-3 py-2"
                  >
                    <CheckCircle2 className="h-4 w-4" />
                    Inquiry submitted successfully! We'll reach out within 24
                    hours.
                  </motion.div>
                )}
                {submitInquiry.isError && (
                  <motion.div
                    key="error"
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -8 }}
                    data-ocid="contact.error_state"
                    className="flex items-center gap-2 text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-400/10 border border-red-200 dark:border-red-400/30 rounded px-3 py-2"
                  >
                    Submission failed. Please try again or contact us directly.
                  </motion.div>
                )}
              </AnimatePresence>

              <Button
                type="submit"
                data-ocid="contact.submit_button"
                disabled={submitInquiry.isPending}
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-semibold py-5 text-base tracking-wide transition-all duration-300 border-0"
              >
                {submitInquiry.isPending ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    Send Inquiry
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </>
                )}
              </Button>
            </form>
          </motion.div>
        </div>
      </div>
    </section>
  );
}

// ── Footer ─────────────────────────────────────────────────────────────
function Footer({
  tagline,
  address,
  phone,
  onNavigateProducts,
}: {
  tagline?: string;
  address?: string;
  phone?: string;
  onNavigateProducts: () => void;
}) {
  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  };

  const currentYear = new Date().getFullYear();
  const hostname = window.location.hostname;

  const displayAddress =
    address || "Shop no 17, Sector 94, Gurugram, Haryana 122505";
  const displayPhone = phone || "+91 9990968389";

  return (
    <footer
      className="border-t"
      style={{
        background: "var(--footer-bg, oklch(0.07 0.01 240))",
        borderColor: "var(--footer-border, oklch(0.16 0.02 235))",
      }}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 lg:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand column */}
          <div className="lg:col-span-2">
            <img
              src="/assets/generated/sr-logo-transparent.dim_300x100.png"
              alt="SR Enterprises"
              className="h-10 w-auto object-contain mb-4"
            />
            <p className="text-muted-foreground text-sm leading-relaxed mb-5 max-w-xs">
              {tagline || "Precision-Built MS Steel Structures for Every Need"}
            </p>
            <p className="text-xs text-muted-foreground opacity-70">
              Trusted manufacturer of MS containers, cabins, and prefabricated
              structures across India.
            </p>
          </div>

          {/* Quick Links */}
          <div>
            <p className="text-xs font-semibold text-accent uppercase tracking-wider mb-4">
              Quick Links
            </p>
            <nav className="space-y-2.5">
              {[
                { label: "Home", id: "home", action: () => scrollTo("home") },
                {
                  label: "Products",
                  id: "products",
                  action: onNavigateProducts,
                },
                {
                  label: "About Us",
                  id: "about",
                  action: () => scrollTo("about"),
                },
                {
                  label: "Why Choose Us",
                  id: "why-us",
                  action: () => scrollTo("why-us"),
                },
                {
                  label: "Get Quote",
                  id: "contact",
                  action: () => scrollTo("contact"),
                },
              ].map((link) => (
                <button
                  key={link.id}
                  type="button"
                  onClick={link.action}
                  data-ocid={`footer.${link.id}.link`}
                  className="block text-sm text-muted-foreground hover:text-accent transition-colors"
                >
                  {link.label}
                </button>
              ))}
            </nav>
          </div>

          {/* Contact */}
          <div>
            <p className="text-xs font-semibold text-accent uppercase tracking-wider mb-4">
              Contact Info
            </p>
            <div className="space-y-3">
              <div className="flex gap-2 items-start">
                <MapPin className="h-4 w-4 text-primary mt-0.5 flex-shrink-0" />
                <p className="text-sm text-muted-foreground">
                  {displayAddress}
                </p>
              </div>
              <div className="flex gap-2 items-center">
                <Phone className="h-4 w-4 text-primary flex-shrink-0" />
                <p className="text-sm text-muted-foreground">{displayPhone}</p>
              </div>
              <div className="flex gap-2 items-center">
                <Mail className="h-4 w-4 text-primary flex-shrink-0" />
                <p className="text-sm text-muted-foreground">
                  info@srenterprises.cc
                </p>
              </div>
            </div>
          </div>
        </div>

        <div
          className="mt-12 pt-6 border-t flex flex-col sm:flex-row justify-between items-center gap-4"
          style={{
            borderColor: "var(--footer-border, oklch(0.16 0.02 235))",
          }}
        >
          <p className="text-xs text-muted-foreground">
            © {currentYear} SR Enterprises. All rights reserved.
          </p>
          <p className="text-xs text-muted-foreground">
            Built with ❤️ using{" "}
            <a
              href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(hostname)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-accent hover:underline"
            >
              caffeine.ai
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}

// ── App Initializer ────────────────────────────────────────────────────
function AppInitializer({ children }: { children: React.ReactNode }) {
  const initProducts = useInitializeProducts();
  const hasInitialized = useRef(false);
  const mutate = initProducts.mutate;

  useEffect(() => {
    if (!hasInitialized.current) {
      hasInitialized.current = true;
      mutate();
    }
  }, [mutate]);

  return <>{children}</>;
}

// ── Page transition variants ───────────────────────────────────────────
const pageVariants: Variants = {
  enterFromRight: {
    opacity: 0,
    x: "6%",
    transition: { duration: 0 },
  },
  enterFromLeft: {
    opacity: 0,
    x: "-6%",
    transition: { duration: 0 },
  },
  center: {
    opacity: 1,
    x: 0,
    transition: {
      type: "spring",
      stiffness: 120,
      damping: 20,
    },
  },
  exitToLeft: {
    opacity: 0,
    x: "-6%",
    transition: { duration: 0.25, ease: "easeIn" },
  },
  exitToRight: {
    opacity: 0,
    x: "6%",
    transition: { duration: 0.25, ease: "easeIn" },
  },
};

// ── Main App ───────────────────────────────────────────────────────────
export default function App() {
  const { data: products = [], isLoading: productsLoading } =
    useGetAllProducts();
  const { data: companyInfo } = useGetCompanyInfo();
  const { theme, cycleTheme } = useTheme();

  const [page, setPage] = useState<"home" | "products">("home");
  const prevPage = useRef<"home" | "products">("home");

  const navigateToProducts = () => {
    prevPage.current = page;
    setPage("products");
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  const navigateToHome = () => {
    prevPage.current = page;
    setPage("home");
    window.scrollTo({ top: 0, behavior: "instant" });
  };

  const navigateToContact = () => {
    navigateToHome();
    setTimeout(() => {
      document
        .getElementById("contact")
        ?.scrollIntoView({ behavior: "smooth" });
    }, 400);
  };

  const toastTheme = theme === "light" ? "light" : "dark";

  return (
    <AppInitializer>
      <div className="min-h-screen bg-background text-foreground overflow-x-hidden">
        <Toaster
          theme={toastTheme}
          toastOptions={{
            style: {
              background: "oklch(var(--card))",
              border: "1px solid oklch(var(--border))",
              color: "oklch(var(--foreground))",
            },
          }}
        />

        {/* Sticky navbar — always visible */}
        <Navbar
          companyTagline={companyInfo?.tagline}
          onNavigateProducts={navigateToProducts}
          onNavigateHome={navigateToHome}
          theme={theme}
          cycleTheme={cycleTheme}
          currentPage={page}
        />

        {/* Page transitions */}
        <AnimatePresence mode="wait" initial={false}>
          {page === "home" && (
            <motion.div
              key="home"
              initial={
                prevPage.current === "products"
                  ? "enterFromLeft"
                  : "enterFromRight"
              }
              animate="center"
              exit="exitToLeft"
              variants={pageVariants}
            >
              <main>
                <HeroSection
                  tagline={companyInfo?.tagline}
                  onNavigateProducts={navigateToProducts}
                />
                <ProductsSection
                  products={products}
                  isLoading={productsLoading}
                  onViewAll={navigateToProducts}
                />
                <AboutSection
                  about={companyInfo?.about}
                  companyName="SR Enterprises"
                />
                <WhyUsSection />
                <ContactSection companyInfo={companyInfo} products={products} />
              </main>
              <Footer
                tagline={companyInfo?.tagline}
                address={companyInfo?.address}
                phone={companyInfo?.phone}
                onNavigateProducts={navigateToProducts}
              />
            </motion.div>
          )}

          {page === "products" && (
            <motion.div
              key="products"
              initial="enterFromRight"
              animate="center"
              exit="exitToRight"
              variants={pageVariants}
              style={{ paddingTop: "0" }}
            >
              <div className="pt-16 lg:pt-20">
                <ProductsPage
                  onBack={navigateToHome}
                  onGoToContact={navigateToContact}
                />
              </div>
              <Footer
                tagline={companyInfo?.tagline}
                address={companyInfo?.address}
                phone={companyInfo?.phone}
                onNavigateProducts={navigateToProducts}
              />
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </AppInitializer>
  );
}
