const terminal = document.querySelector<HTMLElement>('[data-terminal]');
const form = terminal?.querySelector<HTMLFormElement>('[data-terminal-form]');
const input = terminal?.querySelector<HTMLInputElement>('#terminal-command');
const output = terminal?.querySelector<HTMLElement>('[data-terminal-output]');

if (terminal && form && input && output) {
  const projectNames = JSON.parse(terminal.dataset.projects ?? '[]') as string[];
  const responses: Record<string, string> = {
    whoami: 'Siad Taki Eddine. Software developer and Master’s student in Artificial Intelligence.',
    about: 'Information Systems and Software Engineering graduate and Master’s student in Artificial Intelligence at the University of Larbi Tebessi. Developer at Innoest from November 2025 to June 2026. My agency is Sehla.',
    agency: 'Sehla is my digital agency in Tebessa, with digital services and training. Sehla Agency focuses on websites and local SEO for auto repair shops and dealerships. Visit: https://www.sehla.agency/',
    skills: 'Programming: C (primary), Java, Python, JavaScript, SQL. Web: HTML, CSS, React, Astro, PHP. Backend: Django. Data: PostgreSQL, Supabase. AI: OCR and computer vision. Tools: Git, GitHub, VS Code, Kali Linux, Figma.',
    projects: projectNames.join('\n'),
    'project qcm': 'An OCR based desktop system for automating QCM exam correction. The project is still in development.',
    'project itrip': 'ITRIP visa-services website. Collaborative Innoest project. My contribution: backend development and form handling.',
    'project alosrafood': 'AlosraFood website. I contributed to its development. Visit: alosrafood.vercel.app',
    contact: 'Email: takieddinesiad25@gmail.com. Phone: +213 780 105 340.',
    help: 'Commands: whoami, about, agency, skills, projects, project qcm, project itrip, project alosrafood, contact, clear',
  };

  function runCommand(raw: string) {
    const command = raw.trim().toLowerCase();
    if (!command) return;
    if (command === 'clear') {
      output.textContent = '';
      return;
    }

    const response = responses[command] ?? 'Command not found. Type help to see available portfolio commands.';
    const line = document.createElement('p');
    line.classList.add('terminal__entry');
    const prompt = document.createElement('strong');
    prompt.textContent = `visitor@t-engineer:~$ ${command}`;
    const result = document.createElement('span');
    result.textContent = response;
    line.append(prompt, result);
    output.append(line);
    output.scrollTop = output.scrollHeight;
  }

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    runCommand(input.value);
    input.value = '';
  });

  terminal.querySelectorAll<HTMLButtonElement>('[data-terminal-command]').forEach((button) => {
    button.addEventListener('click', () => runCommand(button.dataset.terminalCommand ?? ''));
  });
}
