export interface EmergencyReport {
  id: string;
  imageUri: string;
  timestamp: Date;
  location?: {
    latitude: number;
    longitude: number;
  };
  aiAnalysis?: string;
  status: 'pending' | 'analyzing' | 'completed';
}

export interface HowItWorksStep {
  number: number;
  title: string;
  description: string;
}