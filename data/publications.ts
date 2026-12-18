import type { Publication } from "./types";

const tirthadeepLinkedIn = "https://www.linkedin.com/in/tirthadeep-kapat-41a583324/";

export const publications: Publication[] = [
  {
    slug: "deepsafe-triage",
    title: "DeepSafe-Triage: Multi-Task Deep Learning for Clinical Triage and Response Safety",
    year: 2026,
    authors: [
      { name: "Soham Bangal" },
      { name: "Spandan Aich" },
      { name: "Ankush Dutta" },
      { name: "Jeenia Basu" },
      { name: "Tirthadeep Kapat", linkedin: tirthadeepLinkedIn },
      { name: "Abhijit Debnath" },
    ],
    abstract:
      "The increasing use of artificial intelligence in healthcare conversations raises a critical safety concern: systems may generate fluent but clinically unsafe, incomplete, or misleading responses. DeepSafe-Triage is a multi-task deep learning framework for healthcare dialogue safety assessment that jointly predicts four clinically relevant outcomes: urgency level, need for emergency escalation, response safety, and missing patient information. The study unifies three public medical datasets — MedHallu, MedQA-USMLE and HealthBench — into a query-response corpus of 10,763 samples and evaluates traditional machine learning, recurrent neural networks, attention-based models and transformer architectures including BERT, BioBERT, BioClinicalBERT and PubMedBERT. Transformer-based models outperform lexical and recurrent baselines across most tasks. PubMedBERT provides the most clinically balanced behaviour, with an urgency ROC-AUC of 0.9141, response-safety weighted F1 of 0.7314, missing-information accuracy of 0.7752 and an emergency false-negative rate of 21.43%. Ablation results show that class weighting reduces missed emergencies, multi-task learning improves clinical-risk sensitivity, MedQA strengthens medical reasoning and HealthBench supplies essential conversational triage structure.",
    publishedIn: "Book chapter (Chapter 19), 2026 — Department of Computer Science & Engineering, IEM Newtown, University of Engineering & Management, Kolkata, India.",
    achievements: [
      "Unified MedHallu, MedQA-USMLE and HealthBench into a 10,763-sample query-response corpus.",
      "Evaluated eight architectures across four clinical tasks: urgency, escalation, response safety and missing information.",
      "PubMedBERT achieved the most clinically balanced result with a 21.43% emergency false-negative rate.",
      "Class weighting and multi-task learning both reduced missed emergency cases in ablation studies.",
    ],
  },
];

export const getPublication = (slug: string) => publications.find((publication) => publication.slug === slug);
