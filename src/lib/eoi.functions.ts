import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { supabaseAdmin } from "@/integrations/supabase/client.server";
import { sendEmail } from "./email.server";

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
  additionalRequirements: z.array(z.string().max(60)).max(10),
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

    // Send email notifications in the background
    try {
      // 1. Send alert email to Admin
      const adminEmailSubject = `New EOI Submission: ${data.companyName}`;
      const adminEmailHtml = `
        <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; color: #333333; line-height: 1.6; border: 1px solid #e5e7eb; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.05); background-color: #ffffff;">
          <div style="background-color: #ffffff; padding: 24px 16px; text-align: center; border-bottom: 1px solid #f3f4f6;">
            <img src="https://www.unitegreenpark.com/unitelogo.png" alt="Unite Green Park Logo" style="max-height: 55px; width: auto; display: inline-block;" />
          </div>
          <div style="background-color: #10b981; padding: 24px; text-align: center; color: white;">
            <h2 style="margin: 0; font-size: 22px; font-weight: 700; letter-spacing: 0.5px;">New Expression of Interest</h2>
            <p style="margin: 4px 0 0 0; font-size: 14px; opacity: 0.9;">Unite Green Park - Solar Power Allocation</p>
          </div>
          <div style="padding: 24px; background-color: #ffffff;">
            <p style="margin-top: 0; font-size: 16px;">A new Expression of Interest has been submitted by <strong>${data.companyName}</strong>. Below are the complete submission details:</p>
            
            <h3 style="border-bottom: 2px solid #f3f4f6; padding-bottom: 8px; color: #111827; font-size: 18px; margin-top: 24px; font-weight: 600;">Contact Information</h3>
            <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
              <tr style="border-bottom: 1px solid #f3f4f6;">
                <td style="padding: 8px 0; font-weight: 600; width: 40%; color: #4b5563; font-size: 14px;">Company Name:</td>
                <td style="padding: 8px 0; color: #111827; font-size: 14px;">${data.companyName}</td>
              </tr>
              <tr style="border-bottom: 1px solid #f3f4f6;">
                <td style="padding: 8px 0; font-weight: 600; color: #4b5563; font-size: 14px;">Industry Type:</td>
                <td style="padding: 8px 0; color: #111827; font-size: 14px;">${data.industryType}</td>
              </tr>
              <tr style="border-bottom: 1px solid #f3f4f6;">
                <td style="padding: 8px 0; font-weight: 600; color: #4b5563; font-size: 14px;">Contact Person:</td>
                <td style="padding: 8px 0; color: #111827; font-size: 14px;">${data.contactPerson}</td>
              </tr>
              <tr style="border-bottom: 1px solid #f3f4f6;">
                <td style="padding: 8px 0; font-weight: 600; color: #4b5563; font-size: 14px;">Designation:</td>
                <td style="padding: 8px 0; color: #111827; font-size: 14px;">${data.designation}</td>
              </tr>
              <tr style="border-bottom: 1px solid #f3f4f6;">
                <td style="padding: 8px 0; font-weight: 600; color: #4b5563; font-size: 14px;">Email Address:</td>
                <td style="padding: 8px 0; color: #111827; font-size: 14px;"><a href="mailto:${data.email}" style="color: #10b981; text-decoration: none; font-weight: 500;">${data.email}</a></td>
              </tr>
              <tr style="border-bottom: 1px solid #f3f4f6;">
                <td style="padding: 8px 0; font-weight: 600; color: #4b5563; font-size: 14px;">Mobile Number:</td>
                <td style="padding: 8px 0; color: #111827; font-size: 14px;">${data.mobile}</td>
              </tr>
              <tr style="border-bottom: 1px solid #f3f4f6;">
                <td style="padding: 8px 0; font-weight: 600; color: #4b5563; font-size: 14px;">Website:</td>
                <td style="padding: 8px 0; color: #111827; font-size: 14px;">${data.website ? `<a href="https://${data.website.replace(/^(https?:\/\/)?/, "")}" target="_blank" style="color: #10b981; text-decoration: none; font-weight: 500;">${data.website}</a>` : "N/A"}</td>
              </tr>
              <tr style="border-bottom: 1px solid #f3f4f6;">
                <td style="padding: 8px 0; font-weight: 600; color: #4b5563; font-size: 14px;">Registered Office:</td>
                <td style="padding: 8px 0; color: #111827; font-size: 14px;">${data.address}</td>
              </tr>
              <tr style="border-bottom: 1px solid #f3f4f6;">
                <td style="padding: 8px 0; font-weight: 600; color: #4b5563; font-size: 14px;">State & Country:</td>
                <td style="padding: 8px 0; color: #111827; font-size: 14px;">${data.state}, ${data.country}</td>
              </tr>
            </table>

            <h3 style="border-bottom: 2px solid #f3f4f6; padding-bottom: 8px; color: #111827; font-size: 18px; margin-top: 24px; font-weight: 600;">Power Requirement Details</h3>
            <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
              <tr style="border-bottom: 1px solid #f3f4f6;">
                <td style="padding: 8px 0; font-weight: 600; width: 40%; color: #4b5563; font-size: 14px;">Consumer Category:</td>
                <td style="padding: 8px 0; color: #111827; font-size: 14px;">${data.consumerCategory}</td>
              </tr>
              <tr style="border-bottom: 1px solid #f3f4f6;">
                <td style="padding: 8px 0; font-weight: 600; color: #4b5563; font-size: 14px;">Connected Load (MW):</td>
                <td style="padding: 8px 0; color: #111827; font-size: 14px;">${data.connectedLoadMw || "N/A"}</td>
              </tr>
              <tr style="border-bottom: 1px solid #f3f4f6;">
                <td style="padding: 8px 0; font-weight: 600; color: #4b5563; font-size: 14px;">Monthly Consumption (kWh):</td>
                <td style="padding: 8px 0; color: #111827; font-size: 14px;">${data.monthlyConsumptionKwh || "N/A"}</td>
              </tr>
              <tr style="border-bottom: 1px solid #f3f4f6;">
                <td style="padding: 8px 0; font-weight: 600; color: #4b5563; font-size: 14px;">Current Tariff (₹/kWh):</td>
                <td style="padding: 8px 0; color: #111827; font-size: 14px;">${data.currentTariff || "N/A"}</td>
              </tr>
              <tr style="border-bottom: 1px solid #f3f4f6;">
                <td style="padding: 8px 0; font-weight: 600; color: #4b5563; font-size: 14px;">Preferred Solar Capacity (MW):</td>
                <td style="padding: 8px 0; color: #111827; font-size: 14px;">${data.requiredCapacityMw || "N/A"}</td>
              </tr>
              <tr style="border-bottom: 1px solid #f3f4f6;">
                <td style="padding: 8px 0; font-weight: 600; color: #4b5563; font-size: 14px;">Procurement Model:</td>
                <td style="padding: 8px 0; color: #111827; font-size: 14px;">${data.procurementModel}</td>
              </tr>
            </table>

            <h3 style="border-bottom: 2px solid #f3f4f6; padding-bottom: 8px; color: #111827; font-size: 18px; margin-top: 24px; font-weight: 600;">Project Timeline & Requirements</h3>
            <table style="width: 100%; border-collapse: collapse; margin-bottom: 20px;">
              <tr style="border-bottom: 1px solid #f3f4f6;">
                <td style="padding: 8px 0; font-weight: 600; width: 40%; color: #4b5563; font-size: 14px;">Supply Timeline:</td>
                <td style="padding: 8px 0; color: #111827; font-size: 14px;">${data.supplyTimeline || "N/A"}</td>
              </tr>
              <tr style="border-bottom: 1px solid #f3f4f6;">
                <td style="padding: 8px 0; font-weight: 600; color: #4b5563; font-size: 14px;">Expected Start Date:</td>
                <td style="padding: 8px 0; color: #111827; font-size: 14px;">${data.expectedStartDate || "N/A"}</td>
              </tr>
              <tr style="border-bottom: 1px solid #f3f4f6;">
                <td style="padding: 8px 0; font-weight: 600; color: #4b5563; font-size: 14px;">Additional Requirements:</td>
                <td style="padding: 8px 0; color: #111827; font-size: 14px;">${data.additionalRequirements && data.additionalRequirements.length > 0 ? data.additionalRequirements.join(", ") : "None"}</td>
              </tr>
            </table>

            ${data.comments ? `
            <h3 style="border-bottom: 2px solid #f3f4f6; padding-bottom: 8px; color: #111827; font-size: 18px; margin-top: 24px; font-weight: 600;">Additional Comments</h3>
            <div style="background-color: #f9fafb; border-radius: 6px; padding: 12px; font-style: italic; color: #4b5563; border-left: 4px solid #10b981; font-size: 14px;">
              "${data.comments}"
            </div>` : ""}
          </div>
          <div style="background-color: #f9fafb; padding: 24px; text-align: center; font-size: 12px; color: #9ca3af; border-top: 1px solid #e5e7eb;">
            <p style="margin: 0 0 8px 0; font-weight: bold; color: #4b5563;">Unite Solar</p>
            <p style="margin: 0 0 16px 0;">
              <a href="https://unitegreenpark.com" target="_blank" style="color: #10b981; text-decoration: none; margin: 0 8px; font-weight: 500;">unitegreenpark.com</a> | 
              <a href="https://instagram.com/gosolarwithunite" target="_blank" style="color: #10b981; text-decoration: none; margin: 0 8px; font-weight: 500;">Instagram: @gosolarwithunite</a>
            </p>
            <p style="margin: 0; line-height: 1.4;">
              This is an automated system notification sent from the Unite Green Park solar allocation gateway.<br/>
              &copy; 2026 Unite Solar. All rights reserved.
            </p>
          </div>
        </div>
      `;

      // Send admin notification
      await sendEmail({
        to: process.env.NOTIFY_ADMIN_EMAIL || "info@unitegreenpark.com",
        subject: adminEmailSubject,
        html: adminEmailHtml,
        replyTo: data.email, // Allow the admin to click reply and directly email the submitter!
      });

      // 2. Send confirmation email to the User (Submitter)
      const userEmailSubject = `Expression of Interest Received - Unite Solar`;
      const userEmailHtml = `
        <div style="font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; max-width: 600px; margin: 0 auto; color: #333333; line-height: 1.6; border: 1px solid #e5e7eb; border-radius: 12px; overflow: hidden; box-shadow: 0 4px 12px rgba(0,0,0,0.05); background-color: #ffffff;">
          <div style="background-color: #ffffff; padding: 24px 16px; text-align: center; border-bottom: 1px solid #f3f4f6;">
            <img src="https://www.unitegreenpark.com/unitelogo.png" alt="Unite Green Park Logo" style="max-height: 55px; width: auto; display: inline-block;" />
          </div>
          <div style="background-color: #10b981; padding: 32px 24px; text-align: center; color: white;">
            <h1 style="margin: 0; font-size: 24px; font-weight: 700; letter-spacing: 0.5px;">Expression of Interest Received</h1>
            <p style="margin: 8px 0 0 0; font-size: 15px; opacity: 0.95;">Thank you for partnering with Unite Solar</p>
          </div>
          <div style="padding: 24px; background-color: #ffffff;">
            <p style="font-size: 16px; margin-top: 0;">Dear <strong>${data.contactPerson}</strong>,</p>
            <p style="font-size: 15px;">Thank you for submitting your Expression of Interest (EOI) for green power allocation from the **Unite Green Park** project.</p>
            <p style="font-size: 15px;">Our project and engineering team has received your submission and is reviewing your power procurement requirements. We will analyze the load details for <strong>${data.companyName}</strong> and contact you within 24 to 48 hours with a customized commercial proposal and grid-connectivity assessment.</p>
            
            <div style="background-color: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 8px; padding: 16px; margin: 24px 0;">
              <h3 style="margin-top: 0; color: #166534; font-size: 16px; font-weight: 600;">What Happens Next?</h3>
              <ol style="margin: 0; padding-left: 20px; color: #166534; font-size: 14px;">
                <li style="margin-bottom: 8px;"><strong>Technical Assessment:</strong> Our team reviews your preferred solar capacity of <strong>${data.requiredCapacityMw ? `${data.requiredCapacityMw} MW` : "consultation load"}</strong> against the available allocation at Unite Green Park.</li>
                <li style="margin-bottom: 8px;"><strong>Commercial Model:</strong> We draft a customized tariff model matching your preferred procurement structure (<strong>${data.procurementModel}</strong>).</li>
                <li><strong>Introduction Meeting:</strong> One of our senior consultants will schedule a brief call to align on timelines and technical requirements.</li>
              </ol>
            </div>

            <p style="font-size: 14px; color: #6b7280; margin-bottom: 24px;">If you have any urgent queries or need to modify your submitted details, please reply to this email or contact us at <a href="mailto:info@unitegreenpark.com" style="color: #10b981; text-decoration: none; font-weight: 500;">info@unitegreenpark.com</a>.</p>
            
            <div style="border-top: 1px solid #f3f4f6; padding-top: 20px; margin-top: 24px;">
              <p style="margin: 0; font-size: 14px; font-weight: bold; color: #111827;">Warm regards,</p>
              <p style="margin: 4px 0 0 0; font-size: 14px; color: #4b5563; font-weight: 500;">Project Allocation Team</p>
              <p style="margin: 2px 0 0 0; font-size: 13px; color: #9ca3af;">SP Clean Energy Pvt Ltd & Unite Global Infra Projects</p>
            </div>
          </div>
          <div style="background-color: #f9fafb; padding: 24px; text-align: center; font-size: 12px; color: #9ca3af; border-top: 1px solid #e5e7eb;">
            <p style="margin: 0 0 8px 0; font-weight: bold; color: #4b5563;">Unite Solar</p>
            <p style="margin: 0 0 16px 0;">
              <a href="https://unitegreenpark.com" target="_blank" style="color: #10b981; text-decoration: none; margin: 0 8px; font-weight: 500;">unitegreenpark.com</a> | 
              <a href="https://instagram.com/gosolarwithunite" target="_blank" style="color: #10b981; text-decoration: none; margin: 0 8px; font-weight: 500;">Instagram: @gosolarwithunite</a>
            </p>
            <p style="margin: 0; line-height: 1.4;">
              &copy; 2026 Unite Solar. All rights reserved.<br/>
              This email is a confirmation of your submitted Expression of Interest.
            </p>
          </div>
        </div>
      `;

      // Send submitter confirmation
      await sendEmail({
        to: data.email,
        subject: userEmailSubject,
        html: userEmailHtml,
      });
    } catch (mailError) {
      console.error("[EOI Submission] Mail notification failed:", mailError);
    }

    return { success: true, leadCategory };
  });

export const verifyAdminPassword = createServerFn({ method: "POST" })
  .inputValidator((data: unknown) => z.object({ password: z.string() }).parse(data))
  .handler(async ({ data }) => {
    const adminPassword = process.env.ADMIN_PASSWORD;
    if (!adminPassword) {
      console.error("ADMIN_PASSWORD environment variable is not defined on the server.");
      throw new Error("Admin authentication is currently misconfigured.");
    }
    if (data.password !== adminPassword) {
      throw new Error("Incorrect password. Please try again.");
    }
    return { success: true };
  });

export const getAdminSubmissions = createServerFn({ method: "GET" })
  .inputValidator((data: unknown) => z.object({ password: z.string() }).parse(data))
  .handler(async ({ data }) => {
    const adminPassword = process.env.ADMIN_PASSWORD;
    if (!adminPassword) {
      console.error("ADMIN_PASSWORD environment variable is not defined on the server.");
      throw new Error("Admin authentication is currently misconfigured.");
    }
    if (data.password !== adminPassword) {
      throw new Error("Unauthorized: Invalid admin credentials.");
    }

    const { data: submissions, error } = await supabaseAdmin
      .from("eoi_submissions")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Error fetching EOI submissions for admin:", error);
      throw new Error("Failed to load submissions from the database.");
    }

    return submissions;
  });
