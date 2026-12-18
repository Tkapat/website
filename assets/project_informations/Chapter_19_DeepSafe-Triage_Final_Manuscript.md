Chapter 19: DeepSafe-Triage: Multi-Task Deep Learning for Clinical Triage and Response Safety
Soham Bangal1, Spandan Aich1, Ankush Dutta1, Jeenia Basu1, Tirthadeep Kapat1, Abhijit Debnath1*
1Department of Computer Science & Engineering, IEM Newtown, University of Engineering & Management, Kolkata, India
E-mail: sohambangal99@gmail.com
*Corresponding author E-mail: abhijit.debnath@iem.edu.in
Abstract: The increasing use of artificial intelligence in healthcare conversations raises a critical safety concern: systems may generate fluent but clinically unsafe, incomplete, or misleading responses. DeepSafe-Triage is a multi-task deep learning framework for healthcare dialogue safety assessment that jointly predicts four clinically relevant outcomes: urgency level, need for emergency escalation, response safety, and missing patient information. The study unifies three public medical datasets—MedHallu, MedQA-USMLE, and HealthBench—into a query-response corpus of 10,763 samples and evaluates traditional machine learning, recurrent neural networks, attention-based models, and transformer architectures, including BERT, BioBERT, BioClinicalBERT, and PubMedBERT. Transformer-based models outperform lexical and recurrent baselines across most tasks. PubMedBERT provides the most clinically balanced behavior, with an urgency ROC-AUC of 0.9141, response-safety weighted F1-score of 0.7314, missing-information accuracy of 0.7752, and an emergency false-negative rate of 21.43%. Ablation results show that class weighting reduces missed emergencies, multi-task learning improves clinical-risk sensitivity, MedQA strengthens medical reasoning, and HealthBench supplies essential conversational triage structure. DeepSafe-Triage therefore serves as an assistive safety layer for healthcare AI systems.
Keywords: clinical triage, medical hallucinations, healthcare AI safety, multi-task learning, biomedical transformers, emergency escalation, response safety
19.1 INTRODUCTION
The rapid expansion of online medical consultation platforms has revolutionized access to healthcare. Today, AI is increasingly taking over the medical field, stepping in to make crucial decisions and reduce the workload of medical professionals. However, in the medical field, making a decision can be the difference between life and death. Normal text-based QA models fail to link dependencies and understand biological systems, and end up with wrong information and wrong advice. This brings about a new risk: AI hallucination, which can have catastrophic consequences for a patient. Due to these high stakes, AI curation and accuracy is now that much more critical. The study therefore focuses on the types of AI hallucination that occur in healthcare conversations and on controlling those failures through multiple machine-learning systems.
Deep learning has started filling gaps that prior medical QA models could not, in particular when an answer has to be accurate and safe to act on. In this work, hallucination control and clinical triage are brought under one framework.
• Problem addressed: Most medical QA systems treat answer generation and safety as separate problems. This work addresses the point where hallucination and clinical triage overlap—where a wrong or incomplete answer can be genuinely dangerous.
• Core design: A multi-task framework uses a single-brain, multi-head structure. A common NLP backbone reads and interprets the medical consult, and each head attends to its own signal and makes a different prediction.
• Four prediction targets: clinical urgency level, emergency escalation needs, safety of the response, and whether key patient information is missing.
• Models compared: The evaluation moves from a simple frequency-count baseline to well-established biomedical transformers so that the advantage is attributable to architecture rather than scale.
• Safety priority: The framework is tuned to keep the False Negative Rate low for emergency cases, since missing a real emergency is much more costly than a false alarm.
19.2 LITERATURE REVIEW
Automated triage and clinical-risk prediction have advanced quickly, but most systems only cover a small slice of the problem. Reviews of the Emergency Severity Index confirm its value in flagging mortality and admission to the ICU; however, its accuracy only increases when other clinical variables are included [1]. Deep models have a similar reach: El-Bouri et al. predicted ward-level admission destinations using an interpretable curriculum network [2], and Do combined graph attention with recurrent layers to anticipate in-hospital deterioration and fire rapid-response alerts [3]. Multi-task designs cut redundant engineering—GenHPF, for example, transforms heterogeneous records into a common textual form and learns several outcomes jointly across hospitals [4]. What none of these models ask is whether their own generated text is safe to act on.
Another thread is devoted to medical question answering. ICONQUER blends instruction-tuned embeddings with knowledge-graph augmentation to sharpen contextual accuracy [5], and VerifAI adds a verification stage that splits answers into atomic claims and tests each against retrieved evidence, surfacing hallucinations in the process [6]. Broad surveys catalogue the causes and remedies of language-model hallucination and underline how much higher the stakes are in medicine [7]—a concern reinforced by clinical commentary on fabricated AI output [8] and by appeals for trustworthy generalist medical models [9]. Purpose-built benchmarks now measure such hallucination directly [10].
Read together, these efforts address urgency, escalation, and answer safety in separate silos. To our knowledge, no previous framework jointly models clinical urgency, emergency escalation, response safety, and information sufficiency inside one architecture—the gap this study aims to fill.
19.3 MATERIALS AND METHODS
19.3.1 Data Acquisition and Preparation
We also mapped the negative option to a normal answer. MedHallu (1,000 rows) was a safe-unsafe binary and contained only the safety and safety-graded options (safe (1), unsafe (2), and critically unsafe (3)). Other labels were masked with −100 (κ = 0.714). HealthBench (3,671 nested-JSON rows) was flattened by re-arranging all tags (urgency, escalation, and missing information) in every row. An absence of assistant turns triggered fallback logic to copy the reference into the candidate slot. Our merged corpus (10,763 rows) was lowercased and cleaned, with digits, decimals, and negations preserved. The 95th percentile length (426 tokens) produced a 512-token cap. We stratified super-class (labels × source) to drive a 64/16/20 split.

19.3.2 Problem Formulation
For a query-response pair X = (Xq, Xr), DeepSafe-Triage jointly predicts Y = {yurg, yesc, ysaf, ymis}—urgency, escalation, safety, and missing-information—over D = {(Xi, Yi)}ᵢ₌₁ᴺ, learning fθ: X → Y.
19.3.3 Shared Multi-Task Architecture
An encoder maps the pair to H = fθ(Xq, Xr), feeding four task heads:

Inverse-frequency weights wc = N/(C nc) counter imbalance; missing labels (−100) are masked by indicator It. The objective is weighted cross-entropy over valid tasks:        
The model is optimized with Adam, a ReduceLROnPlateau scheduler, and early stopping on validation loss.

FIGURE 19.1 Workflow of the models used in the research.
19.3.4 Models
Eight models share this framework: (1) TF-IDF + logistic regression (uni/bi-gram, R10000); (2) dual-input 1D-CNN with masked adaptive max-pooling; (3) dual BiLSTM with packed sequences and temporal pooling; (4) dual BiLSTM with additive attention αt = softmax(et); and four transformers fine-tuned on [CLS] Xq [SEP] Xr with scaled dot-product attention—(5) BERT, (6) BioBERT, (7) ClinicalBERT, and (8) PubMedBERT—differing only in biomedical pre-training corpus and vocabulary. All yield H for the shared heads and objective above. The complete workflow is shown in Figure 19.1.
19.4 RESULTS AND DISCUSSION
Table 19.1 reports all four tasks for the eight models, with per-model confusion matrices and ROC curves consolidated in Figure 19.2. Because overlooking a true emergency is the costliest failure in triage, we treat the Emergency False-Negative Rate (FNR)—not aggregate accuracy—as the decisive metric. Across models it spans 21.43–85.71%, and the lowest values are not produced by the highest-accuracy models. Lexical and recurrent baselines fail on temporal context. TF-IDF with logistic regression gives reasonable urgency accuracy (0.865) but misses 35.7% of emergencies: a bag-of-words representation ignores word order and is unable to follow symptoms increasing over the course of turns. The 1D-CNN increases this to 71.4% because max-pooling retains the loudest local n-grams but loses their sequence. The Dual-BiLSTM has the worst emergency FNR (85.7%); a fixed-size cell state compresses long conversations until early warning signs decay. Attention restores recall but weakens the multi-task balance, with safety weighted-F1 falling to 0.558. The network becomes a single-track emergency detector rather than a balanced one.
Transformers expose the accuracy paradox. General-domain BERT wins raw urgency accuracy (0.910) and escalation F1 (0.926) yet misses 53.6% of emergencies. BioBERT narrows but does not close the gap (50.0% FNR). Bio ClinicalBERT, tuned on MIMIC-III notes, reaches a leading 21.4% emergency FNR and 15.4% escalation FNR, but its sharpened high-risk geometry lowers missing-information accuracy to 0.662. PubMedBERT matches the 21.4% emergency FNR while sustaining the other heads—safety weighted-F1 0.731 and missing-information accuracy 0.775, both class-leading. Trained from scratch on biomedical text rather than a general checkpoint, it provides the most clinically balanced behavior among the evaluated systems.






FIGURE 19.2 Confusion matrices and ROC curves for each model across the four labels: 
urgency, escalation, response safety, and missing information.
19.4.1 Comparative Performance Analysis
Table 19.1 summarizes performance across the four labels. Transformer models are consistently better and more stable compared to lexical and recurrent baselines. On urgency and escalation, vanilla BERT achieves the best aggregate scores (urgency accuracy 0.9101, escalation Macro-F1 0.8246) but fails 53.57% of emergencies. Among the baselines, TF-IDF with logistic regression is competitive on response safety and missing information, while the 1D-CNN and Dual-BiLSTM trail on Macro-F1 and AUPRC; attention improves escalation recall but not the aggregate metrics. The broader lesson is that headline accuracy or F1 alone is misleading for healthcare deployment: once false-negative rate, calibration, ROC-AUC, and AUPRC are considered jointly, PubMedBERT and Bio ClinicalBERT are the clinically safer models despite BERT’s nominally higher aggregate scores.



TABLE 19.1 Comparative performance of baseline and transformer-based classifiers across urgency, escalation, response safety, and missing-information labels.
Metric	TF-IDF+LR	1D-CNN	Dual-BiLSTM	BiLSTM+Attn.	BERT	BioBERT	Bio ClinicalBERT	PubMedBERT
urg Acc	0.8651	0.8665	0.8801	0.8174	0.9101	0.8760	0.8229	0.8556
urg MacroF1	0.6529	0.5501	0.5513	0.6116	0.6853	0.6687	0.6243	0.6439
urg WeightedF1	0.8751	0.8667	0.8753	0.8443	0.9067	0.8860	0.8492	0.8725
urg ROC AUC	0.9208	0.8986	0.8973	0.8965	0.9266	0.9287	0.9152	0.9141
urg AUPRC	0.6491	0.5948	0.5575	0.6600	0.6876	0.6978	0.6482	0.6889
urg Brier	0.0701	0.0644	0.0612	0.0929	0.0449	0.0579	0.0847	0.0764
Emergency FNR (%)	35.71	71.43	85.71	28.57	53.57	50.00	21.43	21.43
esc Acc	0.8842	0.8965	0.8951	0.8392	0.9278	0.8951	0.8379	0.8801
esc MacroF1	0.7648	0.7571	0.7574	0.7322	0.8246	0.7902	0.7323	0.7808
esc WeightedF1	0.8908	0.8955	0.8948	0.8595	0.9258	0.9018	0.8587	0.8918
esc ROC AUC	0.9198	0.8956	0.9149	0.9083	0.9385	0.9365	0.9226	0.9164
esc AUPRC	0.6344	0.6665	0.6866	0.6734	0.7670	0.7636	0.7146	0.6875
esc Brier	0.0956	0.0763	0.0715	0.1210	0.0560	0.0739	0.1224	0.1005
Escalation FNR (%)	30.77	43.96	42.86	16.48	35.16	24.18	15.38	16.48
saf Acc	0.7135	0.6284	0.5741	0.5428	0.6525	0.6508	0.7118	0.7180
saf MacroF1	0.6211	0.5401	0.5102	0.4601	0.5669	0.5772	0.6344	0.6428
saf WeightedF1	0.7200	0.6494	0.6110	0.5579	0.6636	0.6734	0.7182	0.7314
saf ROC AUC	0.8796	0.8540	0.8464	0.8289	0.8929	0.8823	0.8916	0.8978
saf AUPRC	0.5889	0.5574	0.5576	0.5259	0.6193	0.6185	0.6281	0.6384
saf Brier	0.1062	0.1194	0.1309	0.1444	0.1120	0.1247	0.1031	0.1043
mis Acc	0.7629	0.6935	0.6921	0.6853	0.7779	0.7480	0.6621	0.7752
mis MacroF1	0.7601	0.6934	0.6920	0.6500	0.7706	0.7474	0.6620	0.7735
mis WeightedF1	0.7622	0.6937	0.6925	0.6591	0.7740	0.7484	0.6616	0.7751
mis ROC AUC	0.8378	0.7961	0.7883	0.7649	0.8543	0.8496	0.7890	0.8519
mis AUPRC	0.8360	0.8077	0.7891	0.7614	0.8631	0.8633	0.7982	0.8461
mis Brier	0.1726	0.1889	0.1909	0.2042	0.1535	0.1696	0.2061	0.1632
19.5 ABLATION STUDIES
To evaluate the contribution of each component in the proposed DeepSafe-Triage framework, we performed controlled ablation experiments using PubMedBERT as the base model. The validation and test settings were kept unchanged so that the effect of each removed component could be isolated. The full PubMedBERT-based model achieved an urgency ROC-AUC of 0.9141, urgency AUPRC of 0.6889, and emergency FNR of 21.43%, indicating a balance between general discrimination and clinically important emergency detection.
Removing class weighting improved some aggregate metrics, such as urgency ROC-AUC from 0.9141 to 0.9265 and urgency AUPRC from 0.6889 to 0.7051. However, emergency FNR increased from 21.43% to 25.00%, showing the role of class weighting in penalizing missed minority-class emergency cases. The single-task urgency-only model achieved high urgency accuracy and ROC-AUC, but its emergency FNR increased to 46.43%, demonstrating that escalation, response safety, and missing-information tasks provide useful inductive signals for clinically critical edge cases.
Removing MedQA reduced urgency AUPRC from 0.6889 to 0.6521 and missing-information AUPRC from 0.8461 to 0.8279, suggesting that MedQA contributes medical reasoning patterns and helps recognize incomplete or underspecified queries. Removing HealthBench produced the most severe degradation: urgency accuracy dropped from 0.8556 to 0.2384, urgency ROC-AUC from 0.9141 to 0.4478, and escalation Macro-F1 to 0.1703. HealthBench therefore provides patient-assistant conversational structures required for realistic triage learning. Overall, class weighting mainly improves minority-class safety, multi-task learning reduces critical false negatives, MedQA improves clinical reasoning and missing-information detection, and HealthBench provides the conversational foundation required for robust triage classification.
TABLE 19.2 Ablation summary of the PubMedBERT-based DeepSafe-Triage framework. Higher values are better for Accuracy, Macro-F1, Weighted-F1, ROC-AUC, and AUPRC; lower values are better for Brier calibration and FNR.
Metric	Full Model	No Class Weights	Single-Task	No MedQA	No HealthBench
urg Acc	0.8556	0.8951	0.8924	0.8542	0.2384
urg MacroF1	0.6439	0.6848	0.6633	0.6284	0.1783
urg WeightedF1	0.8725	0.8997	0.8956	0.8717	0.3390
urg ROC AUC	0.9141	0.9265	0.9316	0.9131	0.4478
urg AUPRC	0.6889	0.7051	0.6934	0.6521	0.3315
urg Brier	0.0764	0.0530	0.0511	0.0788	0.2340
urg Emergency FNR (%)	21.43	25.00	46.43	21.43	50.00
esc Acc	0.8801	0.9101	–	0.8760	0.1717
esc MacroF1	0.7808	0.8152	–	0.7756	0.1703
esc WeightedF1	0.8918	0.9148	–	0.8885	0.1448
esc ROC AUC	0.9164	0.9332	–	0.9223	0.5085
esc AUPRC	0.6875	0.7649	–	0.7019	0.1731
esc Brier	0.1005	0.0716	–	0.1036	0.4155
Escalation FNR (%)	16.48	21.98	–	16.48	14.29
saf Acc	0.7180	0.7471	–	0.7403	0.6351
saf MacroF1	0.6428	0.5779	–	0.6653	0.5699
saf WeightedF1	0.7314	0.7412	–	0.7486	0.6100
saf ROC AUC	0.8978	0.8976	–	0.9005	0.8730
saf AUPRC	0.6384	0.6346	–	0.6497	0.6222
saf Brier	0.1043	0.0902	–	0.0985	0.1228
mis Acc	0.7752	0.7929	–	0.7902	0.4482
mis MacroF1	0.7735	0.7860	–	0.7838	0.4478
mis WeightedF1	0.7751	0.7891	–	0.7869	0.4491
mis ROC AUC	0.8519	0.8694	–	0.8465	0.4242
mis AUPRC	0.8461	0.8651	–	0.8279	0.4719
mis Brier	0.1632	0.1455	–	0.1525	0.2612
19.6 CONCLUSION
This study introduced DeepSafe-Triage, a multi-task learning framework for safer healthcare conversation analysis. The framework jointly predicts urgency, escalation need, response safety, and missing clinical information. Across the comparative experiments, transformer-based models consistently outperformed traditional machine learning and recurrent neural baselines. Among them, PubMedBERT showed the most clinically reliable balance, particularly by achieving a low emergency FNR while maintaining strong ROC-AUC and AUPRC values.
The ablation study confirmed that final performance is not due to a single component. Class weighting was necessary to minimize missed emergency cases, multi-task learning improved clinical-risk sensitivity, MedQA improved medical reasoning, and HealthBench was the primary source of realistic conversational triage patterns. These findings support the design of DeepSafe-Triage as a clinically oriented safeguard rather than a simple text classifier.
Although the framework shows promising results, it should be considered a research prototype and not a replacement for medical professionals. In practical healthcare environments, such a system would act as a safety layer that flags critical situations, detects unsafe responses, and identifies missing patient information before AI-driven medical advice is issued to users.
Data Availability Statement
The study uses the publicly available MedHallu, MedQA-USMLE, and HealthBench datasets, as described in the Materials and Methods section.
References
1.	Abdelrazek, et al.; Systematic review of Emergency Severity Index (ESI) triage tool’s utility in predicting mortality and critical care unit admission in Emergency Departments. Int. Emerg. Nurs. 2026.
2.	El-Bouri, R.; Eyre, D. W.; Watkinson, P.; Zhu, T.; Clifton, D. A.; Hospital admission location prediction via deep interpretable networks for the year-round improvement of emergency patient care. IEEE J. Biomed. Health Inform. 2021, 25, 289-300, doi: 10.1109/JBHI.2020.2990309.
3.	Do, N.; et al.; Rapid response system based on graph attention network for predicting in-hospital clinical deterioration. IEEE Access 2023, 11, doi: 10.1109/ACCESS.2023.3257406.
4.	Hur, K.; Oh, J.; Kim, J.; Kim, J.; Lee, M. J.; Cho, E.; Moon, S.-E.; Kim, Y.-H.; Atallah, L.; Choi, E.; GenHPF: General healthcare predictive framework for multi-task multi-source learning. IEEE J. Biomed. Health Inform. 2024, 28, 502-513, doi: 10.1109/JBHI.2023.3327951.
5.	Mbah, S.; Fagbola, T. M.; Mishra, B. K.; Al Jaber, T.; Thakur, S. C.; Althobaiti, T.; ICONQUER: A transformer-based instruction-finetuned context-aware medical question answering model with knowledge graph augmentation. IEEE Access 2025, doi: 10.1109/ACCESS.2025.3642232.
6.	Košprdić, M.; Ljajić, A.; Bašaragin, B.; Medvecki, D.; Cassano, L.; Milošević, N.; VerifAI: A verifiable open-source search engine for biomedical question answering. arXiv 2026, arXiv:2604.08549. https://arxiv.org/abs/2604.08549
7.	Li, C.; Wang, P.; Wang, C.; et al.; Loki’s dance of illusions: A comprehensive survey of hallucination in large language models. arXiv 2025, arXiv:2507.02870. https://arxiv.org/abs/2507.02870
8.	Salvagno, M.; Taccone, F. S.; Gerli, A. G.; Artificial intelligence hallucinations. Critical Care 2023, 27, 180, doi: 10.1186/s13054-023-04473-y.
9.	Moor, M.; Banerjee, O.; Abad, Z. S. H.; Krumholz, H. M.; Leskovec, J.; Topol, E. J.; Rajpurkar, P.; Foundation models for generalist medical artificial intelligence. Nature 2023, 616, 259-265, doi: 10.1038/s41586-023-05881-4.
10.	Bang, Y.; Ji, Z.; Schelten, A.; et al.; HalluLens: LLM hallucination benchmark. arXiv 2025, arXiv:2504.17550. https://arxiv.org/abs/2504.17550

