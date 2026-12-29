import type { Locale } from "@/i18n/routing";
import { jobs, projectForJob, skills, topics, type Localized } from "./content";
import type { SectionId } from "./routes";

/**
 * Motor de intenção do assistente. Roda no navegador, sem API e sem custo:
 * 1. normaliza a pergunta (acentos, plural, pontuação);
 * 2. reconhece tecnologias, temas, empresas e seções;
 * 3. devolve os trabalhos que combinam com o maior número de termos.
 *
 * Para ligar um LLM no futuro, basta produzir o mesmo tipo `Answer`.
 */
export type Answer =
  | { kind: "works"; terms: Localized[]; jobIds: string[]; skillIds: string[] }
  | { kind: "section"; section: SectionId; education?: boolean }
  | { kind: "none" };

type Term =
  | { type: "skill"; id: string; name: Localized }
  | { type: "topic"; id: string; name: Localized }
  | { type: "job"; id: string; name: Localized }
  | { type: "section"; id: SectionId; education?: boolean };

export function normalize(text: string) {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\./g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .split(" ")
    .map((word) => (word.length > 3 ? word.replace(/s$/, "") : word))
    .join(" ");
}

const sectionWords: { id: SectionId; words: string[]; education?: boolean }[] = [
  { id: "projects", words: ["projeto", "project", "portfolio"] },
  { id: "stack", words: ["stack", "tecnologia", "technology", "technologies", "habilidade", "skill", "ferramenta", "tool"] },
  { id: "experience", words: ["experiência", "experience", "trajetória", "carreira", "career", "currículo", "resume", "cv", "emprego", "trabalho", "job", "empresa", "company"] },
  { id: "experience", education: true, words: ["formação", "educação", "education", "faculdade", "universidade", "university", "college", "degree", "curso", "estudou", "estudo", "study", "mestrado", "pós graduação"] },
  { id: "contact", words: ["contato", "contact", "email", "e mail", "linkedin", "github", "contratar", "hire", "falar", "in touch", "mensagem"] },
];

const lexicon: { phrase: string; term: Term }[] = [
  ...skills.flatMap((s) =>
    [s.name.pt, s.name.en, ...s.aliases].map((word) => ({ phrase: word, term: { type: "skill", id: s.id, name: s.name } as Term })),
  ),
  ...topics.flatMap((t) =>
    [t.name.pt, t.name.en, ...t.aliases].map((word) => ({ phrase: word, term: { type: "topic", id: t.id, name: t.name } as Term })),
  ),
  ...jobs.flatMap((j) => {
    const project = projectForJob(j.id);
    return [j.shortName, j.company, ...j.aliases, ...(project ? [project.title.pt, project.title.en] : [])].map((word) => ({
      phrase: word,
      term: { type: "job", id: j.id, name: { pt: j.shortName, en: j.shortName } } as Term,
    }));
  }),
  ...sectionWords.flatMap((s) =>
    s.words.map((word) => ({ phrase: word, term: { type: "section", id: s.id, education: s.education } as Term })),
  ),
]
  .map((entry) => ({ ...entry, phrase: normalize(entry.phrase) }))
  // Frases longas primeiro, para "react native" não virar "react".
  .sort((a, b) => b.phrase.length - a.phrase.length);

function findTerms(question: string): Term[] {
  let rest = ` ${normalize(question)} `;
  const found = new Map<string, Term>();
  for (const { phrase, term } of lexicon) {
    if (!rest.includes(` ${phrase} `)) continue;
    found.set(`${term.type}:${term.id}:${"education" in term && term.education ? 1 : 0}`, term);
    rest = rest.replaceAll(` ${phrase} `, "  ");
  }
  // Enquanto a pessoa digita, a última palavra pode estar incompleta ("larav").
  const last = rest.trim().split(/\s+/).at(-1) ?? "";
  if (found.size === 0 && last.length >= 3) {
    const guess = lexicon.findLast((entry) => entry.phrase.startsWith(last));
    if (guess) found.set("guess", guess.term);
  }
  return [...found.values()];
}

export function ask(question: string): Answer {
  const terms = findTerms(question);
  const filters = terms.filter((t) => t.type !== "section");

  if (filters.length) {
    const scored = jobs
      .map((job) => ({
        job,
        score: filters.filter((t) =>
          t.type === "skill" ? job.skills.includes(t.id) : t.type === "topic" ? job.topics.includes(t.id) : job.id === t.id,
        ).length,
      }))
      .filter((s) => s.score > 0);
    const best = Math.max(0, ...scored.map((s) => s.score));
    const matches = scored.filter((s) => s.score === best).map((s) => s.job);
    if (matches.length) {
      // Só cita os termos que os trabalhos mostrados realmente têm em comum com a pergunta.
      const relevant = filters.filter((t) =>
        matches.some((job) =>
          t.type === "skill" ? job.skills.includes(t.id) : t.type === "topic" ? job.topics.includes(t.id) : job.id === t.id,
        ),
      );
      const skillIds = relevant.filter((t) => t.type === "skill").map((t) => t.id);
      return {
        kind: "works",
        terms: relevant.map((t) => t.name),
        jobIds: matches.map((j) => j.id),
        skillIds,
      };
    }
  }

  // Tecnologia que não está ligada a um trabalho: a página Stack a apresenta.
  if (filters.some((t) => t.type === "skill")) return { kind: "section", section: "stack" };

  // Seções mais específicas (contato, formação) vencem "projetos" e "experiência".
  const wanted = terms.filter((t) => t.type === "section");
  const section = wanted.find((t) => t.id === "contact") ?? wanted.find((t) => t.education) ?? wanted[0];
  return section ? { kind: "section", section: section.id, education: section.education } : { kind: "none" };
}

export function joinTerms(terms: Localized[], locale: Locale) {
  return new Intl.ListFormat(locale === "pt" ? "pt-BR" : "en-US", { type: "conjunction" }).format(terms.map((t) => t[locale]));
}
