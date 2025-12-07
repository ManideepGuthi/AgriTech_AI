import { DiseaseAnalysis, FarmCrop, LandAnalysisResult } from "../types";

const KEYS = {
  CROPS: 'agrivision_crops',
  SCANS: 'agrivision_scans',
  LAND_REPORTS: 'agrivision_land_reports'
};

// --- Crops Database Operations ---

export const getCrops = (): FarmCrop[] => {
  const data = localStorage.getItem(KEYS.CROPS);
  if (!data) {
    // Return default millet data if empty
    const defaults: FarmCrop[] = [
      { id: '1', name: 'Pearl Millet (Bajra)', variety: 'Hybrid HHB 67', area: 2.5, sownDate: '2023-06-15', status: 'Healthy' },
      { id: '2', name: 'Finger Millet (Ragi)', variety: 'GPU 28', area: 1.0, sownDate: '2023-07-01', status: 'At Risk' },
    ];
    localStorage.setItem(KEYS.CROPS, JSON.stringify(defaults));
    return defaults;
  }
  return JSON.parse(data);
};

export const addCrop = (crop: Omit<FarmCrop, 'id'>) => {
  const crops = getCrops();
  const newCrop = { ...crop, id: Date.now().toString() };
  crops.push(newCrop);
  localStorage.setItem(KEYS.CROPS, JSON.stringify(crops));
  return newCrop;
};

export const deleteCrop = (id: string) => {
  const crops = getCrops().filter(c => c.id !== id);
  localStorage.setItem(KEYS.CROPS, JSON.stringify(crops));
};

// --- Disease Scans History ---

export const getScanHistory = (): DiseaseAnalysis[] => {
  const data = localStorage.getItem(KEYS.SCANS);
  return data ? JSON.parse(data) : [];
};

export const saveScanResult = (analysis: DiseaseAnalysis) => {
  const history = getScanHistory();
  // Add to beginning
  history.unshift(analysis);
  // Keep last 20
  if (history.length > 20) history.pop();
  localStorage.setItem(KEYS.SCANS, JSON.stringify(history));
};

// --- Land Analysis History ---

export const getLandHistory = (): LandAnalysisResult[] => {
  const data = localStorage.getItem(KEYS.LAND_REPORTS);
  return data ? JSON.parse(data) : [];
};

export const saveLandResult = (result: LandAnalysisResult) => {
  const history = getLandHistory();
  history.unshift(result);
  if (history.length > 20) history.pop();
  localStorage.setItem(KEYS.LAND_REPORTS, JSON.stringify(history));
};