# AI-Assisted Emergency Triage Co-Pilot

An AI-assisted clinical decision-support prototype designed to help emergency department staff prioritize incoming patients under time pressure and incomplete information. The system provides an explainable triage recommendation while keeping the final decision with a licensed clinician.

> **Disclaimer:** This is a prototype for demonstration and research purposes only. It is not intended for clinical diagnosis, treatment, or autonomous medical decision-making.

---

## Overview

Emergency departments handle patients with widely varying symptoms, severity levels, medical histories, and data availability. Traditional triage can become challenging when patient presentations are ambiguous, information is incomplete, or patient volume suddenly increases.

The **AI-Assisted Emergency Triage Co-Pilot** addresses these challenges by combining patient vitals, symptoms, medical history, observed clinical cues, and simulated EHR information to generate an **age-aware risk assessment and triage recommendation**.

The system is designed around a **safety-first principle**:

- Uncertainty should favor escalation rather than downgrading.
- Pediatric, adult, and geriatric patients require different risk considerations.
- Recommendations must remain explainable and reviewable.
- Clinicians retain the ability to override any recommendation.
- Patients already waiting should be continuously monitored for deterioration.
- Every recommendation and override should be recorded in an audit trail.

---

## Key Features

### 1. Age-Aware Risk Assessment

The system accounts for differences between:

- Pediatric patients
- Adult patients
- Geriatric patients

Vitals and symptoms are interpreted according to the patient's age group rather than applying a single adult-calibrated scoring model.

### 2. Multi-Source Patient Data

The prototype combines:

- Vital signs
- Patient-reported symptoms
- Medical history
- Observed clinical cues
- Simulated EHR information

The system is also designed to function when historical information is unavailable, such as for first-time patients.

### 3. NLP-Based Symptom Extraction

Free-text patient complaints can be processed using **Hugging Face Transformers** to extract relevant symptoms and clinical cues that can contribute to the risk assessment.

### 4. Uncertainty-Aware Triage

The system does not provide a recommendation without an indication of confidence or uncertainty.

When information is incomplete or the model is uncertain, the system follows a **safety-first escalation strategy** rather than assuming that the patient is low risk.

### 5. Dynamic Queue Prioritization

Patients are dynamically ranked according to their current risk.

The queue can be updated when:

- New patients arrive
- Patient vitals worsen
- Waiting time exceeds a safe threshold
- New clinical information becomes available

### 6. Patient Deterioration Monitoring

Patients already in the waiting queue are periodically reassessed.

A patient can be flagged for reassessment when:

- Waiting time exceeds the allowed threshold
- Vital signs deteriorate
- Risk level increases
- New symptoms are recorded

### 7. Surge Mode

The prototype simulates emergency department pressure using a **3× patient-volume surge**.

This demonstrates how the triage queue behaves when the number of incoming patients increases significantly.

### 8. Clinician Override

The system is designed as a **decision-support tool rather than an autonomous decision-maker**.

A clinician can:

- Accept the recommendation
- Override the recommendation
- Provide an override reason

All overrides are recorded for later review.

### 9. Audit Trail

The prototype records important decision information including:

- Patient identifier
- Input information
- Recommended priority
- Confidence/uncertainty
- Clinician decision
- Override reason
- Timestamp

---

## Prototype Scenarios

The prototype demonstrates triage behavior using **20+ simulated patient records**.

The dataset includes:

| Scenario | Description |
|---|---|
| Pediatric | Age-specific interpretation of symptoms and vitals |
| Adult | Standard emergency presentations |
| Geriatric | Age-aware risk assessment for older patients |
| Ambiguous | Symptoms that do not map cleanly to severity levels |
| First-Time Patient | Patient with no previous hospital history |
| Deteriorating Patient | Patient whose vitals worsen while waiting |
| Surge | Emergency department operating at 3× normal volume |

---

## Technology Stack

### Core

- **Python** — application and risk-assessment logic
- **Pandas** — patient data processing and management
- **NumPy** — numerical calculations

### Machine Learning

- **Scikit-learn** — risk scoring, preprocessing, and confidence estimation
- **Hugging Face Transformers** — NLP-based symptom and clinical-text processing

### Dashboard

- **Streamlit** — interactive triage dashboard
- **Plotly** — patient risk, queue, and vital-sign visualizations

### Data

- **SQLite** — simulated patient/EHR storage

---

## System Workflow

```text
Patient Arrival
      |
      v
Patient Information Collection
      |
      +----------------------+
      |                      |
      v                      v
Vitals & Symptoms       EHR / History
      |                      |
      +----------+-----------+
                 |
                 v
       NLP Symptom Extraction
                 |
                 v
        Age-Aware Risk Engine
                 |
                 v
       Risk + Uncertainty Score
                 |
        +--------+--------+
        |                 |
   High Confidence     Uncertain
        |                 |
        v                 v
 Recommended        Escalation /
 Priority           Reassessment
        |                 |
        +--------+--------+
                 |
                 v
        Dynamic Queue Ranking
                 |
                 v
       Clinician Review
          /          \
       Accept       Override
          \          /
           v        v
          Audit Log
