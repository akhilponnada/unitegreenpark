import { createFileRoute, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useState, useEffect, useMemo } from "react";
import { toast, Toaster } from "sonner";
import {
  Lock,
  Unlock,
  KeyRound,
  Eye,
  EyeOff,
  Search,
  Filter,
  Download,
  LogOut,
  RefreshCw,
  SlidersHorizontal,
  Building2,
  Factory,
  Calendar,
  Mail,
  Phone,
  Globe,
  MapPin,
  TrendingUp,
  Inbox,
  ExternalLink,
  ChevronRight,
  Sparkles,
  Clock,
  Briefcase,
  User,
  CheckCircle2,
  ChevronDown,
  Database,
  ArrowRight,
  Zap,
  Leaf,
  ShieldCheck,
  Building
} from "lucide-react";

import { verifyAdminPassword, getAdminSubmissions } from "@/lib/eoi.functions";
import { Button } from "@/components/ui/button";
import greenparkLogo from "@/assets/unitegreenpark-logo.png";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Secure Admin Gateway | Unite Renewable Energy Park" },
      { name: "robots", content: "noindex, nofollow" },
    ],
  }),
  component: AdminPage,
});

function AdminPage() {
  const verifyPw = useServerFn(verifyAdminPassword);
  const getSubmissions = useServerFn(getAdminSubmissions);

  // Auth State
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [password, setPassword] = useState<string>("");
  const [showPassword, setShowPassword] = useState<boolean>(false);
  const [authLoading, setAuthLoading] = useState<boolean>(false);

  // Dashboard Data State
  const [submissions, setSubmissions] = useState<any[]>([]);
  const [dataLoading, setDataLoading] = useState<boolean>(false);
  const [lastRefreshed, setLastRefreshed] = useState<Date | null>(null);

  // UI state
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [categoryFilter, setCategoryFilter] = useState<string>("All");
  const [procurementFilter, setProcurementFilter] = useState<string>("All");
  const [selectedSubmission, setSelectedSubmission] = useState<any | null>(null);

  // Check sessionStorage on mount
  useEffect(() => {
    const savedPassword = sessionStorage.getItem("admin_session_pwd");
    if (savedPassword) {
      setPassword(savedPassword);
      handleDirectAuth(savedPassword);
    }
  }, []);

  const handleDirectAuth = async (pwd: string) => {
    try {
      setDataLoading(true);
      const subs = await getSubmissions({ data: { password: pwd } });
      setSubmissions(subs || []);
      setIsAuthenticated(true);
      setLastRefreshed(new Date());
    } catch (err: any) {
      console.error(err);
      sessionStorage.removeItem("admin_session_pwd");
      setIsAuthenticated(false);
      setPassword("");
    } finally {
      setDataLoading(false);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password.trim()) {
      toast.error("Please enter the admin password.");
      return;
    }

    try {
      setAuthLoading(true);
      // Verify password first
      await verifyPw({ data: { password } });
      
      // Save password to sessionStorage for tab duration
      sessionStorage.setItem("admin_session_pwd", password);
      
      // Fetch submissions
      await handleDirectAuth(password);
      toast.success("Authenticated successfully!");
    } catch (err: any) {
      toast.error(err.message || "Authentication failed. Incorrect password.");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem("admin_session_pwd");
    setIsAuthenticated(false);
    setPassword("");
    setSubmissions([]);
    setSelectedSubmission(null);
    toast.success("Logged out successfully.");
  };

  const handleRefresh = async () => {
    if (!password) return;
    try {
      setDataLoading(true);
      const subs = await getSubmissions({ data: { password } });
      setSubmissions(subs || []);
      setLastRefreshed(new Date());
      toast.success("Dashboard refreshed.");
    } catch (err: any) {
      toast.error("Failed to refresh data: " + (err.message || "Unknown error"));
    } finally {
      setDataLoading(false);
    }
  };

  // Filtered & Searched Submissions
  const filteredSubmissions = useMemo(() => {
    return submissions.filter((sub) => {
      // Search matching (Company, Contact Person, Email)
      const matchesSearch =
        searchTerm.trim() === "" ||
        sub.company_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        sub.contact_person?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        sub.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        sub.industry_type?.toLowerCase().includes(searchTerm.toLowerCase());

      // Category matching
      const matchesCategory =
        categoryFilter === "All" || sub.consumer_category === categoryFilter;

      // Procurement matching
      const matchesProcurement =
        procurementFilter === "All" || sub.procurement_model === procurementFilter;

      return matchesSearch && matchesCategory && matchesProcurement;
    });
  }, [submissions, searchTerm, categoryFilter, procurementFilter]);

  // Statistics
  const stats = useMemo(() => {
    const total = submissions.length;
    const industrialLeads = submissions.filter(
      (s) => s.consumer_category === "Industrial" || s.consumer_category === "Data Center"
    ).length;
    const retailLeads = submissions.filter(
      (s) => s.consumer_category !== "Industrial" && s.consumer_category !== "Data Center"
    ).length;
    
    const totalMwRequested = submissions.reduce((sum, s) => {
      const cap = parseFloat(s.required_capacity_mw);
      return sum + (isNaN(cap) ? 0 : cap);
    }, 0);

    return {
      total,
      industrialLeads,
      retailLeads,
      totalMwRequested: totalMwRequested.toFixed(1),
    };
  }, [submissions]);

  // Export CSV
  const handleExportCSV = () => {
    if (filteredSubmissions.length === 0) {
      toast.error("No submissions to export.");
      return;
    }

    try {
      const headers = [
        "Submission Date",
        "Company Name",
        "Industry Type",
        "Contact Person",
        "Designation",
        "Email",
        "Mobile",
        "Website",
        "Registered Office Address",
        "State",
        "Country",
        "Consumer Category",
        "Connected Load (MW)",
        "Monthly Consumption (kWh)",
        "Current Tariff (INR)",
        "Required Capacity (MW)",
        "Procurement Model",
        "Supply Timeline",
        "Expected Start Date",
        "Additional Requirements",
        "Comments",
        "Lead Category"
      ];

      const csvRows = [
        headers.join(","), // Header row
        ...filteredSubmissions.map((sub) => {
          return [
            new Date(sub.created_at).toISOString(),
            `"${(sub.company_name || "").replace(/"/g, '""')}"`,
            `"${(sub.industry_type || "").replace(/"/g, '""')}"`,
            `"${(sub.contact_person || "").replace(/"/g, '""')}"`,
            `"${(sub.designation || "").replace(/"/g, '""')}"`,
            `"${(sub.email || "").replace(/"/g, '""')}"`,
            `"${(sub.mobile || "").replace(/"/g, '""')}"`,
            `"${(sub.website || "").replace(/"/g, '""')}"`,
            `"${(sub.address || "").replace(/"/g, '""')}"`,
            `"${(sub.state || "").replace(/"/g, '""')}"`,
            `"${(sub.country || "").replace(/"/g, '""')}"`,
            `"${(sub.consumer_category || "").replace(/"/g, '""')}"`,
            sub.connected_load_mw || "",
            sub.monthly_consumption_kwh || "",
            sub.current_tariff || "",
            sub.required_capacity_mw || "",
            `"${(sub.procurement_model || "").replace(/"/g, '""')}"`,
            `"${(sub.supply_timeline || "").replace(/"/g, '""')}"`,
            `"${(sub.expected_start_date || "").replace(/"/g, '""')}"`,
            `"${(sub.additional_requirements || []).join("; ").replace(/"/g, '""')}"`,
            `"${(sub.comments || "").replace(/"/g, '""')}"`,
            sub.lead_category || ""
          ].join(",");
        }),
      ];

      const csvContent = "data:text/csv;charset=utf-8," + csvRows.join("\n");
      const encodedUri = encodeURI(csvContent);
      const link = document.createElement("a");
      link.setAttribute("href", encodedUri);
      link.setAttribute("download", `unite_solar_eoi_submissions_${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      toast.success("CSV report exported successfully!");
    } catch (err: any) {
      toast.error("Failed to export CSV: " + err.message);
    }
  };

  // Helper date formatter
  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  // -------------------------------------------------------------
  // RENDER LOGIN SCREEN (UNAUTHENTICATED)
  // -------------------------------------------------------------
  if (!isAuthenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-deep text-deep-foreground relative overflow-hidden px-4 font-body">
        {/* Immersive layered gradients and lighting effects */}
        <div className="absolute top-[-20%] left-[-10%] h-[600px] w-[600px] rounded-full bg-primary/10 blur-[150px] pointer-events-none" />
        <div className="absolute bottom-[-20%] right-[-10%] h-[600px] w-[600px] rounded-full bg-secondary/15 blur-[150px] pointer-events-none" />
        <div className="absolute top-[30%] right-[20%] h-[300px] w-[300px] rounded-full bg-emerald-500/5 blur-[100px] pointer-events-none" />

        <div className="w-full max-w-md z-10 animate-fade-in">
          {/* Brand Header */}
          <div className="text-center mb-8">
            <img
              src={greenparkLogo}
              alt="Unite Green Park Logo"
              className="mx-auto max-h-16 w-auto mb-4 hover:scale-105 transition-transform duration-300"
              style={{ filter: "brightness(0) invert(1)" }}
            />
            <h1 className="font-display text-2xl font-extrabold tracking-tight text-white flex items-center justify-center gap-2">
              <Sparkles className="h-5 w-5 text-primary animate-pulse" />
              Unite Green Park Admin
            </h1>
            <p className="text-[10px] uppercase tracking-widest text-primary/70 font-semibold mt-1">
              Gateway to Green Allocation Database
            </p>
          </div>

          {/* Premium Glassmorphic Login Card */}
          <div className="rounded-3xl border border-white/10 bg-white/[0.03] p-8 shadow-[0_20px_50px_rgba(0,0,0,0.4)] backdrop-blur-2xl relative overflow-hidden group">
            {/* Top color accent strip */}
            <div className="absolute top-0 left-0 right-0 h-[3px] bg-gradient-brand" />

            <div className="flex justify-center mb-6">
              <div className="p-4 bg-gradient-brand rounded-2xl text-white shadow-cta relative overflow-hidden">
                <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-500" />
                <Lock className="h-6 w-6 relative z-10" />
              </div>
            </div>

            <div className="text-center mb-6">
              <h2 className="text-lg font-bold text-white">Security Verification</h2>
              <p className="text-xs text-deep-foreground/60 mt-1">
                Enter your administrative key to connect.
              </p>
            </div>

            <form onSubmit={handleLogin} className="space-y-6">
              <div className="space-y-2">
                <label className="text-[11px] font-bold tracking-wider text-primary uppercase block pl-1">
                  Access Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter admin access key"
                    className="w-full rounded-xl border border-white/10 bg-black/40 py-3.5 pl-11 pr-11 text-white placeholder-white/20 focus:border-primary focus:outline-none focus:ring-1 focus:ring-primary transition-all text-sm shadow-inner"
                    disabled={authLoading}
                  />
                  <KeyRound className="absolute left-3.5 top-3.5 h-4 w-4 text-white/30" />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-3.5 text-white/30 hover:text-white transition-colors cursor-pointer"
                    disabled={authLoading}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={authLoading}
                className="w-full relative flex items-center justify-center gap-2 rounded-xl bg-gradient-brand py-3.5 text-sm font-bold text-white shadow-cta hover:opacity-95 hover:scale-[1.01] transition-all cursor-pointer disabled:opacity-50 active:scale-[0.99] overflow-hidden"
              >
                {authLoading ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    Connecting Supabase...
                  </>
                ) : (
                  <>
                    <Unlock className="h-4 w-4" />
                    Decrypt & Authenticate
                  </>
                )}
              </button>
            </form>
          </div>

          <div className="text-center mt-8">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs text-deep-foreground/50 hover:text-primary transition-colors font-medium"
            >
              Back to Homepage <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </div>
        <Toaster position="top-right" theme="dark" closeButton />
      </div>
    );
  }

  // -------------------------------------------------------------
  // RENDER ADMIN DASHBOARD (AUTHENTICATED)
  // -------------------------------------------------------------
  return (
    <div className="min-h-screen bg-[#0b1320] text-deep-foreground flex flex-col relative font-body overflow-x-hidden">
      {/* Immersive background glow effects */}
      <div className="absolute top-[-10%] right-[-10%] h-[800px] w-[800px] rounded-full bg-primary/5 blur-[180px] pointer-events-none" />
      <div className="absolute bottom-[-15%] left-[-10%] h-[800px] w-[800px] rounded-full bg-secondary/5 blur-[180px] pointer-events-none" />

      {/* STUNNING HEADER NAVBAR */}
      <header className="sticky top-0 z-40 border-b border-white/5 bg-[#0b1320]/80 backdrop-blur-xl">
        <div className="container mx-auto px-4 h-20 flex items-center justify-between max-w-7xl">
          <div className="flex items-center gap-4">
            <img
              src={greenparkLogo}
              alt="Unite Green Park Logo"
              className="max-h-12 w-auto object-contain hover:scale-105 transition-transform duration-300"
              style={{ filter: "brightness(0) invert(1)" }}
            />
            <div className="hidden sm:block border-l border-white/10 pl-4 py-1">
              <div className="flex items-center gap-1.5">
                <span className="text-xs uppercase tracking-widest text-primary font-extrabold">ADMIN PORTAL</span>
                <span className="text-[9px] bg-primary/10 text-primary border border-primary/25 px-1.5 py-0.5 rounded-md font-bold uppercase tracking-wider">SECURE</span>
              </div>
              <p className="text-[10px] uppercase text-deep-foreground/50 mt-0.5 font-medium">Unite Renewable Energy Park</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Database indicator */}
            <div className="hidden lg:flex items-center gap-2 text-[11px] text-primary bg-primary/5 border border-primary/15 px-3 py-1.5 rounded-xl font-bold">
              <Database className="h-3.5 w-3.5 text-primary" />
              Supabase Connected
            </div>

            <Button
              onClick={handleLogout}
              variant="outline"
              size="sm"
              className="border-white/10 bg-white/[0.02] hover:bg-white/10 text-xs text-white rounded-xl h-10 px-4 cursor-pointer transition-all hover:border-white/20 active:scale-95"
            >
              <LogOut className="h-3.5 w-3.5 mr-1.5 text-destructive" /> Sign Out
            </Button>
          </div>
        </div>
      </header>

      {/* DASHBOARD CONTENT CONTAINER */}
      <main className="flex-1 container mx-auto px-4 py-8 max-w-7xl relative z-10 animate-fade-in">
        
        {/* TOP WELCOME BAR */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="text-xs uppercase tracking-widest text-primary font-bold">System Status</span>
              <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[11px] text-emerald-400 font-semibold uppercase">Operational & Encrypted</span>
            </div>
            <h1 className="font-display text-3xl md:text-4xl font-extrabold text-white tracking-tight">
              Expression of Interest Gate
            </h1>
            <p className="text-xs md:text-sm text-deep-foreground/60 mt-1 max-w-xl">
              Monitor, filter, and audit commercial power allocations from our secure Postgres database.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 self-start md:self-auto">
            {lastRefreshed && (
              <span className="text-[10px] text-deep-foreground/40 font-semibold uppercase tracking-wider border border-white/5 bg-white/[0.01] px-2.5 py-1.5 rounded-lg">
                Refreshed: {lastRefreshed.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
              </span>
            )}
            <Button
              onClick={handleRefresh}
              disabled={dataLoading}
              size="sm"
              variant="outline"
              className="border-white/10 bg-white/[0.02] hover:bg-white/5 text-white text-xs h-10 px-4 rounded-xl cursor-pointer"
            >
              <RefreshCw className={`h-3.5 w-3.5 mr-1.5 text-primary ${dataLoading ? 'animate-spin' : ''}`} />
              Sync DB
            </Button>

            <Button
              onClick={handleExportCSV}
              disabled={dataLoading || filteredSubmissions.length === 0}
              size="sm"
              variant="hero"
              className="text-xs h-10 px-5 rounded-xl bg-primary text-white font-bold hover:opacity-95 shadow-cta cursor-pointer transition-all active:scale-[0.98] border border-primary/20"
            >
              <Download className="h-3.5 w-3.5 mr-1.5" /> Export Excel CSV
            </Button>
          </div>
        </div>

        {/* 1. PREMIUM METRICS STATISTICS GRID */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          
          {/* Card 1: Total submissions */}
          <div className="relative group rounded-2xl border border-white/5 bg-white/[0.02] p-5 flex items-center gap-4 transition-all hover:scale-[1.02] hover:bg-white/[0.04] hover:border-white/10">
            <div className="p-3.5 rounded-xl bg-primary/10 text-primary group-hover:bg-primary/20 transition-all border border-primary/10 shadow-[0_0_15px_rgba(82,224,150,0.05)]">
              <Inbox className="h-5 w-5" />
            </div>
            <div>
              <span className="text-[10px] text-deep-foreground/50 font-bold uppercase tracking-widest block">Total Records</span>
              <span className="text-2xl md:text-3xl font-extrabold font-display text-white mt-0.5 block">{stats.total}</span>
            </div>
          </div>

          {/* Card 2: Industrial Leads */}
          <div className="relative group rounded-2xl border border-white/5 bg-white/[0.02] p-5 flex items-center gap-4 transition-all hover:scale-[1.02] hover:bg-white/[0.04] hover:border-white/10">
            <div className="p-3.5 rounded-xl bg-teal-500/10 text-teal-400 group-hover:bg-teal-500/20 transition-all border border-teal-500/10 shadow-[0_0_15px_rgba(20,184,166,0.05)]">
              <Factory className="h-5 w-5" />
            </div>
            <div>
              <span className="text-[10px] text-deep-foreground/50 font-bold uppercase tracking-widest block">Industrial Leads</span>
              <span className="text-2xl md:text-3xl font-extrabold font-display text-white mt-0.5 block">{stats.industrialLeads}</span>
            </div>
          </div>

          {/* Card 3: Retail & Others */}
          <div className="relative group rounded-2xl border border-white/5 bg-white/[0.02] p-5 flex items-center gap-4 transition-all hover:scale-[1.02] hover:bg-white/[0.04] hover:border-white/10">
            <div className="p-3.5 rounded-xl bg-indigo-500/10 text-indigo-400 group-hover:bg-indigo-500/20 transition-all border border-indigo-500/10 shadow-[0_0_15px_rgba(99,102,241,0.05)]">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <span className="text-[10px] text-deep-foreground/50 font-bold uppercase tracking-widest block">Commercial/Retail</span>
              <span className="text-2xl md:text-3xl font-extrabold font-display text-white mt-0.5 block">{stats.retailLeads}</span>
            </div>
          </div>

          {/* Card 4: Total Capacity Requested */}
          <div className="relative group rounded-2xl border border-white/5 bg-white/[0.02] p-5 flex items-center gap-4 transition-all hover:scale-[1.02] hover:bg-white/[0.04] hover:border-white/10">
            <div className="p-3.5 rounded-xl bg-amber-500/10 text-amber-400 group-hover:bg-amber-500/20 transition-all border border-amber-500/10 shadow-[0_0_15px_rgba(245,158,11,0.05)]">
              <TrendingUp className="h-5 w-5" />
            </div>
            <div>
              <span className="text-[10px] text-deep-foreground/50 font-bold uppercase tracking-widest block">Allocation Pool</span>
              <span className="text-2xl md:text-3xl font-extrabold font-display text-white mt-0.5 block flex items-baseline gap-1">
                {stats.totalMwRequested} <span className="text-xs font-bold text-amber-400 uppercase">MW</span>
              </span>
            </div>
          </div>

        </div>

        {/* 2. FILTER & TOOLBAR CARD */}
        <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-5 mb-6 backdrop-blur-md relative overflow-hidden">
          <div className="absolute top-0 left-0 bottom-0 w-[4px] bg-primary/20" />
          
          <div className="flex flex-col lg:flex-row lg:items-center gap-4">
            
            {/* Search inputs */}
            <div className="flex-1 relative">
              <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-white/35" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by company name, contact, email or industry..."
                className="w-full rounded-xl border border-white/10 bg-black/30 py-3.5 pl-10 pr-4 text-white placeholder-white/20 focus:border-primary/50 focus:outline-none focus:ring-1 focus:ring-primary/50 transition-all text-xs h-11"
              />
            </div>

            {/* Filters */}
            <div className="flex flex-wrap items-center gap-4">
              
              {/* Category selector */}
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-deep-foreground/50 font-bold uppercase tracking-wider whitespace-nowrap flex items-center gap-1">
                  <Filter className="h-3 w-3 text-primary" /> Category:
                </span>
                <div className="relative">
                  <select
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    className="appearance-none rounded-xl border border-white/10 bg-[#141d2c] py-2 pl-3 pr-8 text-white text-xs h-11 focus:outline-none focus:border-primary/50 cursor-pointer min-w-[130px]"
                  >
                    <option value="All">All Categories</option>
                    <option value="Industrial">Industrial</option>
                    <option value="Commercial">Commercial</option>
                    <option value="Retail">Retail</option>
                    <option value="Institutional">Institutional</option>
                    <option value="Data Center">Data Center</option>
                    <option value="Other">Other</option>
                  </select>
                  <ChevronDown className="absolute right-2.5 top-4 h-3 w-3 text-white/40 pointer-events-none" />
                </div>
              </div>

              {/* Procurement Model Selector */}
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-deep-foreground/50 font-bold uppercase tracking-wider whitespace-nowrap flex items-center gap-1">
                  <SlidersHorizontal className="h-3 w-3 text-primary" /> Model:
                </span>
                <div className="relative">
                  <select
                    value={procurementFilter}
                    onChange={(e) => setProcurementFilter(e.target.value)}
                    className="appearance-none rounded-xl border border-white/10 bg-[#141d2c] py-2 pl-3 pr-8 text-white text-xs h-11 focus:outline-none focus:border-primary/50 cursor-pointer min-w-[150px]"
                  >
                    <option value="All">All Models</option>
                    <option value="Open Access">Open Access</option>
                    <option value="Captive">Keep Captive</option>
                    <option value="Group Captive">Group Captive</option>
                    <option value="Third Party Sale">Third Party Sale</option>
                    <option value="Need Consultation">Need Consultation</option>
                  </select>
                  <ChevronDown className="absolute right-2.5 top-4 h-3 w-3 text-white/40 pointer-events-none" />
                </div>
              </div>

              {(searchTerm || categoryFilter !== "All" || procurementFilter !== "All") && (
                <button
                  onClick={() => {
                    setSearchTerm("");
                    setCategoryFilter("All");
                    setProcurementFilter("All");
                    toast.success("Filters cleared.");
                  }}
                  className="text-xs text-primary hover:text-white hover:underline font-bold cursor-pointer h-11 flex items-center transition-colors"
                >
                  Clear Filters
                </button>
              )}

            </div>
          </div>
        </div>

        {/* 3. SUBMISSIONS DATA TABLE */}
        <div className="rounded-2xl border border-white/5 bg-white/[0.01] overflow-hidden shadow-2xl relative">
          {dataLoading ? (
            <div className="flex flex-col items-center justify-center py-24 bg-black/20 border border-white/5 rounded-2xl">
              <div className="relative mb-4">
                <div className="absolute inset-0 rounded-full bg-primary/10 animate-ping" />
                <RefreshCw className="h-8 w-8 text-primary animate-spin relative" />
              </div>
              <p className="text-xs text-deep-foreground/60 font-semibold uppercase tracking-widest">Querying Supabase Postgres...</p>
            </div>
          ) : filteredSubmissions.length === 0 ? (
            <div className="text-center py-24 bg-black/20 border border-white/5 rounded-2xl">
              <Inbox className="h-12 w-12 text-white/10 mx-auto mb-4" />
              <h3 className="text-white font-bold text-lg">No submissions registered</h3>
              <p className="text-xs text-deep-foreground/50 max-w-md mx-auto mt-2">
                There are no Expression of Interest records matching your filters or search terms.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/5 bg-white/[0.02] text-[10px] font-bold text-white uppercase tracking-widest">
                    <th className="py-4.5 px-6">Date Submitted</th>
                    <th className="py-4.5 px-6">Company / Sector</th>
                    <th className="py-4.5 px-6">Contact Representative</th>
                    <th className="py-4.5 px-6">Category Badge</th>
                    <th className="py-4.5 px-6">Procurement Structure</th>
                    <th className="py-4.5 px-6 text-right">Requested Load</th>
                    <th className="py-4.5 px-6 text-center">Record Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/[0.03] text-sm text-deep-foreground/80">
                  {filteredSubmissions.map((sub, index) => {
                    const isIndustrial =
                      sub.consumer_category === "Industrial" || sub.consumer_category === "Data Center";
                    return (
                      <tr
                        key={sub.id}
                        className="hover:bg-white/[0.02] cursor-pointer transition-all duration-200 border-l-[3px] border-l-transparent hover:border-l-primary group"
                        onClick={() => setSelectedSubmission(sub)}
                      >
                        {/* Submission Date */}
                        <td className="py-4 px-6 whitespace-nowrap">
                          <span className="font-bold text-white block text-xs tracking-tight group-hover:text-primary transition-colors">
                            {new Date(sub.created_at).toLocaleDateString("en-IN", {
                              day: "numeric",
                              month: "short",
                              year: "numeric"
                            })}
                          </span>
                          <span className="text-[10px] text-deep-foreground/40 block font-semibold uppercase mt-0.5 tracking-wider">
                            {new Date(sub.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </td>

                        {/* Company / Industry */}
                        <td className="py-4 px-6">
                          <span className="font-bold text-white block truncate max-w-[200px]" title={sub.company_name}>
                            {sub.company_name}
                          </span>
                          <span className="text-[11px] text-deep-foreground/50 block font-semibold uppercase tracking-wider mt-0.5 truncate max-w-[200px]" title={sub.industry_type}>
                            {sub.industry_type}
                          </span>
                        </td>

                        {/* Contact Person */}
                        <td className="py-4 px-6">
                          <span className="font-bold text-deep-foreground/90 block text-xs">
                            {sub.contact_person}
                          </span>
                          <span className="text-[10px] text-deep-foreground/45 block mt-0.5 font-medium uppercase tracking-wider">
                            {sub.designation}
                          </span>
                        </td>

                        {/* Category badge */}
                        <td className="py-4 px-6 whitespace-nowrap">
                          <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-widest border shadow-sm ${
                            isIndustrial
                              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/15'
                              : 'bg-indigo-500/10 text-indigo-400 border-indigo-500/15'
                          }`}>
                            <span className={`h-1.5 w-1.5 rounded-full ${isIndustrial ? 'bg-emerald-400 animate-pulse' : 'bg-indigo-400'}`} />
                            {sub.consumer_category}
                          </span>
                        </td>

                        {/* Procurement Model */}
                        <td className="py-4 px-6 whitespace-nowrap text-xs font-semibold text-deep-foreground/80">
                          {sub.procurement_model}
                        </td>

                        {/* Preferred Load */}
                        <td className="py-4 px-6 text-right font-bold font-display text-white whitespace-nowrap">
                          {sub.required_capacity_mw ? (
                            <span className="text-sm">
                              {sub.required_capacity_mw} <span className="text-[10px] font-extrabold text-primary uppercase">MW</span>
                            </span>
                          ) : (
                            <span className="text-[10px] font-bold text-deep-foreground/40 italic uppercase bg-white/[0.02] border border-white/5 px-2 py-0.5 rounded-md">Consult</span>
                          )}
                        </td>

                        {/* Actions */}
                        <td className="py-4 px-6 text-center whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                          <button
                            onClick={() => setSelectedSubmission(sub)}
                            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/5 border border-white/10 text-xs font-bold text-white hover:bg-primary hover:text-white hover:border-primary hover:scale-105 transition-all duration-200 cursor-pointer"
                          >
                            Audit Sheet <ChevronRight className="h-3 w-3" />
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </main>

      {/* FOOTER */}
      <footer className="border-t border-white/5 bg-black/40 py-8 mt-12 text-center text-xs text-deep-foreground/40">
        <div className="container mx-auto px-4 max-w-7xl flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Database className="h-4 w-4 text-primary" />
            <span className="font-semibold">Supabase Postgres Table: `eoi_submissions`</span>
          </div>
          <p className="font-medium">&copy; 2026 Unite Green Park. Encrypted & Administered Gateway Layers.</p>
        </div>
      </footer>

      {/* -------------------------------------------------------------
          DETAILED VIEW IMMERSIVE SIDE SHEET MODAL
          ------------------------------------------------------------- */}
      {selectedSubmission && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-md overflow-y-auto animate-fade-in"
          onClick={() => setSelectedSubmission(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-3xl rounded-3xl border border-white/10 bg-[#121c2a] text-deep-foreground p-6 md:p-8 shadow-[0_25px_60px_rgba(0,0,0,0.6)] relative my-8 animate-scale-up"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Top decorative stripe */}
            <div className="absolute top-0 left-0 right-0 h-[4px] bg-gradient-brand rounded-t-3xl" />

            {/* Close Button */}
            <button
              type="button"
              className="absolute right-6 top-6 h-9 w-9 rounded-full bg-white/5 hover:bg-white/10 border border-white/10 text-white flex items-center justify-center text-sm font-semibold transition-all cursor-pointer hover:scale-105"
              onClick={() => setSelectedSubmission(null)}
            >
              ✕
            </button>

            {/* Modal Title Banner */}
            <div className="border-b border-white/5 pb-5 mb-6">
              <div className="flex items-center gap-2 text-primary font-bold text-xs uppercase tracking-widest mb-1">
                <Sparkles className="h-3.5 w-3.5" /> Commercial Allocation Audit
              </div>
              <h2 className="text-2xl md:text-3xl font-extrabold font-display text-white tracking-tight">
                {selectedSubmission.company_name}
              </h2>
              <div className="flex flex-wrap gap-x-4 gap-y-2 mt-3 text-[11px] text-deep-foreground/60 font-semibold uppercase tracking-wider">
                <span className="flex items-center gap-1.5 bg-white/5 px-2.5 py-1 rounded-lg border border-white/5">
                  <Calendar className="h-3 w-3 text-primary" /> {formatDate(selectedSubmission.created_at)}
                </span>
                <span className="flex items-center gap-1.5 bg-white/5 px-2.5 py-1 rounded-lg border border-white/5">
                  <Briefcase className="h-3 w-3 text-emerald-400" /> Sector: {selectedSubmission.industry_type}
                </span>
              </div>
            </div>

            {/* Grid container */}
            <div className="grid gap-6 md:grid-cols-2 text-sm max-h-[55vh] overflow-y-auto pr-2 custom-scrollbar">
              
              {/* Section 1: Submitter Info */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-widest text-primary border-b border-white/5 pb-1 flex items-center gap-1.5">
                  <User className="h-3.5 w-3.5" /> Contact Representative
                </h3>
                <div className="space-y-2 bg-black/30 p-4 rounded-2xl border border-white/5 shadow-inner">
                  <div className="flex items-start gap-3">
                    <div className="h-10 w-10 rounded-xl bg-gradient-brand flex items-center justify-center font-bold text-white shadow-md">
                      {selectedSubmission.contact_person ? selectedSubmission.contact_person[0].toUpperCase() : "U"}
                    </div>
                    <div>
                      <span className="font-bold text-white text-sm block">{selectedSubmission.contact_person}</span>
                      <span className="text-[10px] text-deep-foreground/50 font-bold uppercase tracking-wider block mt-0.5">{selectedSubmission.designation}</span>
                    </div>
                  </div>
                  <div className="pt-2 space-y-2.5 border-t border-white/5 mt-3">
                    <div className="flex items-center gap-3">
                      <Mail className="h-4 w-4 text-primary/70 shrink-0" />
                      <a
                        href={`mailto:${selectedSubmission.email}`}
                        className="text-primary hover:underline font-semibold text-xs truncate hover:text-white"
                      >
                        {selectedSubmission.email}
                      </a>
                    </div>
                    <div className="flex items-center gap-3">
                      <Phone className="h-4 w-4 text-primary/70 shrink-0" />
                      <span className="text-white font-bold text-xs">{selectedSubmission.mobile}</span>
                    </div>
                    {selectedSubmission.website && (
                      <div className="flex items-center gap-3">
                        <Globe className="h-4 w-4 text-primary/70 shrink-0" />
                        <a
                          href={`https://${selectedSubmission.website.replace(/^(https?:\/\/)?/, "")}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-primary hover:underline font-semibold text-xs flex items-center gap-1 hover:text-white truncate"
                        >
                          {selectedSubmission.website} <ExternalLink className="h-3 w-3 text-primary" />
                        </a>
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <span className="text-[10px] font-bold text-deep-foreground/50 block uppercase tracking-wider pl-1">Registered Address</span>
                  <div className="bg-black/30 p-4 rounded-2xl border border-white/5 flex items-start gap-2.5 shadow-inner">
                    <MapPin className="h-4 w-4 text-primary/70 mt-0.5 shrink-0" />
                    <span className="text-white text-xs leading-relaxed font-semibold">
                      {selectedSubmission.address}, {selectedSubmission.state}, {selectedSubmission.country}
                    </span>
                  </div>
                </div>
              </div>

              {/* Section 2: Power requirement & metrics */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-widest text-primary border-b border-white/5 pb-1 flex items-center gap-1.5">
                  <Zap className="h-3.5 w-3.5" /> Grid Allocation Specs
                </h3>
                <div className="space-y-3 bg-black/30 p-4 rounded-2xl border border-white/5 shadow-inner font-semibold text-xs">
                  <div className="flex justify-between border-b border-white/5 pb-2">
                    <span className="text-deep-foreground/50">Consumer Category</span>
                    <span className="text-white uppercase tracking-wider font-extrabold">{selectedSubmission.consumer_category}</span>
                  </div>
                  <div className="flex justify-between border-b border-white/5 pb-2">
                    <span className="text-deep-foreground/50">Connected Load (MW)</span>
                    <span className="text-white">{selectedSubmission.connected_load_mw ? `${selectedSubmission.connected_load_mw} MW` : "N/A"}</span>
                  </div>
                  <div className="flex justify-between border-b border-white/5 pb-2">
                    <span className="text-deep-foreground/50">Monthly Consumption (kWh)</span>
                    <span className="text-white">
                      {selectedSubmission.monthly_consumption_kwh ? `${parseFloat(selectedSubmission.monthly_consumption_kwh).toLocaleString("en-IN")} kWh` : "N/A"}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-white/5 pb-2">
                    <span className="text-deep-foreground/50">Current Tariff (INR / kWh)</span>
                    <span className="text-white">
                      {selectedSubmission.current_tariff ? `₹${selectedSubmission.current_tariff} / kWh` : "N/A"}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-white/5 pb-2">
                    <span className="text-deep-foreground/50">Preferred Capacity</span>
                    <span className="text-primary font-bold font-display text-sm">
                      {selectedSubmission.required_capacity_mw ? `${selectedSubmission.required_capacity_mw} MW` : "CONSULTATION"}
                    </span>
                  </div>
                  <div className="flex justify-between pt-0.5">
                    <span className="text-deep-foreground/50">Procurement Model</span>
                    <span className="text-white uppercase tracking-wider font-extrabold">{selectedSubmission.procurement_model}</span>
                  </div>
                </div>

                <div className="space-y-3 bg-black/30 p-3.5 rounded-2xl border border-white/5 text-xs font-semibold">
                  <div className="flex justify-between">
                    <span className="text-deep-foreground/50">Desired Timeline</span>
                    <span className="text-white">{selectedSubmission.supply_timeline || "N/A"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-deep-foreground/50">Start Window</span>
                    <span className="text-white">{selectedSubmission.expected_start_date || "N/A"}</span>
                  </div>
                </div>
              </div>

              {/* Section 3: Full width blocks */}
              <div className="md:col-span-2 space-y-4 pt-2">
                
                {/* Additional requirements */}
                {selectedSubmission.additional_requirements && selectedSubmission.additional_requirements.length > 0 && (
                  <div className="space-y-2">
                    <span className="text-[10px] font-bold text-deep-foreground/50 block uppercase tracking-wider pl-1">Interests & Compliance Objectives</span>
                    <div className="flex flex-wrap gap-2">
                      {selectedSubmission.additional_requirements.map((req: string, idx: number) => (
                        <span key={idx} className="inline-flex items-center gap-1.5 bg-primary/10 border border-primary/20 text-xs px-3.5 py-1.5 rounded-xl text-white font-bold uppercase tracking-wider">
                          <Leaf className="h-3.5 w-3.5 text-primary" /> {req}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Additional comments */}
                {selectedSubmission.comments && (
                  <div className="space-y-2">
                    <span className="text-[10px] font-bold text-deep-foreground/50 block uppercase tracking-wider pl-1">Audit Notes / Comments</span>
                    <div className="bg-black/40 rounded-2xl border-l-[4px] border-primary p-4 italic text-xs leading-relaxed text-deep-foreground/90 font-medium">
                      "{selectedSubmission.comments}"
                    </div>
                  </div>
                )}

              </div>
            </div>

            {/* Bottom Row Actions */}
            <div className="mt-8 pt-5 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-[10px] text-deep-foreground/45 font-bold uppercase tracking-widest bg-white/5 border border-white/5 px-2.5 py-1 rounded-lg">
                <Clock className="h-3.5 w-3.5 text-primary" /> Record ID: {selectedSubmission.id.substring(0, 13)}...
              </div>
              <div className="flex items-center gap-3 w-full sm:w-auto">
                <Button
                  onClick={() => setSelectedSubmission(null)}
                  variant="outline"
                  size="sm"
                  className="w-full sm:w-auto border-white/10 bg-white/[0.01] hover:bg-white/5 text-white text-xs h-10 px-5 rounded-xl cursor-pointer"
                >
                  Dismiss Sheet
                </Button>
                
                <Button
                  asChild
                  size="sm"
                  variant="hero"
                  className="w-full sm:w-auto text-xs bg-primary hover:opacity-95 text-white font-bold h-10 px-5 rounded-xl cursor-pointer transition-all border border-primary/25 shadow-cta"
                >
                  <a
                    href={`mailto:${selectedSubmission.email}?subject=Re: Expression of Interest in Unite Solar Allocation - ${selectedSubmission.company_name}&body=Dear ${selectedSubmission.contact_person},%0D%0A%0D%0AThank you for submitting your Expression of Interest for green power allocation at Unite Renewable Energy Park.%0D%0A%0D%0AWe have analyzed your requirements and would love to arrange a introductory technical call to discuss your procurement model (${selectedSubmission.procurement_model}).%0D%0A%0D%0ABest regards,%0D%0AUnite Solar Allocation Team`}
                    className="inline-flex items-center gap-1.5"
                  >
                    <Mail className="h-3.5 w-3.5" /> Dispatch Reply Email
                  </a>
                </Button>
              </div>
            </div>

          </div>
        </div>
      )}
      <Toaster position="top-right" theme="dark" closeButton />
    </div>
  );
}
