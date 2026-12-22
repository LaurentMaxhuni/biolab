import { groups } from "../labs/topics";
import { HeartPulse, Sprout, Droplets } from "lucide-react";
import {
  Dna,
  Atom,
  Microscope,
  FlaskConical,
  GraduationCap,
  Leaf,
  Network,
  Orbit,
} from "lucide-react";
export const icons = [
  Orbit,
  Dna,
  Atom,
  Network,
  Microscope,
  Leaf,
  FlaskConical,
  GraduationCap,
  Droplets,
  HeartPulse,
  Sprout,
];
export const names = [
  "Biologjia qelizore",
  "Gjenetika",
  "Biologjia molekulare",
  "Metabolizmi",
  "Mikroskopi",
  "Evolucioni",
  "Eksperimentet",
  "Kuizet",
  "Proceset jetësore",
  "Fiziologjia",
  "Ekologjia",
];
export const tabs = [
  ["Qeliza shtazore", "Qeliza bimore", "Mitoza", "Mejoza", "Ploidia"],
  ["Katrori i Punnett-it", "Modelet e trashëgimisë", "Ligjet e Mendelit"],
  ["ADN-ja 3D", "Replikimi", "Sinteza e proteinave", "Mutacionet"],
  ["Glikoliza", "Cikli i Krebsit", "Zinxhiri respirator", "Lipidet"],
  ["Mikroskopi virtual", "Krahasimi"],
  ["Simulimi", "Të dhënat"],
  ["Protokolli", "Raportet"],
  ["Kuizi", "Përparimi"],
  ...groups.map((g) => g.map((t) => t[0])),
];
export const lessons = [
  [
    "Zgjidh bërthamën dhe mitokondrinë. Si lidhet ndërtimi i secilës me funksionin e saj?",
    "Gjej murin qelizor, kloroplastet dhe vakuolën. Cilat mungojnë te qeliza shtazore?",
    "Ndiq ndarjen e kromatideve motra. Numëro kromozomet në secilën qelizë bijë.",
    "Aktivizo krosingoverin. Në cilën ndarje ndahen kromozomet homologe?",
    "Krahaso n me 2n para dhe pas dyfishimit të ADN-së.",
    "Mitoza ruan ploidinë. Mejoza e përgjysmon atë dhe krijon kombinime të reja alelesh. Replikimi dyfishon sasinë e ADN-së pa ndryshuar ploidinë.",
  ],
  [
    "Kryqëzo dy heterozigotë dhe krahaso raportin e vëzhguar me atë teorik.",
    "Krahaso heterozigotin në sistemin ABO me atë të luleve.",
    "Shpjego përse gameti merr vetëm një alel për çdo lokus.",
    "Alelet ndahen gjatë formimit të gameteve. Dominanca përcakton si shfaqet gjenotipi në fenotip. Probabilitetet nuk garantojnë rezultate individuale.",
  ],
  [
    "Gjej një çift A–T dhe një çift G–C. Numëro lidhjet hidrogjenore.",
    "Ndiq drejtimin e sintezës së vargut të ri.",
    "Ndiq informacionin nga ADN-ja te ARNm-ja dhe më pas te vargu polipeptidik.",
    "Krahaso një zëvendësim me futjen e një nukleotidi.",
    "Replikimi ruan informacionin. Transkriptimi e kopjon atë në ARN dhe ribozomi lexon kodonet. Një mutacion mund të ndryshojë proteinën.",
  ],
  [
    "Ndiq fatin e gjashtë atomeve të karbonit të glukozës.",
    "Gjej fazat ku çlirohet CO₂ dhe formohet NADH.",
    "Çaktivizo oksigjenin. Çfarë ndodh me prodhimin e ATP-së nga zinxhiri?",
    "Ndrysho gjatësinë e acidit yndyror. Krahaso rendimentet.",
    "Glikoliza dhe cikli i Krebsit japin bartës të reduktuar. Transferimi i elektroneve te oksigjeni mundëson krijimin e gradientit protonik që vë në punë ATP-sintazën.",
  ],
  [
    "Rregullo fokusin dhe rrit zmadhimin. Si ndryshon diametri i fushës pamore?",
    "Krahaso përmasat dhe strukturat e dy preparateve.",
    "Zmadhimi rrit madhësinë e dukshme. Rezolucioni kufizon hollësitë që dallohen. Madhësia reale vlerësohet me shkallën e figurës.",
  ],
  [
    "Ndiq disa breza dhe ndërro sfondin e mjedisit. Si ndryshon avantazhi i ngjyrës?",
    "Krahaso frekuencën e alelit me përqindjen e individëve të errët.",
    "Përzgjedhja vepron mbi fenotipin. Riprodhimi i pabarabartë ndryshon frekuencat alelike. Në popullata të vogla vepron edhe zhvendosja gjenetike.",
  ],
  [
    "Formulo një parashikim të matshëm. Ndrysho vetëm një variabël.",
    "Krahaso raportet dhe kërko prova që mbështesin ose kundërshtojnë hipotezën.",
    "Një përfundim shkencor lidh vëzhgimet me hipotezën dhe pranon kufizimet e modelit.",
  ],
  [
    "Zgjidh një temë dhe arsyeto secilën përgjigje.",
    "Shqyrto përparimin dhe përcakto temën për përsëritje.",
    "Rishiko gabimet dhe provo sërish me një nivel tjetër vështirësie.",
  ],
  ...groups.map((g) => [
    ...g.map((t) => t[8]),
    g.map((t) => t[0] + " • " + t[9]).join(". "),
  ]),
];
export const experiments = [
  [
    "A ndryshon ploidia pas replikimit?",
    4,
    "Mbaj n të njëjtë. Shëno numrin e kromozomeve dhe sasinë e ADN-së para dhe pas replikimit.",
  ],
  [
    "A i afrohet mostra raportit 3 ∶ 1?",
    0,
    "Kryqëzo Yy × Yy me dominancë të plotë. Krahaso një simulim të vogël me një të madh. Përsërit matjet, sepse devijimi mund të luhatet.",
  ],
  [
    "Si ndikon një ndryshim i ADN-së te proteina?",
    3,
    "Krahaso zëvendësimin dhe fshirjen në të njëjtin pozicion brenda zonës koduese. Shëno ndryshimet në kodone dhe aminoacide.",
  ],
  [
    "Sa ATP varet nga oksigjeni?",
    2,
    "Mbaj të njëjtë numrin e molekulave të glukozës dhe sistemin e transportit. Krahaso bilancin me dhe pa oksigjen.",
  ],
  [
    "Si ndryshon fusha pamore?",
    0,
    "Mbaj preparatin dhe zmadhimin digjital të pandryshuar. Shëno diametrin në dy zmadhime optike. Krahaso prodhimin zmadhim × diametër.",
  ],
  [
    "A ndikon ngjyra e mjedisit te përzgjedhja?",
    0,
    "Zgjidh të njëjtin intensitet përzgjedhjeje dhe të njëjtën frekuencë fillestare. Krahaso 20 breza në secilin sfond duke rifilluar simulimin. Përsërit provën.",
  ],
] as const;
