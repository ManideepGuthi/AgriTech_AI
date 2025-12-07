import React, { useState, useEffect } from 'react';
import { MapPin, FlaskConical, Ruler, Loader2, Check, AlertTriangle, History, Droplets, RotateCw } from 'lucide-react';
import { analyzeLand } from '../services/geminiService';
import { LandAnalysisResult } from '../types';
import { getLandHistory, saveLandResult } from '../services/storageService';

const LandAnalysis: React.FC = () => {
  const [formData, setFormData] = useState({
    soilType: 'Red Soil', // Default friendly for millets
    ph: '6.5',
    location: '',
    size: '1 acre',
    waterSource: 'Rainfed'
  });
  const [result, setResult] = useState<LandAnalysisResult | null>(null);
  const [loading, setLoading] = useState(false);
  const [history, setHistory] = useState<LandAnalysisResult[]>([]);

  useEffect(() => {
    setHistory(getLandHistory());
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const analysis = await analyzeLand(
        formData.soilType, 
        formData.ph, 
        formData.location, 
        formData.size,
        formData.waterSource
      );
      
      // Add context to result before saving
      const fullResult = { 
        ...analysis, 
        soilType: formData.soilType,
        location: formData.location 
      };
      
      setResult(fullResult);
      saveLandResult(fullResult);
      setHistory(getLandHistory());
    } catch (error) {
      console.error(error);
      alert("Failed to analyze land data.");
    } finally {
      setLoading(false);
    }
  };

  const loadFromHistory = (item: LandAnalysisResult) => {
    setResult(item);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="grid md:grid-cols-12 gap-6 pb-20 md:pb-0">
      {/* Form Section */}
      <div className="md:col-span-5 lg:col-span-4 space-y-6">
        <div className="bg-white p-6 rounded-2xl border border-stone-100 shadow-sm">
          <h2 className="text-xl font-bold text-stone-800 mb-4">Millet Land Check</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-bold text-stone-700 mb-1">Soil Type</label>
              <div className="relative">
                <FlaskConical className="absolute left-3 top-3.5 text-stone-400" size={18} />
                <select 
                  name="soilType" 
                  value={formData.soilType} 
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-3 border border-stone-200 rounded-xl focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none appearance-none bg-white transition-all"
                >
                  <option>Red Soil (Ideal for Ragi)</option>
                  <option>Black Soil (Cotton Soil)</option>
                  <option>Sandy Loam (Bajra)</option>
                  <option>Clay</option>
                  <option>Alluvial</option>
                  <option>Laterite</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-bold text-stone-700 mb-1">pH Level</label>
                <div className="relative">
                   <input 
                    type="number" 
                    step="0.1"
                    name="ph"
                    value={formData.ph}
                    onChange={handleChange}
                    className="w-full pl-4 pr-4 py-3 border border-stone-200 rounded-xl focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none transition-all"
                    placeholder="e.g. 6.5"
                  />
                </div>
              </div>
               <div>
                <label className="block text-sm font-bold text-stone-700 mb-1">Size</label>
                <div className="relative">
                  <Ruler className="absolute left-3 top-3.5 text-stone-400" size={18} />
                  <input 
                    type="text"
                    name="size"
                    value={formData.size}
                    onChange={handleChange}
                    className="w-full pl-10 pr-4 py-3 border border-stone-200 rounded-xl focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none transition-all"
                    placeholder="e.g. 5 acres"
                  />
                </div>
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-stone-700 mb-1">Water Source</label>
              <div className="relative">
                <Droplets className="absolute left-3 top-3.5 text-stone-400" size={18} />
                <select 
                  name="waterSource" 
                  value={formData.waterSource} 
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-3 border border-stone-200 rounded-xl focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none appearance-none bg-white transition-all"
                >
                  <option>Rainfed (Monsoon)</option>
                  <option>Borewell / Tube Well</option>
                  <option>Canal Irrigation</option>
                  <option>Drip Irrigation</option>
                  <option>River / Stream</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-stone-700 mb-1">Location</label>
              <div className="relative">
                <MapPin className="absolute left-3 top-3.5 text-stone-400" size={18} />
                <input 
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleChange}
                  className="w-full pl-10 pr-4 py-3 border border-stone-200 rounded-xl focus:ring-2 focus:ring-green-500/20 focus:border-green-500 outline-none transition-all"
                  placeholder="Village, District"
                  required
                />
              </div>
            </div>

            <button 
              type="submit"
              disabled={loading}
              className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-4 rounded-xl transition-all shadow-lg shadow-green-200 mt-2 flex justify-center items-center gap-2"
            >
              {loading ? <Loader2 className="animate-spin" /> : 'Analyze Potential'}
            </button>
          </form>
        </div>

        {/* Previous Reports List */}
        <div className="bg-white p-4 rounded-2xl border border-stone-100 shadow-sm">
           <h3 className="font-bold text-stone-700 mb-3 flex items-center gap-2 text-sm">
             <History size={16} /> Previous Reports
           </h3>
           <div className="space-y-2 max-h-48 overflow-y-auto pr-2 custom-scrollbar">
             {history.length === 0 ? (
                <p className="text-xs text-stone-400 text-center py-4">No reports saved.</p>
             ) : (
                history.map(item => (
                  <button 
                    key={item.id}
                    onClick={() => loadFromHistory(item)}
                    className="w-full text-left p-3 hover:bg-stone-50 rounded-xl text-xs border border-transparent hover:border-stone-200 transition-all"
                  >
                     <div className="flex justify-between font-bold text-stone-800 text-sm">
                        <span>{item.location || 'Unknown Loc'}</span>
                        <span className={item.suitabilityScore > 70 ? 'text-green-600' : 'text-orange-600'}>
                          {item.suitabilityScore}/100
                        </span>
                     </div>
                     <div className="text-stone-400 mt-1 flex justify-between">
                       <span>{new Date(item.timestamp).toLocaleDateString()}</span>
                       <span>{item.soilType}</span>
                     </div>
                  </button>
                ))
             )}
           </div>
        </div>
      </div>

      {/* Results Section */}
      <div className="md:col-span-7 lg:col-span-8 space-y-6">
        {!result && !loading && (
          <div className="h-full flex flex-col items-center justify-center text-stone-400 p-8 border-2 border-dashed border-stone-200 rounded-2xl min-h-[400px] bg-stone-50/50">
            <div className="bg-white p-6 rounded-full shadow-sm mb-4">
               <MapPin size={40} className="text-green-200" />
            </div>
            <p className="font-medium text-stone-500">Enter your land details to get a customized Millet cultivation plan.</p>
            <p className="text-xs text-stone-400 mt-2 max-w-sm text-center">AI will analyze soil, water, and location to suggest the best millet varieties (Ragi, Bajra, Jowar) for you.</p>
          </div>
        )}

        {result && (
          <div className="bg-white p-6 rounded-2xl border border-stone-100 shadow-sm animate-fade-in space-y-8">
            <div className="flex flex-wrap items-center justify-between border-b border-stone-100 pb-6 gap-4">
               <div>
                  <h3 className="font-bold text-stone-800 text-2xl">Suitability Report</h3>
                  <p className="text-sm text-stone-500 font-medium mt-1 flex items-center gap-2">
                    <MapPin size={14} /> {result.location} • {result.soilType}
                  </p>
               </div>
               <div className={`px-6 py-3 rounded-2xl text-xl font-bold shadow-sm border ${
                 result.suitabilityScore > 75 ? 'bg-green-50 text-green-700 border-green-100' : 
                 result.suitabilityScore > 50 ? 'bg-yellow-50 text-yellow-700 border-yellow-100' : 'bg-red-50 text-red-700 border-red-100'
               }`}>
                 Score: {result.suitabilityScore}/100
               </div>
            </div>

            <div className="bg-stone-50 p-5 rounded-xl border border-stone-100 text-stone-700 leading-relaxed font-medium">
                {result.summary}
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {/* Crops */}
              <div>
                <h4 className="font-bold text-stone-800 mb-4 flex items-center gap-2">
                  <Check size={18} className="text-green-600" /> Recommended Millets
                </h4>
                <div className="flex flex-wrap gap-2">
                  {result.suitableCrops.map((crop, i) => (
                    <span key={i} className="bg-green-50 border border-green-100 text-green-800 px-3 py-1.5 rounded-lg text-sm font-bold shadow-sm">
                      {crop}
                    </span>
                  ))}
                </div>
              </div>
              
              {/* Rotation */}
              <div>
                 <h4 className="font-bold text-stone-800 mb-4 flex items-center gap-2">
                   <RotateCw size={18} className="text-blue-600" /> Crop Rotation Plan
                 </h4>
                 <div className="flex items-center gap-2 text-sm text-stone-600 bg-blue-50 p-3 rounded-xl border border-blue-100">
                    {result.rotationRecommendation && result.rotationRecommendation.length > 0 ? (
                       result.rotationRecommendation.join(" ➔ ")
                    ) : "No rotation plan available"}
                 </div>
              </div>
            </div>
            
            <div className="grid md:grid-cols-2 gap-6">
              {/* Improvements */}
              <div className="bg-yellow-50 p-5 rounded-xl border border-yellow-100">
                 <h4 className="font-bold text-yellow-800 mb-3 flex items-center gap-2">
                   <AlertTriangle size={18} /> Soil Improvements
                 </h4>
                 <ul className="space-y-2">
                   {result.soilImprovements.map((imp, i) => (
                     <li key={i} className="flex items-start gap-2 text-sm text-yellow-900">
                        <span className="mt-1.5 w-1.5 h-1.5 bg-yellow-400 rounded-full shrink-0"></span>
                        {imp}
                     </li>
                   ))}
                 </ul>
              </div>

              {/* Water */}
              <div className="bg-blue-50 p-5 rounded-xl border border-blue-100">
                 <h4 className="font-bold text-blue-800 mb-3 flex items-center gap-2">
                   <Droplets size={18} /> Water Analysis
                 </h4>
                 <p className="text-sm text-blue-900 leading-relaxed">
                   {result.waterAnalysis}
                 </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default LandAnalysis;