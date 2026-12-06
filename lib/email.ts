import { Resend } from "resend";

const apiKey = process.env.RESEND_API_KEY;

if (!apiKey) {
  throw new Error("RESEND_API_KEY is missing");
}

export const resend = new Resend(apiKey);

interface SendEmailParams {
  to: string;
  subject: string;
  html: string;
}

export const sendEmail = async ({ to, subject, html }: SendEmailParams) => {
  const { data, error } = await resend.emails.send({
    from: "onboarding@resend.dev",
    to,
    subject,
    html,
  });

  if (error) {
    console.error("Resend API failed:", {
      name: error.name,
      message: error.message,
    });

    throw new Error(error.message);
  }

  if (!data?.id) {
    throw new Error("Resend did not return an email ID.");
  }

  console.log("Email submitted successfully:", data.id);

  return data;
};
