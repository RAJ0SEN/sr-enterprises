import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { ArrowLeft, ChevronRight, Loader2, X } from "lucide-react";
import { AnimatePresence, type Variants, motion } from "motion/react";
import { useCallback, useRef, useState } from "react";
import { useGetAllProducts } from "../hooks/useQueries";

// ── Product image map ─────────────────────────────────────────────────
const productImages: Record<string, string> = {
  "Office/Home Container": "/assets/generated/container-office.dim_800x600.jpg",
  "Porta Cabin": "/assets/generated/porta-cabin.dim_800x600.jpg",
  "Security Cabin": "/assets/generated/security-cabin.dim_800x600.jpg",
  "Toilet Cabin": "/assets/generated/toilet-cabin.dim_800x600.jpg",
  "Bunk House": "/assets/generated/bunk-house.dim_800x600.jpg",
  "Prefabricated Structure":
    "/assets/generated/prefab-structure.dim_800x600.jpg",
};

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

// ── Filter categories ─────────────────────────────────────────────────
const FILTERS = [
  { label: "All", value: "all" },
  { label: "Container", value: "Container" },
  { label: "Cabin", value: "Cabin" },
  { label: "Sanitation", value: "Sanitation" },
  { label: "Accommodation", value: "Accommodation" },
  { label: "Industrial", value: "Industrial" },
];

// ── Animation variants ────────────────────────────────────────────────
const cardVariants: Variants = {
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
  exit: {
    opacity: 0,
    y: -20,
    scale: 0.95,
    transition: { duration: 0.2 },
  },
};

const headerVariants: Variants = {
  hidden: { opacity: 0, y: -20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.5, ease: "easeOut" } },
};

// ── Skeleton card ─────────────────────────────────────────────────────
function ProductSkeleton() {
  return (
    <div
      className="rounded overflow-hidden border border-border animate-pulse"
      data-ocid="products_page.loading_state"
    >
      <div className="h-52 skeleton-shimmer" />
      <div className="p-5 space-y-3">
        <div className="h-4 bg-muted rounded w-1/3" />
        <div className="h-5 bg-muted rounded w-2/3" />
        <div className="h-4 bg-muted rounded w-full" />
        <div className="h-4 bg-muted rounded w-5/6" />
        <div className="h-9 bg-muted rounded w-full mt-2" />
      </div>
    </div>
  );
}

// ── 3D Tilt card wrapper ──────────────────────────────────────────────
interface TiltCardProps {
  children: React.ReactNode;
  className?: string;
  "data-ocid"?: string;
}

function TiltCard({ children, className, ...props }: TiltCardProps) {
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

// ── Product detail modal ──────────────────────────────────────────────
interface Product {
  name: string;
  description: string;
  category: string;
}

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
  onGetQuote: () => void;
}

function ProductModal({ product, onClose, onGetQuote }: ProductModalProps) {
  if (!product) return null;

  const specs = [
    { label: "Category", value: product.category },
    { label: "Material", value: "IS 2062 Grade Mild Steel" },
    { label: "Customization", value: "Fully Customizable" },
    { label: "Delivery", value: "7–15 Working Days" },
    { label: "Warranty", value: "1 Year Structural Warranty" },
    { label: "Installation", value: "Pan-India Available" },
  ];

  return (
    <Dialog open={!!product} onOpenChange={onClose}>
      <DialogContent
        data-ocid="products_page.modal.dialog"
        className="max-w-2xl bg-card border-border p-0 overflow-hidden max-h-[90vh] overflow-y-auto"
      >
        {/* Image */}
        <div className="relative h-64 overflow-hidden">
          <img
            src={
              productImages[product.name] ||
              "/assets/generated/prefab-structure.dim_800x600.jpg"
            }
            alt={product.name}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-card via-card/30 to-transparent" />
          <Badge className="absolute top-4 left-4 bg-primary/90 text-primary-foreground border-0 font-semibold">
            {product.category}
          </Badge>
          <button
            type="button"
            onClick={onClose}
            data-ocid="products_page.modal.close_button"
            className="absolute top-4 right-4 w-8 h-8 rounded-full bg-background/80 backdrop-blur-sm border border-border flex items-center justify-center hover:bg-background transition-colors"
          >
            <X className="h-4 w-4 text-foreground" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6">
          <DialogHeader className="mb-4">
            <DialogTitle className="font-display text-2xl font-black text-foreground">
              {product.name}
            </DialogTitle>
            <DialogDescription className="text-muted-foreground text-base leading-relaxed mt-2">
              {product.description}
            </DialogDescription>
          </DialogHeader>

          {/* Specs */}
          <div className="grid grid-cols-2 gap-3 mb-6">
            {specs.map((spec) => (
              <div
                key={spec.label}
                className="bg-muted/50 border border-border rounded p-3"
              >
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">
                  {spec.label}
                </p>
                <p className="text-sm font-medium text-foreground">
                  {spec.value}
                </p>
              </div>
            ))}
          </div>

          {/* Actions */}
          <div className="flex gap-3">
            <Button
              onClick={onGetQuote}
              data-ocid="products_page.modal.quote_button"
              className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold border-0"
            >
              Get a Custom Quote
              <ChevronRight className="ml-1 h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              onClick={onClose}
              data-ocid="products_page.modal.close_button"
              className="border-border text-muted-foreground hover:text-foreground"
            >
              Close
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// ── Main ProductsPage ─────────────────────────────────────────────────
interface ProductsPageProps {
  onBack: () => void;
  onGoToContact: () => void;
}

export default function ProductsPage({
  onBack,
  onGoToContact,
}: ProductsPageProps) {
  const { data: fetchedProducts = [], isLoading } = useGetAllProducts();
  const [activeFilter, setActiveFilter] = useState("all");
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [filterKey, setFilterKey] = useState(0);

  const products =
    fetchedProducts.length > 0 ? fetchedProducts : FALLBACK_PRODUCTS;

  const filteredProducts =
    activeFilter === "all"
      ? products
      : products.filter((p) => p.category === activeFilter);

  const handleFilterChange = (value: string) => {
    setActiveFilter(value);
    setFilterKey((k) => k + 1);
  };

  const handleGetQuote = () => {
    setSelectedProduct(null);
    onGoToContact();
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Page header */}
      <motion.div
        variants={headerVariants}
        initial="hidden"
        animate="visible"
        className="sticky top-0 z-40 bg-background/95 backdrop-blur-md border-b border-border"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <button
            type="button"
            onClick={onBack}
            data-ocid="products_page.back.button"
            className="flex items-center gap-2 text-sm font-medium text-muted-foreground hover:text-foreground transition-colors group"
          >
            <ArrowLeft className="h-4 w-4 group-hover:-translate-x-1 transition-transform" />
            Back to Home
          </button>

          <div className="flex items-center gap-3">
            <h1 className="font-display font-black text-foreground text-lg hidden sm:block">
              Our Products
            </h1>
            <Badge
              variant="secondary"
              className="bg-primary/15 text-primary border-primary/30 font-semibold"
            >
              {isLoading ? (
                <Loader2 className="h-3 w-3 animate-spin" />
              ) : (
                `${filteredProducts.length} items`
              )}
            </Badge>
          </div>
        </div>
      </motion.div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 lg:py-16">
        {/* Title section */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="mb-10"
        >
          <span className="section-label block mb-3">Product Catalogue</span>
          <h2 className="font-display text-4xl sm:text-5xl font-black text-foreground mb-4">
            Steel Solutions Built to{" "}
            <span className="text-gradient-accent">Last</span>
          </h2>
          <p className="text-muted-foreground text-lg max-w-2xl">
            Every structure manufactured with premium IS 2062 grade mild steel,
            precision-welded for uncompromising strength and longevity.
          </p>
        </motion.div>

        {/* Filter tabs */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          className="mb-10 overflow-x-auto pb-2"
        >
          <div className="flex gap-2 min-w-max sm:min-w-0 sm:flex-wrap">
            {FILTERS.map((filter) => (
              <button
                key={filter.value}
                type="button"
                onClick={() => handleFilterChange(filter.value)}
                data-ocid="products_page.filter.tab"
                className={`relative px-5 py-2.5 text-sm font-semibold rounded transition-all duration-200 border whitespace-nowrap ${
                  activeFilter === filter.value
                    ? "bg-primary/15 border-primary text-primary"
                    : "bg-transparent border-border text-muted-foreground hover:text-foreground hover:border-muted-foreground"
                }`}
              >
                {filter.label}
                {activeFilter === filter.value && (
                  <motion.div
                    layoutId="filter-indicator"
                    className="absolute inset-0 rounded border border-primary bg-primary/10"
                    style={{ zIndex: -1 }}
                    transition={{ type: "spring", stiffness: 300, damping: 25 }}
                  />
                )}
              </button>
            ))}
          </div>
        </motion.div>

        {/* Loading skeleton */}
        {isLoading && (
          <div
            data-ocid="products_page.loading_state"
            className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {Array.from({ length: 6 }).map((_, i) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: skeleton placeholders
              <ProductSkeleton key={i} />
            ))}
          </div>
        )}

        {/* Product grid */}
        {!isLoading && (
          <AnimatePresence mode="wait">
            {filteredProducts.length === 0 ? (
              <motion.div
                key="empty"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                data-ocid="products_page.empty_state"
                className="text-center py-24"
              >
                <div className="w-20 h-20 mx-auto mb-6 rounded-full bg-muted flex items-center justify-center">
                  <span className="text-3xl">🏗️</span>
                </div>
                <h3 className="font-display text-2xl font-bold text-foreground mb-2">
                  No products in this category
                </h3>
                <p className="text-muted-foreground mb-6">
                  Try selecting a different filter or view all products.
                </p>
                <Button
                  variant="outline"
                  onClick={() => handleFilterChange("all")}
                  className="border-border text-muted-foreground hover:text-foreground"
                >
                  View All Products
                </Button>
              </motion.div>
            ) : (
              <motion.div
                key={`grid-${filterKey}`}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6"
              >
                <AnimatePresence>
                  {filteredProducts.map((product, index) => (
                    <motion.div
                      key={product.name}
                      custom={index}
                      variants={cardVariants}
                      initial="hidden"
                      animate="visible"
                      exit="exit"
                      data-ocid={`products_page.card.${index + 1}`}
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
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105 no-transition"
                            style={{ transition: "transform 0.5s ease" }}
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

                          {/* Actions */}
                          <div className="flex gap-2">
                            <Button
                              onClick={() => setSelectedProduct(product)}
                              data-ocid={`products_page.view_details.button.${index + 1}`}
                              variant="outline"
                              size="sm"
                              className="flex-1 border-border text-muted-foreground hover:text-foreground hover:border-foreground/50 font-medium transition-all"
                            >
                              View Details
                            </Button>
                            <Button
                              onClick={handleGetQuote}
                              size="sm"
                              className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground font-medium border-0"
                            >
                              Get Quote
                              <ChevronRight className="ml-1 h-3.5 w-3.5" />
                            </Button>
                          </div>
                        </div>
                      </TiltCard>
                    </motion.div>
                  ))}
                </AnimatePresence>
              </motion.div>
            )}
          </AnimatePresence>
        )}

        {/* Contact CTA at bottom */}
        {!isLoading && filteredProducts.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 0.6 }}
            className="mt-16 text-center bg-card border border-border rounded-lg p-10"
          >
            <h3 className="font-display text-2xl sm:text-3xl font-black text-foreground mb-3">
              Need a Custom Solution?
            </h3>
            <p className="text-muted-foreground mb-6 max-w-lg mx-auto">
              We engineer bespoke structures to your exact specifications.
              Contact our team for a free quote within 24 hours.
            </p>
            <Button
              onClick={handleGetQuote}
              size="lg"
              className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold px-8 border-0"
            >
              Get a Free Custom Quote
              <ChevronRight className="ml-2 h-5 w-5" />
            </Button>
          </motion.div>
        )}
      </div>

      {/* Product detail modal */}
      <ProductModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onGetQuote={handleGetQuote}
      />
    </div>
  );
}
