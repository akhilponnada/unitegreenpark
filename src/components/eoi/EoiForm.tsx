import { useState } from "react";
import { useForm, Controller, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useServerFn } from "@tanstack/react-start";
import { toast } from "sonner";
import { CheckCircle2, Loader2 } from "lucide-react";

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
  children,
}: {
  label: string;
  required?: boolean;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div className="space-y-1.5">
      <Label className="text-sm font-medium">
        {label}
        {required && <span className="text-destructive"> *</span>}
      </Label>
      {children}
      {error && <p className="text-xs text-destructive">{error}</p>}
    </div>
  );
}

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <h3 className="border-b border-border pb-2 text-lg font-semibold text-foreground">
      {children}
    </h3>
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
      <div className="rounded-2xl border border-border bg-card p-10 text-center shadow-card-soft">
        <CheckCircle2 className="mx-auto h-14 w-14 text-primary" />
        <h3 className="mt-4 text-2xl font-bold">Thank You!</h3>
        <p className="mx-auto mt-2 max-w-md text-muted-foreground">
          Your Expression of Interest has been received. Our project team will contact your
          organization shortly with a customized solar power proposal and allocation assessment.
        </p>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-10 rounded-2xl border border-border bg-card p-6 shadow-card-soft md:p-10"
      noValidate
    >
      {/* Contact Information */}
      <div className="space-y-5">
        <SectionHeading>Contact Information</SectionHeading>
        <div className="grid gap-5 md:grid-cols-2">
          <Field label="Company Name" required error={errors.companyName?.message}>
            <Input {...register("companyName")} placeholder="Your company name" maxLength={200} />
          </Field>
          <Field label="Industry Type" required error={errors.industryType?.message}>
            <Input {...register("industryType")} placeholder="e.g. Manufacturing, IT, Pharma" maxLength={150} />
          </Field>
          <Field label="Contact Person" required error={errors.contactPerson?.message}>
            <Input {...register("contactPerson")} placeholder="Full name" maxLength={150} />
          </Field>
          <Field label="Designation" required error={errors.designation?.message}>
            <Input {...register("designation")} placeholder="e.g. Director, Plant Head" maxLength={150} />
          </Field>
          <Field label="Official Email Address" required error={errors.email?.message}>
            <Input type="email" {...register("email")} placeholder="name@company.com" maxLength={255} />
          </Field>
          <Field label="Mobile Number" required error={errors.mobile?.message}>
            <Input type="tel" {...register("mobile")} placeholder="+91 XXXXX XXXXX" maxLength={20} />
          </Field>
          <Field label="Website" required error={errors.website?.message}>
            <Input {...register("website")} placeholder="www.company.com" maxLength={255} />
          </Field>
          <Field label="Registered Office Address" required error={errors.address?.message}>
            <Input {...register("address")} placeholder="Full registered address" maxLength={600} />
          </Field>
          <Field label="State" required error={errors.state?.message}>
            <Input {...register("state")} placeholder="State" maxLength={100} />
          </Field>
          <Field label="Country" required error={errors.country?.message}>
            <Input {...register("country")} placeholder="Country" maxLength={100} />
          </Field>
        </div>
      </div>

      {/* Power Requirement Details */}
      <div className="space-y-5">
        <SectionHeading>Power Requirement Details</SectionHeading>
        <Field label="Consumer Category" required error={errors.consumerCategory?.message}>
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
                    className="flex cursor-pointer items-center gap-2 rounded-lg border border-input px-3 py-2.5 text-sm transition-colors has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-accent"
                  >
                    <RadioGroupItem value={c} id={`cat-${c}`} />
                    {c}
                  </label>
                ))}
              </RadioGroup>
            )}
          />
        </Field>
        <div className="grid gap-5 md:grid-cols-2">
          <Field label="Current Connected Load (MW)" error={errors.connectedLoadMw?.message}>
            <Input type="number" step="any" min="0" {...register("connectedLoadMw")} placeholder="e.g. 5" />
          </Field>
          <Field label="Monthly Electricity Consumption (kWh)" error={errors.monthlyConsumptionKwh?.message}>
            <Input type="number" step="any" min="0" {...register("monthlyConsumptionKwh")} placeholder="e.g. 250000" />
          </Field>
          <Field label="Current Electricity Tariff (₹/kWh)" error={errors.currentTariff?.message}>
            <Input type="number" step="any" min="0" {...register("currentTariff")} placeholder="e.g. 8.50" />
          </Field>
          <Field label="Preferred Solar Capacity Required (MW)" error={errors.requiredCapacityMw?.message}>
            <Input type="number" step="any" min="0" {...register("requiredCapacityMw")} placeholder="e.g. 10" />
          </Field>
        </div>
        <Field label="Power Procurement Model" required error={errors.procurementModel?.message}>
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
                    className="flex cursor-pointer items-center gap-2 rounded-lg border border-input px-3 py-2.5 text-sm transition-colors has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-accent"
                  >
                    <RadioGroupItem value={m} id={`model-${m}`} />
                    {m}
                  </label>
                ))}
              </RadioGroup>
            )}
          />
        </Field>
      </div>

      {/* Project Timeline */}
      <div className="space-y-5">
        <SectionHeading>Project Timeline</SectionHeading>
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
                    className="flex cursor-pointer items-center gap-2 rounded-lg border border-input px-3 py-2.5 text-sm transition-colors has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-accent"
                  >
                    <RadioGroupItem value={t} id={`tl-${t}`} />
                    {t}
                  </label>
                ))}
              </RadioGroup>
            )}
          />
        </Field>
        <div className="grid gap-5 md:grid-cols-2">
          <Field label="Expected Power Procurement Start Date" error={errors.expectedStartDate?.message}>
            <Input type="date" {...register("expectedStartDate")} />
          </Field>
        </div>
      </div>

      {/* Additional Requirements */}
      <div className="space-y-5">
        <SectionHeading>Additional Requirements</SectionHeading>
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
                    className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-input px-3 py-2.5 text-sm transition-colors has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-accent"
                  >
                    <Checkbox
                      checked={checked}
                      onCheckedChange={(v) => {
                        const next = v
                          ? [...(field.value ?? []), opt]
                          : (field.value ?? []).filter((x) => x !== opt);
                        field.onChange(next);
                      }}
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
            placeholder="Anything else we should know about your requirement..."
            rows={4}
            maxLength={2000}
          />
        </Field>
      </div>

      {/* Declaration */}
      <div className="space-y-4">
        <SectionHeading>Declaration</SectionHeading>
        <Controller
          control={control}
          name="declaration"
          render={({ field }) => (
            <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-input bg-muted/40 p-4 text-sm leading-relaxed">
              <Checkbox
                checked={field.value === true}
                onCheckedChange={(v) => field.onChange(v === true)}
                className="mt-0.5"
              />
              <span>
                I confirm that the information submitted is accurate and I authorize SP Clean
                Energy Pvt Ltd and Unite Global Infra Projects Pvt Ltd to contact our organization
                regarding renewable energy opportunities.
              </span>
            </label>
          )}
        />
        {errors.declaration && (
          <p className="text-xs text-destructive">{errors.declaration.message}</p>
        )}
      </div>

      <Button type="submit" size="lg" variant="hero" className="w-full" disabled={isSubmitting}>
        {isSubmitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" /> Submitting...
          </>
        ) : (
          "Submit Expression of Interest"
        )}
      </Button>
    </form>
  );
}
