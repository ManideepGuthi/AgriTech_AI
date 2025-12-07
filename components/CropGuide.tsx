import React, { useState, useRef, useEffect } from 'react';
import { Send, User, Sprout, Loader2, Mic, MicOff, Landmark, ArrowRight } from 'lucide-react';
import { getFarmingAdvice, findGovernmentSchemes } from '../services/geminiService';
import { ChatMessage, GovtScheme, NavigationContext } from '../types';
import ReactMarkdown from 'react-markdown';

interface CropGuideProps {
  initialData?: NavigationContext | null;
}

const CropGuide: React.FC<CropGuideProps> = ({ initialData }) => {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>([
    { role: 'model', text: 'Namaste! I am your Millet Expert (Shree Anna) assistant. Ask me about Jowar, Bajra, Ragi, pest control, or organic farming methods.' }
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [showSchemes, setShowSchemes] = useState(false);
  const [schemes, setSchemes] = useState<GovtScheme[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  
  // Handle initial data from navigation (e.g. asking expert about a disease)
  useEffect(() => {
    if (initialData?.initialQuery) {
      handleSend(initialData.initialQuery);
    }
  }, [initialData]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, schemes]);

  const handleSend = async (textOverride?: string) => {
    const textToSend = textOverride || input;
    if (!textToSend.trim() || isLoading) return;

    const userMessage: ChatMessage = { role: 'user', text: textToSend };
    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);
    setShowSchemes(false); // Hide schemes when chatting

    try {
      const response = await getFarmingAdvice(userMessage.text);
      const botMessage: ChatMessage = { role: 'model', text: response };
      setMessages(prev => [...prev, botMessage]);
    } catch (error) {
      setMessages(prev => [...prev, { role: 'model', text: 'Sorry, I am having trouble connecting right now.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  // Voice Input Logic
  const toggleListening = () => {
    if (!('webkitSpeechRecognition' in window)) {
      alert("Voice input is not supported in this browser. Please use Chrome.");
      return;
    }

    if (isListening) {
      setIsListening(false);
      return;
    }

    setIsListening(true);
    const recognition = new (window as any).webkitSpeechRecognition();
    recognition.lang = 'en-IN'; // Default to Indian English, could be made dynamic
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onresult = (event: any) => {
      const transcript = event.results[0][0].transcript;
      setInput(transcript);
      setIsListening(false);
    };

    recognition.onerror = () => {
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
    };

    recognition.start();
  };

  // Government Schemes Logic
  const loadSchemes = async () => {
    setIsLoading(true);
    try {
      const result = await findGovernmentSchemes();
      setSchemes(result);
      setShowSchemes(true);
      // Add a system message
      setMessages(prev => [...prev, { role: 'model', text: 'Here are the latest government schemes relevant to you:' }]);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-[calc(100vh-140px)] md:h-[calc(100vh-60px)] bg-white rounded-2xl border border-stone-100 shadow-sm overflow-hidden">
      <div className="bg-stone-50 p-4 border-b border-stone-100 flex justify-between items-center">
         <h2 className="text-xl font-bold text-stone-800 flex items-center gap-2">
           <Sprout className="text-green-600" /> Millet Assistant
         </h2>
         <button 
           onClick={loadSchemes}
           className="text-xs font-bold flex items-center gap-1 bg-white border border-stone-200 px-3 py-1.5 rounded-lg text-stone-600 hover:text-green-700 hover:border-green-200 transition-all"
         >
           <Landmark size={14} /> Find Govt Schemes
         </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg, idx) => (
          <div 
            key={idx} 
            className={`flex items-start gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}
          >
            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${msg.role === 'user' ? 'bg-stone-200 text-stone-600' : 'bg-green-100 text-green-700'}`}>
              {msg.role === 'user' ? <User size={16} /> : <Sprout size={16} />}
            </div>
            <div 
              className={`max-w-[80%] rounded-2xl px-4 py-2 text-sm leading-relaxed ${
                msg.role === 'user' 
                  ? 'bg-stone-800 text-white rounded-tr-none' 
                  : 'bg-stone-100 text-stone-800 rounded-tl-none border border-stone-200'
              }`}
            >
              {msg.role === 'model' ? (
                <div className="prose prose-sm prose-green max-w-none">
                  <ReactMarkdown>{msg.text}</ReactMarkdown>
                </div>
              ) : (
                msg.text
              )}
            </div>
          </div>
        ))}

        {/* Schemes Display */}
        {showSchemes && schemes.length > 0 && (
          <div className="ml-11 grid gap-3 max-w-[85%]">
             {schemes.map((scheme, i) => (
                <div key={i} className="bg-orange-50 p-4 rounded-xl border border-orange-100">
                   <h4 className="font-bold text-orange-900 mb-1">{scheme.name}</h4>
                   <p className="text-sm text-stone-700 mb-2">{scheme.benefits}</p>
                   <div className="text-xs text-stone-500 font-medium flex items-start gap-1">
                      <span className="shrink-0 font-bold">Eligibility:</span> {scheme.eligibility}
                   </div>
                </div>
             ))}
          </div>
        )}

        {isLoading && (
          <div className="flex items-start gap-3">
             <div className="w-8 h-8 rounded-full bg-green-100 text-green-700 flex items-center justify-center shrink-0">
               <Sprout size={16} />
             </div>
             <div className="bg-stone-100 rounded-2xl rounded-tl-none px-4 py-3 border border-stone-200">
               <Loader2 className="animate-spin text-stone-400" size={16} />
             </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      <div className="p-4 bg-white border-t border-stone-100">
        <div className="flex gap-2">
          <button 
             onClick={toggleListening}
             className={`p-3 rounded-xl transition-all ${isListening ? 'bg-red-100 text-red-600 animate-pulse' : 'bg-stone-100 text-stone-500 hover:bg-stone-200'}`}
          >
             {isListening ? <MicOff size={20} /> : <Mic size={20} />}
          </button>
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            onKeyDown={handleKeyPress}
            placeholder={isListening ? "Listening..." : "Ask about Bajra, Ragi, or soil prep..."}
            className="flex-1 border border-stone-200 rounded-xl px-4 py-3 focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 transition-all"
          />
          <button
            onClick={() => handleSend()}
            disabled={!input.trim() || isLoading}
            className="bg-green-600 hover:bg-green-700 disabled:bg-stone-300 text-white p-3 rounded-xl transition-colors"
          >
            <Send size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default CropGuide;