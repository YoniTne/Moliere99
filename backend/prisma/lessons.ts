// Contenu des leçons du mode Apprendre, inséré en base par seed.ts
export interface Exercise {
  sentence: string; // "___" marque le trou à compléter
  choices: string[];
  answer: string;
  explanation: string;
}

export interface Lesson {
  id: string;
  title: string;
  icon: string; // Material Symbols
  rule: string;
  tip: string;
  examples: string[];
  exercises: Exercise[];
}

// Les leçons se débloquent dans cet ordre
export const LESSONS: Lesson[] = [
  {
    id: "a-a",
    title: "a ou à",
    icon: "looks_one",
    rule: "« a » est le verbe avoir conjugué (il a). « à » est une préposition (aller à Paris).",
    tip: "Remplace par « avait » : si la phrase garde son sens, on écrit « a ».",
    examples: ["Il a faim.", "Je vais à l'école."],
    exercises: [
      { sentence: "Elle ___ un chat noir.", choices: ["a", "à"], answer: "a", explanation: "On peut dire « elle avait un chat » : c'est le verbe avoir." },
      { sentence: "Nous allons ___ la plage.", choices: ["a", "à"], answer: "à", explanation: "« Nous allons avait la plage » ne veut rien dire : c'est la préposition." },
      { sentence: "Il ___ oublié ses clés.", choices: ["a", "à"], answer: "a", explanation: "« Il avait oublié » : c'est l'auxiliaire avoir." },
      { sentence: "C'est un verre ___ vin.", choices: ["a", "à"], answer: "à", explanation: "Préposition : un verre fait pour le vin." },
      { sentence: "Mon frère ___ dix ans.", choices: ["a", "à"], answer: "a", explanation: "« Mon frère avait dix ans » : c'est le verbe avoir." },
    ],
  },
  {
    id: "et-est",
    title: "et ou est",
    icon: "looks_two",
    rule: "« est » est le verbe être conjugué (il est). « et » relie deux mots ou deux idées.",
    tip: "Remplace par « était » : si ça marche, on écrit « est ». Sinon, remplace par « et puis ».",
    examples: ["Le ciel est bleu.", "Paul et Marie partent."],
    exercises: [
      { sentence: "Le café ___ trop chaud.", choices: ["et", "est"], answer: "est", explanation: "« Le café était trop chaud » : c'est le verbe être." },
      { sentence: "J'aime le thé ___ le café.", choices: ["et", "est"], answer: "et", explanation: "« le thé et puis le café » : c'est la conjonction." },
      { sentence: "Elle ___ partie tôt.", choices: ["et", "est"], answer: "est", explanation: "« Elle était partie » : c'est l'auxiliaire être." },
      { sentence: "Il chante ___ il danse.", choices: ["et", "est"], answer: "et", explanation: "On relie deux actions : c'est la conjonction." },
      { sentence: "Ce livre ___ passionnant.", choices: ["et", "est"], answer: "est", explanation: "« Ce livre était passionnant » : c'est le verbe être." },
    ],
  },
  {
    id: "son-sont",
    title: "son ou sont",
    icon: "looks_3",
    rule: "« sont » est le verbe être au pluriel (ils sont). « son » est un déterminant possessif (son livre).",
    tip: "Remplace par « étaient » : si ça marche, on écrit « sont ». Sinon, remplace par « mon ».",
    examples: ["Ils sont en retard.", "Il range son bureau."],
    exercises: [
      { sentence: "Les enfants ___ fatigués.", choices: ["son", "sont"], answer: "sont", explanation: "« Les enfants étaient fatigués » : c'est le verbe être." },
      { sentence: "Elle a perdu ___ parapluie.", choices: ["son", "sont"], answer: "son", explanation: "« Elle a perdu mon parapluie » marche : c'est le possessif." },
      { sentence: "Mes amis ___ arrivés hier.", choices: ["son", "sont"], answer: "sont", explanation: "« Mes amis étaient arrivés » : c'est l'auxiliaire être." },
      { sentence: "Il appelle ___ père.", choices: ["son", "sont"], answer: "son", explanation: "Le père qui est à lui : c'est le possessif." },
      { sentence: "Ces fleurs ___ magnifiques.", choices: ["son", "sont"], answer: "sont", explanation: "« Ces fleurs étaient magnifiques » : c'est le verbe être." },
    ],
  },
  {
    id: "ou-ou",
    title: "ou ou où",
    icon: "looks_4",
    rule: "« ou » sans accent indique un choix. « où » avec accent indique un lieu ou un moment.",
    tip: "Remplace par « ou bien » : si ça marche, pas d'accent.",
    examples: ["Thé ou café ?", "La ville où je suis né."],
    exercises: [
      { sentence: "Tu viens ce soir ___ demain ?", choices: ["ou", "où"], answer: "ou", explanation: "« ce soir ou bien demain » : c'est un choix." },
      { sentence: "___ as-tu rangé mes clés ?", choices: ["Ou", "Où"], answer: "Où", explanation: "On demande un lieu : accent grave." },
      { sentence: "Le jour ___ il est parti, il pleuvait.", choices: ["ou", "où"], answer: "où", explanation: "« où » indique ici un moment." },
      { sentence: "Rouge ___ bleu, choisis vite.", choices: ["ou", "où"], answer: "ou", explanation: "« rouge ou bien bleu » : c'est un choix." },
      { sentence: "C'est la maison ___ j'ai grandi.", choices: ["ou", "où"], answer: "où", explanation: "« où » indique le lieu." },
    ],
  },
  {
    id: "e-er",
    title: "-é ou -er",
    icon: "looks_5",
    rule: "Après un verbe conjugué ou une préposition (à, de, pour…), on met l'infinitif en -er. Après avoir ou être, on met le participe passé en -é.",
    tip: "Remplace par un verbe du 3ᵉ groupe comme « prendre » / « pris » : on entend la différence.",
    examples: ["Je vais manger.", "J'ai mangé."],
    exercises: [
      { sentence: "Il faut ___ la porte.", choices: ["fermé", "fermer"], answer: "fermer", explanation: "« Il faut prendre » : c'est l'infinitif." },
      { sentence: "J'ai ___ mes devoirs.", choices: ["terminé", "terminer"], answer: "terminé", explanation: "« J'ai pris » : après avoir, participe passé." },
      { sentence: "Elle veut ___ le train.", choices: ["changé", "changer"], answer: "changer", explanation: "« Elle veut prendre » : c'est l'infinitif." },
      { sentence: "Nous avons ___ toute la nuit.", choices: ["dansé", "danser"], answer: "dansé", explanation: "Après l'auxiliaire avoir, participe passé." },
      { sentence: "Il est venu pour ___.", choices: ["aidé", "aider"], answer: "aider", explanation: "Après « pour », on met l'infinitif." },
    ],
  },
  {
    id: "accord-etre",
    title: "Accord avec être",
    icon: "looks_6",
    rule: "Avec l'auxiliaire être, le participe passé s'accorde en genre et en nombre avec le sujet.",
    tip: "Cherche le sujet (qui est-ce qui ?) et accorde comme un adjectif.",
    examples: ["Elle est partie.", "Ils sont venus."],
    exercises: [
      { sentence: "Ma sœur est ___ hier.", choices: ["arrivé", "arrivée", "arrivés"], answer: "arrivée", explanation: "Sujet féminin singulier : « arrivée »." },
      { sentence: "Les garçons sont ___ au cinéma.", choices: ["allé", "allés", "allées"], answer: "allés", explanation: "Sujet masculin pluriel : « allés »." },
      { sentence: "Elles sont ___ très tôt.", choices: ["parti", "partis", "parties"], answer: "parties", explanation: "Sujet féminin pluriel : « parties »." },
      { sentence: "Le colis est ___ ce matin.", choices: ["arrivé", "arrivée", "arrivés"], answer: "arrivé", explanation: "Sujet masculin singulier : pas d'accord visible." },
      { sentence: "Nos voisines sont ___ en vacances.", choices: ["parti", "partie", "parties"], answer: "parties", explanation: "Sujet féminin pluriel : « parties »." },
    ],
  },
  {
    id: "subjonctif",
    title: "Subjonctif",
    icon: "psychology",
    rule: "Après « il faut que », « bien que », « avant que », « pour que »…, le verbe se met au subjonctif.",
    tip: "Teste avec « que je fasse » / « que je sois » : si ça sonne juste, c'est le subjonctif.",
    examples: ["Il faut que tu viennes.", "Bien qu'il soit tard, je reste."],
    exercises: [
      { sentence: "Il faut que tu ___ tes devoirs.", choices: ["fais", "fasses"], answer: "fasses", explanation: "« Il faut que » appelle le subjonctif : « que tu fasses »." },
      { sentence: "Bien qu'il ___ malade, il travaille.", choices: ["est", "soit"], answer: "soit", explanation: "« Bien que » est suivi du subjonctif." },
      { sentence: "Je parle fort pour qu'on m'___.", choices: ["entend", "entende"], answer: "entende", explanation: "« Pour que » est suivi du subjonctif." },
      { sentence: "Rentre avant qu'il ne ___ nuit.", choices: ["fait", "fasse"], answer: "fasse", explanation: "« Avant que » est suivi du subjonctif." },
      { sentence: "Je veux que vous ___ à l'heure.", choices: ["êtes", "soyez"], answer: "soyez", explanation: "« Vouloir que » est suivi du subjonctif : « que vous soyez »." },
    ],
  },
  {
    id: "ces-ses",
    title: "ces, ses, c'est, s'est",
    icon: "workspace_premium",
    rule: "« ces » montre (ces livres-là), « ses » possède (ses livres à lui), « c'est » = cela est, « s'est » vient d'un verbe pronominal (il s'est levé).",
    tip: "« ces » devient « ce » au singulier, « ses » devient « son », « c'est » devient « cela est ».",
    examples: ["Regarde ces nuages.", "Il range ses affaires.", "C'est facile.", "Elle s'est trompée."],
    exercises: [
      { sentence: "Il a oublié ___ lunettes chez moi.", choices: ["ces", "ses", "c'est", "s'est"], answer: "ses", explanation: "Les lunettes à lui : au singulier, « sa » lunette, donc « ses »." },
      { sentence: "___ une très bonne idée !", choices: ["Ces", "Ses", "C'est", "S'est"], answer: "C'est", explanation: "« Cela est une très bonne idée » : « c'est »." },
      { sentence: "Elle ___ endormie devant la télé.", choices: ["ces", "ses", "c'est", "s'est"], answer: "s'est", explanation: "Verbe pronominal « s'endormir » : « elle s'est endormie »." },
      { sentence: "Tu vois ___ montagnes au loin ?", choices: ["ces", "ses", "c'est", "s'est"], answer: "ces", explanation: "On montre : au singulier, « cette montagne », donc « ces »." },
      { sentence: "Le chat ___ caché sous le lit.", choices: ["ces", "ses", "c'est", "s'est"], answer: "s'est", explanation: "Verbe pronominal « se cacher » : « il s'est caché »." },
    ],
  },
];
