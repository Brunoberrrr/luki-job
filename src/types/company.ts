export type WorkModality = "Remoto" | "Híbrido" | "Presencial" | "Cualquiera";

export interface UserProfile {
  targetRole: string;
  skills: string;
  experienceLevel: string;
  preferredModality: WorkModality;
  location: string;
}

export interface CompanyRecommendation {
  name: string;
  industry: string;
  roleTitle: string;
  modality: string;
  location: string;
  careersUrl: string;
  matchScore: number;
  matchReason: string;
  keySkills: string[];
}
