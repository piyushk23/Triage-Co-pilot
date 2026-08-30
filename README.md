# PatientTriage.ai

### AI-Assisted Emergency Department Triage Co-Pilot

**PROJECT README • ACCENTURE INNOVATION CHALLENGE 2026 • TEAM DREAMERS**

## Overview

PatientTriage.ai is a prototype clinical decision-support dashboard for emergency department (ED) triage nurses and charge staff. It maintains a continuously re-prioritized, acuity-sorted patient queue and layers AI-generated confidence scores, early-deterioration alerts, and workload/surge indicators on top of standard Emergency Severity Index (ESI) triage, so that the sickest and fastest-declining patients are never buried in a crowded waiting room.

This document summarizes the working prototype captured in the attached dashboard screenshot and describes the problem it addresses, its core features, and the team behind it.

## Problem Statement

Emergency departments routinely triage patients once at intake and then re-check them only intermittently, which means a patient's condition can silently worsen while they wait. This risk compounds sharply during surge events — mass-casualty incidents, seasonal outbreaks, or sudden spikes in walk-ins — when the ratio of patients to triage nurses climbs and confidence in fast, first-pass assessments (often made with limited history for unfamiliar patients) drops.

Manual whiteboards and static EHR queues aren't built to continuously resurface the patients who are deteriorating in real time.

## The Solution

PatientTriage.ai acts as a co-pilot layered on top of the ED's existing triage workflow rather than a replacement for clinical judgment.

It keeps the live queue sorted by acuity, re-triages every 30 seconds, and proactively surfaces two categories of risk:

* Patients who are objectively high-acuity (ESI 1–2)
* Patients whose vitals or reported symptoms indicate they are deteriorating while still sitting in the waiting room

During a simulated surge, the system:

* Increases arrival volume
* Automatically flags any ESI-3-or-higher patient for mandatory MD sign-off
* Opens a fast-track lane for low-acuity (ESI 4–5) patients
* Lowers its own displayed AI confidence on newly-arrived “zero-history” patients to make the nurse aware that the score is based on limited data

## Prototype Walkthrough

**Live queue view — Riverside Memorial, ED 3E, with surge mode active.**

> **Fig. 1 — Live triage queue dashboard, surge mode ON, 34 patients in queue.**

## Key Features

### 1. Live, continuously re-triaged queue

* Full patient queue sorted by acuity and automatically re-triaged every 30 seconds.
* Top-level counters for ESI 1–2 patients, patients actively deteriorating, and patients past the over-wait threshold, always visible in the header.
* Quick filters: All, ESI 1–2, Deteriorating, Pediatric, Geriatric, and Zero-history, each with a live count.

### 2. ESI-calibrated acuity scoring

* Each patient carries a numeric ESI level (1 = Immediate through 5), shown as a colored badge (e.g. red “1 – IMMEDIATE”, orange “2 – EMERGENT”).
* Core vitals — heart rate, blood pressure, SpO₂, temperature, and self-reported pain score — are shown inline for every patient so the acuity badge is never the only signal a nurse sees.

### 3. Deterioration detection

* A dedicated **“Deteriorating in Waiting Room”** section pins patients whose condition is trending worse above the general queue, independent of how long they've been waiting.
* Per-patient status tags such as **“ESCALATED,” “WATCH,”** and **“DETERIORATING”** make the reason for elevated priority explicit at a glance.

### 4. AI confidence scoring

* Every patient card shows an **“AI Confidence”** meter and percentage alongside the suggested acuity, so staff can see how much to trust a given score rather than treating it as a black box.
* Confidence is automatically lowered for surge-intake patients with no prior chart history, visually flagging where the AI is working with less information.

### 5. Surge protocol simulation

* A one-click **“Surge mode”** toggle simulates a 3× arrival spike (e.g. +10 patients) to stress-test how the queue and staff would cope with a mass-casualty or outbreak scenario.
* While active, the system automatically flags all ESI-3-and-above patients for mandatory MD sign-off and opens a fast-track lane for ESI 4–5 patients to keep low-acuity cases moving.
* New surge arrivals are tagged **“ZERO-HISTORY”** so staff can quickly distinguish freshly-simulated patients from the existing queue.

### 6. Oversight and accountability

* A charge dashboard gives supervisors a rolled-up operational view (e.g. outstanding sign-offs) with a live badge count.
* An audit log tracks triage actions and overrides for compliance and quality review.
* The interface records who is signed in and on shift (triage nurse identity and shift window) for accountability on every decision made in the queue.

## Design Principles

* **Augment, don't replace:** AI confidence scores and deterioration flags are recommendations layered on top of standard ESI triage — final clinical decisions stay with the nurse and MD.
* **Transparency over automation:** Every AI suggestion is shown with a visible confidence score, and that confidence is explicitly reduced when the underlying data is thin (e.g. zero-history surge patients).
* **Built for the worst day, not just the average day:** The surge-mode simulation exists specifically to validate that the workflow still holds up when arrival volume triples and staff time per patient shrinks.
* **Traceable decisions:** Sign-off requirements and an audit log keep escalations and overrides reviewable after the fact.

> **Note:** this README describes functionality as demonstrated in the attached prototype screenshot. Backend architecture, model details, and data sources were not part of the supplied materials and are intentionally not specified here — they should be filled in as the underlying system is built out.

## Team — Dreamers

**Accenture Innovation Challenge 2026**

| Name          | Role        | College    | Stream     | Graduation Year |
| ------------- | ----------- | ---------- | ---------- | --------------: |
| Piyush Kumar  | Team Leader | IIT Kanpur | Civil      |            2027 |
| Ashish Porwal | Member      | IIT Kanpur | Civil      |            2027 |
| Rahul Meena   | Member      | IIT Kanpur | Electrical |            2027 |

---

**PatientTriage.ai — v2.1, ESI-calibrated · Prototype README · Team Dreamers, IIT Kanpur**
