/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type SeverityType = "healthy" | "alert" | "emergency";

export interface PetProfile {
  name: string;
  species: "dog" | "cat" | "rabbit" | "bird" | "other";
  breed: string;
  age: string; // e.g. "3 years", "6 months"
}

export interface Symptom {
  id: string;
  label: string;
  level: SeverityType;
  category: "vocalization" | "body_language" | "elimination" | "eating_drinking" | "lethargy" | "other";
  description: string;
  species: ("dog" | "cat" | "rabbit" | "bird" | "other" | "all")[];
}

export interface TranslationResult {
  severity: SeverityType;
  severityLabel: string;
  interpretation: string;
  needs: string;
  tips: string[];
  vetReport: string;
  mindState: string;
}

export interface SavedAnalysis {
  id: string;
  timestamp: string;
  pet: PetProfile;
  symptoms: Symptom[];
  customDescription: string;
  result: TranslationResult;
}
