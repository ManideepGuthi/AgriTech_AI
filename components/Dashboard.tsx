import React, { useEffect, useState } from 'react';
import { CloudSun, Droplets, Wind, Plus, Trash2, Sprout, TrendingUp, TrendingDown, AlertTriangle, CheckCircle2, Calendar, Calculator, Megaphone, X } from 'lucide-react';
import { View, FarmCrop, MarketPrice, YieldEstimate } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';
import { getCrops, deleteCrop, addCrop } from '../services/storageService';
import { calculateYieldPotential } from '../services/geminiService';

interface DashboardProps {
  onNavigate: (view: View) => void;
}

const COLORS = ['#16a34a', '#ca8a04', '#65a30d', '#854d0e', '#d97706'];

// Simulated Market Data
const MARKET_DATA: MarketPrice[] = [
  { crop: 'Bajra (Pearl Millet)', price: 2350, trend: 'up', change: 120 },
  { crop: 'Jowar (Sorghum)', price: 2900, trend: 'stable', change: 0 },
  { crop: 'Ragi (Finger Millet)', price: 3400, trend: 'up', change: 250 },
  { crop: 'Foxtail Millet', price: 4100, trend: 'down', change: -50 },
];

const Dashboard: React.FC<DashboardProps> = ({ onNavigate }) => {
  const [crops, setCrops] = useState<FarmCrop[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showCalculator, setShowCalculator] = useState(false);
  const [newCrop, setNewCrop] = useState({ name: 'Pearl Millet (Bajra)', variety: '', area: '', status: 'Healthy' });
  const [tasks, setTasks] = useState<{title: string, desc: string, priority: 'high'|'normal'}[]>([]);
  
  // Calculator State
  const [calcData, setCalcData] = useState({ crop: 'Pearl Millet (Bajra)', area: '1' });
  const [calcResult, setCalcResult] = useState<YieldEstimate | null>(null);
  const [isCalculating, setIsCalculating] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = () => {
    const loadedCrops = getCrops();
    setCrops(loadedCrops);
    generateSmartTasks(loadedCrops);
  };

  const generateSmartTasks = (currentCrops: FarmCrop[]) => {
    const newTasks = [];
    currentCrops.forEach(c => {
      const sown = new Date(c.sownDate);
      const now = new Date();
      const diffDays = Math.ceil(Math.abs(now.getTime() - sown.getTime()) / (1000 * 60 * 60 * 24));
      
      if (c.status === 'At Risk') {
        newTasks.push({ 
          title: `Inspect ${c.name}`, 
          desc: 'Marked as "At Risk". Check for pests immediately.', 
          priority: 'high' 
        });
      }
      if (diffDays > 80 && diffDays < 100) {
        newTasks.push({ 
          title: `Harvest Prep: ${c.name}`, 
          desc: `Crop is ${diffDays} days old. Prepare for harvest soon.`, 
          priority: 'normal' 
        });
      }
    });
    
    if (newTasks.length === 0) {
      newTasks.push({ title: 'Field Scout', desc: 'Routine check of all crop zones suggested.', priority: 'normal' });
    }
    setTasks(newTasks as any);
  };

  const handleDelete = (id: string) => {
    deleteCrop(id);
    loadData();
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCrop.variety || !newCrop.area) return;

    addCrop({
      name: newCrop.name,
      variety: newCrop.variety,
      area: parseFloat(newCrop.area),
      sownDate: new Date().toISOString().split('T')[0],
      status: newCrop.status as any
    });
    setShowAddModal(false);
    setNewCrop({ name: 'Pearl Millet (Bajra)', variety: '', area: '', status: 'Healthy' });
    loadData();
  };

  const handleCalculate = async () => {
    setIsCalculating(true);
    try {
      const result = await calculateYieldPotential(calcData.crop, calcData.area);
      setCalcResult(result);
    } catch (e) {
      console.error(e);
    } finally {
      setIsCalculating(false);
    }
  };

  const chartData = crops.map(c => ({ name: c.name, value: c.area }));

  return (
    <div className="space-y-6 animate-fade-in pb-20 md:pb-0">
      <header className="flex justify-between items-center bg-white p-4 rounded-2xl border border-stone-100 shadow-sm">
        <div>
          <h2 className="text-2xl font-bold text-stone-800">Smart Farm Overview</h2>
          <p className="text-stone-500 text-sm">{new Date().toLocaleDateString('en-IN', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
        </div>
        <div className="flex gap-2">
          <button 
            onClick={() => setShowCalculator(true)} 
            className="bg-stone-100 hover:bg-stone-200 text-stone-700 p-3 rounded-full transition-all"
            title="Profit Calculator"
          >
            <Calculator size={24} />
          </button>
          <button onClick={() => setShowAddModal(true)} className="bg-green-600 hover:bg-green-700 text-white p-3 rounded-full shadow-lg shadow-green-200 transition-all">
            <Plus size={24} />
          </button>
        </div>
      </header>

      {/* Market Ticker */}
      <div className="overflow-x-auto pb-2 -mx-4 px-4 md:mx-0 md:px-0">
        <div className="flex gap-4 min-w-max">
          {MARKET_DATA.map((item, idx) => (
            <div key={idx} className="bg-white p-3 rounded-xl border border-stone-100 shadow-sm min-w-[160px] flex flex-col">
              <span className="text-xs text-stone-500 font-medium uppercase">{item.crop}</span>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-lg font-bold text-stone-800">₹{item.price}</span>
                {item.trend === 'up' && <TrendingUp size={16} className="text-green-500" />}
                {item.trend === 'down' && <TrendingDown size={16} className="text-red-500" />}
              </div>
              <span className={`text-xs ${item.change >= 0 ? 'text-green-600' : 'text-red-600'}`}>
                {item.change > 0 ? '+' : ''}{item.change} /quintal
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        {/* Main Stats Column */}
        <div className="lg:col-span-2 space-y-6">
          {/* Weather Widget */}
          <div className="bg-gradient-to-br from-green-700 to-green-900 rounded-2xl p-6 text-white shadow-xl shadow-green-200/50 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full blur-2xl -mr-10 -mt-10"></div>
            <div className="flex justify-between items-start relative z-10">
              <div>
                <p className="text-green-100 font-medium mb-1">Field Conditions</p>
                <div className="flex items-end gap-2">
                  <h3 className="text-5xl font-bold">28°</h3>
                  <span className="text-xl font-medium mb-2">C</span>
                </div>
                {/* Smart Advisory */}
                <div className="mt-4 bg-white/20 backdrop-blur-md p-3 rounded-xl border border-white/10 flex items-start gap-3">
                  <Megaphone size={20} className="shrink-0 text-yellow-300 animate-pulse" />
                  <div>
                    <p className="text-xs font-bold text-yellow-200 uppercase mb-0.5">Agri-Advisory</p>
                    <p className="text-sm font-medium leading-tight">Humidity is rising (70%). Avoid evening irrigation for Bajra to prevent fungal growth.</p>
                  </div>
                </div>
              </div>
              <CloudSun size={64} className="text-yellow-300 animate-pulse" />
            </div>
            <div className="mt-6 flex gap-4 text-sm font-medium">
              <div className="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-xl backdrop-blur-md">
                <Droplets size={16} className="text-blue-300" />
                <span>45% Moisture</span>
              </div>
              <div className="flex items-center gap-2 bg-white/10 px-4 py-2 rounded-xl backdrop-blur-md">
                <Wind size={16} className="text-stone-300" />
                <span>15 km/h NW</span>
              </div>
            </div>
          </div>

          {/* Smart Tasks */}
          <div className="bg-white rounded-2xl border border-stone-100 shadow-sm p-5">
            <h3 className="font-bold text-stone-800 mb-4 flex items-center gap-2">
              <Calendar size={20} className="text-green-600" /> Today's Tasks
            </h3>
            <div className="space-y-3">
              {tasks.map((task, idx) => (
                <div key={idx} className={`p-3 rounded-xl border-l-4 ${task.priority === 'high' ? 'border-l-red-500 bg-red-50' : 'border-l-blue-500 bg-blue-50'} flex justify-between items-center`}>
                  <div>
                    <h4 className={`font-semibold text-sm ${task.priority === 'high' ? 'text-red-900' : 'text-blue-900'}`}>{task.title}</h4>
                    <p className={`text-xs ${task.priority === 'high' ? 'text-red-700' : 'text-blue-700'}`}>{task.desc}</p>
                  </div>
                  <button className="bg-white px-3 py-1 rounded-lg text-xs font-bold shadow-sm text-stone-600 hover:text-green-600 transition-colors">
                    Done
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Crop List */}
          <div>
             <div className="flex justify-between items-center mb-4">
               <h3 className="font-bold text-stone-800 text-lg">My Millet Crops</h3>
             </div>
             
             <div className="grid gap-3">
               {crops.length === 0 ? (
                 <div className="p-8 text-center bg-white border border-dashed border-stone-300 rounded-xl text-stone-500">
                   No crops added yet. Add your millet crops to track them.
                 </div>
               ) : (
                 crops.map((crop) => (
                   <div key={crop.id} className="bg-white p-4 rounded-xl border border-stone-100 shadow-sm flex justify-between items-center group hover:shadow-md transition-all">
                     <div className="flex items-center gap-4">
                       <div className="h-12 w-12 bg-yellow-50 rounded-xl flex items-center justify-center text-yellow-600 border border-yellow-100">
                         <Sprout size={24} />
                       </div>
                       <div>
                         <h4 className="font-bold text-stone-800">{crop.name}</h4>
                         <p className="text-xs text-stone-500 font-medium">{crop.variety} • {crop.area} Acres</p>
                         <p className="text-[10px] text-stone-400 mt-0.5">Sown: {crop.sownDate}</p>
                       </div>
                     </div>
                     <div className="flex items-center gap-3">
                       <span className={`px-3 py-1 rounded-full text-xs font-bold border ${
                         crop.status === 'Healthy' ? 'bg-green-50 text-green-700 border-green-200' :
                         crop.status === 'At Risk' ? 'bg-red-50 text-red-700 border-red-200' : 'bg-blue-50 text-blue-700 border-blue-200'
                       }`}>
                         {crop.status}
                       </span>
                       <button 
                         onClick={() => handleDelete(crop.id)}
                         className="text-stone-300 hover:text-red-500 transition-colors p-2 hover:bg-stone-50 rounded-lg"
                       >
                         <Trash2 size={18} />
                       </button>
                     </div>
                   </div>
                 ))
               )}
             </div>
          </div>
        </div>

        {/* Sidebar Column */}
        <div className="space-y-6">
          {/* Quick Actions */}
          <div className="grid grid-cols-2 gap-4">
             <button 
               onClick={() => onNavigate(View.DOCTOR)}
               className="bg-white p-4 rounded-2xl border border-stone-100 shadow-sm hover:shadow-md hover:border-red-200 transition-all text-center group"
             >
               <div className="bg-red-50 w-12 h-12 rounded-full flex items-center justify-center text-red-600 mx-auto mb-2 group-hover:scale-110 transition-transform">
                 <StethoscopeIcon />
               </div>
               <span className="font-bold text-stone-700 text-sm">Crop Doctor</span>
             </button>
             
             <button 
                onClick={() => onNavigate(View.LAND)}
                className="bg-white p-4 rounded-2xl border border-stone-100 shadow-sm hover:shadow-md hover:border-blue-200 transition-all text-center group"
             >
               <div className="bg-blue-50 w-12 h-12 rounded-full flex items-center justify-center text-blue-600 mx-auto mb-2 group-hover:scale-110 transition-transform">
                 <MapIcon />
               </div>
               <span className="font-bold text-stone-700 text-sm">Land Check</span>
             </button>
             
             <button 
                onClick={() => onNavigate(View.GUIDE)}
                className="col-span-2 bg-gradient-to-r from-stone-800 to-stone-900 p-4 rounded-2xl shadow-lg text-white flex items-center justify-between group"
             >
               <div className="flex items-center gap-3">
                 <div className="bg-white/10 p-2 rounded-lg">
                   <Sprout size={20} className="text-green-400" />
                 </div>
                 <div className="text-left">
                   <span className="block font-bold text-sm">Ask Expert</span>
                   <span className="text-[10px] text-stone-400">AI Farming Assistant</span>
                 </div>
               </div>
               <TrendingUp size={16} className="text-green-400 group-hover:translate-x-1 transition-transform" />
             </button>
          </div>

          {/* Chart */}
          <div className="bg-white p-6 rounded-2xl border border-stone-100 shadow-sm flex flex-col h-[300px]">
            <h3 className="font-bold text-stone-800 mb-4">Land Usage</h3>
            <div className="flex-1">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={chartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={70}
                    paddingAngle={5}
                    dataKey="value"
                    stroke="none"
                  >
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)'}} />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="flex flex-wrap gap-2 justify-center mt-2">
               {chartData.map((entry, index) => (
                   <div key={index} className="flex items-center gap-1.5 text-[10px] font-bold text-stone-600 bg-stone-50 px-2 py-1 rounded-lg">
                       <div className="w-2 h-2 rounded-full" style={{backgroundColor: COLORS[index % COLORS.length]}}></div>
                       {entry.name}
                   </div>
               ))}
            </div>
          </div>
        </div>
      </div>

      {/* Add Crop Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white rounded-2xl p-6 w-full max-w-md shadow-2xl scale-100">
            <h3 className="text-xl font-bold mb-4 text-stone-800">Add New Millet Crop</h3>
            <form onSubmit={handleAddSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-bold text-stone-700 mb-1.5">Crop Type</label>
                <select 
                  className="w-full border border-stone-200 rounded-xl p-3 bg-stone-50 focus:bg-white focus:ring-2 focus:ring-green-500/20 outline-none transition-all"
                  value={newCrop.name}
                  onChange={e => setNewCrop({...newCrop, name: e.target.value})}
                >
                  <option>Pearl Millet (Bajra)</option>
                  <option>Finger Millet (Ragi)</option>
                  <option>Sorghum (Jowar)</option>
                  <option>Foxtail Millet</option>
                  <option>Barnyard Millet</option>
                  <option>Kodo Millet</option>
                  <option>Little Millet</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-bold text-stone-700 mb-1.5">Variety Name</label>
                <input 
                  type="text" 
                  className="w-full border border-stone-200 rounded-xl p-3 bg-stone-50 focus:bg-white focus:ring-2 focus:ring-green-500/20 outline-none transition-all"
                  placeholder="e.g. Hybrid-101"
                  value={newCrop.variety}
                  onChange={e => setNewCrop({...newCrop, variety: e.target.value})}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-stone-700 mb-1.5">Area (Acres)</label>
                <input 
                  type="number" 
                  step="0.1"
                  className="w-full border border-stone-200 rounded-xl p-3 bg-stone-50 focus:bg-white focus:ring-2 focus:ring-green-500/20 outline-none transition-all"
                  placeholder="e.g. 2.5"
                  value={newCrop.area}
                  onChange={e => setNewCrop({...newCrop, area: e.target.value})}
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-stone-700 mb-1.5">Status</label>
                <select 
                  className="w-full border border-stone-200 rounded-xl p-3 bg-stone-50 focus:bg-white focus:ring-2 focus:ring-green-500/20 outline-none transition-all"
                  value={newCrop.status}
                  onChange={e => setNewCrop({...newCrop, status: e.target.value})}
                >
                  <option>Healthy</option>
                  <option>At Risk</option>
                  <option>Ready to Harvest</option>
                </select>
              </div>
              <div className="flex gap-3 pt-4">
                <button 
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="flex-1 py-3 text-stone-600 font-bold hover:bg-stone-50 rounded-xl transition-colors"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="flex-1 py-3 bg-green-600 text-white font-bold rounded-xl hover:bg-green-700 shadow-lg shadow-green-200 transition-all"
                >
                  Save Crop
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Yield Calculator Modal */}
      {showCalculator && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
          <div className="bg-white rounded-2xl w-full max-w-lg shadow-2xl overflow-hidden">
             <div className="p-4 border-b border-stone-100 flex justify-between items-center bg-stone-50">
               <h3 className="text-lg font-bold text-stone-800 flex items-center gap-2">
                 <Calculator className="text-green-600" size={20} /> Profit & Yield Calculator
               </h3>
               <button onClick={() => {setShowCalculator(false); setCalcResult(null);}} className="text-stone-400 hover:text-stone-600">
                 <X size={24} />
               </button>
             </div>
             
             <div className="p-6">
                {!calcResult ? (
                  <div className="space-y-4">
                     <div>
                       <label className="block text-sm font-bold text-stone-700 mb-1.5">Crop</label>
                       <select 
                         className="w-full border border-stone-200 rounded-xl p-3 bg-stone-50 outline-none"
                         value={calcData.crop}
                         onChange={e => setCalcData({...calcData, crop: e.target.value})}
                       >
                         <option>Pearl Millet (Bajra)</option>
                         <option>Finger Millet (Ragi)</option>
                         <option>Sorghum (Jowar)</option>
                       </select>
                     </div>
                     <div>
                       <label className="block text-sm font-bold text-stone-700 mb-1.5">Land Area (Acres)</label>
                       <input 
                         type="number"
                         className="w-full border border-stone-200 rounded-xl p-3 bg-stone-50 outline-none"
                         value={calcData.area}
                         onChange={e => setCalcData({...calcData, area: e.target.value})}
                       />
                     </div>
                     <button 
                        onClick={handleCalculate}
                        disabled={isCalculating}
                        className="w-full bg-stone-800 hover:bg-black text-white font-bold py-4 rounded-xl mt-2 disabled:opacity-70"
                     >
                       {isCalculating ? 'AI is Calculating...' : 'Estimate Profit'}
                     </button>
                  </div>
                ) : (
                  <div className="space-y-6 animate-fade-in">
                     <div className="grid grid-cols-2 gap-4">
                        <div className="bg-green-50 p-4 rounded-xl border border-green-100">
                           <p className="text-xs text-green-700 font-bold uppercase mb-1">Est. Income</p>
                           <p className="text-xl font-bold text-green-800">{calcResult.estimatedIncome}</p>
                        </div>
                        <div className="bg-stone-50 p-4 rounded-xl border border-stone-100">
                           <p className="text-xs text-stone-500 font-bold uppercase mb-1">Est. Yield</p>
                           <p className="text-xl font-bold text-stone-800">{calcResult.estimatedYield}</p>
                        </div>
                     </div>
                     
                     <div className="space-y-2 text-sm text-stone-600">
                        <div className="flex justify-between border-b border-stone-100 pb-2">
                           <span>Cost of Cultivation:</span>
                           <span className="font-bold">{calcResult.cultivationCost}</span>
                        </div>
                        <div className="flex justify-between border-b border-stone-100 pb-2">
                           <span>Net Profit Margin:</span>
                           <span className="font-bold text-green-600">{calcResult.profitMargin}</span>
                        </div>
                     </div>

                     <div className="bg-yellow-50 p-4 rounded-xl border border-yellow-100">
                        <p className="text-xs font-bold text-yellow-700 uppercase mb-2">Tips for Max Yield</p>
                        <ul className="list-disc list-inside text-sm text-yellow-900 space-y-1">
                          {calcResult.tips.map((tip, i) => (
                            <li key={i}>{tip}</li>
                          ))}
                        </ul>
                     </div>

                     <button 
                       onClick={() => setCalcResult(null)}
                       className="w-full text-stone-500 font-bold py-2 hover:bg-stone-50 rounded-xl"
                     >
                       Calculate Another
                     </button>
                  </div>
                )}
             </div>
          </div>
        </div>
      )}
    </div>
  );
};

const StethoscopeIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4.8 2.3A.3.3 0 0 0 5 2h14a.3.3 0 0 0 .2.3v3.4a3 3 0 0 0 3 3v8.3a3 3 0 0 0-.2.3H2a.3.3 0 0 0-.2-.3V8.7a3 3 0 0 0 3-3V2.3z"/><path d="M8 2v18"/><path d="M16 2v18"/></svg>
);
const MapIcon = () => (
  <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="3 6 9 3 15 6 21 3 21 18 15 21 9 18 3 21"/><line x1="9" x2="9" y1="3" y2="18"/><line x1="15" x2="15" y1="6" y2="21"/></svg>
);

export default Dashboard;