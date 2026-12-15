// prisma/seed.ts
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";
import { STATIC_COURSES } from "../src/data/courses";

const prisma = new PrismaClient();

async function main() {
  console.log("🌱 Seeding MSBF database…");

  // ─── Create Super Admin ───────────────────────────────────────────────────

  const isProd = process.env.NODE_ENV === "production" || process.env.SEED_PRODUCTION === "true";
  const adminEmail = (process.env.ADMIN_EMAIL || "admin@msbf.edu.pk").toLowerCase().trim();
  const adminPassword = process.env.ADMIN_PASSWORD || (isProd ? "" : "Admin@MSBF2026!");
  if (!adminPassword || adminPassword.length < 10) {
    throw new Error("Set ADMIN_PASSWORD (min 10 chars) in the environment before seeding production.");
  }
  const adminPasswordHash = await bcrypt.hash(adminPassword, 12);

  const admin = await prisma.user.upsert({
    where: { email: adminEmail },
    update: {},
    create: {
      email: adminEmail,
      name: "MSBF Administrator",
      passwordHash: adminPasswordHash,
      role: "SUPER_ADMIN",
      emailVerified: new Date(),
      isActive: true,
    },
  });

  console.log("✅ Admin user created:", admin.email);

  // ─── Create Demo Student (local/testing only: SEED_DEMO=true) ────────────
  if (process.env.SEED_DEMO === "true") {

  const studentPasswordHash = await bcrypt.hash("Student@MSBF2026!", 12);

  const studentUser = await prisma.user.upsert({
    where: { email: "demo.student@msbf.edu.pk" },
    update: {},
    create: {
      email: "demo.student@msbf.edu.pk",
      name: "Muhammad Ali Khan",
      passwordHash: studentPasswordHash,
      role: "STUDENT",
      emailVerified: new Date(),
      isActive: true,
    },
  });

  const student = await prisma.student.upsert({
    where: { userId: studentUser.id },
    update: {},
    create: {
      userId: studentUser.id,
      studentId: "MSBF-001",
      firstName: "Muhammad Ali",
      lastName: "Khan",
      fatherName: "Haji Abdul Rahman Khan",
      phone: "+923001234567",
      city: "Karachi",
      country: "Pakistan",
      highestQualification: "Dars-e-Nizami (Fazil)",
      islamicInstitution: "Jamia Darul Uloom Karachi",
      batch: "7th Batch",
    },
  });

  console.log("✅ Demo student created:", studentUser.email, student.studentId);
  }

  // ─── Courses from static data ─────────────────────────────────────────────

  // All programs from the public course catalogue (src/data/courses.ts)
  for (const c of STATIC_COURSES) {
    const data = {
      title: c.title,
      subtitle: c.subtitle,
      description: c.description,
      overview: c.overview,
      status: c.status,
      category: c.category,
      level: c.level,
      durationMonths: c.durationMonths,
      creditHours: c.creditHours ?? null,
      schedule: c.schedule,
      timeSlot: c.timeSlot,
      venue: c.venue,
      fee: c.fee ?? null,
      feeNote: c.feeNote,
      learningOutcomes: c.learningOutcomes,
      curriculum: c.curriculum ? (c.curriculum as unknown as object) : undefined,
      eligibility: c.eligibility,
      targetAudience: c.targetAudience,
      currentBatch: c.currentBatch ?? null,
      totalBatches: c.totalBatches,
      certificateTitle: c.certificateTitle,
      isFeatured: c.isFeatured,
      isEnrollmentOpen: c.isEnrollmentOpen,
      sortOrder: c.sortOrder,
    };
    await prisma.course.upsert({
      where: { slug: c.slug },
      update: data,
      create: { slug: c.slug, ...data },
    });
  }

  console.log(`✅ ${STATIC_COURSES.length} courses seeded`);

  // ─── FAQs ─────────────────────────────────────────────────────────────────

  const faqs = [
    { category: "admissions", question: "Who can apply to MSBF programs?", answer: "MSBF programs are open to Ulema, university graduates, and banking professionals.", sortOrder: 1 },
    { category: "admissions", question: "When do classes take place?", answer: "All programs run on weekends — Saturday and Sunday.", sortOrder: 2 },
    { category: "courses", question: "What language are classes in?", answer: "Programs are conducted in Urdu with English technical terminology.", sortOrder: 3 },
    { category: "general", question: "Where is MSBF located?", answer: "MSBF is at New Memon Masjid, M.A Jinnah Road, Karachi.", sortOrder: 4 },
  ];

  for (const faq of faqs) {
    await prisma.faq.create({ data: { ...faq, isPublished: true } }).catch(() => null);
  }

  console.log(`✅ ${faqs.length} FAQs seeded`);

  // ─── Testimonials ─────────────────────────────────────────────────────────

  const testimonials = [
    {
      studentName: "MSBF Graduate",
      batch: "5th Batch",
      organization: "Meezan Bank Limited",
      role: "Shariah Compliance Officer",
      content: "This program gave me the confidence and credentials to move from madrasa teaching to a Shariah compliance role at a leading Islamic bank within one year.",
      rating: 5,
      isApproved: true,
      isFeatured: true,
    },
    {
      studentName: "MSBF Graduate",
      batch: "6th Batch",
      organization: "Dubai Islamic Bank Pakistan",
      role: "Finance Professional",
      content: "The quality of instruction is exceptional. The faculty bring real institutional experience that no textbook can replicate.",
      rating: 5,
      isApproved: true,
      isFeatured: true,
    },
  ];

  for (const t of testimonials) {
    await prisma.testimonial.create({ data: t }).catch(() => null);
  }

  console.log(`✅ ${testimonials.length} testimonials seeded`);

  // ─── Site Settings ────────────────────────────────────────────────────────

  const settings = [
    { key: "site_name", value: "Memon School of Business & Finance (MSBF)", type: "string" },
    { key: "admissions_open", value: "true", type: "boolean" },
    { key: "current_batch", value: "7th Batch", type: "string" },
    { key: "next_intake", value: "February 2026", type: "string" },
    { key: "phone", value: "+92-21-3246-XXXX", type: "string" },
    { key: "email", value: "msbf@darululoommemon.edu.pk", type: "string" },
    { key: "address", value: "New Memon Masjid, M.A Jinnah Road, Karachi", type: "string" },
  ];

  for (const setting of settings) {
    await prisma.siteSettings.upsert({
      where: { key: setting.key },
      update: { value: setting.value },
      create: setting,
    });
  }

  console.log(`✅ ${settings.length} site settings seeded`);

  console.log("\n✨ Seeding complete!\n");
  console.log("Admin login:", adminEmail, process.env.ADMIN_PASSWORD ? "(password from ADMIN_PASSWORD)" : "/ Admin@MSBF2026! (dev default)");
}

main()
  .catch((e) => {
    console.error("❌ Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
