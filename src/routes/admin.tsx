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
  CheckCircle2
} from "lucide-react";

import { verifyAdminPassword, getAdminSubmissions } from "@/lib/eoi.functions";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin Portal | Unite Renewable Energy Park" },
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
      toast.success("Dashboard data refreshed.");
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
      <div className="flex min-h-screen items-center justify-center bg-deep text-deep-foreground relative overflow-hidden px-4">
        {/* Subtle light glowing circles in background */}
        <div className="absolute top-1/4 left-1/4 h-80 w-80 rounded-full bg-primary/10 blur-[100px] pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 h-80 w-80 rounded-full bg-secondary/10 blur-[100px] pointer-events-none" />

        <div className="w-full max-w-md z-10 animate-fade-in">
          <div className="text-center mb-8">
            <img
              src="https://www.unitegreenpark.com/unitelogo.png"
              alt="Unite Solar Logo"
              className="mx-auto max-h-16 w-auto mb-4"
            />
            <h1 className="font-display text-2xl font-bold tracking-tight text-white">
              Unite Solar Admin
            </h1>
            <p className="text-xs uppercase tracking-widest text-deep-foreground/60 mt-1">
              Secure Allocation Access
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-white/5 p-8 shadow-2xl backdrop-blur-xl">
            <div className="flex justify-center mb-6">
              <div className="p-3 bg-white/10 rounded-full text-primary border border-white/15">
                <KeyRound className="h-6 w-6" />
              </div>
            </div>

            <form onSubmit={handleLogin} className="space-y-6">
              <div className="space-y-2">
                <label className="text-xs font-semibold tracking-wider text-deep-foreground/80 uppercase">
                  Security Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter admin access key"
                    className="w-full rounded-lg border border-white/10 bg-black/20 py-3 pl-10 pr-10 text-white placeholder-white/30 focus:border-primary/50 focus:outline-none focus:ring-1 focus:ring-primary/50 transition-all text-sm"
                    disabled={authLoading}
                  />
                  <Lock className="absolute left-3.5 top-3.5 h-4 w-4 text-white/30" />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3.5 top-3.5 text-white/30 hover:text-white transition-colors"
                    disabled={authLoading}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={authLoading}
                className="w-full relative flex items-center justify-center gap-2 rounded-lg bg-gradient-brand py-3 text-sm font-semibold text-white shadow-cta hover:opacity-95 transition-all cursor-pointer disabled:opacity-50"
              >
                {authLoading ? (
                  <>
                    <RefreshCw className="h-4 w-4 animate-spin" />
                    Authenticating Server...
                  </>
                ) : (
                  <>
                    <Unlock className="h-4 w-4" />
                    Access Dashboard
                  </>
                )}
              </button>
            </form>
          </div>

          <div className="text-center mt-6">
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-xs text-deep-foreground/60 hover:text-white transition-colors"
            >
              Back to Homepage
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
    <div className="min-h-screen bg-deep text-deep-foreground flex flex-col relative">
      {/* HEADER NAVBAR */}
      <header className="sticky top-0 z-40 border-b border-white/5 bg-deep/90 backdrop-blur-md">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <img
              src="https://www.unitegreenpark.com/unitelogo.png"
              alt="Unite Solar Logo"
              className="max-h-10 w-auto"
            />
            <div className="hidden sm:block border-l border-white/10 pl-3">
              <span className="text-xs uppercase tracking-widest text-primary font-bold">Admin Portal</span>
              <p className="text-[10px] uppercase text-deep-foreground/60 leading-none">Unite Green Park Gateway</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-1.5 text-xs text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-full">
              <div className="h-1.5 w-1.5 bg-emerald-400 rounded-full animate-pulse" />
              Secure Session
            </div>

            <Button
              onClick={handleLogout}
              variant="outline"
              size="sm"
              className="border-white/10 hover:bg-white/5 text-xs text-white"
            >
              <LogOut className="h-3.5 w-3.5 mr-1" /> Logout
            </Button>
          </div>
        </div>
      </header>

      {/* DASHBOARD CONTENT CONTAINER */}
      <main className="flex-1 container mx-auto px-4 py-8 max-w-7xl animate-fade-in">
        
        {/* TOP WELCOME BAR */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="font-display text-2xl md:text-3xl font-extrabold text-white">
              EOI Submissions Gate
            </h1>
            <p className="text-sm text-deep-foreground/70 mt-1">
              Real-time solar allocation expressions of interest. Fully secure database connection.
            </p>
          </div>

          <div className="flex items-center gap-3 self-start md:self-auto">
            {lastRefreshed && (
              <span className="text-xs text-deep-foreground/50">
                Updated: {lastRefreshed.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
              </span>
            )}
            <Button
              onClick={handleRefresh}
              disabled={dataLoading}
              size="sm"
              variant="outline"
              className="border-white/10 hover:bg-white/5 text-white text-xs h-9"
            >
              <RefreshCw className={`h-3.5 w-3.5 mr-1 ${dataLoading ? 'animate-spin' : ''}`} />
              Refresh
            </Button>

            <Button
              onClick={handleExportCSV}
              disabled={dataLoading || filteredSubmissions.length === 0}
              size="sm"
              variant="hero"
              className="text-xs h-9 bg-primary text-white font-semibold hover:opacity-95 cursor-pointer"
            >
              <Download className="h-3.5 w-3.5 mr-1" /> Export CSV
            </Button>
          </div>
        </div>

        {/* 1. STATISTICS GRID */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          
          {/* Card 1: Total submissions */}
          <div className="rounded-xl border border-white/10 bg-white/5 p-4 flex items-center gap-4 transition-transform hover:scale-[1.01]">
            <div className="p-3 rounded-lg bg-primary/10 text-primary">
              <Inbox className="h-5 w-5" />
            </div>
            <div>
              <span className="text-xs text-deep-foreground/60 font-semibold uppercase tracking-wider block">Total Submissions</span>
              <span className="text-2xl font-bold font-display text-white mt-0.5 block">{stats.total}</span>
            </div>
          </div>

          {/* Card 2: Industrial Leads */}
          <div className="rounded-xl border border-white/10 bg-white/5 p-4 flex items-center gap-4 transition-transform hover:scale-[1.01]">
            <div className="p-3 rounded-lg bg-teal-500/10 text-teal-400">
              <Factory className="h-5 w-5" />
            </div>
            <div>
              <span className="text-xs text-deep-foreground/60 font-semibold uppercase tracking-wider block">Industrial Leads</span>
              <span className="text-2xl font-bold font-display text-white mt-0.5 block">{stats.industrialLeads}</span>
            </div>
          </div>

          {/* Card 3: Commercial & Retail Leads */}
          <div className="rounded-xl border border-white/10 bg-white/5 p-4 flex items-center gap-4 transition-transform hover:scale-[1.01]">
            <div className="p-3 rounded-lg bg-indigo-500/10 text-indigo-400">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <span className="text-xs text-deep-foreground/60 font-semibold uppercase tracking-wider block">Retail & Others</span>
              <span className="text-2xl font-bold font-display text-white mt-0.5 block">{stats.retailLeads}</span>
            </div>
          </div>

          {/* Card 4: Total Capacity Requested */}
          <div className="rounded-xl border border-white/10 bg-white/5 p-4 flex items-center gap-4 transition-transform hover:scale-[1.01]">
            <div className="p-3 rounded-lg bg-amber-500/10 text-amber-400">
              <TrendingUp className="h-5 w-5" />
            </div>
            <div>
              <span className="text-xs text-deep-foreground/60 font-semibold uppercase tracking-wider block">Allocated Target</span>
              <span className="text-2xl font-bold font-display text-white mt-0.5 block">{stats.totalMwRequested} <span className="text-xs text-amber-400">MW</span></span>
            </div>
          </div>

        </div>

        {/* 2. FILTER & TOOLBAR CARD */}
        <div className="rounded-xl border border-white/10 bg-white/5 p-5 mb-6">
          <div className="flex flex-col lg:flex-row lg:items-center gap-4">
            
            {/* Search inputs */}
            <div className="flex-1 relative">
              <Search className="absolute left-3.5 top-3.5 h-4 w-4 text-deep-foreground/40" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search by company name, contact, email or industry..."
                className="w-full rounded-lg border border-white/10 bg-black/20 py-2.5 pl-10 pr-4 text-white placeholder-white/30 focus:border-primary/50 focus:outline-none focus:ring-1 focus:ring-primary/50 transition-all text-sm h-11"
              />
            </div>

            {/* Filters */}
            <div className="flex flex-wrap items-center gap-4">
              
              {/* Category selector */}
              <div className="flex items-center gap-2">
                <span className="text-xs text-deep-foreground/60 font-medium whitespace-nowrap"><Filter className="h-3 w-3 inline mr-1" /> Category:</span>
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="rounded-lg border border-white/10 bg-[#172535] py-2 px-3 text-white text-xs h-11 focus:outline-none focus:border-primary/50 cursor-pointer min-w-[130px]"
                >
                  <option value="All">All Categories</option>
                  <option value="Industrial">Industrial</option>
                  <option value="Commercial">Commercial</option>
                  <option value="Retail">Retail</option>
                  <option value="Institutional">Institutional</option>
                  <option value="Data Center">Data Center</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              {/* Procurement Model Selector */}
              <div className="flex items-center gap-2">
                <span className="text-xs text-deep-foreground/60 font-medium whitespace-nowrap"><SlidersHorizontal className="h-3 w-3 inline mr-1" /> Model:</span>
                <select
                  value={procurementFilter}
                  onChange={(e) => setProcurementFilter(e.target.value)}
                  className="rounded-lg border border-white/10 bg-[#172535] py-2 px-3 text-white text-xs h-11 focus:outline-none focus:border-primary/50 cursor-pointer min-w-[150px]"
                >
                  <option value="All">All Models</option>
                  <option value="Open Access">Open Access</option>
                  <option value="Captive">Keep Captive</option>
                  <option value="Group Captive">Group Captive</option>
                  <option value="Third Party Sale">Third Party Sale</option>
                  <option value="Need Consultation">Need Consultation</option>
                </select>
              </div>

              {(searchTerm || categoryFilter !== "All" || procurementFilter !== "All") && (
                <button
                  onClick={() => {
                    setSearchTerm("");
                    setCategoryFilter("All");
                    setProcurementFilter("All");
                    toast.success("Filters cleared.");
                  }}
                  className="text-xs text-primary hover:underline font-medium hover:text-white cursor-pointer h-11 flex items-center"
                >
                  Reset Filters
                </button>
              )}

            </div>
          </div>
        </div>

        {/* 3. SUBMISSIONS DATA TABLE */}
        <div className="rounded-xl border border-white/10 bg-white/5 overflow-hidden shadow-xl">
          {dataLoading ? (
            <div className="flex flex-col items-center justify-center py-20 bg-black/10">
              <RefreshCw className="h-8 w-8 text-primary animate-spin mb-3" />
              <p className="text-sm text-deep-foreground/60">Fetching latest database allocations...</p>
            </div>
          ) : filteredSubmissions.length === 0 ? (
            <div className="text-center py-20 bg-black/10 px-4">
              <Inbox className="h-10 w-10 text-deep-foreground/30 mx-auto mb-3" />
              <h3 className="text-white font-semibold text-base">No allocations found</h3>
              <p className="text-xs text-deep-foreground/60 max-w-md mx-auto mt-1">
                There are no matching expressions of interest matching your search terms or filter selection.
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-white/10 bg-black/30 text-xs font-bold text-white uppercase tracking-wider">
                    <th className="py-4 px-5">Submission Date</th>
                    <th className="py-4 px-5">Company / Industry</th>
                    <th className="py-4 px-5">Contact Person</th>
                    <th className="py-4 px-5">Category</th>
                    <th className="py-4 px-5">Procurement Model</th>
                    <th className="py-4 px-5 text-right">Pref. Load (MW)</th>
                    <th className="py-4 px-5 text-center">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-sm text-deep-foreground/90">
                  {filteredSubmissions.map((sub) => {
                    const isIndustrial =
                      sub.consumer_category === "Industrial" || sub.consumer_category === "Data Center";
                    return (
                      <tr
                        key={sub.id}
                        className="hover:bg-white/[0.02] cursor-pointer transition-colors"
                        onClick={() => setSelectedSubmission(sub)}
                      >
                        {/* Submission Date */}
                        <td className="py-4 px-5 whitespace-nowrap">
                          <span className="font-medium text-white block text-xs">
                            {new Date(sub.created_at).toLocaleDateString("en-IN", {
                              day: "numeric",
                              month: "short",
                              year: "numeric"
                            })}
                          </span>
                          <span className="text-[10px] text-deep-foreground/50 block">
                            {new Date(sub.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                          </span>
                        </td>

                        {/* Company / Industry */}
                        <td className="py-4 px-5">
                          <span className="font-semibold text-white block truncate max-w-[200px]" title={sub.company_name}>
                            {sub.company_name}
                          </span>
                          <span className="text-xs text-deep-foreground/60 block truncate max-w-[200px]" title={sub.industry_type}>
                            {sub.industry_type}
                          </span>
                        </td>

                        {/* Contact Person */}
                        <td className="py-4 px-5">
                          <span className="font-medium text-deep-foreground/95 block text-xs">
                            {sub.contact_person}
                          </span>
                          <span className="text-[11px] text-deep-foreground/50 block">
                            {sub.designation}
                          </span>
                        </td>

                        {/* Category badge */}
                        <td className="py-4 px-5 whitespace-nowrap">
                          <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold tracking-wide border ${
                            isIndustrial
                              ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                              : 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20'
                          }`}>
                            {sub.consumer_category}
                          </span>
                        </td>

                        {/* Procurement Model */}
                        <td className="py-4 px-5 whitespace-nowrap text-xs text-deep-foreground/85">
                          {sub.procurement_model}
                        </td>

                        {/* Preferred Load */}
                        <td className="py-4 px-5 text-right font-bold font-display text-white whitespace-nowrap">
                          {sub.required_capacity_mw ? (
                            <>
                              {sub.required_capacity_mw} <span className="text-[10px] font-normal text-primary">MW</span>
                            </>
                          ) : (
                            <span className="text-xs font-normal text-deep-foreground/40 italic">Consultation</span>
                          )}
                        </td>

                        {/* Actions */}
                        <td className="py-4 px-5 text-center whitespace-nowrap" onClick={(e) => e.stopPropagation()}>
                          <button
                            onClick={() => setSelectedSubmission(sub)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-white/5 border border-white/10 text-xs font-medium text-white hover:bg-white/10 hover:text-primary transition-all cursor-pointer"
                          >
                            Details <ChevronRight className="h-3 w-3" />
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
      <footer className="border-t border-white/5 bg-black/20 py-6 mt-12 text-center text-xs text-deep-foreground/40">
        <p>&copy; 2026 Unite Solar. All rights reserved. Managed with strict postgres cryptographic layers.</p>
      </footer>

      {/* -------------------------------------------------------------
          DETAILED VIEW MODAL DRAWER
          ------------------------------------------------------------- */}
      {selectedSubmission && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm overflow-y-auto"
          onClick={() => setSelectedSubmission(null)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-3xl rounded-2xl border border-white/15 bg-[#172535] text-deep-foreground p-6 md:p-8 shadow-2xl relative my-8"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              type="button"
              className="absolute right-5 top-5 h-8 w-8 rounded-full bg-white/5 hover:bg-white/10 text-white flex items-center justify-center text-sm font-medium transition-all cursor-pointer"
              onClick={() => setSelectedSubmission(null)}
            >
              ✕
            </button>

            {/* Modal Title Banner */}
            <div className="border-b border-white/10 pb-4 mb-6">
              <div className="flex items-center gap-2 text-primary font-semibold text-xs uppercase tracking-wider mb-1">
                <Sparkles className="h-3 w-3" /> Expression of Interest Record
              </div>
              <h2 className="text-xl md:text-2xl font-bold font-display text-white">
                {selectedSubmission.company_name}
              </h2>
              <div className="flex flex-wrap gap-x-4 gap-y-1.5 mt-2 text-xs text-deep-foreground/60">
                <span className="flex items-center gap-1">
                  <Calendar className="h-3 w-3" /> {formatDate(selectedSubmission.created_at)}
                </span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <Briefcase className="h-3 w-3 text-emerald-400" /> Industry: {selectedSubmission.industry_type}
                </span>
              </div>
            </div>

            {/* Grid container */}
            <div className="grid gap-6 md:grid-cols-2 text-sm max-h-[60vh] overflow-y-auto pr-1">
              
              {/* Section 1: Submitter Info */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-widest text-primary border-b border-white/5 pb-1">
                  Contact Information
                </h3>
                <div className="space-y-2 bg-black/20 p-3 rounded-lg border border-white/5">
                  <div className="flex items-start gap-2.5">
                    <User className="h-4 w-4 text-deep-foreground/50 mt-0.5" />
                    <div>
                      <span className="font-semibold text-white block">{selectedSubmission.contact_person}</span>
                      <span className="text-xs text-deep-foreground/60">{selectedSubmission.designation}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Mail className="h-4 w-4 text-deep-foreground/50" />
                    <a
                      href={`mailto:${selectedSubmission.email}`}
                      className="text-primary hover:underline truncate hover:text-white"
                    >
                      {selectedSubmission.email}
                    </a>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <Phone className="h-4 w-4 text-deep-foreground/50" />
                    <span className="text-white font-medium">{selectedSubmission.mobile}</span>
                  </div>
                  {selectedSubmission.website && (
                    <div className="flex items-center gap-2.5">
                      <Globe className="h-4 w-4 text-deep-foreground/50" />
                      <a
                        href={`https://${selectedSubmission.website.replace(/^(https?:\/\/)?/, "")}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary hover:underline flex items-center gap-1 hover:text-white truncate"
                      >
                        {selectedSubmission.website} <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <span className="text-xs font-semibold text-deep-foreground/60 block uppercase tracking-wider">Registered Office Address</span>
                  <div className="bg-black/20 p-3 rounded-lg border border-white/5 flex items-start gap-2">
                    <MapPin className="h-4 w-4 text-deep-foreground/50 mt-0.5 shrink-0" />
                    <span className="text-white text-xs leading-relaxed">
                      {selectedSubmission.address}, {selectedSubmission.state}, {selectedSubmission.country}
                    </span>
                  </div>
                </div>
              </div>

              {/* Section 2: Power requirement & metrics */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-widest text-primary border-b border-white/5 pb-1">
                  Power Allocation Details
                </h3>
                <div className="space-y-3 bg-black/20 p-4 rounded-lg border border-white/5">
                  <div className="flex justify-between border-b border-white/5 pb-2">
                    <span className="text-xs text-deep-foreground/60">Consumer Category</span>
                    <span className="font-semibold text-white">{selectedSubmission.consumer_category}</span>
                  </div>
                  <div className="flex justify-between border-b border-white/5 pb-2">
                    <span className="text-xs text-deep-foreground/60">Connected Load (MW)</span>
                    <span className="font-semibold text-white">
                      {selectedSubmission.connected_load_mw ? `${selectedSubmission.connected_load_mw} MW` : "N/A"}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-white/5 pb-2">
                    <span className="text-xs text-deep-foreground/60">Monthly Consumption (kWh)</span>
                    <span className="font-semibold text-white">
                      {selectedSubmission.monthly_consumption_kwh ? `${parseFloat(selectedSubmission.monthly_consumption_kwh).toLocaleString("en-IN")} kWh` : "N/A"}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-white/5 pb-2">
                    <span className="text-xs text-deep-foreground/60">Current Tariff (INR / kWh)</span>
                    <span className="font-semibold text-white">
                      {selectedSubmission.current_tariff ? `₹${selectedSubmission.current_tariff} / kWh` : "N/A"}
                    </span>
                  </div>
                  <div className="flex justify-between border-b border-white/5 pb-2">
                    <span className="text-xs text-deep-foreground/60">Preferred Solar Capacity (MW)</span>
                    <span className="font-bold text-emerald-400 font-display">
                      {selectedSubmission.required_capacity_mw ? `${selectedSubmission.required_capacity_mw} MW` : "Needs Consultation"}
                    </span>
                  </div>
                  <div className="flex justify-between pt-0.5">
                    <span className="text-xs text-deep-foreground/60">Procurement Model</span>
                    <span className="font-semibold text-white">{selectedSubmission.procurement_model}</span>
                  </div>
                </div>

                <div className="space-y-3 bg-black/20 p-3 rounded-lg border border-white/5">
                  <div className="flex justify-between">
                    <span className="text-xs text-deep-foreground/60">Expected Supply Timeline</span>
                    <span className="text-xs font-semibold text-white">{selectedSubmission.supply_timeline || "N/A"}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-xs text-deep-foreground/60">Expected Start Date</span>
                    <span className="text-xs font-semibold text-white">{selectedSubmission.expected_start_date || "N/A"}</span>
                  </div>
                </div>
              </div>

              {/* Section 3: Full width blocks */}
              <div className="md:col-span-2 space-y-4 pt-2">
                
                {/* Additional requirements */}
                {selectedSubmission.additional_requirements && selectedSubmission.additional_requirements.length > 0 && (
                  <div className="space-y-2">
                    <span className="text-xs font-semibold text-deep-foreground/60 block uppercase tracking-wider">Additional Service Interests</span>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedSubmission.additional_requirements.map((req: string, idx: number) => (
                        <span key={idx} className="inline-flex items-center gap-1 bg-primary/10 border border-primary/20 text-xs px-2.5 py-1 rounded-full text-white font-medium">
                          <CheckCircle2 className="h-3 w-3 text-primary" /> {req}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Additional comments */}
                {selectedSubmission.comments && (
                  <div className="space-y-2">
                    <span className="text-xs font-semibold text-deep-foreground/60 block uppercase tracking-wider">Submitter's Additional Comments</span>
                    <div className="bg-black/35 rounded-lg border-l-4 border-primary p-4 italic text-xs leading-relaxed text-deep-foreground/90">
                      "{selectedSubmission.comments}"
                    </div>
                  </div>
                )}

              </div>
            </div>

            {/* Bottom Row Actions */}
            <div className="mt-8 pt-4 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-1.5 text-xs text-deep-foreground/50">
                <Clock className="h-3.5 w-3.5" /> Table ID: {selectedSubmission.id}
              </div>
              <div className="flex items-center gap-3 w-full sm:w-auto">
                <Button
                  onClick={() => setSelectedSubmission(null)}
                  variant="outline"
                  size="sm"
                  className="w-full sm:w-auto border-white/10 hover:bg-white/5 text-white text-xs h-9"
                >
                  Close Record
                </Button>
                
                <Button
                  asChild
                  size="sm"
                  variant="hero"
                  className="w-full sm:w-auto text-xs bg-primary hover:opacity-95 text-white font-bold h-9 cursor-pointer"
                >
                  <a
                    href={`mailto:${selectedSubmission.email}?subject=Re: Expression of Interest in Unite Solar Allocation - ${selectedSubmission.company_name}&body=Dear ${selectedSubmission.contact_person},%0D%0A%0D%0AThank you for submitting your Expression of Interest for green power allocation at Unite Renewable Energy Park.%0D%0A%0D%0AWe have analyzed your requirements and would love to arrange a introductory technical call to discuss your procurement model (${selectedSubmission.procurement_model}).%0D%0A%0D%0ABest regards,%0D%0AUnite Solar Allocation Team`}
                    className="inline-flex items-center gap-1.5"
                  >
                    <Mail className="h-3.5 w-3.5" /> Direct Email Reply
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
