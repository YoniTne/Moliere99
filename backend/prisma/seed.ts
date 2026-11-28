/**
 * Seed script – Insère les phrases dans la base de données pour Moliere⁹⁹
 *
 * Usage :
 *   npx tsx prisma/seed.ts
 *
 * Crée :
 *   - ~100 phrases (grammaire, vocabulaire, orthographe)
 *   - les leçons du mode Apprendre (prisma/lessons.ts)
 */

import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import pg from "pg";
import { LESSONS } from "./lessons.js";

// ─── Setup ───────────────────────────────────────────────────────────────────
const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

// ─── Data ────────────────────────────────────────────────────────────────────
const SENTENCES: {
  content: string;
  answer: string;
  difficulty: number;
  category: "GRAMMAR" | "VOCABULARY" | "SPELLING";
  explanation: string;
}[] = [
  // ============================================================
  // GRAMMAR (150)
  // ============================================================

  // --- Subjonctif ---
  {
    content: "Il faut que je soi à l'heure.",
    answer: "Il faut que je sois à l'heure.",
    difficulty: 2,
    category: "GRAMMAR",
    explanation:
      "Subjonctif présent du verbe 'être' après 'il faut que' : 'sois' et non 'soi'.",
  },
  {
    content: "Il faut que tu comprends la leçon.",
    answer: "Il faut que tu comprennes la leçon.",
    difficulty: 1,
    category: "GRAMMAR",
    explanation: "'Il faut que' est suivi du subjonctif : 'comprennes'.",
  },
  {
    content: "Quoiqu'il est fatigué, il continue.",
    answer: "Quoiqu'il soit fatigué, il continue.",
    difficulty: 3,
    category: "GRAMMAR",
    explanation: "'Quoique' est suivi du subjonctif.",
  },
  {
    content: "Il était parti avant que nous arrivons.",
    answer: "Il était parti avant que nous arrivions.",
    difficulty: 2,
    category: "GRAMMAR",
    explanation: "'Avant que' est suivi du subjonctif.",
  },
  {
    content: "Bien qu'il est malade, il travaille.",
    answer: "Bien qu'il soit malade, il travaille.",
    difficulty: 2,
    category: "GRAMMAR",
    explanation: "'Bien que' est suivi du subjonctif.",
  },
  {
    content: "Je doute qu'il a raison.",
    answer: "Je doute qu'il ait raison.",
    difficulty: 2,
    category: "GRAMMAR",
    explanation: "'Douter que' est suivi du subjonctif.",
  },
  {
    content: "Pour que tu réussis, il faut travailler.",
    answer: "Pour que tu réussisses, il faut travailler.",
    difficulty: 2,
    category: "GRAMMAR",
    explanation: "'Pour que' est suivi du subjonctif : 'réussisses'.",
  },
  {
    content: "Bien que nous soyons fatigués, nous continuons.",
    answer: "Bien que nous soyons fatigués, nous continuons.",
    difficulty: 1,
    category: "GRAMMAR",
    explanation:
      "Cette phrase est correcte : 'soyons' est bien le subjonctif de 'être'.",
  },
  {
    content: "À moins qu'il vient demain, la réunion est annulée.",
    answer: "À moins qu'il vienne demain, la réunion est annulée.",
    difficulty: 2,
    category: "GRAMMAR",
    explanation: "'À moins que' est suivi du subjonctif.",
  },
  {
    content: "Je partirai avant qu'il arrive.",
    answer: "Je partirai avant qu'il arrive.",
    difficulty: 1,
    category: "GRAMMAR",
    explanation:
      "Cette phrase est correcte : 'arrive' est bien le subjonctif présent.",
  },
  {
    content: "Il est possible qu'il vient ce soir.",
    answer: "Il est possible qu'il vienne ce soir.",
    difficulty: 2,
    category: "GRAMMAR",
    explanation: "'Il est possible que' est suivi du subjonctif.",
  },
  {
    content: "Je suis content que tu réussis.",
    answer: "Je suis content que tu réussisses.",
    difficulty: 2,
    category: "GRAMMAR",
    explanation:
      "Les verbes d'émotion ('être content que') sont suivis du subjonctif.",
  },
  {
    content: "Afin qu'il comprend, explique-lui lentement.",
    answer: "Afin qu'il comprenne, explique-lui lentement.",
    difficulty: 2,
    category: "GRAMMAR",
    explanation: "'Afin que' est suivi du subjonctif.",
  },
  {
    content: "Je crains qu'il ne sait pas la vérité.",
    answer: "Je crains qu'il ne sache pas la vérité.",
    difficulty: 3,
    category: "GRAMMAR",
    explanation: "'Craindre que' est suivi du subjonctif avec le ne explétif.",
  },
  {
    content: "Pourvu qu'il fait beau demain !",
    answer: "Pourvu qu'il fasse beau demain !",
    difficulty: 2,
    category: "GRAMMAR",
    explanation: "'Pourvu que' est suivi du subjonctif.",
  },
  {
    content: "Sans qu'il le sache, tout a changé.",
    answer: "Sans qu'il le sache, tout a changé.",
    difficulty: 1,
    category: "GRAMMAR",
    explanation:
      "Cette phrase est correcte : 'sache' est bien le subjonctif présent.",
  },
  {
    content: "Jusqu'à ce qu'il arrive, patientez.",
    answer: "Jusqu'à ce qu'il arrive, patientez.",
    difficulty: 1,
    category: "GRAMMAR",
    explanation:
      "Cette phrase est correcte : 'arrive' est bien le subjonctif après 'jusqu'à ce que'.",
  },
  {
    content: "Il faut que nous partions maintenant.",
    answer: "Il faut que nous partions maintenant.",
    difficulty: 1,
    category: "GRAMMAR",
    explanation:
      "Cette phrase est correcte : 'partions' est le subjonctif présent de 'partir'.",
  },
  {
    content: "Après qu'il soit fini, il est parti.",
    answer: "Après qu'il a fini, il est parti.",
    difficulty: 3,
    category: "GRAMMAR",
    explanation:
      "'Après que' se construit avec l'indicatif, non le subjonctif.",
  },
  {
    content: "Non pas que je sois contre, mais j'hésite.",
    answer: "Non pas que je sois contre, mais j'hésite.",
    difficulty: 2,
    category: "GRAMMAR",
    explanation:
      "Cette phrase est correcte : 'non pas que' exige bien le subjonctif.",
  },

  // --- Accord du participe passé avec avoir ---
  {
    content: "Les enfants ont joués dehors.",
    answer: "Les enfants ont joué dehors.",
    difficulty: 1,
    category: "GRAMMAR",
    explanation:
      "Le participe passé avec 'avoir' ne s'accorde pas avec le sujet.",
  },
  {
    content: "Les livres que j'ai lu sont passionnants.",
    answer: "Les livres que j'ai lus sont passionnants.",
    difficulty: 2,
    category: "GRAMMAR",
    explanation:
      "Le participe passé s'accorde avec le COD 'que' (mis pour 'livres', masc. plur.) placé avant.",
  },
  {
    content: "Les pommes que j'ai mangé sont délicieuses.",
    answer: "Les pommes que j'ai mangées sont délicieuses.",
    difficulty: 2,
    category: "GRAMMAR",
    explanation:
      "Accord du participe passé avec le COD 'que' (mis pour 'pommes', fém. plur.) placé avant.",
  },
  {
    content: "Il nous a remis les documents qu'il avait préparer.",
    answer: "Il nous a remis les documents qu'il avait préparés.",
    difficulty: 2,
    category: "GRAMMAR",
    explanation:
      "Accord du participe passé avec le COD 'qu'' (mis pour 'documents', masc. plur.) placé avant.",
  },
  {
    content: "Les filles que j'ai vu étaient heureuses.",
    answer: "Les filles que j'ai vues étaient heureuses.",
    difficulty: 2,
    category: "GRAMMAR",
    explanation:
      "Accord du participe passé avec le COD 'que' (mis pour 'filles', fém. plur.) placé avant.",
  },
  {
    content: "Les lettres qu'il a écrit sont magnifiques.",
    answer: "Les lettres qu'il a écrites sont magnifiques.",
    difficulty: 2,
    category: "GRAMMAR",
    explanation:
      "Accord du participe passé avec le COD 'que' (mis pour 'lettres', fém. plur.) placé avant.",
  },
  {
    content: "Elle a pris les médicaments que le médecin lui a prescrit.",
    answer: "Elle a pris les médicaments que le médecin lui a prescrits.",
    difficulty: 3,
    category: "GRAMMAR",
    explanation:
      "Accord avec le COD 'que' (mis pour 'médicaments', masc. plur.) placé avant.",
  },
  {
    content: "Combien de livres as-tu lus ce mois-ci ?",
    answer: "Combien de livres as-tu lus ce mois-ci ?",
    difficulty: 2,
    category: "GRAMMAR",
    explanation:
      "Cette phrase est correcte : 'combien de livres' est le COD antéposé, l'accord se fait.",
  },
  {
    content: "Ils ont chantés toute la nuit.",
    answer: "Ils ont chanté toute la nuit.",
    difficulty: 1,
    category: "GRAMMAR",
    explanation:
      "Pas d'accord avec le sujet quand le participe est conjugué avec 'avoir'.",
  },
  {
    content: "La chanson que nous avons entendue était belle.",
    answer: "La chanson que nous avons entendue était belle.",
    difficulty: 1,
    category: "GRAMMAR",
    explanation:
      "Cette phrase est correcte : accord avec le COD 'que' (fém. sing.) antéposé.",
  },
  {
    content: "Les erreurs que tu as commises sont graves.",
    answer: "Les erreurs que tu as commises sont graves.",
    difficulty: 2,
    category: "GRAMMAR",
    explanation:
      "Cette phrase est correcte : accord avec le COD 'que' (fém. plur.) antéposé.",
  },
  {
    content: "Les résultats que nous avons obtenu sont bons.",
    answer: "Les résultats que nous avons obtenus sont bons.",
    difficulty: 2,
    category: "GRAMMAR",
    explanation: "Accord avec le COD 'que' (masc. plur.) antéposé.",
  },

  // --- Accord du participe passé avec être ---
  {
    content: "Elle est venu hier soir.",
    answer: "Elle est venue hier soir.",
    difficulty: 1,
    category: "GRAMMAR",
    explanation:
      "Le participe passé avec 'être' s'accorde avec le sujet féminin.",
  },
  {
    content: "Nous sommes partis à huit heures du matin.",
    answer: "Nous sommes partis à huit heures du matin.",
    difficulty: 1,
    category: "GRAMMAR",
    explanation:
      "Cette phrase est correcte : 'partir' se conjugue avec 'être', accord avec le sujet masc. plur.",
  },
  {
    content: "Elles sont arrivé en retard.",
    answer: "Elles sont arrivées en retard.",
    difficulty: 1,
    category: "GRAMMAR",
    explanation:
      "Le participe passé avec 'être' s'accorde avec le sujet féminin pluriel.",
  },
  {
    content: "Il est née à Lyon.",
    answer: "Il est né à Lyon.",
    difficulty: 1,
    category: "GRAMMAR",
    explanation:
      "Le participe passé s'accorde avec le sujet masculin singulier : 'né'.",
  },
  {
    content: "Les enfants sont rentrés à la maison.",
    answer: "Les enfants sont rentrés à la maison.",
    difficulty: 1,
    category: "GRAMMAR",
    explanation:
      "Cette phrase est correcte : accord au masculin pluriel avec 'être'.",
  },
  {
    content: "Ma mère est tombée dans l'escalier.",
    answer: "Ma mère est tombée dans l'escalier.",
    difficulty: 1,
    category: "GRAMMAR",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Les filles sont partis tôt.",
    answer: "Les filles sont parties tôt.",
    difficulty: 1,
    category: "GRAMMAR",
    explanation: "Accord avec le sujet féminin pluriel.",
  },

  // --- Verbes pronominaux ---
  {
    content: "Elle s'est lavée les mains.",
    answer: "Elle s'est lavé les mains.",
    difficulty: 3,
    category: "GRAMMAR",
    explanation:
      "Pas d'accord car le COD 'les mains' est placé après le verbe.",
  },
  {
    content: "Ils se sont parlés au téléphone.",
    answer: "Ils se sont parlé au téléphone.",
    difficulty: 3,
    category: "GRAMMAR",
    explanation:
      "'Parler' est indirect (parler à quelqu'un), donc pas d'accord.",
  },
  {
    content: "Elle s'est blessée au genou.",
    answer: "Elle s'est blessée au genou.",
    difficulty: 2,
    category: "GRAMMAR",
    explanation:
      "Cette phrase est correcte : 'se' est COD, accord avec le sujet féminin.",
  },
  {
    content: "Ils se sont rencontrés à Paris.",
    answer: "Ils se sont rencontrés à Paris.",
    difficulty: 1,
    category: "GRAMMAR",
    explanation:
      "Cette phrase est correcte : 'se' est COD, accord avec le sujet masc. plur.",
  },
  {
    content: "Elles se sont succédées.",
    answer: "Elles se sont succédé.",
    difficulty: 3,
    category: "GRAMMAR",
    explanation:
      "'Succéder' est transitif indirect (succéder à), donc le participe reste invariable.",
  },
  {
    content: "Elles se sont souris.",
    answer: "Elles se sont souri.",
    difficulty: 3,
    category: "GRAMMAR",
    explanation:
      "'Sourire' est intransitif indirect (sourire à quelqu'un), pas d'accord.",
  },
  {
    content: "Elle s'est coupé le doigt.",
    answer: "Elle s'est coupé le doigt.",
    difficulty: 3,
    category: "GRAMMAR",
    explanation:
      "Cette phrase est correcte : le COD est 'le doigt', placé après, donc pas d'accord.",
  },
  {
    content: "Ils se sont disputés hier soir.",
    answer: "Ils se sont disputés hier soir.",
    difficulty: 2,
    category: "GRAMMAR",
    explanation:
      "Cette phrase est correcte : 'se disputer' est un verbe essentiellement pronominal, accord avec le sujet.",
  },
  {
    content: "Les événements se sont succédés rapidement.",
    answer: "Les événements se sont succédé rapidement.",
    difficulty: 3,
    category: "GRAMMAR",
    explanation: "'Succéder' est indirect, le participe est invariable.",
  },
  {
    content: "Elle s'est rappelée de son enfance.",
    answer: "Elle s'est rappelé son enfance.",
    difficulty: 3,
    category: "GRAMMAR",
    explanation:
      "'Se rappeler' est transitif direct ; 'de' est incorrect et 'rappelé' reste invariable car le COD 'son enfance' est postposé.",
  },

  // --- Si conditionnel ---
  {
    content: "Si j'aurais su, je ne serais pas venu.",
    answer: "Si j'avais su, je ne serais pas venu.",
    difficulty: 3,
    category: "GRAMMAR",
    explanation:
      "Après 'si' conditionnel, on emploie le plus-que-parfait, pas le conditionnel.",
  },
  {
    content: "Si tu viendrais, nous serions contents.",
    answer: "Si tu venais, nous serions contents.",
    difficulty: 2,
    category: "GRAMMAR",
    explanation:
      "Après 'si' conditionnel, on emploie l'imparfait de l'indicatif, pas le conditionnel.",
  },
  {
    content: "Si elle aurait travaillé, elle aurait réussi.",
    answer: "Si elle avait travaillé, elle aurait réussi.",
    difficulty: 2,
    category: "GRAMMAR",
    explanation:
      "La subordonnée introduite par 'si' prend le plus-que-parfait, pas le conditionnel passé.",
  },
  {
    content: "Si j'avais su, je ne serais pas venu.",
    answer: "Si j'avais su, je ne serais pas venu.",
    difficulty: 1,
    category: "GRAMMAR",
    explanation:
      "Cette phrase est correcte : imparfait après 'si', conditionnel dans la principale.",
  },
  {
    content: "Si tu pourrais m'aider, ce serait bien.",
    answer: "Si tu pouvais m'aider, ce serait bien.",
    difficulty: 2,
    category: "GRAMMAR",
    explanation:
      "Après 'si' conditionnel, on n'emploie jamais le conditionnel : il faut l'imparfait 'pouvais'.",
  },

  // --- Concordance des temps / discours indirect ---
  {
    content: "Elle m'a demandé si je venais demain.",
    answer: "Elle m'a demandé si je venais le lendemain.",
    difficulty: 3,
    category: "GRAMMAR",
    explanation: "Au discours indirect passé, 'demain' devient 'le lendemain'.",
  },
  {
    content: "Il a dit qu'il viendra demain.",
    answer: "Il a dit qu'il viendrait le lendemain.",
    difficulty: 3,
    category: "GRAMMAR",
    explanation:
      "Au discours indirect passé, le futur devient conditionnel et 'demain' devient 'le lendemain'.",
  },
  {
    content: "Il m'a dit qu'il est fatigué.",
    answer: "Il m'a dit qu'il était fatigué.",
    difficulty: 2,
    category: "GRAMMAR",
    explanation:
      "Concordance des temps : après un verbe introducteur au passé, le présent devient imparfait.",
  },
  {
    content: "Il est plus grand qu'il ne le croyais.",
    answer: "Il est plus grand qu'il ne le croyait.",
    difficulty: 2,
    category: "GRAMMAR",
    explanation:
      "Le sujet 'il' appelle la 3e personne du singulier : 'croyait'.",
  },
  {
    content: "Tu aurais dû le dire plus tôt.",
    answer: "Tu aurais dû le dire plus tôt.",
    difficulty: 1,
    category: "GRAMMAR",
    explanation: "Cette phrase est correcte : 'dû' est invariable ici.",
  },
  {
    content: "Il a affirmé qu'il part la veille.",
    answer: "Il a affirmé qu'il était parti la veille.",
    difficulty: 3,
    category: "GRAMMAR",
    explanation:
      "Au discours indirect passé, le passé composé devient plus-que-parfait.",
  },

  // --- Accord sujet-verbe (cas particuliers) ---
  {
    content: "La plupart des gens est d'accord.",
    answer: "La plupart des gens sont d'accord.",
    difficulty: 2,
    category: "GRAMMAR",
    explanation: "'La plupart des' entraîne un accord au pluriel.",
  },
  {
    content: "Peu de monde sont au courant.",
    answer: "Peu de monde est au courant.",
    difficulty: 2,
    category: "GRAMMAR",
    explanation: "'Monde' est un nom singulier, le verbe reste au singulier.",
  },
  {
    content: "C'est moi qui est responsable.",
    answer: "C'est moi qui suis responsable.",
    difficulty: 2,
    category: "GRAMMAR",
    explanation: "Le verbe s'accorde avec 'moi' : 1re personne du singulier.",
  },
  {
    content: "C'est eux qui a décidé.",
    answer: "C'est eux qui ont décidé.",
    difficulty: 2,
    category: "GRAMMAR",
    explanation: "Le verbe s'accorde avec 'eux' : 3e personne du pluriel.",
  },
  {
    content: "Chacun ont ses propres opinions.",
    answer: "Chacun a ses propres opinions.",
    difficulty: 1,
    category: "GRAMMAR",
    explanation: "'Chacun' est un pronom indéfini singulier.",
  },
  {
    content: "Ni Pierre ou Paul ne sont venus.",
    answer: "Ni Pierre ni Paul ne sont venus.",
    difficulty: 1,
    category: "GRAMMAR",
    explanation:
      "La conjonction négative 'ni' doit être répétée devant chaque terme.",
  },
  {
    content: "C'est toi qui a raison.",
    answer: "C'est toi qui as raison.",
    difficulty: 2,
    category: "GRAMMAR",
    explanation: "Le verbe s'accorde avec 'toi' : 2e personne du singulier.",
  },
  {
    content: "La majorité des étudiants a réussi.",
    answer: "La majorité des étudiants a réussi.",
    difficulty: 2,
    category: "GRAMMAR",
    explanation:
      "Cette phrase est correcte : 'la majorité' est singulier, l'accord se fait au singulier.",
  },
  {
    content: "C'est nous qui sommes responsables.",
    answer: "C'est nous qui sommes responsables.",
    difficulty: 1,
    category: "GRAMMAR",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Aucun des candidats n'ont été reçu.",
    answer: "Aucun des candidats n'a été reçu.",
    difficulty: 2,
    category: "GRAMMAR",
    explanation:
      "'Aucun' est un pronom indéfini singulier, le verbe se met au singulier.",
  },
  {
    content: "Plus d'un élève ont échoué.",
    answer: "Plus d'un élève a échoué.",
    difficulty: 3,
    category: "GRAMMAR",
    explanation: "'Plus d'un' s'emploie avec un verbe au singulier.",
  },
  {
    content: "Moins de deux heures suffit.",
    answer: "Moins de deux heures suffisent.",
    difficulty: 3,
    category: "GRAMMAR",
    explanation:
      "Quand l'expression désigne une quantité plurielle, le verbe se met au pluriel.",
  },
  {
    content: "Trop de travail nuit à la santé.",
    answer: "Trop de travail nuit à la santé.",
    difficulty: 1,
    category: "GRAMMAR",
    explanation: "Cette phrase est correcte : 'travail' est singulier.",
  },
  {
    content: "La plupart du temps, il arrive en retard.",
    answer: "La plupart du temps, il arrive en retard.",
    difficulty: 1,
    category: "GRAMMAR",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "C'est vous qui avez tort.",
    answer: "C'est vous qui avez tort.",
    difficulty: 1,
    category: "GRAMMAR",
    explanation: "Cette phrase est correcte.",
  },

  // --- Accord de l'adjectif ---
  {
    content: "Il a l'air fatigués.",
    answer: "Il a l'air fatigué.",
    difficulty: 2,
    category: "GRAMMAR",
    explanation:
      "Quand 'air' garde son sens propre, l'adjectif s'accorde avec le sujet au singulier.",
  },
  {
    content: "Elle a l'air contente.",
    answer: "Elle a l'air contente.",
    difficulty: 2,
    category: "GRAMMAR",
    explanation:
      "Cette phrase est correcte : quand 'avoir l'air' signifie 'sembler', l'adjectif peut s'accorder avec le sujet.",
  },
  {
    content: "Elles sont toutes arrivées.",
    answer: "Elles sont toutes arrivées.",
    difficulty: 1,
    category: "GRAMMAR",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Ils se sont rendus compte de l'erreur.",
    answer: "Ils se sont rendu compte de l'erreur.",
    difficulty: 3,
    category: "GRAMMAR",
    explanation:
      "'Rendre compte' est une locution verbale ; 'compte' ne s'accorde pas.",
  },
  {
    content: "Elle s'est rendu compte de son erreur.",
    answer: "Elle s'est rendu compte de son erreur.",
    difficulty: 3,
    category: "GRAMMAR",
    explanation:
      "Cette phrase est correcte : 'compte' est invariable dans 'se rendre compte'.",
  },
  {
    content: "Ces fleurs sont toutes belles.",
    answer: "Ces fleurs sont toutes belles.",
    difficulty: 1,
    category: "GRAMMAR",
    explanation: "Cette phrase est correcte.",
  },

  // --- Prépositions et régimes verbaux ---
  {
    content: "Je me rappelle de cette histoire.",
    answer: "Je me rappelle cette histoire.",
    difficulty: 2,
    category: "GRAMMAR",
    explanation:
      "'Se rappeler' est transitif direct : on ne dit pas 'se rappeler de'.",
  },
  {
    content: "Pallier à ce problème est urgent.",
    answer: "Pallier ce problème est urgent.",
    difficulty: 3,
    category: "GRAMMAR",
    explanation: "'Pallier' est transitif direct, on ne dit pas 'pallier à'.",
  },
  {
    content: "Suite à votre demande, nous vous contactons.",
    answer: "À la suite de votre demande, nous vous contactons.",
    difficulty: 2,
    category: "GRAMMAR",
    explanation: "L'expression correcte est 'à la suite de', non 'suite à'.",
  },
  {
    content: "Il a répondu à ma question.",
    answer: "Il a répondu à ma question.",
    difficulty: 1,
    category: "GRAMMAR",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Il faut remédier à ce problème.",
    answer: "Il faut remédier à ce problème.",
    difficulty: 1,
    category: "GRAMMAR",
    explanation:
      "Cette phrase est correcte : 'remédier' est transitif indirect (remédier à).",
  },
  {
    content: "Il convient de parler de cette affaire.",
    answer: "Il convient de parler de cette affaire.",
    difficulty: 1,
    category: "GRAMMAR",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Il se souvient de son enfance.",
    answer: "Il se souvient de son enfance.",
    difficulty: 1,
    category: "GRAMMAR",
    explanation:
      "Cette phrase est correcte : 'se souvenir de' est la construction correcte.",
  },
  {
    content: "Je me souviens de lui.",
    answer: "Je me souviens de lui.",
    difficulty: 1,
    category: "GRAMMAR",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Il s'en souvient très bien.",
    answer: "Il s'en souvient très bien.",
    difficulty: 1,
    category: "GRAMMAR",
    explanation: "Cette phrase est correcte : 'en' remplace bien 'de + chose'.",
  },
  {
    content: "Elle pense à lui.",
    answer: "Elle pense à lui.",
    difficulty: 1,
    category: "GRAMMAR",
    explanation: "Cette phrase est correcte.",
  },

  // --- Pluriel des noms composés ---
  {
    content: "J'ai acheté des chefs-d'œuvres.",
    answer: "J'ai acheté des chefs-d'œuvre.",
    difficulty: 3,
    category: "GRAMMAR",
    explanation:
      "'Chef-d'œuvre' fait 'chefs-d'œuvre' au pluriel : 'chef' prend le pluriel mais 'œuvre' reste invariable.",
  },
  {
    content: "Il y a des arc-en-ciels dans le ciel.",
    answer: "Il y a des arcs-en-ciel dans le ciel.",
    difficulty: 2,
    category: "GRAMMAR",
    explanation: "Dans 'arc-en-ciel', seul 'arc' prend la marque du pluriel.",
  },
  {
    content: "Elle a de nombreux gratte-ciels.",
    answer: "Elle a de nombreux gratte-ciel.",
    difficulty: 3,
    category: "GRAMMAR",
    explanation:
      "'Gratte-ciel' est invariable selon l'orthographe traditionnelle.",
  },
  {
    content: "Les portes-fenêtres sont ouvertes.",
    answer: "Les portes-fenêtres sont ouvertes.",
    difficulty: 2,
    category: "GRAMMAR",
    explanation:
      "Cette phrase est correcte : les deux noms prennent le pluriel.",
  },
  {
    content: "Des avant-gardes littéraires.",
    answer: "Des avant-gardes littéraires.",
    difficulty: 2,
    category: "GRAMMAR",
    explanation:
      "Cette phrase est correcte : seul 'garde' prend la marque du pluriel.",
  },

  // --- Tout, même, quelque ---
  {
    content: "Tout les élèves sont présents.",
    answer: "Tous les élèves sont présents.",
    difficulty: 1,
    category: "GRAMMAR",
    explanation:
      "Devant un article, 'tout' adjectif s'accorde : 'tous les élèves'.",
  },
  {
    content: "Elles sont toutes les deux heureuses.",
    answer: "Elles sont toutes les deux heureuses.",
    difficulty: 1,
    category: "GRAMMAR",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Quelques soient les circonstances, il persévère.",
    answer: "Quelles que soient les circonstances, il persévère.",
    difficulty: 3,
    category: "GRAMMAR",
    explanation:
      "'Quelle que' s'écrit en deux mots et s'accorde avec le sujet du verbe 'être'.",
  },
  {
    content: "Il a travaillé toute la journée.",
    answer: "Il a travaillé toute la journée.",
    difficulty: 1,
    category: "GRAMMAR",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Même les experts se sont trompés.",
    answer: "Même les experts se sont trompés.",
    difficulty: 1,
    category: "GRAMMAR",
    explanation:
      "Cette phrase est correcte : 'même' est ici adverbe et reste invariable.",
  },
  {
    content: "Quelques cent euros suffisent.",
    answer: "Quelque cent euros suffisent.",
    difficulty: 3,
    category: "GRAMMAR",
    explanation:
      "Devant un numéral, 'quelque' signifie 'environ' et reste invariable.",
  },

  // --- Ne explétif et négation ---
  {
    content: "Je crains qu'il ne parte avant nous.",
    answer: "Je crains qu'il ne parte avant nous.",
    difficulty: 2,
    category: "GRAMMAR",
    explanation:
      "Cette phrase est correcte : le ne explétif est bien employé après 'craindre que'.",
  },
  {
    content: "Il n'a pas de l'argent.",
    answer: "Il n'a pas d'argent.",
    difficulty: 1,
    category: "GRAMMAR",
    explanation:
      "Après la négation, l'article partitif ou indéfini devient 'de'.",
  },
  {
    content: "Je ne bois pas du café.",
    answer: "Je ne bois pas de café.",
    difficulty: 1,
    category: "GRAMMAR",
    explanation: "Après la négation, 'du' devient 'de'.",
  },
  {
    content: "Elle ne mange pas des légumes.",
    answer: "Elle ne mange pas de légumes.",
    difficulty: 1,
    category: "GRAMMAR",
    explanation: "Après la négation, l'article indéfini 'des' devient 'de'.",
  },
  {
    content: "Il n'a plus du tout confiance.",
    answer: "Il n'a plus du tout confiance.",
    difficulty: 2,
    category: "GRAMMAR",
    explanation: "Cette phrase est correcte.",
  },

  // --- Pronoms relatifs ---
  {
    content: "La ville dont je vous parle est magnifique.",
    answer: "La ville dont je vous parle est magnifique.",
    difficulty: 1,
    category: "GRAMMAR",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "L'homme à qui je pensais n'est pas venu.",
    answer: "L'homme à qui je pensais n'est pas venu.",
    difficulty: 2,
    category: "GRAMMAR",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Le livre duquel tu parles est introuvable.",
    answer: "Le livre dont tu parles est introuvable.",
    difficulty: 2,
    category: "GRAMMAR",
    explanation: "Après 'parler de', on utilise 'dont' et non 'duquel'.",
  },
  {
    content: "C'est l'ami avec qui je suis venu.",
    answer: "C'est l'ami avec qui je suis venu.",
    difficulty: 1,
    category: "GRAMMAR",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Voici la raison pour laquelle je suis ici.",
    answer: "Voici la raison pour laquelle je suis ici.",
    difficulty: 2,
    category: "GRAMMAR",
    explanation: "Cette phrase est correcte.",
  },

  // --- Infinitif vs participe ---
  {
    content: "J'entends les oiseaux chantés.",
    answer: "J'entends les oiseaux chanter.",
    difficulty: 2,
    category: "GRAMMAR",
    explanation: "Après un verbe de perception, on emploie l'infinitif.",
  },
  {
    content: "Je vois les enfants jouer.",
    answer: "Je vois les enfants jouer.",
    difficulty: 1,
    category: "GRAMMAR",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Il faut faire vérifier cette voiture.",
    answer: "Il faut faire vérifier cette voiture.",
    difficulty: 1,
    category: "GRAMMAR",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Je l'ai entendu chantée.",
    answer: "Je l'ai entendu chanter.",
    difficulty: 2,
    category: "GRAMMAR",
    explanation: "Après un verbe de perception, on emploie l'infinitif.",
  },

  // --- Genre des noms ---
  {
    content: "Une interview exclusive a été accordée.",
    answer: "Une interview exclusive a été accordée.",
    difficulty: 1,
    category: "GRAMMAR",
    explanation: "Cette phrase est correcte : 'interview' est féminin.",
  },
  {
    content: "Un après-midi ensoleillé.",
    answer: "Un après-midi ensoleillé.",
    difficulty: 1,
    category: "GRAMMAR",
    explanation:
      "Cette phrase est correcte : 'après-midi' peut être masculin ou féminin.",
  },
  {
    content: "La période estivale est agréable.",
    answer: "La période estivale est agréable.",
    difficulty: 1,
    category: "GRAMMAR",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Une tentacule géante.",
    answer: "Un tentacule géant.",
    difficulty: 3,
    category: "GRAMMAR",
    explanation: "'Tentacule' est masculin.",
  },
  {
    content: "Un anagramme parfaite.",
    answer: "Un anagramme parfait.",
    difficulty: 3,
    category: "GRAMMAR",
    explanation: "'Anagramme' est masculin.",
  },
  {
    content: "Un hémisphère australe.",
    answer: "Un hémisphère austral.",
    difficulty: 3,
    category: "GRAMMAR",
    explanation: "'Hémisphère' est masculin.",
  },
  {
    content: "Une autoroute payant.",
    answer: "Une autoroute payante.",
    difficulty: 1,
    category: "GRAMMAR",
    explanation:
      "'Autoroute' est féminin, l'adjectif prend la marque du féminin.",
  },
  {
    content: "Un dentifrice efficace.",
    answer: "Un dentifrice efficace.",
    difficulty: 1,
    category: "GRAMMAR",
    explanation: "Cette phrase est correcte : 'dentifrice' est masculin.",
  },

  // --- Divers ---
  {
    content: "Dès qu'il sera arrivé, nous partirons.",
    answer: "Dès qu'il sera arrivé, nous partirons.",
    difficulty: 2,
    category: "GRAMMAR",
    explanation: "Cette phrase est correcte : futur antérieur après 'dès que'.",
  },
  {
    content: "Il nous a remis les clés qu'il avait gardé.",
    answer: "Il nous a remis les clés qu'il avait gardées.",
    difficulty: 2,
    category: "GRAMMAR",
    explanation:
      "Accord du participe passé avec le COD 'qu'' (mis pour 'clés', fém. plur.) antéposé.",
  },
  {
    content: "Pallier les difficultés est son rôle.",
    answer: "Pallier les difficultés est son rôle.",
    difficulty: 2,
    category: "GRAMMAR",
    explanation:
      "Cette phrase est correcte : 'pallier' est bien transitif direct.",
  },
  {
    content: "C'est elle que je parle.",
    answer: "C'est d'elle que je parle.",
    difficulty: 2,
    category: "GRAMMAR",
    explanation: "Après 'parler', la préposition 'de' est obligatoire.",
  },
  {
    content: "Il est moins intelligent que je croyais.",
    answer: "Il est moins intelligent que je ne le croyais.",
    difficulty: 3,
    category: "GRAMMAR",
    explanation:
      "Après un comparatif, on emploie le ne explétif et le pronom de reprise 'le' dans le registre soutenu.",
  },
  {
    content: "Elle fait comme si elle saurait tout.",
    answer: "Elle fait comme si elle savait tout.",
    difficulty: 2,
    category: "GRAMMAR",
    explanation:
      "Après 'comme si', on emploie l'imparfait ou le plus-que-parfait, jamais le conditionnel.",
  },
  {
    content: "Il travaille d'autant plus qu'il est motivé.",
    answer: "Il travaille d'autant plus qu'il est motivé.",
    difficulty: 2,
    category: "GRAMMAR",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Voici les résultats auxquels je m'attendais.",
    answer: "Voici les résultats auxquels je m'attendais.",
    difficulty: 2,
    category: "GRAMMAR",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Il m'a été dit de patienter.",
    answer: "Il m'a été dit de patienter.",
    difficulty: 2,
    category: "GRAMMAR",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "La question de savoir si il viendra reste ouverte.",
    answer: "La question de savoir s'il viendra reste ouverte.",
    difficulty: 2,
    category: "GRAMMAR",
    explanation: "Devant 'il', 'si' s'élide en 's''.",
  },
  {
    content: "Cette décision lui appartient de prendre.",
    answer: "Il lui appartient de prendre cette décision.",
    difficulty: 2,
    category: "GRAMMAR",
    explanation:
      "'Appartenir de' est une construction impersonnelle : 'il lui appartient de faire quelque chose'.",
  },

  // ============================================================
  // VOCABULARY (150)
  // ============================================================

  // --- Pléonasmes ---
  {
    content: "Son comportement est tout à fait anodin et banal.",
    answer: "Son comportement est tout à fait anodin.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation:
      "'Anodin' signifie déjà 'sans importance, banal' : le répéter est un pléonasme.",
  },
  {
    content: "Cette situation est tout à fait ubuesque et absurde.",
    answer: "Cette situation est tout à fait ubuesque.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation:
      "'Ubuesque' signifie déjà 'grotesque et absurde' : le préciser est un pléonasme.",
  },
  {
    content: "Il parle avec beaucoup de véhémence et de passion.",
    answer: "Il parle avec beaucoup de véhémence.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation:
      "'Véhémence' implique déjà l'intensité et la passion : 'et de passion' est redondant.",
  },
  {
    content: "Son œuvre est empreinte de nostalgie du passé.",
    answer: "Son œuvre est empreinte de nostalgie.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation:
      "'Nostalgie' désigne déjà un sentiment tourné vers le passé : 'du passé' est un pléonasme.",
  },
  {
    content: "Elle est complètement apathique et sans réaction.",
    answer: "Elle est complètement apathique.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation:
      "'Apathique' signifie déjà 'sans réaction' : l'ajout est un pléonasme.",
  },
  {
    content: "C'est un vrai pléonasme répétitif.",
    answer: "C'est un vrai pléonasme.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation:
      "'Pléonasme' désigne déjà une répétition : 'répétitif' est lui-même un pléonasme.",
  },
  {
    content: "Il répondit avec une acrimonie et une aigreur manifeste.",
    answer: "Il répondit avec une acrimonie manifeste.",
    difficulty: 3,
    category: "VOCABULARY",
    explanation:
      "'Acrimonie' signifie déjà 'aigreur' : l'ajout est un pléonasme.",
  },
  {
    content: "Sa prose est trop redondante et répétitive.",
    answer: "Sa prose est trop redondante.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation:
      "'Redondant' signifie déjà 'répétitif' : les deux adjectifs sont synonymes.",
  },
  {
    content: "Son mentor et guide l'a beaucoup aidé.",
    answer: "Son mentor l'a beaucoup aidé.",
    difficulty: 1,
    category: "VOCABULARY",
    explanation:
      "'Mentor' désigne déjà un guide et conseiller : 'et guide' est un pléonasme.",
  },
  {
    content: "Il s'exprime de manière trop laconique et brève.",
    answer: "Il s'exprime de manière trop laconique.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation: "'Laconique' signifie déjà 'bref' : l'ajout est un pléonasme.",
  },
  {
    content: "Il adopte une posture très iconoclaste et révolutionnaire.",
    answer: "Il adopte une posture très iconoclaste.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation:
      "'Iconoclaste' implique déjà un aspect subversif et révolutionnaire.",
  },
  {
    content: "Il a monté en haut de la tour.",
    answer: "Il a monté dans la tour.",
    difficulty: 1,
    category: "VOCABULARY",
    explanation:
      "'Monter' implique le mouvement vers le haut : 'en haut' est un pléonasme.",
  },
  {
    content: "Il descendit en bas de l'escalier.",
    answer: "Il descendit l'escalier.",
    difficulty: 1,
    category: "VOCABULARY",
    explanation:
      "'Descendre' implique le mouvement vers le bas : 'en bas' est un pléonasme.",
  },
  {
    content: "Il a collaboré ensemble avec ses collègues.",
    answer: "Il a collaboré avec ses collègues.",
    difficulty: 1,
    category: "VOCABULARY",
    explanation:
      "'Collaborer' implique déjà 'travailler ensemble' : 'ensemble' est redondant.",
  },
  {
    content: "C'est un cadeau gratuit offert à chaque client.",
    answer: "C'est un cadeau offert à chaque client.",
    difficulty: 1,
    category: "VOCABULARY",
    explanation:
      "'Cadeau gratuit' est un pléonasme : un cadeau est, par définition, gratuit.",
  },
  {
    content: "Il est revenu en arrière sur ses pas.",
    answer: "Il est revenu sur ses pas.",
    difficulty: 1,
    category: "VOCABULARY",
    explanation: "'Revenir' implique déjà un retour en arrière.",
  },
  {
    content: "Il cherche à anticiper les problèmes à l'avance.",
    answer: "Il cherche à anticiper les problèmes.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation:
      "'Anticiper' signifie déjà prévoir à l'avance : 'à l'avance' est redondant.",
  },
  {
    content: "Elle a une totale immunité absolue.",
    answer: "Elle a une totale immunité.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation: "'Totale' et 'absolue' sont synonymes dans ce contexte.",
  },
  {
    content: "C'est un monopole exclusif.",
    answer: "C'est un monopole.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation: "'Monopole' signifie déjà une position exclusive.",
  },
  {
    content: "Il s'est souvenu rétrospectivement du passé.",
    answer: "Il s'est souvenu du passé.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation:
      "'Rétrospectivement' implique déjà le passé : l'ajout est pléonastique.",
  },
  {
    content: "Il a prévu des plans pour l'avenir.",
    answer: "Il a prévu des plans.",
    difficulty: 1,
    category: "VOCABULARY",
    explanation: "'Prévoir' concerne l'avenir par définition.",
  },
  {
    content: "C'est une vieille antiquité.",
    answer: "C'est une antiquité.",
    difficulty: 1,
    category: "VOCABULARY",
    explanation: "'Antiquité' désigne déjà quelque chose d'ancien.",
  },
  {
    content: "Elle a une belle villa luxueuse.",
    answer: "Elle a une belle villa.",
    difficulty: 1,
    category: "VOCABULARY",
    explanation:
      "'Villa' désigne déjà une belle demeure, 'luxueuse' est souvent redondant.",
  },

  // --- Mots mal orthographiés / inventés ---
  {
    content: "Ce discours est vraiment très laconieux.",
    answer: "Ce discours est vraiment très laconique.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation:
      "'Laconieux' n'existe pas ; l'adjectif correct est 'laconique' (bref et concis).",
  },
  {
    content: "Il a fait preuve d'une grande magnamité.",
    answer: "Il a fait preuve d'une grande magnanimité.",
    difficulty: 3,
    category: "VOCABULARY",
    explanation:
      "Le mot correct est 'magnanimité' (grandeur d'âme, générosité).",
  },
  {
    content: "Cet argument est totalement falacieux.",
    answer: "Cet argument est totalement fallacieux.",
    difficulty: 3,
    category: "VOCABULARY",
    explanation:
      "Le mot correct est 'fallacieux' (trompeur, spécieux), avec deux 'l'.",
  },
  {
    content: "Ce texte est particulièrement siberin.",
    answer: "Ce texte est particulièrement sibyllin.",
    difficulty: 3,
    category: "VOCABULARY",
    explanation:
      "'Siberin' n'existe pas ; 'sibyllin' signifie obscur et énigmatique.",
  },
  {
    content: "Ce document est considéré comme apocriphe.",
    answer: "Ce document est considéré comme apocryphe.",
    difficulty: 3,
    category: "VOCABULARY",
    explanation:
      "Le mot correct est 'apocryphe' (dont l'authenticité est douteuse), avec 'y'.",
  },
  {
    content: "Cet auteur est très dilétante.",
    answer: "Cet auteur est très dilettante.",
    difficulty: 3,
    category: "VOCABULARY",
    explanation: "Le mot correct est 'dilettante' (avec deux 't').",
  },
  {
    content: "Ce politicien est connu pour ses discours panégiriques.",
    answer: "Ce politicien est connu pour ses discours panégyriques.",
    difficulty: 3,
    category: "VOCABULARY",
    explanation:
      "Le mot correct est 'panégyriques' (éloges publics), avec 'y'.",
  },
  {
    content: "Ses arguments pusillaminés n'ont convaincu personne.",
    answer: "Ses arguments pusillanimes n'ont convaincu personne.",
    difficulty: 3,
    category: "VOCABULARY",
    explanation: "Le mot correct est 'pusillanimes' (qui manquent de courage).",
  },
  {
    content: "Son comportement ostensoir choque tout le monde.",
    answer: "Son comportement ostentatoire choque tout le monde.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation:
      "'Ostensoir' est un objet liturgique ; 'ostentatoire' signifie fait pour être remarqué.",
  },
  {
    content: "Ce roman est une véritable épopète.",
    answer: "Ce roman est une véritable épopée.",
    difficulty: 1,
    category: "VOCABULARY",
    explanation: "'Épopète' n'existe pas ; le mot correct est 'épopée'.",
  },
  {
    content: "Son discours était rempli d'euphémies.",
    answer: "Son discours était rempli d'euphémismes.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation:
      "Le terme exact est 'euphémismes' (figures de style qui atténuent une réalité).",
  },
  {
    content: "Il a une mémoire infaillable.",
    answer: "Il a une mémoire infaillible.",
    difficulty: 1,
    category: "VOCABULARY",
    explanation:
      "Le mot correct est 'infaillible' (qui ne peut pas se tromper).",
  },
  {
    content: "Ce philosophe est connu pour son misantropie.",
    answer: "Ce philosophe est connu pour sa misanthropie.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation:
      "Le mot correct est 'misanthropie' (avec 'th') et le déterminant 'sa' s'impose.",
  },
  {
    content: "Son attitude est très altruïste.",
    answer: "Son attitude est très altruiste.",
    difficulty: 1,
    category: "VOCABULARY",
    explanation: "'Altruiste' ne prend pas de tréma sur le 'i'.",
  },
  {
    content: "Elle a montré une grande résiliance face à l'épreuve.",
    answer: "Elle a montré une grande résilience face à l'épreuve.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation:
      "Le mot correct est 'résilience' (avec 'e'), pas 'résiliance'.",
  },
  {
    content: "Il a une capacité d'ubiquïté remarquable.",
    answer: "Il a une capacité d'ubiquité remarquable.",
    difficulty: 3,
    category: "VOCABULARY",
    explanation: "'Ubiquité' ne prend pas de tréma sur le 'i'.",
  },

  // --- Confusions entre mots proches ---
  {
    content: "Il est très prodige dans son domaine.",
    answer: "Il est très prolifique dans son domaine.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation:
      "'Prodige' est un nom, pas un adjectif ; 'prolifique' (très productif) est le bon terme.",
  },
  {
    content: "Cette décision est tout à fait arbitrale.",
    answer: "Cette décision est tout à fait arbitraire.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation:
      "'Arbitral' se rapporte à un arbitre ; 'arbitraire' signifie 'fondé sur le bon vouloir'.",
  },
  {
    content: "Son comportement est très émotif et sentimental.",
    answer: "Son comportement est très émotif.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation:
      "'Émotif' et 'sentimental' ne sont pas exactement synonymes, mais l'accumulation est ici redondante.",
  },
  {
    content: "Il a une attitude très condescendante et hautaine.",
    answer: "Il a une attitude très condescendante.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation:
      "'Condescendant' et 'hautain' sont synonymes : l'addition est pléonastique.",
  },
  {
    content: "Ce chef a une cuisine gastronomique et délicieuse.",
    answer: "Ce chef a une cuisine gastronomique.",
    difficulty: 1,
    category: "VOCABULARY",
    explanation:
      "'Gastronomique' implique déjà une cuisine raffinée et savoureuse.",
  },
  {
    content: "Il use d'une rhétorique très éloquente et convaincante.",
    answer: "Il use d'une rhétorique très éloquente.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation: "'Éloquent' signifie déjà qui convainc par la parole.",
  },
  {
    content: "Ce film est une véritable ode dédiée à la liberté.",
    answer: "Ce film est une véritable ode à la liberté.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation:
      "Une ode est, par définition, dédiée à quelque chose : 'dédiée' est redondant.",
  },
  {
    content: "Il a une pensée très utopiste et idéaliste.",
    answer: "Il a une pensée très utopiste.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation: "'Utopiste' contient déjà une dimension idéaliste.",
  },
  {
    content: "Il a été séduit par ses arguments fallacieux et trompeurs.",
    answer: "Il a été séduit par ses arguments fallacieux.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation: "'Fallacieux' signifie déjà 'trompeur'.",
  },
  {
    content: "Sa décision a été très impulsive et précipitée.",
    answer: "Sa décision a été très impulsive.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation:
      "'Impulsif' implique déjà une action précipitée, sans réflexion.",
  },
  {
    content: "Cette œuvre est très originale et novatrice.",
    answer: "Cette œuvre est très originale.",
    difficulty: 1,
    category: "VOCABULARY",
    explanation: "'Original' et 'novateur' sont synonymes dans ce contexte.",
  },
  {
    content: "C'est une tautologie qui se répète.",
    answer: "C'est une tautologie.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation:
      "'Tautologie' désigne déjà une répétition inutile : 'qui se répète' est pléonastique.",
  },
  {
    content: "Sa mémoire est photographique et très précise.",
    answer: "Sa mémoire est photographique.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation:
      "Une mémoire photographique est, par définition, très précise.",
  },
  {
    content: "Il est connu pour son ingéniosité et son génie.",
    answer: "Il est connu pour son ingéniosité.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation:
      "'Ingéniosité' vient de 'ingénie', qui évoque déjà le génie inventif.",
  },
  {
    content: "Il cherche à importuner ses collègues en permanence.",
    answer: "Il cherche à importuner ses collègues en permanence.",
    difficulty: 1,
    category: "VOCABULARY",
    explanation: "Cette phrase est correcte.",
  },

  // --- Barbarismes et mots mal employés ---
  {
    content: "Il va aléatoirement choisir une carte.",
    answer: "Il va tirer une carte au hasard.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation:
      "'Aléatoirement' est un adverbe livresque souvent mal employé comme équivalent de 'au hasard'.",
  },
  {
    content: "La conjoncture actuelle est favorable.",
    answer: "La conjoncture est favorable.",
    difficulty: 1,
    category: "VOCABULARY",
    explanation:
      "'Conjoncture' désigne déjà la situation actuelle : 'actuelle' est redondant.",
  },
  {
    content: "Il s'est avéré être faux.",
    answer: "Il s'est avéré faux.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation:
      "'S'avérer' signifie 's'avérer être' : l'infinitif 'être' est donc superflu.",
  },
  {
    content: "Ce fait est avéré et confirmé.",
    answer: "Ce fait est avéré.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation: "'Avéré' signifie déjà 'reconnu comme vrai, confirmé'.",
  },
  {
    content: "Il a su prévoir et anticiper la crise.",
    answer: "Il a su anticiper la crise.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation:
      "'Anticiper' inclut l'idée de prévoir : les deux verbes sont redondants.",
  },
  {
    content: "Il mériterait d'être récompensé selon ses mérites.",
    answer: "Il mériterait d'être récompensé.",
    difficulty: 1,
    category: "VOCABULARY",
    explanation: "'Mériter' et 'selon ses mérites' forment une répétition.",
  },
  {
    content: "Ce livre est une référence bibliographique incontournable.",
    answer: "Ce livre est une référence incontournable.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation:
      "Une 'référence bibliographique' est un terme technique ; dans ce contexte, 'bibliographique' est superflu.",
  },
  {
    content: "Il souffre d'une amnésie mémorielle.",
    answer: "Il souffre d'une amnésie.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation:
      "'Amnésie' concerne par définition la mémoire : 'mémorielle' est un pléonasme.",
  },
  {
    content: "Elle a une intuition féminine innée et naturelle.",
    answer: "Elle a une intuition innée.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation:
      "'Innée' signifie déjà 'naturelle, de naissance' : les deux adjectifs sont redondants.",
  },
  {
    content: "Sa franchise et sa sincérité m'ont touché.",
    answer: "Sa franchise m'a touché.",
    difficulty: 1,
    category: "VOCABULARY",
    explanation: "'Franchise' et 'sincérité' sont synonymes dans ce contexte.",
  },
  {
    content: "Il est resté immobile et figé sur place.",
    answer: "Il est resté immobile.",
    difficulty: 1,
    category: "VOCABULARY",
    explanation: "'Immobile' et 'figé sur place' expriment la même idée.",
  },
  {
    content: "Ce problème est insoluble et sans solution.",
    answer: "Ce problème est insoluble.",
    difficulty: 1,
    category: "VOCABULARY",
    explanation: "'Insoluble' signifie déjà 'sans solution'.",
  },
  {
    content: "Il a opéré une retraite en arrière.",
    answer: "Il a opéré une retraite.",
    difficulty: 1,
    category: "VOCABULARY",
    explanation: "Une retraite est, par nature, un mouvement en arrière.",
  },
  {
    content: "C'est une innovation nouvelle dans le domaine.",
    answer: "C'est une innovation dans le domaine.",
    difficulty: 1,
    category: "VOCABULARY",
    explanation: "'Innovation' désigne déjà quelque chose de nouveau.",
  },
  {
    content: "Elle a eu une réaction spontanée et non réfléchie.",
    answer: "Elle a eu une réaction spontanée.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation: "'Spontané' implique déjà l'absence de réflexion préalable.",
  },
  {
    content: "C'est une vérité vraie et indéniable.",
    answer: "C'est une vérité indéniable.",
    difficulty: 1,
    category: "VOCABULARY",
    explanation:
      "'Vraie' est redondant avec 'vérité' ; 'indéniable' suffit à renforcer.",
  },
  {
    content: "Sa prose est trop verbale et bavarde.",
    answer: "Sa prose est trop bavarde.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation: "'Verbale' et 'bavarde' sont synonymes dans ce contexte.",
  },
  {
    content: "Il cherche l'absolu et le parfait.",
    answer: "Il cherche l'absolu.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation: "'L'absolu' inclut déjà l'idée de perfection.",
  },
  {
    content: "C'est une chronologie temporelle des faits.",
    answer: "C'est une chronologie des faits.",
    difficulty: 1,
    category: "VOCABULARY",
    explanation: "'Chronologie' est déjà une étude de l'ordre temporel.",
  },
  {
    content: "Il est revenu en arrière dans ses propos.",
    answer: "Il est revenu sur ses propos.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation:
      "'Revenir' implique le retour en arrière ; 'en arrière' est donc redondant.",
  },
  {
    content: "Sa biographie personnelle est fascinante.",
    answer: "Sa biographie est fascinante.",
    difficulty: 1,
    category: "VOCABULARY",
    explanation:
      "Une biographie est, par définition, le récit de la vie personnelle de quelqu'un.",
  },
  {
    content: "Il souffre d'une claustrophobie des espaces fermés.",
    answer: "Il souffre de claustrophobie.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation:
      "La claustrophobie est la peur des espaces fermés : la précision est pléonastique.",
  },
  {
    content: "C'est un hasard imprévu et inattendu.",
    answer: "C'est un hasard.",
    difficulty: 1,
    category: "VOCABULARY",
    explanation: "Un hasard est, par nature, imprévu et inattendu.",
  },
  {
    content: "Il a fourni un effort supplémentaire en plus.",
    answer: "Il a fourni un effort supplémentaire.",
    difficulty: 1,
    category: "VOCABULARY",
    explanation: "'Supplémentaire' et 'en plus' expriment la même idée.",
  },
  {
    content: "Ce comportement est incongru et déplacé.",
    answer: "Ce comportement est incongru.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation: "'Incongru' signifie déjà 'déplacé, qui ne convient pas'.",
  },

  // --- Phrases correctes (vocabulaire) ---
  {
    content: "Il cherche à importuner ses collègues en permanence.",
    answer: "Il cherche à importuner ses collègues en permanence.",
    difficulty: 1,
    category: "VOCABULARY",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Ce politicien est connu pour ses discours panégyriques.",
    answer: "Ce politicien est connu pour ses discours panégyriques.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Sa prose est empreinte d'une douce mélancolie.",
    answer: "Sa prose est empreinte d'une douce mélancolie.",
    difficulty: 1,
    category: "VOCABULARY",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Il possède une érudition remarquable.",
    answer: "Il possède une érudition remarquable.",
    difficulty: 1,
    category: "VOCABULARY",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Ce contrat est caduc.",
    answer: "Ce contrat est caduc.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation:
      "Cette phrase est correcte : 'caduc' signifie qui a perdu sa valeur ou sa force.",
  },
  {
    content: "Il fait preuve de témérité.",
    answer: "Il fait preuve de témérité.",
    difficulty: 1,
    category: "VOCABULARY",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Son comportement est équivoque.",
    answer: "Son comportement est équivoque.",
    difficulty: 1,
    category: "VOCABULARY",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Ce phénomène est ubiquitaire dans la société moderne.",
    answer: "Ce phénomène est ubiquitaire dans la société moderne.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation: "Cette phrase est correcte.",
  },

  // ============================================================
  // SPELLING (150)
  // ============================================================

  // --- Doubles consonnes ---
  {
    content: "Ce plat est vraiment apétissant.",
    answer: "Ce plat est vraiment appétissant.",
    difficulty: 2,
    category: "SPELLING",
    explanation: "'Appétissant' s'écrit avec deux 'p'.",
  },
  {
    content: "Il faut acceuillir chaleureusement nos invités.",
    answer: "Il faut accueillir chaleureusement nos invités.",
    difficulty: 2,
    category: "SPELLING",
    explanation: "'Accueillir' s'écrit avec 'ueil' et non 'euil' après 'c'.",
  },
  {
    content: "Son comportement aggressif a choqué tout le monde.",
    answer: "Son comportement agressif a choqué tout le monde.",
    difficulty: 2,
    category: "SPELLING",
    explanation: "'Agressif' ne prend qu'un seul 'g'.",
  },
  {
    content: "Leur désapointement était visible.",
    answer: "Leur désappointement était visible.",
    difficulty: 3,
    category: "SPELLING",
    explanation: "'Désappointement' prend deux 'p'.",
  },
  {
    content: "L'occurence de ce phénomène est rare.",
    answer: "L'occurrence de ce phénomène est rare.",
    difficulty: 3,
    category: "SPELLING",
    explanation: "'Occurrence' s'écrit avec deux 'c' et deux 'r'.",
  },
  {
    content: "Il faut s'accomoder aux nouvelles règles.",
    answer: "Il faut s'accommoder aux nouvelles règles.",
    difficulty: 3,
    category: "SPELLING",
    explanation: "'Accommoder' s'écrit avec deux 'c' et deux 'm'.",
  },
  {
    content: "L'agravation de la situation inquiète les experts.",
    answer: "L'aggravation de la situation inquiète les experts.",
    difficulty: 2,
    category: "SPELLING",
    explanation: "'Aggravation' s'écrit avec deux 'g'.",
  },
  {
    content: "Ce film est irrésistable.",
    answer: "Ce film est irrésistible.",
    difficulty: 2,
    category: "SPELLING",
    explanation: "'Irrésistible' s'écrit avec 'ible' et non 'able'.",
  },
  {
    content: "Ce comportement est tout à fait inaceptable.",
    answer: "Ce comportement est tout à fait inacceptable.",
    difficulty: 2,
    category: "SPELLING",
    explanation: "'Inacceptable' s'écrit avec deux 'c'.",
  },
  {
    content: "Il a résolu ce dilème avec brio.",
    answer: "Il a résolu ce dilemme avec brio.",
    difficulty: 2,
    category: "SPELLING",
    explanation: "'Dilemme' s'écrit avec deux 'm'.",
  },
  {
    content: "Son visage était boursoufflé après l'accident.",
    answer: "Son visage était boursouflé après l'accident.",
    difficulty: 3,
    category: "SPELLING",
    explanation: "'Boursouflé' ne prend qu'un seul 'f'.",
  },
  {
    content: "Il a reçu un apanage innattendu.",
    answer: "Il a reçu un apanage inattendu.",
    difficulty: 2,
    category: "SPELLING",
    explanation: "'Inattendu' ne prend qu'un seul 'n'.",
  },
  {
    content: "Il faudrait ressuscitter cette vieille tradition.",
    answer: "Il faudrait ressusciter cette vieille tradition.",
    difficulty: 3,
    category: "SPELLING",
    explanation: "'Ressusciter' ne prend qu'un seul 't'.",
  },
  {
    content: "L'aquarrium municipal a rouvert ses portes.",
    answer: "L'aquarium municipal a rouvert ses portes.",
    difficulty: 1,
    category: "SPELLING",
    explanation: "'Aquarium' ne prend qu'un seul 'r'.",
  },
  {
    content: "Elle a achievé son travail dans les délais.",
    answer: "Elle a achevé son travail dans les délais.",
    difficulty: 1,
    category: "SPELLING",
    explanation: "'Achevé' s'écrit sans 'i' : il vient du verbe 'achever'.",
  },
  {
    content: "Ce projet necessite beaucoup d'investissement.",
    answer: "Ce projet nécessite beaucoup d'investissement.",
    difficulty: 1,
    category: "SPELLING",
    explanation:
      "'Nécessite' prend un accent aigu sur le premier 'e' et deux 's'.",
  },
  {
    content: "J'ai beaucoup de simpathie pour lui.",
    answer: "J'ai beaucoup de sympathie pour lui.",
    difficulty: 1,
    category: "SPELLING",
    explanation: "'Sympathie' s'écrit avec 'y' et 'th', d'origine grecque.",
  },
  {
    content: "Ce tableau est une véritable cheff-d'œuvre.",
    answer: "Ce tableau est un véritable chef-d'œuvre.",
    difficulty: 2,
    category: "SPELLING",
    explanation:
      "'Chef-d'œuvre' s'écrit avec un seul 'f' et prend le masculin.",
  },
  {
    content: "Il souffre d'une maladie chonique.",
    answer: "Il souffre d'une maladie chronique.",
    difficulty: 2,
    category: "SPELLING",
    explanation: "'Chronique' s'écrit avec 'chr', d'origine grecque.",
  },
  {
    content: "Ce phénomène reste encore inexpiquable.",
    answer: "Ce phénomène reste encore inexplicable.",
    difficulty: 2,
    category: "SPELLING",
    explanation: "'Inexplicable' s'écrit avec 'expl', sans 'i' supplémentaire.",
  },
  {
    content: "Il a fait preuve d'une grande abnéguation.",
    answer: "Il a fait preuve d'une grande abnégation.",
    difficulty: 3,
    category: "SPELLING",
    explanation: "'Abnégation' s'écrit sans 'u'.",
  },

  // --- Accents ---
  {
    content: "L'évenement a été couvert par tous les médias.",
    answer: "L'événement a été couvert par tous les médias.",
    difficulty: 2,
    category: "SPELLING",
    explanation: "'Événement' prend un accent aigu sur le premier 'e'.",
  },
  {
    content: "Dorénavent, les règles seront plus strictes.",
    answer: "Dorénavant, les règles seront plus strictes.",
    difficulty: 2,
    category: "SPELLING",
    explanation: "'Dorénavant' s'écrit avec un 'a', pas 'dorénavent'.",
  },
  {
    content: "Il ne connait pas la réponse.",
    answer: "Il ne connaît pas la réponse.",
    difficulty: 1,
    category: "SPELLING",
    explanation:
      "'Connaît' prend un accent circonflexe sur le 'i' devant le 't'.",
  },
  {
    content: "Néan-moins, il a réussi.",
    answer: "Néanmoins, il a réussi.",
    difficulty: 2,
    category: "SPELLING",
    explanation: "'Néanmoins' s'écrit en un seul mot, sans trait d'union.",
  },
  {
    content: "Il a du mal à s'exprimer clairement.",
    answer: "Il a du mal à s'exprimer clairement.",
    difficulty: 1,
    category: "SPELLING",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Le gout de ce plat est exceptionnel.",
    answer: "Le goût de ce plat est exceptionnel.",
    difficulty: 1,
    category: "SPELLING",
    explanation: "'Goût' prend un accent circonflexe sur le 'u'.",
  },
  {
    content: "Il est tres compétent dans son domaine.",
    answer: "Il est très compétent dans son domaine.",
    difficulty: 1,
    category: "SPELLING",
    explanation: "'Très' prend un accent grave sur le 'e'.",
  },
  {
    content: "L'île de Ré est magnifique.",
    answer: "L'île de Ré est magnifique.",
    difficulty: 1,
    category: "SPELLING",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Il parait que la réunion est annulée.",
    answer: "Il paraît que la réunion est annulée.",
    difficulty: 2,
    category: "SPELLING",
    explanation:
      "'Paraît' prend un accent circonflexe sur le 'i' devant le 't'.",
  },
  {
    content: "Son cout de vie est élevé.",
    answer: "Son coût de vie est élevé.",
    difficulty: 1,
    category: "SPELLING",
    explanation: "'Coût' prend un accent circonflexe.",
  },
  {
    content: "Il a du payer une amende.",
    answer: "Il a dû payer une amende.",
    difficulty: 2,
    category: "SPELLING",
    explanation:
      "'Dû' (participe passé de devoir) prend un accent circonflexe pour le distinguer de 'du' (article).",
  },
  {
    content: "Le mur est peint en beige creme.",
    answer: "Le mur est peint en beige crème.",
    difficulty: 1,
    category: "SPELLING",
    explanation: "'Crème' prend un accent grave sur le premier 'e'.",
  },
  {
    content: "L'éleve a bien travaillé.",
    answer: "L'élève a bien travaillé.",
    difficulty: 1,
    category: "SPELLING",
    explanation: "'Élève' prend un accent grave sur le deuxième 'e'.",
  },
  {
    content: "Il a franchi le seuil.",
    answer: "Il a franchi le seuil.",
    difficulty: 1,
    category: "SPELLING",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "La forêt est belle en automne.",
    answer: "La forêt est belle en automne.",
    difficulty: 1,
    category: "SPELLING",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Ce geste lui a plut.",
    answer: "Ce geste lui a plu.",
    difficulty: 2,
    category: "SPELLING",
    explanation:
      "Le participe passé de 'plaire' est 'plu', invariable et sans accent.",
  },
  {
    content: "Il a cru entendre un bruit.",
    answer: "Il a cru entendre un bruit.",
    difficulty: 1,
    category: "SPELLING",
    explanation:
      "Cette phrase est correcte : 'cru' (participe de croire) ne prend pas d'accent.",
  },
  {
    content: "Il a su résoudre le problème.",
    answer: "Il a su résoudre le problème.",
    difficulty: 1,
    category: "SPELLING",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Cela lui a plus profondément.",
    answer: "Cela lui a plu profondément.",
    difficulty: 2,
    category: "SPELLING",
    explanation:
      "Le participe passé de 'plaire' s'écrit 'plu', sans accent circonflexe.",
  },

  // --- Mots d'origine étrangère / termes techniques ---
  {
    content: "Il joue de la guitare avec vibrato.",
    answer: "Il joue de la guitare avec vibrato.",
    difficulty: 1,
    category: "SPELLING",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Ce contrat a été signé sous seing privé.",
    answer: "Ce contrat a été signé sous seing privé.",
    difficulty: 2,
    category: "SPELLING",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Il a comandé un expresso.",
    answer: "Il a commandé un expresso.",
    difficulty: 1,
    category: "SPELLING",
    explanation:
      "'Commandé' prend deux 'm'. 'Expresso' est aussi correct (variante de 'espresso').",
  },
  {
    content: "Elle porte un kimono.",
    answer: "Elle porte un kimono.",
    difficulty: 1,
    category: "SPELLING",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Le graffitti a été effacé.",
    answer: "Le graffiti a été effacé.",
    difficulty: 2,
    category: "SPELLING",
    explanation:
      "'Graffiti' (du pluriel italien) s'emploie en français avec un seul 't' et un seul 'i' final.",
  },
  {
    content: "Il joue du xilophone.",
    answer: "Il joue du xylophone.",
    difficulty: 2,
    category: "SPELLING",
    explanation: "'Xylophone' s'écrit avec 'y', d'origine grecque.",
  },
  {
    content: "Il prend des cours de karaté.",
    answer: "Il prend des cours de karaté.",
    difficulty: 1,
    category: "SPELLING",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Il porte un pardessus.",
    answer: "Il porte un pardessus.",
    difficulty: 2,
    category: "SPELLING",
    explanation:
      "Cette phrase est correcte : 'pardessus' s'écrit en un seul mot.",
  },
  {
    content: "Ce tableau est un trompe-l'oeil.",
    answer: "Ce tableau est un trompe-l'œil.",
    difficulty: 3,
    category: "SPELLING",
    explanation: "La ligature 'œ' est requise dans 'trompe-l'œil'.",
  },

  // --- Homophones et confusions graphiques ---
  {
    content: "Je suis censé de terminer ce rapport demain.",
    answer: "Je suis censé terminer ce rapport demain.",
    difficulty: 2,
    category: "SPELLING",
    explanation: "'Censé + infinitif' se construit sans 'de'.",
  },
  {
    content: "Il a le sens des affaires.",
    answer: "Il a le sens des affaires.",
    difficulty: 1,
    category: "SPELLING",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "C'est sans ce qu'il dit.",
    answer: "C'est ce qu'il dit.",
    difficulty: 2,
    category: "SPELLING",
    explanation:
      "'Sans ce que' n'a pas de sens ici ; la construction correcte est 'c'est ce que'.",
  },
  {
    content: "J'ai davantage de travail qu'hier.",
    answer: "J'ai davantage de travail qu'hier.",
    difficulty: 2,
    category: "SPELLING",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "D'avantage de personnes sont venues.",
    answer: "Davantage de personnes sont venues.",
    difficulty: 2,
    category: "SPELLING",
    explanation:
      "'Davantage' (adverbe de quantité) s'écrit en un seul mot ici.",
  },
  {
    content: "Elle est fine et délicieuse.",
    answer: "Elle est fine et délicieuse.",
    difficulty: 1,
    category: "SPELLING",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Il est plutôt grand.",
    answer: "Il est plutôt grand.",
    difficulty: 1,
    category: "SPELLING",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Je préfère que tu viennes plus tôt.",
    answer: "Je préfère que tu viennes plus tôt.",
    difficulty: 1,
    category: "SPELLING",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Elle était là, quant à lui, il était absent.",
    answer: "Elle était là, quant à lui, il était absent.",
    difficulty: 2,
    category: "SPELLING",
    explanation:
      "Cette phrase est correcte : 'quant à' est bien la locution prépositionnelle appropriée.",
  },
  {
    content: "Il est dans un état de torpeur.",
    answer: "Il est dans un état de torpeur.",
    difficulty: 1,
    category: "SPELLING",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Elle était toute ouïe.",
    answer: "Elle était tout ouïe.",
    difficulty: 3,
    category: "SPELLING",
    explanation:
      "Dans l'expression 'être tout ouïe', 'tout' est adverbe et reste invariable.",
  },
  {
    content: "Il sont venus à l'heure.",
    answer: "Ils sont venus à l'heure.",
    difficulty: 1,
    category: "SPELLING",
    explanation: "'Ils' (pronom sujet pluriel) ne doit pas perdre le 's'.",
  },
  {
    content: "Voici la liste des mots invarriables.",
    answer: "Voici la liste des mots invariables.",
    difficulty: 2,
    category: "SPELLING",
    explanation: "'Invariable' ne prend qu'un seul 'r'.",
  },
  {
    content: "Il s'agit d'un phénomène récurant.",
    answer: "Il s'agit d'un phénomène récurrent.",
    difficulty: 2,
    category: "SPELLING",
    explanation: "'Récurrent' s'écrit avec deux 'r'.",
  },
  {
    content: "Il a fait une allocution solennele.",
    answer: "Il a fait une allocution solennelle.",
    difficulty: 2,
    category: "SPELLING",
    explanation: "'Solennelle' (adjectif féminin) s'écrit avec deux 'l'.",
  },
  {
    content: "Ce bâtiment est pluricentenaire.",
    answer: "Ce bâtiment est pluricentenaire.",
    difficulty: 2,
    category: "SPELLING",
    explanation: "Cette phrase est correcte.",
  },

  // --- Mots difficiles / fréquemment mal orthographiés ---
  {
    content: "Sa convalescence a duré plusieurs semaines.",
    answer: "Sa convalescence a duré plusieurs semaines.",
    difficulty: 2,
    category: "SPELLING",
    explanation:
      "Cette phrase est correcte : 'convalescence' s'écrit avec 'sc'.",
  },
  {
    content: "Ce privilège lui a été accordé dès le début.",
    answer: "Ce privilège lui a été accordé dès le début.",
    difficulty: 2,
    category: "SPELLING",
    explanation:
      "Cette phrase est correcte : 'privilège' s'écrit avec un seul 'l'.",
  },
  {
    content: "Il a été reconnu coupable de plagiat.",
    answer: "Il a été reconnu coupable de plagiat.",
    difficulty: 1,
    category: "SPELLING",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Elle est ma chantrice favorite.",
    answer: "Elle est ma chanteuse favorite.",
    difficulty: 1,
    category: "SPELLING",
    explanation: "Le féminin de 'chanteur' est 'chanteuse', pas 'chantrice'.",
  },
  {
    content: "Il a été gracieux et courtois.",
    answer: "Il a été gracieux et courtois.",
    difficulty: 1,
    category: "SPELLING",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Ce sujet est particulièrement intéressant.",
    answer: "Ce sujet est particulièrement intéressant.",
    difficulty: 1,
    category: "SPELLING",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Sa décision est maintenant définitive.",
    answer: "Sa décision est maintenant définitive.",
    difficulty: 1,
    category: "SPELLING",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "L'exécution du projet a pris du retard.",
    answer: "L'exécution du projet a pris du retard.",
    difficulty: 2,
    category: "SPELLING",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Ce matériau est totalement transparent.",
    answer: "Ce matériau est totalement transparent.",
    difficulty: 1,
    category: "SPELLING",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Les échecs successifs l'ont découragé.",
    answer: "Les échecs successifs l'ont découragé.",
    difficulty: 2,
    category: "SPELLING",
    explanation:
      "Cette phrase est correcte : 'successifs' s'écrit avec deux 'c' et deux 's'.",
  },
  {
    content: "Messieurs les jurés, voici les faits.",
    answer: "Messieurs les jurés, voici les faits.",
    difficulty: 1,
    category: "SPELLING",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "C'est une aberration d'agir ainsi.",
    answer: "C'est une aberration d'agir ainsi.",
    difficulty: 2,
    category: "SPELLING",
    explanation:
      "Cette phrase est correcte : 'aberration' s'écrit avec un seul 'b' et deux 'r'.",
  },
  {
    content: "La conférence a débuté avec un léger retard.",
    answer: "La conférence a débuté avec un léger retard.",
    difficulty: 1,
    category: "SPELLING",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Ce phénomène est ommniprésent.",
    answer: "Ce phénomène est omniprésent.",
    difficulty: 2,
    category: "SPELLING",
    explanation: "'Omniprésent' s'écrit avec un seul 'm' après 'omni'.",
  },
  {
    content: "Il s'est comporté avec aplomb.",
    answer: "Il s'est comporté avec aplomb.",
    difficulty: 2,
    category: "SPELLING",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Cette loi est rétroactive.",
    answer: "Cette loi est rétroactive.",
    difficulty: 2,
    category: "SPELLING",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Il a un vocabulaire extrêmement riche.",
    answer: "Il a un vocabulaire extrêmement riche.",
    difficulty: 1,
    category: "SPELLING",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Cette décision est irrevocable.",
    answer: "Cette décision est irrévocable.",
    difficulty: 2,
    category: "SPELLING",
    explanation:
      "'Irrévocable' s'écrit avec deux 'r' et un accent aigu sur le premier 'e'.",
  },
  {
    content: "Il souffre d'une dépression profonde.",
    answer: "Il souffre d'une dépression profonde.",
    difficulty: 1,
    category: "SPELLING",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Elle possède un caracter bien trempé.",
    answer: "Elle possède un caractère bien trempé.",
    difficulty: 2,
    category: "SPELLING",
    explanation: "'Caractère' prend un accent grave sur le deuxième 'e'.",
  },
  {
    content: "Ce projet est parfaitement feasible.",
    answer: "Ce projet est parfaitement faisable.",
    difficulty: 2,
    category: "SPELLING",
    explanation: "Le mot français est 'faisable', pas 'feasible' (anglicisme).",
  },
  {
    content: "Il a rendu son travail conformément aux attentes.",
    answer: "Il a rendu son travail conformément aux attentes.",
    difficulty: 1,
    category: "SPELLING",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Sa maladresse est parfois déconcertante.",
    answer: "Sa maladresse est parfois déconcertante.",
    difficulty: 2,
    category: "SPELLING",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Ce résultat est la consékquence de son travail.",
    answer: "Ce résultat est la conséquence de son travail.",
    difficulty: 1,
    category: "SPELLING",
    explanation: "'Conséquence' ne prend pas de 'k'.",
  },
  {
    content: "Il a effectué une manœuvre habile.",
    answer: "Il a effectué une manœuvre habile.",
    difficulty: 2,
    category: "SPELLING",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Elle a fait des progrès considérables.",
    answer: "Elle a fait des progrès considérables.",
    difficulty: 1,
    category: "SPELLING",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Sa persévérance l'a mené au succès.",
    answer: "Sa persévérance l'a mené au succès.",
    difficulty: 2,
    category: "SPELLING",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Il est toujours ponctuel et rigoureux.",
    answer: "Il est toujours ponctuel et rigoureux.",
    difficulty: 1,
    category: "SPELLING",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Ce défi est relevé avec enthousiasme.",
    answer: "Ce défi est relevé avec enthousiasme.",
    difficulty: 2,
    category: "SPELLING",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Il a l'habitude de prendre des notes succinctes.",
    answer: "Il a l'habitude de prendre des notes succinctes.",
    difficulty: 3,
    category: "SPELLING",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "La juriprudence évolue avec le temps.",
    answer: "La jurisprudence évolue avec le temps.",
    difficulty: 3,
    category: "SPELLING",
    explanation: "'Jurisprudence' s'écrit avec 'jurisp-', sans oubli du 's'.",
  },
  {
    content: "Il a une connaissance approfondie du sujet.",
    answer: "Il a une connaissance approfondie du sujet.",
    difficulty: 1,
    category: "SPELLING",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "L'inadéquation entre les moyens et les ambitions est flagrante.",
    answer: "L'inadéquation entre les moyens et les ambitions est flagrante.",
    difficulty: 3,
    category: "SPELLING",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Sa rémuneration a été revue à la hausse.",
    answer: "Sa rémunération a été revue à la hausse.",
    difficulty: 2,
    category: "SPELLING",
    explanation:
      "'Rémunération' prend un accent aigu sur le 'é' et se termine en '-tion'.",
  },
  {
    content: "Il a démontré sa valeur sur le terrain.",
    answer: "Il a démontré sa valeur sur le terrain.",
    difficulty: 1,
    category: "SPELLING",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Cet évenement a marqué les esprits.",
    answer: "Cet événement a marqué les esprits.",
    difficulty: 2,
    category: "SPELLING",
    explanation: "'Événement' s'écrit avec un accent aigu sur le premier 'e'.",
  },
  {
    content: "Il a fallu beaucoup de clairvoyence pour anticiper cela.",
    answer: "Il a fallu beaucoup de clairvoyance pour anticiper cela.",
    difficulty: 3,
    category: "SPELLING",
    explanation: "'Clairvoyance' s'écrit avec 'ance', pas 'ence'.",
  },
  {
    content: "Sa résilience face à l'échec force l'admiration.",
    answer: "Sa résilience face à l'échec force l'admiration.",
    difficulty: 2,
    category: "SPELLING",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Il est doté d'une logique implacable.",
    answer: "Il est doté d'une logique implacable.",
    difficulty: 1,
    category: "SPELLING",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Ce recquiem a été composé au XVIIIe siècle.",
    answer: "Ce requiem a été composé au XVIIIe siècle.",
    difficulty: 2,
    category: "SPELLING",
    explanation: "'Requiem' s'écrit sans 'c' : 're-qui-em'.",
  },
  {
    content: "L'hémoglobine transporte l'oxygène.",
    answer: "L'hémoglobine transporte l'oxygène.",
    difficulty: 2,
    category: "SPELLING",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Il a une volonté de faire preuve de transparance.",
    answer: "Il a une volonté de faire preuve de transparence.",
    difficulty: 2,
    category: "SPELLING",
    explanation: "'Transparence' s'écrit avec 'ence', pas 'ance'.",
  },
  {
    content: "Cet edifice a plus d'un siècle.",
    answer: "Cet édifice a plus d'un siècle.",
    difficulty: 2,
    category: "SPELLING",
    explanation: "'Édifice' prend un accent aigu sur le 'e' initial.",
  },
  {
    content: "Elle a agi avec beaucoup de discernement.",
    answer: "Elle a agi avec beaucoup de discernement.",
    difficulty: 2,
    category: "SPELLING",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Il a exprimé ses condoléances.",
    answer: "Il a exprimé ses condoléances.",
    difficulty: 2,
    category: "SPELLING",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Ce bâtiment va être restauré.",
    answer: "Ce bâtiment va être restauré.",
    difficulty: 1,
    category: "SPELLING",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Il a fait preuves de beaucoup de patience.",
    answer: "Il a fait preuve de beaucoup de patience.",
    difficulty: 1,
    category: "SPELLING",
    explanation:
      "'Faire preuve' est une locution invariable : 'preuve' reste au singulier.",
  },
  {
    content: "Sa détermination reste indéfectible.",
    answer: "Sa détermination reste indéfectible.",
    difficulty: 3,
    category: "SPELLING",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Il a pris des mesures à titre préventif.",
    answer: "Il a pris des mesures à titre préventif.",
    difficulty: 1,
    category: "SPELLING",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Le millénaire prochain sera décisif.",
    answer: "Le millénaire prochain sera décisif.",
    difficulty: 2,
    category: "SPELLING",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Ce tableau est accrochant.",
    answer: "Ce tableau est accrochant.",
    difficulty: 1,
    category: "SPELLING",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Elle est la portraitiste officiele du musée.",
    answer: "Elle est la portraitiste officielle du musée.",
    difficulty: 2,
    category: "SPELLING",
    explanation: "'Officielle' (féminin d''officiel') prend deux 'l'.",
  },
  {
    content: "Le gouvernement a annoncé de nouvelles mesures économiques.",
    answer: "Le gouvernement a annoncé de nouvelles mesures économiques.",
    difficulty: 1,
    category: "SPELLING",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Il souffre d'une insonmie depuis des années.",
    answer: "Il souffre d'une insomnie depuis des années.",
    difficulty: 2,
    category: "SPELLING",
    explanation: "'Insomnie' s'écrit avec un seul 'n'.",
  },
  {
    content: "Ce bilan est encouragant.",
    answer: "Ce bilan est encouragant.",
    difficulty: 1,
    category: "SPELLING",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "L'épidémie a touché de nombreux pays.",
    answer: "L'épidémie a touché de nombreux pays.",
    difficulty: 1,
    category: "SPELLING",
    explanation: "Cette phrase est correcte.",
  },
  // --- GRAMMAR (complément jusqu'à 150+) ---
  {
    content: "Il est impératif qu'il prend sa décision rapidement.",
    answer: "Il est impératif qu'il prenne sa décision rapidement.",
    difficulty: 2,
    category: "GRAMMAR",
    explanation: "'Il est impératif que' est suivi du subjonctif : 'prenne'.",
  },
  {
    content: "Bien que tu as raison, je ne change pas d'avis.",
    answer: "Bien que tu aies raison, je ne change pas d'avis.",
    difficulty: 2,
    category: "GRAMMAR",
    explanation: "'Bien que' est suivi du subjonctif : 'aies'.",
  },
  {
    content: "Il est indispensable que vous connaissiez les règles.",
    answer: "Il est indispensable que vous connaissiez les règles.",
    difficulty: 2,
    category: "GRAMMAR",
    explanation:
      "Cette phrase est correcte : 'connaissiez' est bien le subjonctif présent.",
  },
  {
    content: "Je veux que tu viens me voir.",
    answer: "Je veux que tu viennes me voir.",
    difficulty: 1,
    category: "GRAMMAR",
    explanation: "'Vouloir que' est suivi du subjonctif.",
  },
  {
    content: "Il est normal qu'il soit inquiet.",
    answer: "Il est normal qu'il soit inquiet.",
    difficulty: 1,
    category: "GRAMMAR",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Je ne pense pas qu'il a raison.",
    answer: "Je ne pense pas qu'il ait raison.",
    difficulty: 2,
    category: "GRAMMAR",
    explanation: "La négation de 'penser que' entraîne le subjonctif.",
  },
  {
    content: "Ils se sont téléphoné hier soir.",
    answer: "Ils se sont téléphoné hier soir.",
    difficulty: 3,
    category: "GRAMMAR",
    explanation:
      "Cette phrase est correcte : 'téléphoner' est indirect (téléphoner à), pas d'accord.",
  },
  {
    content: "Les données que j'ai analysées sont correctes.",
    answer: "Les données que j'ai analysées sont correctes.",
    difficulty: 2,
    category: "GRAMMAR",
    explanation:
      "Cette phrase est correcte : accord du PP avec le COD fém. plur. antéposé.",
  },
  {
    content: "Elle s'est fait opérée.",
    answer: "Elle s'est fait opérer.",
    difficulty: 3,
    category: "GRAMMAR",
    explanation:
      "Le PP du verbe 'faire' suivi d'un infinitif est toujours invariable.",
  },
  {
    content: "Je me souviens de lui comme si c'était hier.",
    answer: "Je me souviens de lui comme si c'était hier.",
    difficulty: 1,
    category: "GRAMMAR",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Elle s'est laissée convaincre.",
    answer: "Elle s'est laissé convaincre.",
    difficulty: 3,
    category: "GRAMMAR",
    explanation:
      "'Se laisser' + infinitif : le participe est invariable selon la règle en vigueur.",
  },
  {
    content: "Ils se sont aperçus de leur erreur.",
    answer: "Ils se sont aperçus de leur erreur.",
    difficulty: 2,
    category: "GRAMMAR",
    explanation:
      "Cette phrase est correcte : 's'apercevoir' est essentiellement pronominal, accord avec le sujet.",
  },
  {
    content: "C'est elle la plus intelligente.",
    answer: "C'est elle la plus intelligente.",
    difficulty: 1,
    category: "GRAMMAR",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Il courrait plus vite s'il s'entraînerait.",
    answer: "Il courrait plus vite s'il s'entraînait.",
    difficulty: 2,
    category: "GRAMMAR",
    explanation: "Après 'si' conditionnel, on n'emploie pas le conditionnel.",
  },

  // --- VOCABULARY (complément jusqu'à 150+) ---
  {
    content:
      "Il est monté sur scène avec une assurance et une confiance en soi remarquables.",
    answer: "Il est monté sur scène avec une assurance remarquable.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation:
      "'Assurance' et 'confiance en soi' sont synonymes dans ce contexte : répétition redondante.",
  },
  {
    content:
      "Sa perspicacité lui permet de voir et de comprendre les situations rapidement.",
    answer:
      "Sa perspicacité lui permet de comprendre les situations rapidement.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation:
      "'Perspicacité' implique déjà la capacité à voir et comprendre : 'voir et' est redondant.",
  },
  {
    content: "Il a une vision prophétique et prémonitoire.",
    answer: "Il a une vision prophétique.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation: "'Prophétique' et 'prémonitoire' sont synonymes.",
  },
  {
    content: "Ce plaidoyer est éloquant.",
    answer: "Ce plaidoyer est éloquent.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation: "Le mot correct est 'éloquent' (avec 'ent'), pas 'éloquant'.",
  },
  {
    content:
      "Elle fait preuve d'une grande empathie et compréhension envers autrui.",
    answer: "Elle fait preuve d'une grande empathie envers autrui.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation:
      "'Empathie' désigne déjà la capacité à comprendre les émotions d'autrui.",
  },
  {
    content: "Sa philanthopie est reconnue de tous.",
    answer: "Sa philanthropie est reconnue de tous.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation: "Le mot correct est 'philanthropie' (avec 'hr').",
  },
  {
    content: "Ses propos sont totalement démagogiques et populistes.",
    answer: "Ses propos sont totalement démagogiques.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation:
      "'Démagogique' et 'populiste' sont souvent synonymes dans ce contexte.",
  },
  {
    content: "Il fait preuve d'une naïveté ingénue.",
    answer: "Il fait preuve d'une naïveté.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation: "'Naïveté' implique déjà l'ingénuité.",
  },
  {
    content: "Il répond avec sarcasme et ironie mordante.",
    answer: "Il répond avec sarcasme.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation:
      "Le sarcasme est une forme d'ironie mordante : l'ajout est redondant.",
  },
  {
    content: "Ce verdict est inique et injuste.",
    answer: "Ce verdict est inique.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation: "'Inique' signifie déjà 'profondément injuste'.",
  },
  {
    content: "Sa bonhomie le rend très sympathique et accessible.",
    answer: "Sa bonhomie le rend très accessible.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation:
      "'Bonhomie' implique déjà la simplicité sympathique : 'sympathique' est redondant.",
  },
  {
    content: "Il mène un combat vain et inutile.",
    answer: "Il mène un combat vain.",
    difficulty: 1,
    category: "VOCABULARY",
    explanation: "'Vain' signifie déjà 'inutile, sans résultat'.",
  },
  {
    content: "Il a une rancœur tenace et persistante.",
    answer: "Il a une rancœur tenace.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation: "'Tenace' et 'persistante' sont synonymes dans ce contexte.",
  },
  {
    content: "Son discours était verbeux et prolixe.",
    answer: "Son discours était verbeux.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation:
      "'Verbeux' et 'prolixe' sont synonymes (tous deux signifient trop long et bavard).",
  },
  {
    content: "Ce récit est empreint d'une touche de mélancolie triste.",
    answer: "Ce récit est empreint d'une touche de mélancolie.",
    difficulty: 1,
    category: "VOCABULARY",
    explanation:
      "La mélancolie est, par définition, un sentiment de tristesse.",
  },
  {
    content: "Sa munificence et sa générosité sont légendaires.",
    answer: "Sa munificence est légendaire.",
    difficulty: 3,
    category: "VOCABULARY",
    explanation: "'Munificence' signifie déjà 'grande générosité'.",
  },
  {
    content: "Il a une connaissance encyclopédiste du sujet.",
    answer: "Il a une connaissance encyclopédique du sujet.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation:
      "L'adjectif correct est 'encyclopédique', pas 'encyclopédiste' (qui désigne un auteur d'encyclopédie).",
  },
  {
    content: "Il a agi sous l'impulsion d'un affect émotionnel.",
    answer: "Il a agi sous l'impulsion d'un affect.",
    difficulty: 3,
    category: "VOCABULARY",
    explanation:
      "'Affect' est déjà un terme psychologique désignant un état émotionnel.",
  },
  {
    content: "Ce règlement est caduque.",
    answer: "Ce règlement est caduc.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation: "'Caduc' (fém. 'caduque') : au masculin, on dit 'caduc'.",
  },
  {
    content: "Sa loquacité et son goût pour la parole l'ont rendu célèbre.",
    answer: "Sa loquacité l'a rendu célèbre.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation: "'Loquacité' désigne déjà un grand goût pour la parole.",
  },
  {
    content: "Il a agi de façon très altruïste.",
    answer: "Il a agi de façon très altruiste.",
    difficulty: 1,
    category: "VOCABULARY",
    explanation: "'Altruiste' ne prend pas de tréma.",
  },
  {
    content: "Il souffre d'une mélancolie morbide.",
    answer: "Il souffre d'une mélancolie.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation:
      "Dans son sens clinique, 'mélancolie' est déjà un état pathologique.",
  },
  {
    content: "Ce comportement témoigne d'une arrogance prétentieuse.",
    answer: "Ce comportement témoigne d'une arrogance.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation: "'Arrogance' et 'prétentieuse' expriment la même idée.",
  },
  {
    content: "Elle a une lucidité clairvoyante hors du commun.",
    answer: "Elle a une lucidité hors du commun.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation:
      "'Lucidité' et 'clairvoyante' sont des synonymes dans ce contexte.",
  },
  {
    content: "Il est très véhément et passionné dans ses propos.",
    answer: "Il est très véhément dans ses propos.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation: "'Véhément' implique déjà une force passionnée.",
  },
  {
    content: "Sa lenteur torpide l'empêche d'avancer.",
    answer: "Sa torpeur l'empêche d'avancer.",
    difficulty: 3,
    category: "VOCABULARY",
    explanation:
      "'Torpide' (adjectif rare) et 'torpeur' (nom) ne se combinent pas ainsi ; 'torpeur' seul convient.",
  },
  {
    content: "Il a commis un acte prémédité et intentionnel.",
    answer: "Il a commis un acte prémédité.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation: "'Prémédité' signifie déjà 'fait avec intention préalable'.",
  },
  {
    content: "Ce projet a été mis en suspend.",
    answer: "Ce projet a été mis en suspens.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation:
      "L'expression correcte est 'en suspens' (et non 'en suspend').",
  },
  {
    content: "Il est complaisant envers ses supérieurs.",
    answer: "Il est complaisant envers ses supérieurs.",
    difficulty: 1,
    category: "VOCABULARY",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Sa prose est trop ampoulée.",
    answer: "Sa prose est trop ampoulée.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Il a agi de manière péremptoire et sans appel.",
    answer: "Il a agi de manière péremptoire.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation: "'Péremptoire' signifie déjà 'sans appel, définitif'.",
  },
  {
    content: "Ce débat est stérile et sans issue.",
    answer: "Ce débat est stérile.",
    difficulty: 1,
    category: "VOCABULARY",
    explanation: "'Stérile' signifie déjà 'sans résultat, sans issue'.",
  },
  {
    content: "Il a un comportement pugnace et combatif.",
    answer: "Il a un comportement pugnace.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation: "'Pugnace' signifie déjà 'combatif, qui aime se battre'.",
  },
  {
    content: "Il s'est montré très véridique et honnête.",
    answer: "Il s'est montré très véridique.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation: "'Véridique' signifie déjà 'qui dit la vérité, honnête'.",
  },
  {
    content: "Son élocuence oratoire a impressionné l'assemblée.",
    answer: "Son éloquence a impressionné l'assemblée.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation:
      "'Élocuence' est une faute : le mot correct est 'éloquence'. 'Oratoire' est redondant.",
  },
  {
    content: "Il a révélé ses ambitions à demi-mot.",
    answer: "Il a révélé ses ambitions à demi-mot.",
    difficulty: 1,
    category: "VOCABULARY",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Il est connu pour ses saillies d'humour caustiques et mordantes.",
    answer: "Il est connu pour ses saillies d'humour caustiques.",
    difficulty: 3,
    category: "VOCABULARY",
    explanation: "'Caustique' signifie déjà 'mordant, acéré'.",
  },
  {
    content: "Son phlegme et son calme impressionnent.",
    answer: "Son flegme impressionne.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation:
      "'Flegme' (et non 'phlegme') signifie déjà calme imperturbable ; les deux termes sont synonymes.",
  },
  {
    content: "Il fait preuve d'une grande sagacité intellectuelle.",
    answer: "Il fait preuve d'une grande sagacité.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation:
      "'Sagacité' est déjà une qualité intellectuelle : 'intellectuelle' est redondant.",
  },
  {
    content: "Sa loquacité bavarde agace ses interlocuteurs.",
    answer: "Sa loquacité agace ses interlocuteurs.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation: "'Loquacité' signifie déjà le fait d'être bavard.",
  },
  {
    content: "Il possède un talent inné et naturel pour la musique.",
    answer: "Il possède un talent inné pour la musique.",
    difficulty: 1,
    category: "VOCABULARY",
    explanation: "'Inné' signifie déjà 'naturel, de naissance'.",
  },
  {
    content: "Il fait preuve d'une intransigeance inflexible.",
    answer: "Il fait preuve d'une intransigeance.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation:
      "'Intransigeance' signifie déjà 'refus de tout compromis, inflexibilité'.",
  },
  {
    content: "Elle a une parole sincère et franche.",
    answer: "Elle a une parole franche.",
    difficulty: 1,
    category: "VOCABULARY",
    explanation: "'Sincère' et 'franc' sont synonymes dans ce contexte.",
  },
  {
    content: "Ce sophisme est fallacieux et trompeur.",
    answer: "Ce sophisme est fallacieux.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation:
      "Un sophisme est, par définition, un raisonnement fallacieux et trompeur.",
  },
  {
    content: "Il a réagi avec précipitation et hâte.",
    answer: "Il a réagi avec précipitation.",
    difficulty: 1,
    category: "VOCABULARY",
    explanation: "'Précipitation' et 'hâte' sont synonymes.",
  },
  {
    content: "Sa verbosité lui a nui.",
    answer: "Sa verbosité lui a nui.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Ce paradoxe est contradictoire en lui-même.",
    answer: "Ce paradoxe est contradictoire.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation: "Un paradoxe est, par définition, une contradiction interne.",
  },
  {
    content: "Ce fait divers est anecdotique et sans grande importance.",
    answer: "Ce fait divers est anecdotique.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation:
      "'Anecdotique' signifie déjà 'sans grande importance, accessoire'.",
  },
  {
    content: "Son comportement est très versatile et changeant.",
    answer: "Son comportement est très versatile.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation:
      "'Versatile' signifie déjà 'qui change facilement d'opinion ou de comportement'.",
  },
  {
    content: "Il a une vision manichéenne des choses.",
    answer: "Il a une vision manichéenne des choses.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Sa prose est trop amphigourique et obscure.",
    answer: "Sa prose est trop amphigourique.",
    difficulty: 3,
    category: "VOCABULARY",
    explanation: "'Amphigourique' signifie déjà 'obscur, incompréhensible'.",
  },
  {
    content: "Il s'est montré très perspicace et clairvoyant.",
    answer: "Il s'est montré très perspicace.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation:
      "'Perspicace' et 'clairvoyant' sont synonymes dans ce contexte.",
  },
  {
    content: "Ce jugement est subjectif et partial.",
    answer: "Ce jugement est partial.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation: "Un jugement 'partial' est déjà subjectif par définition.",
  },
  {
    content: "Il a un sens de la repartie et de la réplique.",
    answer: "Il a un sens de la repartie.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation: "'Repartie' et 'réplique' sont synonymes dans ce contexte.",
  },
  {
    content: "Ce comportement dénote un manque d'empathie et d'altruisme.",
    answer: "Ce comportement dénote un manque d'empathie.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation:
      "'Empathie' et 'altruisme' ne sont pas synonymes, mais ici l'accumulation est redondante dans ce contexte.",
  },
  {
    content: "Sa clémence magnanime est admirée de tous.",
    answer: "Sa magnanimité est admirée de tous.",
    difficulty: 3,
    category: "VOCABULARY",
    explanation:
      "'Magnanimité' inclut déjà la clémence généreuse : 'clémence' est redondant.",
  },
  {
    content: "Il a une habileté innée à manipuler les autres.",
    answer: "Il a une habileté innée à manipuler les autres.",
    difficulty: 1,
    category: "VOCABULARY",
    explanation: "Cette phrase est correcte.",
  },

  {
    content: "Sa condescendance hautaine agace tout le monde.",
    answer: "Sa condescendance agace tout le monde.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation:
      "'Condescendance' implique déjà une attitude hautaine et supérieure.",
  },
  {
    content: "Il a une façon d'agir tout à fait incohérente et illogique.",
    answer: "Il a une façon d'agir tout à fait incohérente.",
    difficulty: 1,
    category: "VOCABULARY",
    explanation: "'Incohérent' et 'illogique' sont synonymes.",
  },
  {
    content: "Ce discours était interminable et sans fin.",
    answer: "Ce discours était interminable.",
    difficulty: 1,
    category: "VOCABULARY",
    explanation: "'Interminable' signifie déjà 'qui ne finit pas, sans fin'.",
  },
  {
    content: "Il a agi de façon irrationnelle et déraisonnable.",
    answer: "Il a agi de façon irrationnelle.",
    difficulty: 1,
    category: "VOCABULARY",
    explanation:
      "'Irrationnel' et 'déraisonnable' sont synonymes dans ce contexte.",
  },
  {
    content: "Sa ferveur et son ardeur passionnée ne faiblissent pas.",
    answer: "Sa ferveur ne faiblit pas.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation: "'Ferveur' signifie déjà une ardeur vive et passionnée.",
  },
  {
    content: "Il s'est exprimé avec une franchise candide et naïve.",
    answer: "Il s'est exprimé avec une franchise candide.",
    difficulty: 2,
    category: "VOCABULARY",
    explanation: "'Candide' et 'naïf' sont synonymes dans ce contexte.",
  },

  // --- SPELLING (complément jusqu'à 150+) ---
  {
    content: "Ce fait est incontestable et innié.",
    answer: "Ce fait est incontestable et nié.",
    difficulty: 2,
    category: "SPELLING",
    explanation: "'Innié' n'existe pas ; le verbe 'nier' donne 'nié'.",
  },
  {
    content: "Il a fait une erreur impardonnable.",
    answer: "Il a fait une erreur impardonnable.",
    difficulty: 1,
    category: "SPELLING",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Sa supplication resta sans réponce.",
    answer: "Sa supplication resta sans réponse.",
    difficulty: 2,
    category: "SPELLING",
    explanation: "'Réponse' s'écrit avec 'se', pas 'ce'.",
  },
  {
    content: "Il a prononcé un discours mémorable.",
    answer: "Il a prononcé un discours mémorable.",
    difficulty: 1,
    category: "SPELLING",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Ce sportif est inabatuable.",
    answer: "Ce sportif est imbattable.",
    difficulty: 2,
    category: "SPELLING",
    explanation: "'Imbattable' s'écrit avec 'im-' et deux 't'.",
  },
  {
    content: "Il a un talent irrécusable.",
    answer: "Il a un talent irréfutable.",
    difficulty: 3,
    category: "SPELLING",
    explanation:
      "'Irrécusable' s'emploie en droit ; dans ce contexte, 'irréfutable' est le terme adapté.",
  },
  {
    content: "Ce tableau est authentique.",
    answer: "Ce tableau est authentique.",
    difficulty: 1,
    category: "SPELLING",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Il a un caractere influensable.",
    answer: "Il a un caractère influençable.",
    difficulty: 2,
    category: "SPELLING",
    explanation:
      "'Influençable' s'écrit avec la cédille sur le 'ç' et un accent grave sur le deuxième 'e' de 'caractère'.",
  },
  {
    content: "Sa réussite est méritoire.",
    answer: "Sa réussite est méritoire.",
    difficulty: 1,
    category: "SPELLING",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Il a accomplit sa mission avec succès.",
    answer: "Il a accompli sa mission avec succès.",
    difficulty: 2,
    category: "SPELLING",
    explanation: "Le participe passé de 'accomplir' est 'accompli', sans 't'.",
  },
  {
    content: "Ce défi est surmontable.",
    answer: "Ce défi est surmontable.",
    difficulty: 1,
    category: "SPELLING",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Il est tombé dans l'abime.",
    answer: "Il est tombé dans l'abîme.",
    difficulty: 2,
    category: "SPELLING",
    explanation: "'Abîme' s'écrit avec un accent circonflexe sur le 'i'.",
  },
  {
    content: "Elle est soumise à une pression immense.",
    answer: "Elle est soumise à une pression immense.",
    difficulty: 1,
    category: "SPELLING",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Ce comportement est vraiment réprehensible.",
    answer: "Ce comportement est vraiment répréhensible.",
    difficulty: 3,
    category: "SPELLING",
    explanation:
      "'Répréhensible' s'écrit avec deux accents aigus et 'h' après 'ré'.",
  },
  {
    content: "Il a développé une stratégie efficace.",
    answer: "Il a développé une stratégie efficace.",
    difficulty: 1,
    category: "SPELLING",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Sa munificence est reconnue de tous.",
    answer: "Sa munificence est reconnue de tous.",
    difficulty: 3,
    category: "SPELLING",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Il a du mal à controler ses émotions.",
    answer: "Il a du mal à contrôler ses émotions.",
    difficulty: 2,
    category: "SPELLING",
    explanation: "'Contrôler' prend un accent circonflexe sur le 'ô'.",
  },
  {
    content: "Ce traité a été ratifié.",
    answer: "Ce traité a été ratifié.",
    difficulty: 1,
    category: "SPELLING",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Il a accompagné ses propos de gestes exagérés.",
    answer: "Il a accompagné ses propos de gestes exagérés.",
    difficulty: 1,
    category: "SPELLING",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Sa retraite lui laisse du temps pour ses loisirs.",
    answer: "Sa retraite lui laisse du temps pour ses loisirs.",
    difficulty: 1,
    category: "SPELLING",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Il est soumis à une contrainte temporelle.",
    answer: "Il est soumis à une contrainte temporelle.",
    difficulty: 2,
    category: "SPELLING",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "La récurrence de ce problème inquiète.",
    answer: "La récurrence de ce problème inquiète.",
    difficulty: 2,
    category: "SPELLING",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Ce bâtiment est classé aux monuments historiques.",
    answer: "Ce bâtiment est classé aux monuments historiques.",
    difficulty: 1,
    category: "SPELLING",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Sa maladie a été diagnostiquée tardivement.",
    answer: "Sa maladie a été diagnostiquée tardivement.",
    difficulty: 2,
    category: "SPELLING",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Ce phénomène est difficilement quantifiable.",
    answer: "Ce phénomène est difficilement quantifiable.",
    difficulty: 2,
    category: "SPELLING",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Il a une aisence naturelle dans ses relations.",
    answer: "Il a une aisance naturelle dans ses relations.",
    difficulty: 2,
    category: "SPELLING",
    explanation: "'Aisance' s'écrit avec 'ance', pas 'ence'.",
  },
  {
    content: "Sa présence rayonnante illumine la pièce.",
    answer: "Sa présence rayonnante illumine la pièce.",
    difficulty: 1,
    category: "SPELLING",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Cette sentence est irrévocable.",
    answer: "Cette sentence est irrévocable.",
    difficulty: 2,
    category: "SPELLING",
    explanation: "Cette phrase est correcte.",
  },
  {
    content: "Il s'est exprimé avec beaucoup de clarté.",
    answer: "Il s'est exprimé avec beaucoup de clarté.",
    difficulty: 1,
    category: "SPELLING",
    explanation: "Cette phrase est correcte.",
  },
];

// ─── Main ────────────────────────────────────────────────────────────────────
async function main() {
  console.log("🌱 Insertion des phrases...");

  await prisma.sentences.deleteMany();

  await prisma.sentences.createMany({
    data: SENTENCES.map((s) => ({
      content: s.content,
      answer: s.answer,
      difficulty: s.difficulty,
      category: s.category,
      explanation: s.explanation,
    })),
  });

  console.log(`✅ ${SENTENCES.length} phrases insérées`);

  console.log("🌱 Insertion des leçons...");
  // Upsert et pas deleteMany : supprimer une leçon effacerait la progression des joueurs (cascade)
  for (const [position, l] of LESSONS.entries()) {
    const data = {
      position,
      title: l.title,
      icon: l.icon,
      rule: l.rule,
      tip: l.tip,
      examples: l.examples,
    };
    // Exercices réécrits à chaque seed : rien ne pointe vers eux
    const exercises = {
      deleteMany: {},
      create: l.exercises.map((e, i) => ({ ...e, position: i })),
    };
    await prisma.lesson.upsert({
      where: { id: l.id },
      create: { id: l.id, ...data, exercises: { create: exercises.create } },
      update: { ...data, exercises },
    });
  }
  console.log(`✅ ${LESSONS.length} leçons insérées`);

  const sentenceCount = await prisma.sentences.count();
  console.log(`\n📋 Résumé :`);
  console.log(`   ${sentenceCount} phrases en base`);
}

main()
  .catch((e) => {
    console.error("❌ Erreur lors du seed :", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
