export type AdminSection = {
  slug: string;
  label: string;
  icon: string;
  description: string;
  /** Hidden from the assistant portal. */
  adminOnly?: boolean;
};

export const adminSections: AdminSection[] = [
  {
    slug: "students",
    label: "Students",
    icon: "ti-users",
    description: "Manage enrolled students, profiles, and progress tracking.",
  },
  {
    slug: "assistants",
    label: "Assistants",
    icon: "ti-user-cog",
    description: "Manage teaching assistants and their access permissions.",
    adminOnly: true,
  },
  {
    slug: "batches",
    label: "Batches",
    icon: "ti-stack-2",
    description: "Organize student batches, schedules, and capacity.",
  },
  {
    slug: "announcements",
    label: "Announcements",
    icon: "ti-speakerphone",
    description: "Post notices to all students, a class, or a batch — with push notifications.",
  },
  {
    slug: "homepage",
    label: "Homepage",
    icon: "ti-home-edit",
    description: "Edit the text and pictures of every section on the public homepage.",
    adminOnly: true,
  },
  {
    slug: "resources",
    label: "Resources",
    icon: "ti-books",
    description: "Upload and manage notes, PDFs, videos, and study material.",
  },
  {
    slug: "payments",
    label: "Payment Details",
    icon: "ti-credit-card",
    description: "Track fees, invoices, dues, and payment history.",
  },
  {
    slug: "courses",
    label: "Course Management",
    icon: "ti-notebook",
    description: "Structure the syllabus into courses, chapters, and lessons.",
  },
  {
    slug: "tests",
    label: "Tests & Quiz",
    icon: "ti-clipboard-check",
    description: "Create, schedule, and grade tests and quizzes.",
  },
  {
    slug: "mock-exams",
    label: "Mock Exams",
    icon: "ti-certificate",
    description: "Schedule and manage full CAIE-style mock examinations.",
  },
];

/** The sections teaching assistants get in their own portal. */
export const assistantSections = adminSections.filter((s) => !s.adminOnly);

export function getAdminSection(slug: string): AdminSection | undefined {
  return adminSections.find((s) => s.slug === slug);
}
