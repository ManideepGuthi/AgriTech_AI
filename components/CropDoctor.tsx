import React, { useState, useRef, useEffect } from 'react';
import { Upload, Camera, AlertCircle, CheckCircle, XCircle, Loader2, Clock, History, Calendar, Thermometer, MessageCircle } from 'lucide-react';
import { analyzeCropImage } from '../services/geminiService';
import { DiseaseAnalysis, View } from '../types';
import { getScanHistory, saveScanResult } from '../services/storageService';

interface CropDoctorProps {
  onNavigate?: (view: View, data?: any) => void;
}

const CropDoctor: React.FC<CropDoctorProps> = ({ onNavigate }) => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<DiseaseAnalysis | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [history, setHistory] = useState<DiseaseAnalysis[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadHistory();
  }, []);

  const loadHistory = () => {
    setHistory(getScanHistory());
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError("Image size too large. Please upload an image under 5MB.");
        return;
      }
      
      const reader = new FileReader();
      reader.onloadend = () => {
        setSelectedImage(reader.result as string);
        setResult(null);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAnalyze = async () => {
    if (!selectedImage) return;

    setIsAnalyzing(true);
    setError(null);

    try {
      const analysis = await analyzeCropImage(selectedImage);
      setResult(analysis);
      saveScanResult(analysis); // Save to database
      loadHistory(); // Refresh history
    } catch (err) {
      setError("Failed to analyze image. Please try again or check your internet connection.");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const reset = () => {
    setSelectedImage(null);
    setResult(null);
    setError(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const loadFromHistory = (item: DiseaseAnalysis) => {
    setResult(item);
    setSelectedImage(null); // Clear image view if loading from history text-only for now
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAskExpert = () => {
    if (result && onNavigate) {
      onNavigate(View.GUIDE, { 
        initialQuery: `I need help with my ${result.plantName} crop which has been diagnosed with ${result.diagnosis}. The severity is ${result.severity}. How should I proceed?` 
      });
    }
  };

  return (
    <div className="grid lg:grid-cols-3 gap-6 pb-20 md:pb-0">
      <div className="lg:col-span-2 space-y-6">
        <div className="bg-white p-6 rounded-2xl border border-stone-100 shadow-sm">
          <h2 className="text-2xl font-bold text-stone-800 mb-2">Millet Crop Doctor</h2>
          <p className="text-stone-500 mb-6">Advanced AI diagnosis for diseases in Bajra, Ragi, Jowar, and more.</p>

          {!selectedImage && !result ? (
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-stone-300 rounded-2xl p-10 flex flex-col items-center justify-center cursor-pointer hover:bg-stone-50 transition-colors h-72 group"
            >
              <div className="bg-green-100 p-5 rounded-full mb-4 group-hover:scale-110 transition-transform">
                <Camera size={40} className="text-green-600" />
              </div>
              <p className="font-bold text-lg text-stone-700">Tap to Scan Crop</p>
              <p className="text-sm text-stone-400 mt-2 text-center max-w-xs">Upload a clear photo of the leaf, stem, or grain for instant diagnosis.</p>
              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileChange} 
                accept="image/*" 
                className="hidden" 
              />
            </div>
          ) : (
            <div className="space-y-4">
              {selectedImage && (
                 <div className="relative rounded-2xl overflow-hidden h-72 w-full bg-stone-900 shadow-inner">
                    <img 
                      src={selectedImage} 
                      alt="Crop preview" 
                      className="w-full h-full object-contain"
                    />
                    <button 
                      onClick={reset}
                      className="absolute top-4 right-4 bg-black/60 hover:bg-black/80 text-white p-2 rounded-full transition-colors backdrop-blur-sm"
                    >
                      <XCircle size={20} />
                    </button>
                 </div>
              )}
               
               {!result && (
                 <button
                  onClick={handleAnalyze}
                  disabled={isAnalyzing}
                  className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-4 px-6 rounded-xl shadow-lg shadow-green-200 transition-all flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                 >
                   {isAnalyzing ? (
                     <>
                       <Loader2 className="animate-spin" /> Analyzing Intelligence...
                     </>
                   ) : (
                     <>
                       <StethoscopeIcon /> Run Diagnosis
                     </>
                   )}
                 </button>
               )}
            </div>
          )}
        </div>

        {error && (
          <div className="bg-red-50 text-red-700 p-4 rounded-xl border border-red-100 flex items-start gap-3">
            <AlertCircle className="shrink-0 mt-0.5" size={20} />
            <p className="font-medium">{error}</p>
          </div>
        )}

        {result && (
          <div className="bg-white rounded-2xl border border-stone-100 shadow-sm overflow-hidden animate-fade-in relative">
             <button onClick={reset} className="absolute top-4 right-4 text-stone-400 hover:text-stone-600 bg-white/80 p-1 rounded-full z-10">
               <XCircle size={24} />
             </button>
             
             {/* Header Section */}
             <div className={`p-6 ${
                !result.isPlant ? 'bg-red-50' : 
                result.diagnosis.toLowerCase().includes('healthy') ? 'bg-gradient-to-r from-green-50 to-emerald-50' : 
                'bg-gradient-to-r from-orange-50 to-red-50'
             } border-b border-stone-100`}>
                <div className="flex items-start gap-4">
                  {result.isPlant ? (
                     result.diagnosis.toLowerCase().includes('healthy') ? (
                        <div className="bg-green-100 p-3 rounded-xl">
                           <CheckCircle className="text-green-600" size={32} />
                        </div>
                     ) : (
                        <div className="bg-orange-100 p-3 rounded-xl">
                           <AlertCircle className="text-orange-600" size={32} />
                        </div>
                     )
                  ) : (
                     <AlertCircle className="text-red-500" size={32} />
                  )}
                  
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-xs font-bold uppercase tracking-wider text-stone-500 bg-white/50 px-2 py-0.5 rounded-lg">
                        {result.isPlant ? result.plantName : "Unknown Object"}
                      </span>
                      {result.isPlant && result.severity && (
                        <span className={`text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded-lg border ${
                          result.severity === 'High' ? 'bg-red-100 text-red-700 border-red-200' :
                          result.severity === 'Medium' ? 'bg-orange-100 text-orange-700 border-orange-200' :
                          'bg-green-100 text-green-700 border-green-200'
                        }`}>
                          {result.severity} Severity
                        </span>
                      )}
                    </div>
                    <h3 className="text-2xl font-bold text-stone-900 leading-tight">
                      {result.isPlant ? result.diagnosis : "No Plant Detected"}
                    </h3>
                    {result.isPlant && (
                       <p className="text-sm text-stone-600 mt-1 opacity-80">AI Confidence: {result.confidence}%</p>
                    )}
                  </div>
                </div>
             </div>
             
             {result.isPlant && (
               <div className="p-6 space-y-8">
                  {/* Diagnosis */}
                  <div>
                    <h4 className="text-sm font-bold text-stone-400 uppercase tracking-wider mb-2 flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-stone-400"></div> Observation
                    </h4>
                    <p className="text-stone-800 text-lg leading-relaxed bg-stone-50 p-4 rounded-xl border border-stone-100">
                      {result.description}
                    </p>
                  </div>

                  {/* 7-Day Intervention Plan */}
                  <div>
                    <h4 className="text-sm font-bold text-blue-600 uppercase tracking-wider mb-3 flex items-center gap-2">
                       <Calendar size={16} /> 7-Day Recovery Plan
                    </h4>
                    <div className="grid gap-3">
                      {result.interventionPlan && result.interventionPlan.length > 0 ? (
                        result.interventionPlan.map((step, idx) => (
                          <div key={idx} className="flex items-start gap-4 p-3 bg-blue-50/50 rounded-xl border border-blue-100">
                             <div className="bg-blue-100 text-blue-700 text-xs font-bold px-2 py-1 rounded-lg shrink-0 w-16 text-center mt-0.5">
                               {step.day}
                             </div>
                             <p className="text-stone-700 text-sm font-medium">{step.action}</p>
                          </div>
                        ))
                      ) : (
                        <div className="text-stone-400 text-sm italic">No specific plan generated. Follow general treatment.</div>
                      )}
                    </div>
                  </div>

                  {/* Treatments & Prevention */}
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <h4 className="font-bold text-green-800 mb-3 flex items-center gap-2">
                         <Thermometer size={18} /> Treatment
                      </h4>
                      <ul className="space-y-2">
                        {result.treatment.map((t, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-sm text-stone-700">
                             <span className="text-green-500 mt-1">●</span>
                             <span>{t}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div>
                      <h4 className="font-bold text-indigo-800 mb-3 flex items-center gap-2">
                         <CheckCircle size={18} /> Prevention
                      </h4>
                      <ul className="space-y-2">
                        {result.prevention.map((p, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-sm text-stone-700">
                             <span className="text-indigo-500 mt-1">●</span>
                             <span>{p}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  {/* Action Button */}
                  <button 
                    onClick={handleAskExpert}
                    className="w-full bg-stone-800 text-white font-bold py-3 rounded-xl flex items-center justify-center gap-2 hover:bg-black transition-colors"
                  >
                    <MessageCircle size={20} /> Ask Expert about this Diagnosis
                  </button>
               </div>
             )}
          </div>
        )}
      </div>

      {/* History Sidebar */}
      <div className="space-y-4">
        <h3 className="font-bold text-stone-700 flex items-center gap-2">
           <History size={20} /> Past Scans
        </h3>
        <div className="bg-white rounded-2xl border border-stone-100 shadow-sm overflow-hidden max-h-[600px] overflow-y-auto">
          {history.length === 0 ? (
            <div className="p-8 text-center text-stone-400 text-sm">
               No scan history yet.
            </div>
          ) : (
            <div className="divide-y divide-stone-100">
              {history.map((item) => (
                <div 
                  key={item.id} 
                  onClick={() => loadFromHistory(item)}
                  className="p-4 hover:bg-stone-50 cursor-pointer transition-colors group"
                >
                  <div className="flex justify-between items-start mb-1">
                    <h4 className="font-bold text-sm text-stone-800 line-clamp-1 group-hover:text-green-700 transition-colors">{item.plantName}</h4>
                    <span className="text-[10px] text-stone-400 bg-stone-100 px-1.5 py-0.5 rounded-md">
                      {new Date(item.timestamp).toLocaleDateString(undefined, {month: 'short', day: 'numeric'})}
                    </span>
                  </div>
                  <div className="flex justify-between items-center">
                    <p className={`text-xs font-medium ${item.diagnosis.toLowerCase().includes('healthy') ? 'text-green-600' : 'text-orange-600'}`}>
                      {item.diagnosis}
                    </p>
                    {item.severity && (
                      <span className={`text-[10px] px-1.5 rounded-full ${
                         item.severity === 'High' ? 'bg-red-100 text-red-600' : 
                         'bg-stone-100 text-stone-500'
                      }`}>
                        {item.severity}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

const StethoscopeIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4.8 2.3A.3.3 0 0 0 5 2h14a.3.3 0 0 0 .2.3v3.4a3 3 0 0 0 3 3v8.3a3 3 0 0 0-.2.3H2a.3.3 0 0 0-.2-.3V8.7a3 3 0 0 0 3-3V2.3z"/><path d="M8 2v18"/><path d="M16 2v18"/></svg>
);

export default CropDoctor;