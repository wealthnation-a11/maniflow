import { useState, useEffect, useRef } from "react";
import { motion } from "framer-motion";
import { Download, Search, X, FileText, ShoppingCart, FileSpreadsheet, RefreshCw, Cloud, Sheet, CalendarClock, MessageCircle, Trash2, Clock3 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { exportToCSV } from "@/lib/csv";
import { exportSalesWorkbook } from "@/lib/excel";
import { useBusiness } from "@/hooks/use-business";
import { toast } from "sonner";
import { useLoadingState } from "@/hooks/use-loading";
import { TableSkeleton } from "@/components/Skeletons";
import InvoiceDialog from "@/components/InvoiceDialog";
import { useIsMobile } from "@/hooks/use-mobile";
import EmptyState from "@/components/EmptyState";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useRealtimeSubscription } from "@/lib/realtime";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { formatMoney } from "@/lib/currency";
import { ABANDONED_CART_GRACE_PERIOD_MS, isRecoveryEligible } from "../../supabase/functions/_shared/storeFollowupRules.ts";
import { waUrl } from "@/lib/whatsapp";
import PaymentProofsPanel from "@/components/PaymentProofsPanel";
import WhatsAppOrderMenu from "@/components/WhatsAppOrderMenu";

type Order = {
  id: string;
  customer_name: string;
  customer_phone: string;
  product_name: string;
  amount: number;
  platform: string;
  status: string;
  payment_status: string;
  created_at: string;
  tracking_code?: string | null;
};

type AbandonedCart = {
  id: string;
  store_slug: string;
  customer_name: string;
  customer_phone: string;
  items: Array<{ name: string; quantity: number; subtotal: number }>;
  amount: number;
  currency: string;
  order_tracking_code: string | null;
  last_seen_at: string;
};

const statusStyles: Record<string, string> = {
  delivered: "bg-success/10 text-success",
  shipped: "bg-info/10 text-info",
  processing: "bg-warning/10 text-warning",
  pending: "bg-muted text-muted-foreground",
};

const paymentStyles: Record<string, string> = {
  paid: "bg-success/10 text-success",
  pending: "bg-warning/10 text-warning",
  failed: "bg-destructive/10 text-destructive",
};

const statuses = ["all", "delivered", "shipped", "processing", "pending"];
const platforms = ["all", "whatsapp", "instagram", "facebook"];
const payments = ["all", "paid", "pending", "failed"];

export default function Orders() {
  const loading = useLoadingState();
  const isMobile = useIsMobile();
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [abandonedCarts, setAbandonedCarts] = useState<AbandonedCart[]>([]);
  const [view, setView] = useState<"orders" | "abandoned">("orders");
  const [currency, setCurrency] = useState<string | null>(null);
  const [now, setNow] = useState(Date.now());
  const [dbLoading, setDbLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [platformFilter, setPlatformFilter] = useState("all");
  const [paymentFilter, setPaymentFilter] = useState("all");
  const [invoiceOrder, setInvoiceOrder] = useState<any>(null);
  const [autoSync, setAutoSync] = useState<boolean>(() => {
    if (typeof window === "undefined") return false;
    return localStorage.getItem("orders:autoSyncExcel") === "1";
  });
  const [lastSyncAt, setLastSyncAt] = useState<number | null>(null);
  const { businessName } = useBusiness();

  const loadOrders = async () => {
    if (!user) return;
    const [ordersResult, cartsResult, profileResult] = await Promise.all([
      supabase.from("orders").select("*").eq("user_id", user.id).order("created_at", { ascending: false }),
      supabase.from("abandoned_carts" as any).select("id, store_slug, customer_name, customer_phone, items, amount, currency, order_tracking_code, last_seen_at, status").eq("user_id", user.id).eq("status", "open").order("last_seen_at", { ascending: false }),
      supabase.from("profiles").select("currency").eq("id", user.id).maybeSingle(),
    ]);
    if (ordersResult.data) {
      setOrders(ordersResult.data.map((o: any) => ({
        id: o.id, customer_name: o.customer_name, customer_phone: o.customer_phone || "",
        product_name: o.product_name || "", amount: Number(o.amount), platform: o.platform,
        status: o.status, payment_status: o.payment_status, created_at: o.created_at, tracking_code: o.tracking_code ?? null,
      })));
      setLastSyncAt(Date.now());
    }
    setAbandonedCarts((cartsResult.data ?? []) as AbandonedCart[]);
    setCurrency((profileResult.data as any)?.currency ?? null);
    setDbLoading(false);
  };

  useEffect(() => {
    if (!user) return;
    loadOrders();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  // Live aggregation: any INSERT/UPDATE/DELETE to this user's orders re-pulls the list,
  // so the Excel export always reflects the latest sales without manual refresh.
  const rtStatus = useRealtimeSubscription(
    { userId: user?.id, scope: "orders" },
    [{ config: { event: "*", table: "orders", filter: `user_id=eq.${user?.id}` }, callback: () => loadOrders() }],
  );

  useRealtimeSubscription(
    { userId: user?.id, scope: "abandoned-carts", enabled: !!user },
    [{ config: { event: "*", table: "abandoned_carts", filter: `user_id=eq.${user?.id ?? ""}` }, callback: () => loadOrders() }],
  );

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 60_000);
    return () => window.clearInterval(timer);
  }, []);

  // Compute filtered rows (also used inside the auto-sync effect so it stays
  // in-scope for both the effect and the JSX below the early return).
  const filteredForSync = orders.filter((o) => {
    if (search && !o.customer_name.toLowerCase().includes(search.toLowerCase()) && !o.id.toLowerCase().includes(search.toLowerCase())) return false;
    if (statusFilter !== "all" && o.status !== statusFilter) return false;
    if (platformFilter !== "all" && o.platform !== platformFilter) return false;
    if (paymentFilter !== "all" && o.payment_status !== paymentFilter) return false;
    return true;
  });

  // Auto re-export the workbook (debounced) whenever the filtered dataset
  // changes and the toggle is on. Filters are respected — the workbook always
  // matches what you see on screen.
  const autoExportTimer = useRef<number | null>(null);
  useEffect(() => {
    if (!autoSync || filteredForSync.length === 0) return;
    if (autoExportTimer.current) window.clearTimeout(autoExportTimer.current);
    autoExportTimer.current = window.setTimeout(() => {
      try {
        exportSalesWorkbook(
          `${businessName.replace(/\s+/g, "-").toLowerCase()}-sales-live`,
          filteredForSync.map((o) => ({
            id: o.id, date: o.created_at, customer: o.customer_name, phone: o.customer_phone,
            product: o.product_name, amount: o.amount, platform: o.platform, status: o.status, payment: o.payment_status,
          })),
          businessName,
        );
        toast.success(`Auto-exported workbook (${filteredForSync.length} rows)`);
      } catch (e: any) {
        toast.error(`Auto-export failed: ${e?.message ?? e}`);
      }
    }, 1500);
    return () => {
      if (autoExportTimer.current) window.clearTimeout(autoExportTimer.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [orders, autoSync, businessName, search, statusFilter, platformFilter, paymentFilter]);

  const toggleAutoSync = (v: boolean) => {
    setAutoSync(v);
    localStorage.setItem("orders:autoSyncExcel", v ? "1" : "0");
    toast.success(v ? "Auto-sync enabled — workbook refreshes on new/filtered orders" : "Auto-sync disabled");
  };

  const [serverBusy, setServerBusy] = useState(false);
  const handleServerExport = async () => {
    setServerBusy(true);
    try {
      const { data, error } = await supabase.functions.invoke("export-sales-workbook", { body: {} });
      if (error) throw error;
      if (data?.url) {
        window.open(data.url, "_blank");
        toast.success(`Server workbook ready (${data.rows} rows) — link valid 7 days`);
      } else {
        toast.error(data?.error ?? "Server export returned no URL");
      }
    } catch (e: any) {
      toast.error(`Server export failed: ${e?.message ?? e}`);
    } finally {
      setServerBusy(false);
    }
  };

  const [sheetsBusy, setSheetsBusy] = useState(false);
  const handleSheetsSync = async () => {
    setSheetsBusy(true);
    try {
      const { data, error } = await supabase.functions.invoke("sync-sales-to-sheets", { body: {} });
      if (error) throw error;
      if (data?.url) {
        window.open(data.url, "_blank");
        toast.success(`Synced ${data.rows} rows to Google Sheets`);
      } else {
        toast.error(data?.error ?? "Sheets sync failed");
      }
    } catch (e: any) {
      toast.error(`Sheets sync failed: ${e?.message ?? e}`);
    } finally {
      setSheetsBusy(false);
    }
  };

  const [latestBusy, setLatestBusy] = useState(false);
  const handleDownloadLatestDaily = async () => {
    if (!user) return;
    setLatestBusy(true);
    try {
      const path = `${user.id}/latest.xlsx`;
      const { data, error } = await supabase.storage
        .from("sales-exports")
        .createSignedUrl(path, 60 * 60);
      if (error || !data?.signedUrl) {
        toast.error("No daily export found yet — the scheduled job runs every day at 06:00 UTC.");
        return;
      }
      window.open(data.signedUrl, "_blank");
      toast.success("Opening latest daily export");
    } catch (e: any) {
      toast.error(`Could not fetch latest export: ${e?.message ?? e}`);
    } finally {
      setLatestBusy(false);
    }
  };


  if (loading || dbLoading) return <TableSkeleton />;

  const filtered = orders.filter((o) => {
    if (search && !o.customer_name.toLowerCase().includes(search.toLowerCase()) && !o.id.toLowerCase().includes(search.toLowerCase())) return false;
    if (statusFilter !== "all" && o.status !== statusFilter) return false;
    if (platformFilter !== "all" && o.platform !== platformFilter) return false;
    if (paymentFilter !== "all" && o.payment_status !== paymentFilter) return false;
    return true;
  });

  const handleExport = () => {
    exportToCSV("orders", ["Order ID", "Customer", "Phone", "Product", "Amount", "Platform", "Status", "Payment"],
      filtered.map((o) => [o.id, o.customer_name, o.customer_phone, o.product_name, `₦${o.amount.toLocaleString()}`, o.platform, o.status, o.payment_status]));
    toast.success(`Exported ${filtered.length} orders to CSV`);
  };

  const handleExcelExport = () => {
    if (filtered.length === 0) {
      toast.error("No orders to export");
      return;
    }
    exportSalesWorkbook(
      `${businessName.replace(/\s+/g, "-").toLowerCase()}-sales-${new Date().toISOString().slice(0, 10)}`,
      filtered.map((o) => ({
        id: o.id, date: o.created_at, customer: o.customer_name, phone: o.customer_phone,
        product: o.product_name, amount: o.amount, platform: o.platform, status: o.status, payment: o.payment_status,
      })),
      businessName,
    );
    toast.success(`Sales workbook downloaded (${filtered.length} rows)`);
  };

  const hasFilters = statusFilter !== "all" || platformFilter !== "all" || paymentFilter !== "all" || search;
  const clearFilters = () => { setStatusFilter("all"); setPlatformFilter("all"); setPaymentFilter("all"); setSearch(""); };

  const invoiceData = invoiceOrder ? {
    id: invoiceOrder.id, customer: invoiceOrder.customer_name, phone: invoiceOrder.customer_phone,
    product: invoiceOrder.product_name, amount: `₦${invoiceOrder.amount.toLocaleString()}`,
    amountNum: invoiceOrder.amount, platform: invoiceOrder.platform, status: invoiceOrder.status,
    payment: invoiceOrder.payment_status,
  } : null;

  const droppedCarts = abandonedCarts.filter((cart) => isRecoveryEligible(cart.last_seen_at, now));
  const droppedValue = droppedCarts.reduce((sum, cart) => sum + Number(cart.amount || 0), 0);
  const viewTabs = (
    <Tabs value={view} onValueChange={(value) => setView(value as "orders" | "abandoned")}>
      <TabsList className="grid w-full max-w-sm grid-cols-2">
        <TabsTrigger value="orders">Orders</TabsTrigger>
        <TabsTrigger value="abandoned" className="gap-1.5"><Clock3 className="h-3.5 w-3.5" />Drop-offs ({droppedCarts.length})</TabsTrigger>
      </TabsList>
    </Tabs>
  );

  const dismissCart = async (cart: AbandonedCart) => {
    if (!user) return;
    const { error } = await supabase.from("abandoned_carts" as any).delete().eq("id", cart.id).eq("user_id", user.id);
    if (error) { toast.error("Could not remove this drop-off"); return; }
    setAbandonedCarts((current) => current.filter((entry) => entry.id !== cart.id));
  };

  if (view === "abandoned") {
    return (
      <div className="space-y-4 md:space-y-6">
        <div className="flex items-start sm:items-center justify-between gap-3 flex-wrap">
          <div>
            <h1 className="font-heading text-xl sm:text-2xl md:text-3xl font-bold">Checkout drop-offs</h1>
            <p className="text-muted-foreground text-xs sm:text-sm mt-1">Unfinished checkouts and orders still waiting for payment or proof</p>
          </div>
          <Button variant="outline" size="sm" onClick={loadOrders} className="text-xs"><RefreshCw className="h-3.5 w-3.5 mr-1.5" />Refresh</Button>
        </div>
        {viewTabs}
        <div className="grid grid-cols-2 gap-3">
          <div className="bg-card rounded-lg p-4 shadow-card text-center"><p className="font-heading text-xl font-bold">{droppedCarts.length}</p><p className="text-xs text-muted-foreground mt-1">Drop-offs over {ABANDONED_CART_GRACE_PERIOD_MS / 3_600_000} hours</p></div>
          <div className="bg-card rounded-lg p-4 shadow-card text-center"><p className="font-heading text-xl font-bold">{formatMoney(droppedValue, currency)}</p><p className="text-xs text-muted-foreground mt-1">Potential order value</p></div>
        </div>
        {droppedCarts.length === 0 ? (
          <div className="bg-card rounded-lg p-8 text-center shadow-card">
            <ShoppingCart className="h-8 w-8 mx-auto text-muted-foreground mb-2" />
            <p className="font-medium text-sm">No checkout drop-offs yet</p>
            <p className="text-xs text-muted-foreground mt-1">A checkout appears here after two hours without a completed payment or payment proof.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {droppedCarts.map((cart) => {
              const items = Array.isArray(cart.items) ? cart.items : [];
              const itemSummary = items.map((item) => `${item.name} × ${item.quantity}`).join(", ");
              const storeUrl = cart.order_tracking_code
                ? `${window.location.origin}/track/${cart.order_tracking_code}`
                : `${window.location.origin}/${cart.store_slug}`;
              const message = cart.order_tracking_code
                ? `Hi ${cart.customer_name.split(" ")[0] || "there"}, your order for ${itemSummary || "your items"} is still awaiting payment or proof. Need help? Continue here: ${storeUrl}`
                : `Hi ${cart.customer_name.split(" ")[0] || "there"}, you left ${itemSummary || "items"} in your cart at our shop. Need help completing your order? You can continue here: ${storeUrl}`;
              const elapsedHours = Math.floor((now - Date.parse(cart.last_seen_at)) / 3_600_000);
              const elapsed = elapsedHours >= 24 ? `${Math.floor(elapsedHours / 24)} day${Math.floor(elapsedHours / 24) === 1 ? "" : "s"} ago` : `${elapsedHours} hour${elapsedHours === 1 ? "" : "s"} ago`;
              return (
                <article key={cart.id} className="bg-card rounded-lg border p-4 shadow-card">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-medium text-sm truncate">{cart.customer_name}</p>
                      <p className="text-xs text-muted-foreground mt-0.5">{cart.customer_phone} · Left {elapsed}</p>
                    </div>
                    <p className="font-heading font-semibold text-sm shrink-0">{formatMoney(cart.amount, cart.currency || currency)}</p>
                  </div>
                  <p className="text-xs text-muted-foreground mt-3 break-words">{itemSummary || "Cart items unavailable"}</p>
                  <div className="flex items-center justify-between gap-2 mt-4">
                    <Button asChild size="sm" className="text-xs">
                      <a href={waUrl(message, cart.customer_phone)} target="_blank" rel="noopener noreferrer"><MessageCircle className="h-3.5 w-3.5 mr-1.5" />WhatsApp reminder</a>
                    </Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground" aria-label="Dismiss drop-off" title="Dismiss drop-off" onClick={() => dismissCart(cart)}><Trash2 className="h-4 w-4" /></Button>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  if (orders.length === 0) {
    return (
      <div className="space-y-4 md:space-y-6">
        <div>
          <h1 className="font-heading text-xl sm:text-2xl md:text-3xl font-bold">Orders</h1>
          <p className="text-muted-foreground text-xs sm:text-sm mt-1">Track all orders and payments</p>
        </div>
        {viewTabs}
        <div className="bg-card rounded-xl shadow-card">
          <EmptyState icon={ShoppingCart} title="No orders yet" description="Orders will appear here when customers complete purchases through your connected platforms." />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-4 md:space-y-6">
      <div className="flex items-start sm:items-center justify-between gap-3 flex-wrap">
        <div>
          <h1 className="font-heading text-xl sm:text-2xl md:text-3xl font-bold">Orders</h1>
          <p className="text-muted-foreground text-xs sm:text-sm mt-1">Track all orders and payments</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          <div className="flex items-center gap-2 rounded-lg border bg-card px-2.5 py-1.5">
            <span className={`h-2 w-2 rounded-full ${rtStatus.active ? "bg-success animate-pulse" : "bg-muted-foreground/40"}`} />
            <span className="text-[10px] sm:text-xs text-muted-foreground">
              {rtStatus.active ? "Live" : rtStatus.consent === "denied" ? "Live off" : "Idle"}
              {lastSyncAt && <> · synced {new Date(lastSyncAt).toLocaleTimeString()}</>}
            </span>
          </div>
          <div className="flex items-center gap-2 rounded-lg border bg-card px-2.5 py-1.5">
            <Switch id="autosync" checked={autoSync} onCheckedChange={toggleAutoSync} />
            <Label htmlFor="autosync" className="text-[10px] sm:text-xs cursor-pointer">Auto-sync Excel</Label>
          </div>
          <Button variant="outline" size="sm" onClick={() => loadOrders()} className="text-xs sm:text-sm"><RefreshCw className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5" /> Refresh</Button>
          <Button variant="outline" size="sm" onClick={handleExport} className="text-xs sm:text-sm"><Download className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5" /> CSV</Button>
          <Button size="sm" onClick={handleExcelExport} className="gradient-primary text-primary-foreground text-xs sm:text-sm"><FileSpreadsheet className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5" /> Excel</Button>
          <Button variant="outline" size="sm" onClick={handleServerExport} disabled={serverBusy} className="text-xs sm:text-sm" title="Generate on the server and download via signed link (also runs automatically every day at 06:00 UTC)">
            <Cloud className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5" /> {serverBusy ? "Working…" : "Server export"}
          </Button>
          <Button variant="outline" size="sm" onClick={handleDownloadLatestDaily} disabled={latestBusy} className="text-xs sm:text-sm" title="Download the most recent daily workbook produced by the 06:00 UTC scheduled export">
            <CalendarClock className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5" /> {latestBusy ? "Fetching…" : "Latest daily"}
          </Button>
          <Button variant="outline" size="sm" onClick={handleSheetsSync} disabled={sheetsBusy} className="text-xs sm:text-sm" title="Push sales into a Google Sheet via the connected Google Sheets account">
            <Sheet className="h-3.5 w-3.5 sm:h-4 sm:w-4 mr-1.5" /> {sheetsBusy ? "Syncing…" : "Google Sheets"}
          </Button>
        </div>
      </div>

      {viewTabs}

      <PaymentProofsPanel onReviewed={loadOrders} />

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">

        {[
          { label: "Total Orders", value: orders.length },
          { label: "Paid", value: orders.filter(o => o.payment_status === "paid").length },
          { label: "Pending", value: orders.filter(o => o.payment_status === "pending").length },
          { label: "Failed", value: orders.filter(o => o.payment_status === "failed").length },
        ].map((s, i) => (
          <motion.div key={s.label} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.06 }} className="bg-card rounded-xl p-3 sm:p-4 shadow-card text-center">
            <p className="font-heading text-lg sm:text-2xl font-bold">{s.value}</p>
            <p className="text-[10px] sm:text-xs text-muted-foreground mt-1">{s.label}</p>
          </motion.div>
        ))}
      </div>

      <div className="flex flex-col gap-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input placeholder="Search orders…" value={search} onChange={(e) => setSearch(e.target.value)} className="pl-9" />
        </div>
        <div className="flex gap-2 flex-wrap">
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="h-9 px-2 sm:px-3 rounded-lg border bg-card text-xs sm:text-sm flex-1 min-w-0 sm:flex-none">
            {statuses.map((s) => <option key={s} value={s}>{s === "all" ? "Status" : s.charAt(0).toUpperCase() + s.slice(1)}</option>)}
          </select>
          <select value={platformFilter} onChange={(e) => setPlatformFilter(e.target.value)} className="h-9 px-2 sm:px-3 rounded-lg border bg-card text-xs sm:text-sm flex-1 min-w-0 sm:flex-none">
            {platforms.map((p) => <option key={p} value={p}>{p === "all" ? "Platform" : p.charAt(0).toUpperCase() + p.slice(1)}</option>)}
          </select>
          <select value={paymentFilter} onChange={(e) => setPaymentFilter(e.target.value)} className="h-9 px-2 sm:px-3 rounded-lg border bg-card text-xs sm:text-sm flex-1 min-w-0 sm:flex-none">
            {payments.map((p) => <option key={p} value={p}>{p === "all" ? "Payment" : p.charAt(0).toUpperCase() + p.slice(1)}</option>)}
          </select>
          {hasFilters && (
            <Button variant="ghost" size="sm" onClick={clearFilters} className="text-muted-foreground h-9"><X className="h-4 w-4 mr-1" /> Clear</Button>
          )}
        </div>
      </div>

      {isMobile ? (
        <div className="space-y-3">
          {filtered.length === 0 ? (
            <div className="bg-card rounded-xl p-8 text-center text-muted-foreground shadow-card">No orders match your filters</div>
          ) : filtered.map((o, i) => (
            <motion.div key={o.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }} className="bg-card rounded-xl p-4 shadow-card space-y-3">
              <div className="flex items-start justify-between">
                <div>
                  <p className="font-medium text-sm">{o.customer_name}</p>
                  <p className="text-[10px] text-muted-foreground font-mono">{o.id.slice(0, 8)}</p>
                </div>
                <p className="font-heading font-bold text-sm">₦{o.amount.toLocaleString()}</p>
              </div>
              <p className="text-xs text-muted-foreground">{o.product_name}</p>
              <div className="flex items-center justify-between">
                <div className="flex gap-1.5 flex-wrap">
                  <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full capitalize ${statusStyles[o.status]}`}>{o.status}</span>
                  <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full capitalize ${paymentStyles[o.payment_status]}`}>{o.payment_status}</span>
                  <span className="text-[10px] font-medium px-2 py-0.5 rounded-full bg-muted text-muted-foreground capitalize">{o.platform}</span>
                </div>
                <div className="flex"><WhatsAppOrderMenu order={o} phone={o.customer_phone} business={businessName} /><Button variant="ghost" size="sm" className="h-7 text-xs gap-1" onClick={() => setInvoiceOrder(o)}><FileText className="h-3 w-3" /> Invoice</Button></div>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="bg-card rounded-xl shadow-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="text-left text-muted-foreground border-b">
                  <th className="px-4 py-3 font-medium">Order</th>
                  <th className="px-4 py-3 font-medium">Customer</th>
                  <th className="px-4 py-3 font-medium hidden md:table-cell">Product</th>
                  <th className="px-4 py-3 font-medium">Amount</th>
                  <th className="px-4 py-3 font-medium hidden sm:table-cell">Platform</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                  <th className="px-4 py-3 font-medium">Payment</th>
                  <th className="px-4 py-3 font-medium text-center">Invoice</th>
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={8} className="px-4 py-12 text-center text-muted-foreground">No orders match your filters</td></tr>
                ) : filtered.map((o, i) => (
                  <motion.tr key={o.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.04 }} className="border-b last:border-0 hover:bg-muted/50 transition-colors">
                    <td className="px-4 py-3 font-mono text-xs text-muted-foreground">{o.id.slice(0, 8)}</td>
                    <td className="px-4 py-3">
                      <div className="font-medium">{o.customer_name}</div>
                      <div className="text-xs text-muted-foreground hidden lg:block">{o.customer_phone}</div>
                    </td>
                    <td className="px-4 py-3 hidden md:table-cell text-muted-foreground">{o.product_name}</td>
                    <td className="px-4 py-3 font-medium">₦{o.amount.toLocaleString()}</td>
                    <td className="px-4 py-3 hidden sm:table-cell text-muted-foreground capitalize">{o.platform}</td>
                    <td className="px-4 py-3"><span className={`inline-block text-xs font-medium px-2.5 py-1 rounded-full capitalize ${statusStyles[o.status]}`}>{o.status}</span></td>
                    <td className="px-4 py-3"><span className={`inline-block text-xs font-medium px-2.5 py-1 rounded-full capitalize ${paymentStyles[o.payment_status]}`}>{o.payment_status}</span></td>
                    <td className="px-4 py-3 text-center">
                      <div className="inline-flex"><WhatsAppOrderMenu order={o} phone={o.customer_phone} business={businessName} /></div>
                      <Button variant="ghost" size="sm" className="h-7 text-xs gap-1.5" onClick={() => setInvoiceOrder(o)}><FileText className="h-3.5 w-3.5" /> Invoice</Button>
                    </td>
                  </motion.tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <InvoiceDialog order={invoiceData} open={invoiceOrder !== null} onOpenChange={(open) => !open && setInvoiceOrder(null)} />
    </div>
  );
}
