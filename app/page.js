'use client';

import React, { useState } from 'react';
import { 
  Camera, 
  ShoppingBag, 
  MessageSquare, 
  Sprout, 
  Upload, 
  Activity, 
  Sparkles, 
  Trash2, 
  Plus 
} from 'lucide-react';

export default function FarmeasyApp() {
  // Navigation State to switch between your handwritten pages
  const [currentPage, setCurrentPage] = useState('scan');
  
  // App-wide States
  const [cart, setCart] = useState([]);
  const [apiKey, setApiKey] = useState('');
  
  // Page 1: Scanner States
  const [selectedImage, setSelectedImage] = useState(null);
  const [base64Image, setBase64Image] = useState('');
  const [scanResult, setScanResult] = useState(null);
  const [isScanning, setIsScanning] = useState(false);

  // Page 3: Chatbot States
  const [chatMessages, setChatMessages] = useState([
    { role: 'assistant', text: 'Hello! Welcome to Farmeasy. Ask me anything about your crops, soil, or farming techniques!' }
  ]);
  const [userInput, setUserInput] = useState('');
  const [isChatLoading, setIsChatLoading] = useState(false);

  // Mock Marketplace Data (Handles Page 2 and Page 4 requirements)
  const products = [
    { id: 1, name: 'Organic Neem Oil Spray', price: 249, category: 'Buy', desc: 'Natural remedy for plant pests and fungal leaf spots.' },
    { id: 2, name: 'Premium Vermicompost Earthworm Fertilizer', price: 399, category: 'Buy', desc: '100% organic nutrition to boost plant immunity.' },
    { id: 3, name: 'Hybrid Desi Tomato Seeds', price: 80, category: 'Seeds', desc: 'High yield, disease-resistant seeds suitable for local climate.' },
    { id: 4, name: 'Organic Green Chilli Seeds', price: 60, category: 'Seeds', desc: 'Fast-growing seeds perfect for home gardens and small farms.' }
  ];

  // Helper: Convert Uploaded Image File to Base64 for the AI Model
  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setSelectedImage(URL.createObjectURL(file));
      const reader = new FileReader();
      reader.onloadend = () => {
        // Extracts the clean base64 string
        const base64String = reader.result.split(',')[1];
        setBase64Image(base64String);
      };
      reader.readAsDataURL(file);
    }
  };

  // PAGE 1 FEATURE: Real AI Plant Disease Analysis via Gemini API
  const handleAnalyzePlant = async () => {
    if (!base64Image) return alert('Please upload an image first!');
    if (!apiKey) return alert('Please enter your Gemini API Key in the top input box to activate live detection.');

    setIsScanning(true);
    setScanResult(null);

    const prompt = "Analyze this plant image. 1. Identify the plant. 2. Diagnose if it has any specific disease or if it is healthy. 3. List the visible symptoms. 4. Give detailed step-by-step Natural Farming Remedies and organic solutions. 5. Provide extra protective tips.";

    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{
            parts: [
              { text: prompt },
              { inlineData: { mimeType: "image/jpeg", data: base64Image } }
            ]
          }]
        })
      });

      const data = await response.json();
      if (data.candidates && data.candidates[0].content.parts[0].text) {
        setScanResult(data.candidates[0].content.parts[0].text);
      } else {
        setScanResult("Could not analyze image cleanly. Make sure your picture is clear and your API key is valid.");
      }
    } catch (error) {
      console.error(error);
      setScanResult("Error contacting the AI system. Please verify your internet connection and API key configuration.");
    } finally {
      setIsScanning(false);
    }
  };

  // PAGE 3 FEATURE: AI Chatbot Assistant Engine
  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!userInput.trim()) return;
    if (!apiKey) return alert('Please input your Gemini API Key at the top of the app first.');

    const userMsg = { role: 'user', text: userInput };
    setChatMessages(prev => [...prev, userMsg]);
    setUserInput('');
    setIsChatLoading(true);

    try {
      const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${apiKey}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: `You are an expert organic agricultural advisor. Help with this question: ${userInput}` }] }]
        })
      });
      const data = await response.json();
      const botText = data.candidates[0].content.parts[0].text;
      setChatMessages(prev => [...prev, { role: 'assistant', text: botText }]);
    } catch (error) {
      setChatMessages(prev => [...prev, { role: 'assistant', text: 'Error fetching advice. Please look over your setup details.' }]);
    } finally {
      setIsChatLoading(false);
    }
  };

  // Optional voice recognition trigger if using compatible modern browsers (Chrome/Edge)
  const triggerVoiceAssistant = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Voice recognition features are not fully supported on this specific web browser. Try using Google Chrome.');
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = 'en-IN'; // Configured for Indian accents
    recognition.start();
    recognition.onresult = (event) => {
      setUserInput(event.results[0][0].transcript);
    };
  };

  const addToCart = (product) => {
    setCart([...cart, product]);
    alert(`${product.name} added to cart!`);
  };

  return (
    <div className="min-h-screen bg-neutral-50 text-neutral-800 flex flex-col max-w-md mx-auto shadow-2xl border-x border-neutral-200">
      
      {/* Top Banner & Title Header */}
      <header className="bg-emerald-800 text-white p-4 sticky top-0 z-50 shadow-md">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl function-bold font-black tracking-tight">Farmeasy</h1>
            <p className="text-xs text-emerald-200">Your Smart Organic Agriculture Partner</p>
          </div>
          <div className="bg-emerald-900 px-3 py-1 rounded-full text-xs font-bold">
            🛒 Cart ({cart.length})
          </div>
        </div>
        
        {/* Dynamic Security Box to input key safely without hardcoding it */}
        <div className="mt-3 bg-emerald-900/60 p-2 rounded-lg text-xs flex gap-2 items-center border border-emerald-700">
          <Sparkles size={14} className="text-amber-300 shrink-0" />
          <input 
            type="password" 
            placeholder="Paste your Google Gemini API Key here..." 
            value={apiKey} 
            onChange={(e) => setApiKey(e.target.value)}
            className="w-full bg-emerald-950/50 border border-emerald-600 rounded px-2 py-1 text-white placeholder-emerald-300 focus:outline-none"
          />
        </div>
      </header>

      {/* Dynamic Content Viewport */}
      <main className="flex-1 p-4 overflow-y-auto pb-24">
        
        {/* PAGE 1: SCANNING PLANT DISEASE & NATURAL REMEDIES */}
        {currentPage === 'scan' && (
          <div className="space-y-4">
            <div className="bg-white p-4 rounded-xl shadow-sm border border-neutral-200">
              <h2 className="text-md font-bold text-emerald-900 mb-1 flex items-center gap-2">
                <Camera size={18} /> Plant Health Image Scanner
              </h2>
              <p className="text-xs text-neutral-500 mb-4">Snap a picture or upload an existing leaf photo to search for crop anomalies and natural solutions.</p>
              
              <div className="border-2 border-dashed border-neutral-300 rounded-xl p-6 text-center bg-neutral-50 hover:bg-neutral-100 transition relative">
                {selectedImage ? (
                  <div className="space-y-3">
                    <img src={selectedImage} alt="Crop Preview" className="max-h-48 mx-auto rounded-lg object-cover" />
                    <button 
                      onClick={() => { setSelectedImage(null); setBase64Image(''); setScanResult(null); }}
                      className="text-xs bg-red-50 text-red-600 px-3 py-1 rounded-full flex mx-auto items-center gap-1 font-medium border border-red-200"
                    >
                      <Trash2 size={12} /> Remove Picture
                    </button>
                  </div>
                ) : (
                  <label className="cursor-pointer block space-y-2">
                    <Upload className="mx-auto text-neutral-400" size={32} />
                    <span className="block text-xs font-semibold text-neutral-600">Click to Upload / Launch Camera</span>
                    <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
                  </label>
                )}
              </div>

              {base64Image && (
                <button
                  onClick={handleAnalyzePlant}
                  disabled={isScanning}
                  className="w-full mt-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-2.5 px-4 rounded-lg transition disabled:bg-neutral-300 flex justify-center items-center gap-2"
                >
                  {isScanning ? (
                    <>
                      <Activity className="animate-spin" size={16} />
                      AI diagnosing plant condition...
                    </>
                  ) : 'Start Intelligent Crop Scanning'}
                </button>
              )}
            </div>

            {/* AI Diagnostics Output Panel */}
            {scanResult && (
              <div className="bg-emerald-50 border border-emerald-200 p-4 rounded-xl space-y-2">
                <h3 className="font-bold text-emerald-900 text-xs uppercase tracking-wider flex items-center gap-1">
                  🌿 Official Diagnosis & Organic Remedies
                </h3>
                <div className="text-xs text-neutral-700 whitespace-pre-wrap leading-relaxed">
                  {scanResult}
                </div>
              </div>
            )}

            {/* Static Content Block: Quick Natural Tips */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-neutral-200 space-y-2">
              <h3 className="font-bold text-neutral-900 text-xs">💡 Handwritten Tip: Natural Farming Advice</h3>
              <div className="p-2.5 bg-amber-50 rounded border border-amber-200 text-xs text-amber-900">
                <strong>Homemade Antimicrobial Solution:</strong> Mix 5ml of cold-pressed neem oil with 2ml of liquid organic soap into 1 liter of lukewarm water. Spray uniformly over affected foliage once a week during early morning hours.
              </div>
            </div>
          </div>
        )}

        {/* PAGE 2 & PAGE 4: MARKETPLACE (BUY/SELL) & SEED STORE */}
        {(currentPage === 'market' || currentPage === 'seeds') && (
          <div className="space-y-4">
            <div className="flex gap-2">
              <button 
                onClick={() => setCurrentPage('market')}
                className={`flex-1 py-2 text-xs font-bold rounded-lg border transition ${currentPage === 'market' ? 'bg-emerald-700 text-white border-emerald-700' : 'bg-white text-neutral-600'}`}
              >
                🌾 Crop Market (Buy/Sell)
              </button>
              <button 
                onClick={() => setCurrentPage('seeds')}
                className={`flex-1 py-2 text-xs font-bold rounded-lg border transition ${currentPage === 'seeds' ? 'bg-emerald-700 text-white border-emerald-700' : 'bg-white text-neutral-600'}`}
              >
                🌱 Seed Store & Delivery
              </button>
            </div>

            {/* Inventory List Filtering */}
            <div className="space-y-2">
              {products
                .filter(p => currentPage === 'market' ? p.category === 'Buy' : p.category === 'Seeds')
                .map(product => (
                  <div key={product.id} className="bg-white p-3 rounded-xl border border-neutral-200 flex justify-between items-center shadow-sm">
                    <div className="space-y-0.5">
                      <h4 className="text-xs font-bold text-neutral-900">{product.name}</h4>
                      <p className="text-[11px] text-neutral-500">{product.desc}</p>
                      <span className="inline-block text-xs font-bold text-emerald-700">₹{product.price}</span>
                    </div>
                    <button 
                      onClick={() => addToCart(product)}
                      className="bg-emerald-50 hover:bg-emerald-100 text-emerald-800 p-2 rounded-lg transition border border-emerald-200"
                    >
                      <Plus size={14} />
                    </button>
                  </div>
              ))}
            </div>

            {/* Interactive Sell Feature Segment */}
            {currentPage === 'market' && (
              <div className="bg-white p-4 rounded-xl border border-neutral-200 mt-6 space-y-3">
                <h3 className="text-xs font-bold text-neutral-900 uppercase tracking-wider">📤 List Your Crop Harvest for Sale</h3>
                <div className="space-y-2 text-xs">
                  <input type="text" placeholder="Crop Name (e.g., Organic Basmati Rice Paddy)" className="w-full border p-2 rounded focus:outline-emerald-600" />
                  <input type="number" placeholder="Target Pricing Expected (₹ per Quintal)" className="w-full border p-2 rounded focus:outline-emerald-600" />
                  <button onClick={() => alert('Your crop post has been broadcasted to buyers nearby!')} className="w-full bg-neutral-900 text-white py-2 rounded font-bold hover:bg-neutral-800">
                    Publish Sale Post
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* PAGE 3: AI CHATBOT & VOICE ASSISTANT */}
        {currentPage === 'chat' && (
          <div className="flex flex-col h-[55vh] bg-white rounded-xl border border-neutral-200 overflow-hidden shadow-sm">
            <div className="bg-neutral-900 text-white p-3 text-xs flex justify-between items-center">
              <span className="font-bold flex items-center gap-1.5">
                <MessageSquare size={14} className="text-emerald-400" /> Farmer Voice & Text Bot
              </span>
              <button 
                onClick={triggerVoiceAssistant}
                className="bg-emerald-600 hover:bg-emerald-700 px-2.5 py-1 rounded text-[10px] font-bold tracking-wide transition"
              >
                🎤 Click to Speak
              </button>
            </div>

            {/* Conversation Messages Grid */}
            <div className="flex-1 p-3 overflow-y-auto space-y-3 text-xs bg-neutral-50">
              {chatMessages.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[85%] rounded-lg p-2.5 shadow-sm leading-relaxed ${msg.role === 'user' ? 'bg-emerald-600 text-white' : 'bg-white border text-neutral-800'}`}>
                    {msg.text}
                  </div>
                </div>
              ))}
              {isChatLoading && (
                <div className="text-neutral-400 animate-pulse text-[10px] italic">AI assistant typing out organic solution instructions...</div>
              )}
            </div>

            {/* Form Input Action Row */}
            <form onSubmit={handleSendMessage} className="p-2 border-t flex gap-2 bg-white">
              <input 
                type="text" 
                placeholder="Ask agricultural questions or use voice..." 
                value={userInput}
                onChange={(e) => setUserInput(e.target.value)}
                className="flex-1 border border-neutral-300 rounded-lg px-3 py-2 text-xs focus:outline-none focus:border-emerald-600"
              />
              <button type="submit" className="bg-emerald-700 text-white px-4 py-2 rounded-lg font-bold text-xs hover:bg-emerald-800">
                Send
              </button>
            </form>
          </div>
        )}

      </main>

      {/* Global Sticky Bottom Navigation Tab Bar */}
      <nav className="fixed bottom-0 max-w-md w-full bg-white border-t border-neutral-200 flex justify-around py-3 z-50 shadow-lg">
        <button 
          onClick={() => setCurrentPage('scan')}
          className={`flex flex-col items-center gap-0.5 text-[10px] font-bold tracking-tight uppercase ${currentPage === 'scan' ? 'text-emerald-700' : 'text-neutral-400'}`}
        >
          <Camera size={18} />
          <span>1. Scan Plant</span>
        </button>
        <button 
          onClick={() => setCurrentPage('market')}
          className={`flex flex-col items-center gap-0.5 text-[10px] font-bold tracking-tight uppercase ${(currentPage === 'market' || currentPage === 'seeds') ? 'text-emerald-700' : 'text-neutral-400'}`}
        >
          <ShoppingBag size={18} />
          <span>2 & 4. Store</span>
        </button>
        <button 
          onClick={() => setCurrentPage('chat')}
          className={`flex flex-col items-center gap-0.5 text-[10px] font-bold tracking-tight uppercase ${currentPage === 'chat' ? 'text-emerald-700' : 'text-neutral-400'}`}
        >
          <MessageSquare size={18} />
          <span>3. AI Chat</span>
        </button>
      </nav>

    </div>
  );
}
