export interface PlantCareGuide {
  watering: string;
  light: string;
  humidity: string;
  soilType: string;
  difficulty: string; // e.g. Easy, Medium, Hard
  safety: string; // e.g. Toxic to Cats/Dogs, Non-Toxic
}

export interface PestIssue {
  pestName: string;
  symptoms: string;
  remedy: string;
  chemicalRemedy: string;
}

export interface PlantData {
  name: string;
  scientificName: string;
  family: string;
  description: string;
  careGuide: PlantCareGuide;
  pestsAndIssues: PestIssue[];
}

export interface RemediationSteps {
  immediateActions: string[];
  organicRemedies: string[];
  chemicalRemedies: string[];
  prevention: string[];
}

export interface DiagnosisData {
  possibleIssue: string;
  confidence: string;
  explanation: string;
  symptomsObserved: string[];
  remediationSteps: RemediationSteps;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  timestamp: string;
}

export interface PlantHistoryItem {
  id: string;
  name: string;
  scientificName: string;
  timestamp: string;
  data: PlantData;
}

export interface DiagnosisHistoryItem {
  id: string;
  issueName: string;
  timestamp: string;
  data: DiagnosisData;
}
