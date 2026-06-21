import { useState } from "react";
import { useForm, Controller, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { CheckCircle2, Loader2, Sparkles, AlertCircle, HelpCircle, Check, ArrowRight } from "lucide-react";

import { submitEoi, eoiSchema, type EoiInput } from "@/lib/eoi.functions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";

const consumerCategories = [
  "Industrial",
  "Commercial",
  "Retail",
  "Institutional",
  "Data Center",
  "Other",
] as const;

const procurementModels = [
  "Open Access",
  "Captive",
  "Group Captive",
  "Third Party Sale",
  "Need Consultation",
] as const;

const timelines = [
  "Immediate (0-3 Months)",
  "Within 6 Months",
  "Within 12 Months",
  "Within 18 Months",
  "Within 24 Months",
] as const;

const additionalOptions = [
  "Carbon Credit Benefits",
  "ESG Compliance Support",
  "Sustainability Reporting",
  "Renewable Energy Certificates",
  "Captive Structure Consultation",
  "Group Captive Consultation",
  "Multi-State Power Supply",
  "Dedicated Renewable Allocation",
] as const;

function Field({
  label,
  required,
  error,
  helpText,
  children,
}: {
  label: string;
  required?: boolean;
  error?: string;
  helpText?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between pl-1">
        <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground/80 flex items-center gap-1">
          {label}
          {required && <span className="text-emerald-500 font-extrabold">*</span>}
        </Label>
        {helpText && (
          <div className="group relative">
            <HelpCircle className="h-3.5 w-3.5 text-muted-foreground/40 hover:text-muted-foreground transition-colors cursor-help" />
            <div className="absolute right-0 bottom-full mb-2 w-48 rounded-lg bg-black/90 p-2 text-[10px] text-white opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-20 shadow-md">
              {helpText}
            </div>
          </div>
        )}
      </div>
      <div className="relative">
        {children}
      </div>
      {error && (
        <p className="text-[11px] text-red-500 font-semibold flex items-center gap-1 pl-1 animate-fade-in">
          <AlertCircle className="h-3 w-3 shrink-0" />
          {error}
        </p>
      )}
    </div>
  );
}

function SectionHeading({ children, icon: Icon }: { children: React.ReactNode; icon?: any }) {
  return (
    <div className="space-y-2 pb-2 border-b border-border/10">
      <div className="flex items-center gap-2">
        {Icon && <Icon className="h-5 w-5 text-primary" />}
        <h3 className="text-base font-bold tracking-tight text-foreground font-display uppercase tracking-wider">
          {children}
        </h3>
      </div>
      <div className="h-[3px] w-12 rounded-full bg-gradient-brand" />
    </div>
  );
}

export function EoiForm() {
  const submit = useServerFn(submitEoi);
  const [submitted, setSubmitted] = useState(false);

  const {
    register,
    handleSubmit,
    control,
    formState: { errors, isSubmitting },
  } = useForm<EoiInput>({
    resolver: zodResolver(eoiSchema) as unknown as Resolver<EoiInput>,
    defaultValues: {
      consumerCategory: undefined,
      procurementModel: undefined,
      additionalRequirements: [],
      country: "India",
    },
  });

  const onSubmit = async (data: EoiInput) => {
    try {
      await submit({ data });
      setSubmitted(true);
      toast.success("Expression of Interest submitted successfully!");
    } catch {
      toast.error("Submission failed. Please try again.");
    }
  };

  if (submitted) {
    return (
      <div className="relative rounded-3xl border border-primary/20 bg-gradient-to-b from-[#131f2f] to-[#0b1320] p-8 md:p-12 text-center shadow-[0_20px_50px_rgba(0,0,0,0.4)] backdrop-blur-xl overflow-hidden animate-fade-in">
        {/* Glow spotlight behind */}
        <div className="absolute top-[-50%] left-[-50%] h-[200%] w-[200%] rounded-full bg-primary/5 blur-[120px] pointer-events-none" />
        
        <div className="relative z-10 space-y-6">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 shadow-[0_0_30px_rgba(16,185,129,0.1)]">
            <CheckCircle2 className="h-10 w-10 animate-bounce" />
          </div>
          
          <div className="space-y-3">
            <span className="text-xs uppercase tracking-widest text-primary font-extrabold">Submission Received</span>
            <h3 className="font-display text-2xl md:text-3xl font-extrabold text-white">Your Interest Has Been Registered!</h3>
            <p className="mx-auto max-w-lg text-sm text-deep-foreground/75 leading-relaxed">
              Thank you for submitting your Expression of Interest. Our elite technical and project development team is now evaluating your requirement parameters.
            </p>
          </div>

          <div className="mx-auto max-w-md rounded-2xl border border-white/5 bg-white/[0.02] p-5 text-left text-xs space-y-3">
            <div className="flex gap-2.5 items-start">
              <Check className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
              <p className="text-white/80 font-medium">A dedicated account partner is assigned to review your connection specifications.</p>
            </div>
            <div className="flex gap-2.5 items-start">
              <Check className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
              <p className="text-white/80 font-medium">We will generate an initial capacity allocation feasibility assessment and structural proposal.</p>
            </div>
            <div className="flex gap-2.5 items-start">
              <Check className="h-4 w-4 text-emerald-400 shrink-0 mt-0.5" />
              <p className="text-white/80 font-medium">Our desk will contact your registered official email/phone within 24 to 48 hours.</p>
            </div>
          </div>

          <p className="text-[11px] text-deep-foreground/50 uppercase tracking-wider font-semibold">
            Unite Renewable Energy Park · SP Clean Energy Pvt Ltd
          </p>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-10 rounded-3xl border border-border bg-card p-6 shadow-card-soft md:p-10 relative overflow-hidden transition-all hover:shadow-[0_15px_40px_-5px_rgba(0,0,0,0.05)]"
      noValidate
    >
      {/* Decorative top strip */}
      <div className="absolute top-0 left-0 right-0 h-[4px] bg-gradient-brand" />

      {/* Intro Header */}
      <div className="flex items-center gap-3 bg-accent/30 rounded-2xl p-4 border border-accent/40">
        <div className="p-2.5 bg-primary/10 rounded-xl text-primary shrink-0">
          <Sparkles className="h-5 w-5 animate-pulse" />
        </div>
        <div>
          <p className="text-[10px] uppercase tracking-widest text-primary font-extrabold">200 MW Grid Allocation Pool</p>
          <p className="text-xs text-muted-foreground/80 mt-0.5">Please provide precise technical details for a rapid solar capacity feasibility study.</p>
        </div>
      </div>

      {/* Section 1: Contact Information */}
      <div className="space-y-6">
        <SectionHeading icon={Sparkles}>Organization & Contact Details</SectionHeading>
        <div className="grid gap-6 md:grid-cols-2">
          <Field label="Company Name" required error={errors.companyName?.message}>
            <Input 
              {...register("companyName")} 
              placeholder="e.g. SRM Industries Ltd" 
              maxLength={200}
              className="rounded-xl focus:ring-1 focus:ring-primary focus:border-primary transition-all h-11"
            />
          </Field>
          <Field label="Industry Type" required error={errors.industryType?.message} helpText="The core commercial sector or nature of operations.">
            <Input 
              {...register("industryType")} 
              placeholder="e.g. Manufacturing, IT, Pharma, Retail" 
              maxLength={150} 
              className="rounded-xl focus:ring-1 focus:ring-primary focus:border-primary transition-all h-11"
            />
          </Field>
          <Field label="Contact Person" required error={errors.contactPerson?.message}>
            <Input 
              {...register("contactPerson")} 
              placeholder="Full name of representative" 
              maxLength={150} 
              className="rounded-xl focus:ring-1 focus:ring-primary focus:border-primary transition-all h-11"
            />
          </Field>
          <Field label="Designation" required error={errors.designation?.message}>
            <Input 
              {...register("designation")} 
              placeholder="e.g. Director, Infrastructure Head" 
              maxLength={150} 
              className="rounded-xl focus:ring-1 focus:ring-primary focus:border-primary transition-all h-11"
            />
          </Field>
          <Field label="Official Email Address" required error={errors.email?.message} helpText="All feasibility proposals and structural offers are dispatched here.">
            <Input 
              type="email" 
              {...register("email")} 
              placeholder="name@company.com" 
              maxLength={255} 
              className="rounded-xl focus:ring-1 focus:ring-primary focus:border-primary transition-all h-11"
            />
          </Field>
          <Field label="Mobile Number" required error={errors.mobile?.message}>
            <Input 
              type="tel" 
              {...register("mobile")} 
              placeholder="+91 XXXXX XXXXX" 
              maxLength={20} 
              className="rounded-xl focus:ring-1 focus:ring-primary focus:border-primary transition-all h-11"
            />
          </Field>
          <Field label="Website" required error={errors.website?.message}>
            <Input 
              {...register("website")} 
              placeholder="www.company.com" 
              maxLength={255} 
              className="rounded-xl focus:ring-1 focus:ring-primary focus:border-primary transition-all h-11"
            />
          </Field>
          <Field label="Registered Office Address" required error={errors.address?.message}>
            <Input 
              {...register("address")} 
              placeholder="Full corporate headquarters address" 
              maxLength={600} 
              className="rounded-xl focus:ring-1 focus:ring-primary focus:border-primary transition-all h-11"
            />
          </Field>
          <Field label="State" required error={errors.state?.message}>
            <Input 
              {...register("state")} 
              placeholder="State" 
              maxLength={100} 
              className="rounded-xl focus:ring-1 focus:ring-primary focus:border-primary transition-all h-11"
            />
          </Field>
          <Field label="Country" required error={errors.country?.message}>
            <Input 
              {...register("country")} 
              placeholder="Country" 
              maxLength={100} 
              className="rounded-xl focus:ring-1 focus:ring-primary focus:border-primary transition-all h-11"
            />
          </Field>
        </div>
      </div>

      {/* Section 2: Power Requirement Details */}
      <div className="space-y-6">
        <SectionHeading icon={ArrowRight}>Power Requirement Details</SectionHeading>
        
        <Field label="Consumer Category" required error={errors.consumerCategory?.message} helpText="Select the category that best outlines your organization's property profile.">
          <Controller
            control={control}
            name="consumerCategory"
            render={({ field }) => (
              <RadioGroup
                value={field.value}
                onValueChange={field.onChange}
                className="grid grid-cols-2 gap-3 md:grid-cols-3"
              >
                {consumerCategories.map((c) => (
                  <label
                    key={c}
                    className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-input px-4 py-3 text-sm transition-all hover:bg-accent/40 hover:border-primary/30 has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-accent font-medium shadow-sm cursor-pointer select-none"
                  >
                    <RadioGroupItem value={c} id={`cat-${c}`} className="text-primary focus:ring-primary" />
                    {c}
                  </label>
                ))}
              </RadioGroup>
            )}
          />
        </Field>

        <div className="grid gap-6 md:grid-cols-2">
          <Field label="Current Connected Load (MW)" error={errors.connectedLoadMw?.message} helpText="The total active connection capacity granted by your utility in Megawatts.">
            <Input 
              type="number" 
              step="any" 
              min="0" 
              {...register("connectedLoadMw")} 
              placeholder="e.g. 5" 
              className="rounded-xl focus:ring-1 focus:ring-primary focus:border-primary transition-all h-11"
            />
          </Field>
          <Field label="Monthly Electricity Consumption (kWh)" error={errors.monthlyConsumptionKwh?.message} helpText="Your average monthly energy usage in Kilowatt-Hours from bills.">
            <Input 
              type="number" 
              step="any" 
              min="0" 
              {...register("monthlyConsumptionKwh")} 
              placeholder="e.g. 250000" 
              className="rounded-xl focus:ring-1 focus:ring-primary focus:border-primary transition-all h-11"
            />
          </Field>
          <Field label="Current Electricity Tariff (₹/kWh)" error={errors.currentTariff?.message} helpText="The rate charged by your current electricity provider.">
            <Input 
              type="number" 
              step="any" 
              min="0" 
              {...register("currentTariff")} 
              placeholder="e.g. 8.50" 
              className="rounded-xl focus:ring-1 focus:ring-primary focus:border-primary transition-all h-11"
            />
          </Field>
          <Field label="Preferred Solar Capacity Required (MW)" error={errors.requiredCapacityMw?.message} helpText="The solar allocation requested from Unite Renewable Energy Park in MW.">
            <Input 
              type="number" 
              step="any" 
              min="0" 
              {...register("requiredCapacityMw")} 
              placeholder="e.g. 10" 
              className="rounded-xl focus:ring-1 focus:ring-primary focus:border-primary transition-all h-11"
            />
          </Field>
        </div>

        <Field label="Power Procurement Model" required error={errors.procurementModel?.message} helpText="Select your planned power structure model. If unsure, select consultation.">
          <Controller
            control={control}
            name="procurementModel"
            render={({ field }) => (
              <RadioGroup
                value={field.value}
                onValueChange={field.onChange}
                className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3"
              >
                {procurementModels.map((m) => (
                  <label
                    key={m}
                    className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-input px-4 py-3 text-sm transition-all hover:bg-accent/40 hover:border-primary/30 has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-accent font-medium shadow-sm cursor-pointer select-none"
                  >
                    <RadioGroupItem value={m} id={`model-${m}`} className="text-primary focus:ring-primary" />
                    {m}
                  </label>
                ))}
              </RadioGroup>
            )}
          />
        </Field>
      </div>

      {/* Section 3: Project Timeline */}
      <div className="space-y-6">
        <SectionHeading icon={ArrowRight}>Project Timeline</SectionHeading>
        <Field label="When do you require solar power supply?" error={errors.supplyTimeline?.message}>
          <Controller
            control={control}
            name="supplyTimeline"
            render={({ field }) => (
              <RadioGroup
                value={field.value}
                onValueChange={field.onChange}
                className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-3"
              >
                {timelines.map((t) => (
                  <label
                    key={t}
                    className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-input px-4 py-3 text-sm transition-all hover:bg-accent/40 hover:border-primary/30 has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-accent font-medium shadow-sm cursor-pointer select-none"
                  >
                    <RadioGroupItem value={t} id={`tl-${t}`} className="text-primary focus:ring-primary" />
                    {t}
                  </label>
                ))}
              </RadioGroup>
            )}
          />
        </Field>
        <div className="grid gap-6 md:grid-cols-2">
          <Field label="Expected Power Procurement Start Date" error={errors.expectedStartDate?.message}>
            <Input 
              type="date" 
              {...register("expectedStartDate")} 
              className="rounded-xl focus:ring-1 focus:ring-primary focus:border-primary transition-all h-11"
            />
          </Field>
        </div>
      </div>

      {/* Section 4: Additional Requirements */}
      <div className="space-y-6">
        <SectionHeading icon={Sparkles}>Additional Requirements</SectionHeading>
        <Controller
          control={control}
          name="additionalRequirements"
          render={({ field }) => (
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {additionalOptions.map((opt) => {
                const checked = field.value?.includes(opt) ?? false;
                return (
                  <label
                    key={opt}
                    className="flex cursor-pointer items-center gap-3 rounded-xl border border-input px-4 py-3 text-sm transition-all hover:bg-accent/40 hover:border-primary/30 has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-accent font-medium shadow-sm cursor-pointer select-none"
                  >
                    <Checkbox
                      checked={checked}
                      onCheckedChange={(v) => {
                        const next = v
                          ? [...(field.value ?? []), opt]
                          : (field.value ?? []).filter((x) => x !== opt);
                        field.onChange(next);
                      }}
                      className="text-primary focus:ring-primary"
                    />
                    {opt}
                  </label>
                );
              })}
            </div>
          )}
        />
        <Field label="Additional Comments" error={errors.comments?.message}>
          <Textarea
            {...register("comments")}
            placeholder="Please mention any special requirements, multi-site load points, or specific details for the engineering desk..."
            rows={4}
            maxLength={2000}
            className="rounded-xl focus:ring-1 focus:ring-primary focus:border-primary transition-all p-4 resize-y"
          />
        </Field>
      </div>

      {/* Section 5: Declaration */}
      <div className="space-y-6">
        <SectionHeading icon={ArrowRight}>Declaration</SectionHeading>
        <Controller
          control={control}
          name="declaration"
          render={({ field }) => (
            <label className="flex cursor-pointer items-start gap-3.5 rounded-2xl border border-primary/10 bg-primary/[0.02] p-5 text-sm leading-relaxed transition-all hover:bg-primary/[0.04]">
              <Checkbox
                checked={field.value === true}
                onCheckedChange={(v) => field.onChange(v === true)}
                className="mt-0.5 text-primary focus:ring-primary shrink-0"
              />
              <span className="text-xs text-muted-foreground/90 font-medium">
                I hereby confirm that the administrative and electrical parameters submitted are accurate to the best of my knowledge, and I authorize SP Clean Energy Pvt Ltd and Unite Global Infra Projects Pvt Ltd to contact our organization's registered representative regarding utility-scale solar park power allocations.
              </span>
            </label>
          )}
        />
        {errors.declaration && (
          <p className="text-xs text-red-500 font-semibold pl-1 animate-fade-in">{errors.declaration.message}</p>
        )}
      </div>

      {/* Submit Button */}
      <Button 
        type="submit" 
        size="lg" 
        variant="hero" 
        className="w-full relative h-14 rounded-2xl bg-gradient-brand hover:opacity-95 shadow-cta text-white font-bold tracking-wide transition-all active:scale-[0.99] cursor-pointer"
        disabled={isSubmitting}
      >
        {isSubmitting ? (
          <span className="flex items-center justify-center gap-2">
            <Loader2 className="h-5 w-5 animate-spin" />
            Analyzing parameters...
          </span>
        ) : (
          <span className="flex items-center justify-center gap-1.5">
            Submit Expression of Interest
            <ArrowRight className="h-4 w-4" />
          </span>
        )}
      </Button>
    </form>
  );
}
