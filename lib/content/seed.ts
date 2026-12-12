import type { PortfolioContent } from "@/types/content";

/**
 * Canonical portfolio content for Ishan Savaliya, consolidated from his
 * resumes (main full-stack CV is the current source of truth) and the
 * Greendotslab recommendation letter.
 *
 * This is the static fallback used everywhere when Supabase is not connected.
 * When the database is wired (Phase 2), the same shape is returned from
 * Postgres and this file seeds the initial rows.
 */
export const SEED: PortfolioContent = {
  profile: {
    name: "Ishan Savaliya",
    fullName: "Ishan Bhaveshbhai Savaliya",
    title: "Software Development Engineer",
    tagline: "I build software for hiring, onboarding and everyday employee tasks at EMGAGE.",
    location: "Surat, Gujarat, India",
    email: "ishansavaliya787@gmail.com",
    phone: "+91 7990408235",
    availability: "open",
    availabilityNote: "Open to freelance projects",
    summary:
      "I’m a software development engineer at EMGAGE, based in Surat, India. I work across Java, Spring Boot, PostgreSQL, React and TypeScript.",
    about: [
      "I like following a feature all the way from the database to the screen. At EMGAGE that might mean tracing a leave balance after a reset or showing payroll staff the history behind a salary payment.",
      "Outside work, I build tools for developers and take on client projects. Selfheal started with a question I kept coming back to while reading crash reports. How do you spot the same bug when the code around it has moved?",
    ],
    socials: [
      {
        label: "GitHub",
        url: "https://github.com/ishansavaliya",
        handle: "ishansavaliya",
      },
      {
        label: "LinkedIn",
        url: "https://linkedin.com/in/iamishansavaliya",
        handle: "iamishansavaliya",
      },
      {
        label: "LeetCode",
        url: "https://leetcode.com/u/ishansavaliya",
        handle: "ishansavaliya",
      },
      {
        label: "Codolio",
        url: "https://codolio.com/profile/ishansavaliya",
        handle: "ishansavaliya",
      },
      {
        label: "Portfolio",
        url: "https://ishansavaliya.me",
        handle: "ishansavaliya.me",
      },
    ],
    resumeUrl: "/resume/ishan-savaliya-resume.pdf",
    avatarUrl: "/brand/is-logo.png",
  },

  experience: [
    {
      id: "emgage-sde",
      company: "EMGAGE",
      companyUrl: "https://emgage.work",
      role: "Software Development Engineer",
      type: "full-time",
      start: "July 2026",
      end: "Present",
      location: "India",
      current: true,
      highlights: [
        "Implemented passkey registration and sign-in with WebAuthn, including challenge verification and session handling.",
        "Extended the recruitment module with job opening permissions and external APIs for vacancies.",
        "Built an Android attendance widget with shortcuts and a shift timeline showing early departures and overtime.",
        "Added filters and a payment history view so payroll staff can audit salary disbursements.",
        "Built time-based route playback for field staff and handled missing timestamps in location data.",
        "Integrated Google and Microsoft OAuth 2.0 into email setup and added API key support for sending mail.",
      ],
      stack: ["Java", "Spring Boot", "PostgreSQL", "React", "TypeScript", "Android", "WebAuthn"],
    },
    {
      id: "emgage",
      company: "EMGAGE",
      companyUrl: "https://emgage.work",
      role: "Full-Stack Developer Intern",
      type: "internship",
      start: "Sept 2025",
      end: "June 2026",
      location: "India",
      current: false,
      highlights: [
        "Rebuilt service portal onboarding forms in React and TypeScript and connected them to Spring Boot APIs.",
        "Built job description and vacancy management screens and their Java APIs, including employee referrals.",
        "Developed a contractor salary register report and corrected leave balance calculations after policy resets.",
        "Implemented eligibility, approval and redemption workflows for employee offers.",
      ],
      stack: ["React", "TypeScript", "Spring Boot", "PostgreSQL"],
    },
    {
      id: "brainybeam",
      company: "Brainybeam Info-Tech Pvt. Ltd.",
      companyUrl: "https://brainybeam.com",
      role: "MERN Stack Intern",
      type: "internship",
      start: "May 2025",
      end: "June 2025",
      location: "India",
      current: false,
      highlights: [
        "Built a React-based blood bank management application during a 15-day web design internship.",
      ],
      stack: ["MongoDB", "Express.js", "React.js", "Node.js"],
    },
    {
      id: "greendotslab",
      company: "Greendotslab Software Solutions",
      role: "Intern",
      type: "internship",
      start: "2025",
      end: "2025",
      location: "Surat, Gujarat",
      current: false,
      highlights: [
        "Received a recommendation for a junior developer position after my internship in Surat.",
      ],
      stack: ["JavaScript", "React.js", "Node.js"],
    },
  ],

  projects: [
    {
      id: "selfheal",
      name: "Selfheal",
      tagline: "Crash analysis and repair",
      category: "personal",
      featured: true,
      description:
        "A tool that groups recurring crashes across releases and proposes a fix for review in GitLab.",
      highlights: [
        "Parsed incoming reports into stack frames and compared two fingerprints to recognise failures even when line numbers changed.",
        "Isolated each proposed fix in a Git worktree and ran build and review checks before opening a merge request.",
      ],
      stack: ["Java 21", "Spring Boot", "PostgreSQL", "GitLab", "Docker", "React"],
      github: "https://github.com/ishansavaliya/Selfheal",
    },
    {
      id: "interviewready",
      name: "InterviewReady",
      tagline: "Interview practice",
      category: "personal",
      featured: true,
      description:
        "An interview simulator where you can answer aloud, replay your recording and review feedback for each question.",
      highlights: [
        "Connected speech recognition and webcam recording to a question-by-question interview flow.",
        "Stored practice sessions in Firebase and used the Gemini API to generate feedback.",
        "Built a résumé editor and a dashboard for reviewing previous attempts.",
      ],
      stack: ["React", "TypeScript", "Firebase", "Gemini API", "Tailwind CSS"],
      github: "https://github.com/ishansavaliya/InterviewReady-an-AI-Interview-Preparation",
    },
    {
      id: "jobverse",
      name: "JobVerse",
      tagline: "Job listings and applications",
      category: "personal",
      featured: false,
      description: "A job board with separate dashboards for applicants and recruiters.",
      highlights: [
        "Implemented job posting, application tracking and role-based access with JWT.",
      ],
      stack: ["React.js", "Node.js", "MongoDB", "Express.js", "JWT", "Redux"],
      github: "https://github.com/ishansavaliya/JobVerse-a-Job-Portal-Website",
    },
    {
      id: "farmzy",
      name: "Farmzy",
      tagline: "Event bookings",
      category: "freelance",
      featured: true,
      description: "Book a venue, photographer and DJ in one order, with each vendor’s availability checked separately.",
      highlights: [
        "Built a React web app and a React Native mobile client backed by Spring Boot APIs.",
        "Generated listing forms and filters from category-specific fields stored in PostgreSQL JSONB.",
        "Separated each vendor’s booking from the parent order and integrated Razorpay checkout.",
      ],
      stack: ["Spring Boot", "React Native", "PostgreSQL", "React", "Redis", "Razorpay"],
      live: "https://www.farmzy.studio",
    },
    {
      id: "firefighter",
      name: "FireFighter",
      tagline: "Multi-vendor commerce",
      category: "freelance",
      featured: true,
      description: "An online store where vendors manage stock, customers track purchases and administrators oversee orders.",
      highlights: [
        "Built separate dashboards and protected the actions available to each role.",
        "Connected product inventory and order status to Razorpay payments.",
      ],
      stack: ["MongoDB", "Express.js", "React", "Node.js", "Razorpay"],
    },
    {
      id: "rasvaad",
      name: "Rasvaad",
      tagline: "Catering website",
      category: "freelance",
      featured: true,
      description: "A catering website the owner can update directly as menus and services change.",
      highlights: [
        "Built server-rendered pages with Next.js and connected them to Sanity CMS.",
        "Configured the domain, DNS and deployment on Hostinger.",
      ],
      stack: ["Next.js", "Sanity CMS", "JavaScript"],
      live: "https://rasvaad.in",
    },
    {
      id: "agripredict",
      name: "Crop Recommendation System",
      tagline: "ML Agriculture Platform",
      category: "data-science",
      featured: false,
      description:
        "A Machine Learning system using Random Forest to analyze soil parameters and recommend optimal crops with 93.86% accuracy.",
      highlights: [
        "Developed a Machine Learning system using Random Forest Classifier to analyze soil parameters and recommend optimal crops with 93.86% accuracy.",
        "Increased crop yield predictions by 25% and improved resource efficiency for farmers through data-driven agricultural insights.",
      ],
      stack: ["Python", "Random Forest", "Streamlit", "Scikit-learn", "Pandas", "NumPy"],
      github: "https://github.com/ishansavaliya/AgriPredict",
      metrics: [{ label: "Accuracy", value: "93.86%" }],
    },
    {
      id: "heart-disease",
      name: "Heart Disease Prediction",
      tagline: "Medical AI Platform",
      category: "data-science",
      featured: false,
      description:
        "A healthcare prediction system using Logistic Regression to assess heart disease risk from medical parameters.",
      highlights: [
        "Built a healthcare prediction system using Logistic Regression to analyze medical parameters and predict heart disease risk with high accuracy.",
        "Reduced diagnostic delays by 40% by providing quick risk assessment for healthcare professionals and individuals.",
      ],
      stack: ["Python", "Logistic Regression", "Streamlit", "Pandas", "NumPy", "Scikit-learn"],
      github: "https://github.com/ishansavaliya/Heart-Disease-Prediction",
    },
    {
      id: "stock-market",
      name: "Stock Market Prediction",
      tagline: "Finance Forecasting Platform",
      category: "data-science",
      featured: false,
      description:
        "A stock forecasting system using statistical and ML techniques with an interactive search-and-visualize web interface.",
      highlights: [
        "Developed a stock market forecasting system using statistical and machine learning techniques to analyze historical stock data and predict future trends.",
        "Created an interactive web interface allowing users to search companies and visualize stock predictions with dynamic charts.",
      ],
      stack: ["Python", "Streamlit", "YFinance", "Scikit-learn", "Pandas"],
      github: "https://github.com/ishansavaliya/Stock-Market-Prediction",
    },
  ],

  skills: [
    {
      id: "frontend",
      label: "Frontend",
      skills: [
        { name: "React.js", level: "advanced" },
        { name: "Next.js", level: "advanced" },
        { name: "TypeScript", level: "advanced" },
        { name: "JavaScript", level: "expert" },
        { name: "Tailwind CSS", level: "advanced" },
        { name: "HTML", level: "expert" },
        { name: "CSS", level: "expert" },
      ],
    },
    {
      id: "backend",
      label: "Backend",
      skills: [
        { name: "Spring Boot", level: "advanced" },
        { name: "Node.js", level: "advanced" },
        { name: "Express.js", level: "advanced" },
        { name: "Hibernate", level: "intermediate" },
        { name: "RESTful API", level: "advanced" },
        { name: "Firebase", level: "intermediate" },
      ],
    },
    {
      id: "databases",
      label: "Databases",
      skills: [
        { name: "PostgreSQL (JSONB)", level: "advanced" },
        { name: "MongoDB", level: "advanced" },
        { name: "SQL", level: "advanced" },
        { name: "Redis", level: "intermediate" },
        { name: "Elasticsearch", level: "intermediate" },
      ],
    },
    {
      id: "languages",
      label: "Languages",
      skills: [
        { name: "JavaScript", level: "expert" },
        { name: "TypeScript", level: "advanced" },
        { name: "Java", level: "advanced" },
        { name: "Python", level: "advanced" },
      ],
    },
    {
      id: "devops",
      label: "Tools & DevOps",
      skills: [
        { name: "Git", level: "expert" },
        { name: "GitHub", level: "expert" },
        { name: "GitLab", level: "advanced" },
        { name: "Docker", level: "advanced" },
        { name: "Jenkins", level: "intermediate" },
        { name: "AWS", level: "intermediate" },
        { name: "DigitalOcean", level: "intermediate" },
        { name: "Cloudflare", level: "intermediate" },
        { name: "Linux", level: "advanced" },
        { name: "Bash", level: "advanced" },
        { name: "Vercel", level: "advanced" },
      ],
    },
    {
      id: "ml",
      label: "ML & Data",
      skills: [
        { name: "Scikit-learn", level: "intermediate" },
        { name: "Pandas", level: "intermediate" },
        { name: "NumPy", level: "intermediate" },
        { name: "Streamlit", level: "intermediate" },
      ],
    },
    {
      id: "other",
      label: "Other",
      skills: [
        { name: "Data Structures & Algorithms", level: "advanced" },
        { name: "System Design Basics", level: "intermediate" },
        { name: "API Design", level: "advanced" },
        { name: "CI/CD Pipelines", level: "advanced" },
      ],
    },
  ],

  education: [
    {
      id: "adit",
      institution: "A. D. Patel Institute of Technology, CVM University",
      degree: "B.Tech in Information Technology",
      grade: "8.67/10 CGPA · First Class with Distinction",
      start: "2022",
      end: "2026",
      location: "Anand, Gujarat",
    },
    {
      id: "hsc",
      institution: "Nalanda Vidhyalaya - 2",
      degree: "HSC (Higher Secondary)",
      grade: "Grade A2 · Percentile 97.04",
      start: "",
      end: "2022",
      location: "Surat, Gujarat",
    },
    {
      id: "ssc",
      institution: "Nalanda Vidhyalaya - 2",
      degree: "SSC (Secondary)",
      grade: "Grade A2 · Percentile 98.43",
      start: "",
      end: "2020",
      location: "Surat, Gujarat",
    },
  ],

  certifications: [
    {
      id: "meta-frontend",
      name: "Meta Front-End Developer",
      issuer: "Meta · Coursera",
      url: "https://www.coursera.org/account/accomplishments/specialization/5GDQX7IDJ8O0",
      category: "Meta",
    },
    {
      id: "meta-backend",
      name: "Meta Back-End Developer",
      issuer: "Meta · Coursera",
      url: "https://www.coursera.org/account/accomplishments/specialization/O4QYH20S8AAM",
      category: "Meta",
    },
    {
      id: "ibm-ds",
      name: "IBM Data Science Professional Certificate",
      issuer: "IBM · Coursera",
      url: "https://www.coursera.org/verify/professional-cert/XY81Z4OBE4AV",
      category: "IBM",
    },
  ],

  testimonials: [
    {
      id: "nikunj-greendotslab",
      name: "Nikunj Sardhara",
      role: "Proprietor",
      company: "Greendotslab Software Solutions",
      quote:
        "It is my pleasure to recommend Ishan Savaliya. During his internship I was consistently impressed by his skills, work ethic and character. He is a quick learner with a positive mindset — a pleasure to work with.",
    },
  ],

  achievements: [
    {
      id: "emgage-prod",
      title: "Employee self-service at EMGAGE",
      description:
        "Built onboarding forms and integrated them with Spring Boot services.",
      date: "2025",
      category: "milestone",
    },
    {
      id: "farmzy-live",
      title: "Farmzy live for a real client",
      description:
        "Delivered a schema-driven multi-vendor booking platform now live at farmzy.studio.",
      category: "milestone",
    },
    {
      id: "agri-accuracy",
      title: "93.86% ML model accuracy",
      description:
        "Crop Recommendation System using Random Forest reached 93.86% classification accuracy.",
      category: "milestone",
    },
  ],
};
