// Skills near the top of the page. Each one links to the repository that shows it in use.
const gh = 'https://github.com/Jainparth22/';

const groups: { title: string; skills: [string, string][] }[] = [
  {
    title: 'Backend',
    skills: [
      ['FastAPI', 'Healthcare-Appointment-Follow-up-Manager'],
      ['Flask', 'PlacementPortalApp'],
      ['PostgreSQL', 'Inventory-app'],
      ['Redis', 'distributed-rate-limiter'],
      ['Celery', 'PlacementPortalApp'],
    ],
  },
  {
    title: 'Machine learning',
    skills: [
      ['PyTorch', 'SmartMCQsolver'],
      ['scikit-learn', 'MLtextclassificationpipeline'],
      ['LightGBM', 'Cerebal-ross-store-sales-problem'],
      ['Hugging Face', 'Resumeanalyser'],
    ],
  },
  {
    title: 'AI and RAG',
    skills: [
      ['LangGraph', 'Langchain-Workshop'],
      ['FAISS + BM25', 'Langchain-Workshop'],
      ['Cross-encoder reranking', 'Langchain-Workshop'],
      ['Sentence-Transformers', 'Resumeanalyser'],
    ],
  },
];

export default function SkillStrip() {
  return (
    <div className="mt-14">
      <p className="font-mono text-xs uppercase tracking-widest text-mute">Skills, each linked to code that uses it</p>
      <div className="mt-4 grid md:grid-cols-3 gap-4">
        {groups.map((g) => (
          <div key={g.title} className="rounded-md border border-rule bg-sheet p-5">
            <h2 className="font-display text-lg font-semibold">{g.title}</h2>
            <ul className="mt-3 flex flex-wrap gap-2">
              {g.skills.map(([name, repo]) => (
                <li key={name}>
                  <a
                    href={gh + repo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-block rounded border border-rule px-2.5 py-1 text-sm hover:border-accent hover:text-accent transition-colors"
                  >
                    {name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}
