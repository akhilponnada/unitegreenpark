import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { supabaseAdmin } from "@/integrations/supabase/client.server";

export const eoiSchema = z.object({
  companyName: z.string().trim().min(1, "Company name is required").max(200),
  industryType: z.string().trim().min(1, "Industry type is required").max(150),
  contactPerson: z.string().trim().min(1, "Contact person is required").max(150),
  designation: z.string().trim().min(1, "Designation is required").max(150),
  email: z.string().trim().email("Enter a valid email address").max(255),
  mobile: z
    .string()
    .trim()
    .min(7, "Enter a valid mobile number")
    .max(20)
    .regex(/^[+0-9 ()-]+$/, "Enter a valid mobile number"),
  website: z.string().trim().min(1, "Website is required").max(255),
  address: z.string().trim().min(1, "Address is required").max(600),
  state: z.string().trim().min(1, "State is required").max(100),
  country: z.string().trim().min(1, "Country is required").max(100),
  consumerCategory: z.enum([
    "Industrial",
    "Commercial",
    "Retail",
    "Institutional",
    "Data Center",
    "Other",
  ]),
  connectedLoadMw: z.coerce.number().min(0).max(100000).optional().or(z.literal("")),
  monthlyConsumptionKwh: z.coerce.number().min(0).max(1000000000).optional().or(z.literal("")),
  currentTariff: z.coerce.number().min(0).max(1000).optional().or(z.literal("")),
  requiredCapacityMw: z.coerce.number().min(0).max(200).optional().or(z.literal("")),
  procurementModel: z.enum([
    "Open Access",
    "Captive",
    "Group Captive",
    "Third Party Sale",
    "Need Consultation",
  ]),
  supplyTimeline: z.string().trim().max(50).optional(),
  expectedStartDate: z.string().trim().max(20).optional(),
  additionalRequirements: z.array(z.string().max(60)).max(10).default([]),
  comments: z.string().trim().max(2000).optional(),
  declaration: z.literal(true, {
    errorMap: () => ({ message: "Please confirm the declaration" }),
  }),
});

export type EoiInput = z.infer<typeof eoiSchema>;

const toNumberOrNull = (v: number | "" | undefined) =>
  v === "" || v === undefined || Number.isNaN(v) ? null : v;

export const submitEoi = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => eoiSchema.parse(data))
  .handler(async ({ data }) => {
    const leadCategory =
      data.consumerCategory === "Industrial" || data.consumerCategory === "Data Center"
        ? "Industrial"
        : "Retail";

    const { error } = await supabaseAdmin.from("eoi_submissions").insert({
      company_name: data.companyName,
      industry_type: data.industryType,
      contact_person: data.contactPerson,
      designation: data.designation,
      email: data.email,
      mobile: data.mobile,
      website: data.website || null,
      address: data.address,
      state: data.state,
      country: data.country,
      consumer_category: data.consumerCategory,
      connected_load_mw: toNumberOrNull(data.connectedLoadMw),
      monthly_consumption_kwh: toNumberOrNull(data.monthlyConsumptionKwh),
      current_tariff: toNumberOrNull(data.currentTariff),
      required_capacity_mw: toNumberOrNull(data.requiredCapacityMw),
      procurement_model: data.procurementModel,
      supply_timeline: data.supplyTimeline || null,
      expected_start_date: data.expectedStartDate || null,
      additional_requirements: data.additionalRequirements,
      comments: data.comments || null,
      lead_category: leadCategory,
    });

    if (error) {
      console.error("EOI insert failed:", error);
      throw new Error("Failed to submit your expression of interest. Please try again.");
    }

    return { success: true, leadCategory };
  });
