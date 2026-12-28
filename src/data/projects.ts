export interface Project {
  id: string;
  title: string;
  status: string;
  summary: string;
  role?: string;
  technologies?: string[];
  link?: { label: string; url: string };
  story: {
    context: string;
    contribution: string;
    result?: string;
  };
}

export const projects: Project[] = [
  {
    id: 'qcm-auto-corrector',
    title: 'Automated QCM Examination Correction System',
    status: 'Final-year project / currently in development',
    summary:
      'A Windows application that uses OCR to process multiple-choice answer sheets, compare student responses with teacher answer keys, and calculate grades.',
    technologies: ['Python', 'OpenCV', 'OCR', 'Computer vision'],
    story: {
      context: 'The final-year product automates the correction of multiple-choice examinations. University-server deployment is still pending.',
      contribution: 'Developed a Windows application that reads answer sheets with OCR, compares responses with a teacher’s answer key, and calculates student grades.',
      result: 'Approximately 95.5% performance was reported during project testing.',
    },
  },
  {
    id: 'itrip',
    title: 'ITRIP',
    status: 'Visa services website / Innoest team project',
    summary: 'A collaborative visa-services website project built with the Innoest team.',
    role: 'Backend development and form handling',
    technologies: ['HTML', 'CSS', 'JavaScript', 'PHP'],
    story: {
      context: 'ITRIP is a collaborative visa-services website project from the Innoest work environment.',
      contribution: 'Worked on backend development and the form handling as part of the team.',
    },
  },
  {
    id: 'alosrafood',
    title: 'AlosraFood Website',
    status: 'Innoest project',
    summary: 'Contributed to the development of the AlosraFood website.',
    link: { label: 'Visit AlosraFood', url: 'https://alosrafood.vercel.app' },
    story: {
      context: 'AlosraFood was another website project at Innoest.',
      contribution: 'Contributed to the website’s development. The public project can be visited from this page.',
    },
  },
];
