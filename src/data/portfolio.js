/**
 * Portfolio content.
 *
 * Every claim here is sourced from the candidate's own material:
 *  - public/documents/resume.pdf (education, skills, experience, metrics)
 *  - the CAD-CDSS repository (docs/MODEL_EVALUATION.md: Random Forest 0.850
 *    accuracy / 0.933 ROC-AUC on the held-out test set)
 *  - public GitHub repositories (api-to-postgres-etl README)
 *
 * Nothing is invented. Where a fact is unavailable it is left out rather than
 * filled with a plausible-looking placeholder.
 */

export const profile = {
  name: 'Muhammad Zafril Ihsan',
  shortName: 'Zafril Ihsan',
  role: 'Data Engineer',
  location: 'Penang, Malaysia',
  email: 'ihsan@zafril.my',
  github: 'https://github.com/zafrilll',
  githubHandle: 'zafrilll',
  site: 'https://zafril.my',
};

export const education = {
  degree: 'Bachelor of Computer Science (Bioinformatics) with Honours',
  institution: 'Universiti Teknologi Malaysia',
  period: '2023 — 2027',
  cgpa: '3.34',
};

export const skillGroups = [
  {
    title: 'Languages',
    items: ['Python', 'C++', 'R', 'Java', 'Dart', 'Assembly'],
  },
  {
    title: 'Web & APIs',
    items: ['HTML', 'CSS', 'JavaScript', 'PHP', 'Flask', 'FastAPI', 'Astro', 'REST API'],
  },
  {
    title: 'Data & ML',
    items: ['Pandas', 'NumPy', 'Scikit-learn'],
  },
  {
    title: 'Databases',
    items: ['MySQL', 'PostgreSQL', 'MongoDB', 'Firebase'],
  },
  {
    title: 'Tools & Infrastructure',
    items: ['Git', 'Docker', 'Linux', 'Windows Server', 'cPanel', 'Cloudflare', 'Power BI'],
  },
];

export const projects = [
  {
    name: 'CAD Clinical Decision Support System',
    category: 'FINAL YEAR PROJECT',
    description:
      'Research prototype for coronary artery disease risk classification: a Random Forest model served behind a Flask API, with role-based access, patient records and DICOM upload with an image viewer. Built against an approved research specification.',
    metric: '0.850 accuracy · 0.933 ROC-AUC on held-out test',
    technologies: ['Python', 'Flask', 'MySQL', 'Scikit-learn'],
    status: 'Research prototype',
    href: null,
  },
  {
    name: 'API → PostgreSQL ETL Pipeline',
    category: 'DATA ENGINEERING',
    description:
      'Extracts records from a REST API, transforms them with Pandas, gates the load on data-quality checks and writes to PostgreSQL with idempotent UPSERTs, so a re-run is safe.',
    metric: 'Idempotent runs · quality-gated loads',
    technologies: ['Python', 'Pandas', 'SQLAlchemy', 'PostgreSQL'],
    status: 'Open source',
    href: 'https://github.com/zafrilll/api-to-postgres-etl',
  },
  {
    name: "Parkinson's Detection from Voice Data",
    category: 'MACHINE LEARNING',
    description:
      'Compared SVM, Random Forest, Logistic Regression and Gradient Boosting on biomedical voice features, with a Streamlit app for live prediction.',
    metric: '0.9487 accuracy · 0.986 AUC-ROC',
    technologies: ['Python', 'Scikit-learn', 'Streamlit', 'Pandas'],
    status: 'Academic',
    href: null,
  },
  {
    name: 'CodeQuest — Flutter Learning App',
    category: 'MOBILE',
    description:
      'Cross-platform learning app for students and teachers with a PDF upload/download module for course material, backed by Firebase storage.',
    metric: null,
    technologies: ['Dart', 'Flutter', 'Firebase'],
    status: 'Academic',
    href: null,
  },
];

export const experience = [
  {
    role: 'Technical Support Intern',
    org: 'Yeahhost Sdn. Bhd.',
    period: 'Sep 2026 — Feb 2027',
    points: [
      'First-line technical support across calls, tickets and live enquiries.',
      'Diagnosed Linux and Windows hosting, DNS, SSL, PHP, MySQL and email faults.',
      'Coordinated PHP updates across 380 servers, including ticket documentation.',
    ],
  },
  {
    role: 'Cashier',
    org: 'Popular Bookstore',
    period: 'Aug 2024',
    points: [
      'Ran the counter independently through peak trading hours.',
      'Reconciled RM10,000+ in daily transactions with 100% accuracy.',
    ],
  },
  {
    role: 'Retail Associate — Ready-to-Eat',
    org: 'Mydin Mohammed Holdings Berhad',
    period: 'Apr 2022',
    points: [
      'Owned product labelling and expiry checks against food-safety standards.',
      'Tracked stock rotation and expiry trends, helping cut potential wastage by 15%.',
    ],
  },
];
