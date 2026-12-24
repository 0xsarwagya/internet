type Period = { dates: string };

export type Role = Period & { role: string; organisation: string };

export const ROLES: readonly Role[] = [
  { role: "Full Stack Engineer", organisation: "Actimi", dates: "Sep 2025 to now" },
  { role: "Co-founder", organisation: "Vestcodes", dates: "Jul 2025 to now" },
  { role: "Cybersecurity Research Assistant", organisation: "Fraunhofer-Gesellschaft", dates: "Mar 2025 to Aug 2025" },
  { role: "Summer Intern", organisation: "Airbus", dates: "Mar 2025 to Jun 2025" },
  { role: "Co-founder", organisation: "Esportzvio", dates: "Jun 2021 to Jun 2025" },
  { role: "Working Student, COO Office", organisation: "SAP", dates: "Jul 2024 to Jan 2025" },
  { role: "Co-lead", organisation: "GDSC Saarland University", dates: "Mar 2023 to Oct 2024" },
  { role: "Application Security Intern", organisation: "Deutsche Bahn", dates: "Feb 2024 to May 2024" },
  { role: "Research Assistant", organisation: "Fraunhofer IZFP", dates: "Apr 2023 to Mar 2024" },
  { role: "Summer Intern", organisation: "Cisco", dates: "Aug 2023 to Oct 2023" },
  { role: "Cybersecurity Intern", organisation: "AICTE", dates: "Aug 2023 to Oct 2023" },
  { role: "AWS Cloud Intern", organisation: "AICTE", dates: "Jul 2022 to Sep 2022" },
  { role: "Web Development Intern", organisation: "Esports Federation of India", dates: "Feb 2021 to Mar 2022" },
  { role: "Software Development Intern", organisation: "Resistance Esports", dates: "Jul 2020 to Jan 2022" },
];

export type Study = Period & { course: string; school: string };

export const STUDIES: readonly Study[] = [
  { course: "B.Sc. Information Technology, in progress", school: "Technical University of Munich", dates: "2024 to 2027" },
  { course: "Studienkolleg, T-Kurs", school: "Saarland University", dates: "2023 to 2024" },
  { course: "Preparatory German course", school: "Heimvolkshochschule Mariaspring", dates: "2022" },
];
