export enum View {
  DASHBOARD = 'DASHBOARD',
  DOCTOR = 'DOCTOR',
  GUIDE = 'GUIDE',
  LAND = 'LAND',
}

export interface DiseaseAnalysis {
  id: string; // Unique ID for database
  timestamp: number;
  isPlant: boolean;
  plantName: string;
  diagnosis: string;
  confidence: number; // 0-100
  description: string;
  severity: 'Low' | 'Medium' | 'High';
  interventionPlan: { day: string; action: string }[];
  treatment: string[];
  prevention: string[];
}

export interface ChatMessage {
  role: 'user' | 'model';
  text: string;
  isLoading?: boolean;
}

export interface LandAnalysisResult {
  id: string;
  timestamp: number;
  suitabilityScore: number;
  suitableCrops: string[];
  soilImprovements: string[];
  waterAnalysis: string;
  rotationRecommendation: string[];
  summary: string;
  // Context data for history
  soilType?: string;
  location?: string;
}

export interface WeatherData {
  temp: number;
  condition: string;
  humidity: number;
  wind: number;
}

export interface FarmCrop {
  id: string;
  name: string; // e.g., "Finger Millet"
  variety: string; // e.g., "Indaf-5"
  area: number; // in acres
  sownDate: string;
  status: 'Healthy' | 'At Risk' | 'Ready to Harvest';
}

export interface MarketPrice {
  crop: string;
  price: number; // in INR per quintal
  trend: 'up' | 'down' | 'stable';
  change: number;
}

export interface YieldEstimate {
  crop: string;
  estimatedYield: string; // e.g. "12-15 Quintals"
  estimatedIncome: string; // e.g. "₹45,000 - ₹50,000"
  cultivationCost: string;
  profitMargin: string;
  tips: string[];
}

export interface GovtScheme {
  name: string;
  benefits: string;
  eligibility: string;
}

export interface NavigationContext {
  initialQuery?: string;
}