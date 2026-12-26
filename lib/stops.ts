import { education, jobs } from "@/app/data";

type Stop = { year: string; label: string; items: { title: string; where: string; when: string; points: string[] }[] };

const study = (e: (typeof education)[number]) => ({ title: e.degree, where: `${e.school}, ${e.grade}`, when: e.when.replace(" – ", " to "), points: [e.note] });
const work = (j: (typeof jobs)[number]) => ({ title: j.role, where: `${j.company}, ${j.place}`, when: `${j.start} to ${j.end === "Present" ? "now" : j.end}`, points: j.points });
const [engineer, intern, research] = jobs;
const [diploma, ...degrees] = education;

// Oldest first. The paper staircase has one marked step for each.
export const stops: Stop[] = [
  { year: "2014", label: "Electronics degrees", items: degrees.map(study) },
  { year: "2016", label: "Home automation", items: [work(research)] },
  { year: "2018", label: "Search for 10 TB", items: [work(intern)] },
  { year: "2019", label: "Machine learning engineer", items: [work(engineer)] },
  { year: "2021", label: "ML and AI diploma", items: [study(diploma)] },
];
