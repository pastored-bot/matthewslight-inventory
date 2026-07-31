import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  Heart, Package, TrendingUp, TrendingDown, Receipt, FileText, Download, 
  Plus, Filter, Calendar, Users, Sparkles, Printer, Search, ArrowUpRight, 
  ArrowDownRight, Tag, Edit, Trash2, Building2, CheckCircle2, AlertTriangle, 
  X, RefreshCw, BarChart3, PieChart as PieChartIcon, Mail, Settings, ChevronDown,
  Info, DollarSign, Layers, Check, Share2, Scan, QrCode, Camera, Keyboard,
  Volume2, VolumeX, Zap, Minus
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  PieChart, Pie, Cell, Legend, LineChart, Line, AreaChart, Area
} from 'recharts';

const INITIAL_ORG_INFO = {
  name: "Matthew's Light",
  tagline: "Shining Hope & Providing Essential Resources",
  ein: "84-1234567",
  address: "742 Evergreen Terrace, Suite 100, Houston, TX 77002",
  phone: "(713) 555-0192",
  email: "donations@matthewslight.org",
  website: "www.matthewslight.org",
  contactPerson: "Sarah Jenkins, Executive Director"
};

const CATEGORIES = [
  "Warm Clothing & Outerwear",
  "Hygiene & Personal Care",
  "Non-Perishable Food",
  "Baby & Infant Supplies",
  "School & Learning Supplies",
  "Bedding & Shelter Goods",
  "Medical & First Aid",
  "Toys & Recreation"
];

const INITIAL_INVENTORY = [
  { id: "INV-101", barcode: "INV-101", name: "Heavy Winter Coats (Adult)", category: "Warm Clothing & Outerwear", quantity: 45, unitValue: 45.00, minThreshold: 15, location: "Shelf A-1" },
  { id: "INV-102", barcode: "INV-102", name: "Thermal Blanket Packs", category: "Bedding & Shelter Goods", quantity: 12, unitValue: 20.00, minThreshold: 20, location: "Shelf B-3" },
  { id: "INV-103", barcode: "INV-103", name: "Family Hygiene Care Kits", category: "Hygiene & Personal Care", quantity: 88, unitValue: 18.50, minThreshold: 25, location: "Shelf C-2" },
  { id: "INV-104", barcode: "INV-104", name: "Infant Diapers (Size 3-4 Box)", category: "Baby & Infant Supplies", quantity: 34, unitValue: 32.00, minThreshold: 10, location: "Shelf D-1" },
  { id: "INV-105", barcode: "INV-105", name: "Canned Protein Assortment (24pk)", category: "Non-Perishable Food", quantity: 60, unitValue: 28.00, minThreshold: 15, location: "Pantry 1" },
  { id: "INV-106", barcode: "INV-106", name: "Student Backpacks w/ Supplies", category: "School & Learning Supplies", quantity: 8, unitValue: 35.00, minThreshold: 15, location: "Shelf E-2" },
  { id: "INV-107", barcode: "INV-107", name: "Infant Formula Cans (Gentle)", category: "Baby & Infant Supplies", quantity: 5, unitValue: 24.00, minThreshold: 12, location: "Shelf D-2" },
  { id: "INV-108", barcode: "INV-108", name: "First Aid Safety Bundles", category: "Medical & First Aid", quantity: 42, unitValue: 15.00, minThreshold: 10, location: "Med Bin 1" }
];

const INITIAL_DONATIONS = [
  {
    id: "DON-2026-001",
    donorName: "Grace Community Church",
    donorEmail: "outreach@gracecommunity.org",
    donorPhone: "(713) 555-8821",
    donorAddress: "1200 Hope Blvd, Houston, TX 77008",
    isAnonymous: false,
    date: "2026-07-15",
    items: [
      { itemId: "INV-101", name: "Heavy Winter Coats (Adult)", category: "Warm Clothing & Outerwear", quantity: 20, unitValue: 45.00, totalValue: 900.00, condition: "New" },
      { itemId: "INV-103", name: "Family Hygiene Care Kits", category: "Hygiene & Personal Care", quantity: 30, unitValue: 18.50, totalValue: 555.00, condition: "New" }
    ],
    totalValuation: 1455.00,
    notes: "Annual Summer Drive Donation."
  },
  {
    id: "DON-2026-002",
    donorName: "Marcus & Elena Vance",
    donorEmail: "m.vance@example.com",
    donorPhone: "(832) 555-4432",
    donorAddress: "405 Shadow Creek Ln, Pearland, TX 77584",
    isAnonymous: false,
    date: "2026-07-20",
    items: [
      { itemId: "INV-104", name: "Infant Diapers (Size 3-4 Box)", category: "Baby & Infant Supplies", quantity: 15, unitValue: 32.00, totalValue: 480.00, condition: "New" },
      { itemId: "INV-107", name: "Infant Formula Cans (Gentle)", category: "Baby & Infant Supplies", quantity: 10, unitValue: 24.00, totalValue: 240.00, condition: "New" }
    ],
    totalValuation: 720.00,
    notes: "In honor of Matthew's legacy."
  }
];

const INITIAL_DISTRIBUTIONS = [
  {
    id: "DIST-2026-001",
    recipientName: "Hope Harbor Women's & Children Shelter",
    recipientType: "Partner Organization",
    contactPerson: "Clara Davis",
    date: "2026-07-22",
    items: [
      { itemId: "INV-103", name: "Family Hygiene Care Kits", category: "Hygiene & Personal Care", quantity: 15, unitValue: 18.50, totalValue: 277.50 },
      { itemId: "INV-104", name: "Infant Diapers (Size 3-4 Box)", category: "Baby & Infant Supplies", quantity: 8, unitValue: 32.00, totalValue: 256.00 }
    ],
    totalValuation: 533.50,
    purpose: "Emergency intake supplies for resident mothers."
  }
];

function BarcodeSVG({ value, width = 160, height = 45, showText = true, className = "" }) {
  // Generates deterministic bar widths based on value string
  const generateBars = (str) => {
    let hash = 0;
    const cleanStr = (str || "INV-000").toUpperCase();
    for (let i = 0; i < cleanStr.length; i++) {
      hash = (hash << 5) - hash + cleanStr.charCodeAt(i);
      hash |= 0;
    }
    const bars = [];
    // Start guard
    bars.push(2, 1, 1, 2);
    for (let i = 0; i < cleanStr.length; i++) {
      const code = cleanStr.charCodeAt(i);
      bars.push((code % 3) + 1, ((code >> 2) % 3) + 1, (code % 2) + 1, ((code >> 1) % 3) + 1);
    }
    // Stop guard
    bars.push(2, 1, 2, 1);
    return bars;
  };

  const bars = generateBars(value);
  const totalUnits = bars.reduce((a, b) => a + b, 0);
  const unitWidth = width / totalUnits;

  let currentX = 0;
  const rects = [];

  bars.forEach((barWidth, index) => {
    const isBlack = index % 2 === 0;
    const actualWidth = barWidth * unitWidth;

    if (isBlack) {
      rects.push(
        <rect
          key={index}
          x={currentX}
          y={0}
          width={actualWidth}
          height={showText ? height - 14 : height}
          fill="#0f172a"
        />
      );
    }
    currentX += actualWidth;
  });

  return (
    <div className={`flex flex-col items-center bg-white p-2 rounded-lg border border-slate-300 shadow-sm inline-block ${className}`}>
      <svg width={width} height={showText ? height - 10 : height} viewBox={`0 0 ${width} ${showText ? height - 10 : height}`}>
        <rect width={width} height={height} fill="#ffffff" />
        {rects}
      </svg>
      {showText && (
        <span className="font-mono text-[10px] tracking-widest text-slate-800 font-bold mt-1 uppercase">
          *{value}*
        </span>
      )}
    </div>
  );
}

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [orgInfo, setOrgInfo] = useState(INITIAL_ORG_INFO);
  const [inventory, setInventory] = useState(INITIAL_INVENTORY);
  const [donations, setDonations] = useState(INITIAL_DONATIONS);
  const [distributions, setDistributions] = useState(INITIAL_DISTRIBUTIONS);

  // Search & Filter state
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('All');
  
  // Report Filter state
  const [reportType, setReportType] = useState('monthly'); 
  const [reportYear, setReportYear] = useState('2026');
  const [reportMonth, setReportMonth] = useState('07'); 

  // Modal Controls
  const [showDonationModal, setShowDonationModal] = useState(false);
  const [showDistributionModal, setShowDistributionModal] = useState(false);
  const [showItemModal, setShowItemModal] = useState(false);
  const [showPrintModal, setShowPrintModal] = useState(false);
  
  // Barcode Scanner Modal Controls
  const [showScannerModal, setShowScannerModal] = useState(false);
  const [selectedLabelItem, setSelectedLabelItem] = useState(null); // For printing barcode labels
  
  // Selected Printable Document State
  const [printDocument, setPrintDocument] = useState(null);
  
  // Notification Toast Message
  const [toastMessage, setToastMessage] = useState(null);

  // AI Thank-You Note State
  const [aiNote, setAiNote] = useState('');
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);
  const [aiPromptStyle, setAiPromptStyle] = useState('Warm & Inspiring');

  const triggerToast = (msg) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  useEffect(() => {
    let keyBuffer = '';
    let lastKeyTime = Date.now();

    const handleKeyDown = (e) => {
      // Ignore if user is currently typing inside an input or textarea
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(e.target.tagName)) {
        return;
      }

      const currentTime = Date.now();
      if (currentTime - lastKeyTime > 100) {
        keyBuffer = ''; // Reset buffer if typing too slow (human input vs barcode gun)
      }
      lastKeyTime = currentTime;

      if (e.key === 'Enter') {
        if (keyBuffer.length >= 3) {
          const scannedCode = keyBuffer.trim();
          triggerToast(`Barcode Scanned: ${scannedCode}`);
          setShowScannerModal(true);
        }
        keyBuffer = '';
      } else if (e.key.length === 1) {
        keyBuffer += e.key;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const totalValuation = useMemo(() => {
    return inventory.reduce((sum, item) => sum + (item.quantity * item.unitValue), 0);
  }, [inventory]);

  const totalItemsCount = useMemo(() => {
    return inventory.reduce((sum, item) => sum + item.quantity, 0);
  }, [inventory]);

  const lowStockItems = useMemo(() => {
    return inventory.filter(item => item.quantity <= item.minThreshold);
  }, [inventory]);

  const currentYearDonationsVal = useMemo(() => {
    return donations
      .filter(d => d.date.startsWith('2026'))
      .reduce((sum, d) => sum + d.totalValuation, 0);
  }, [donations]);

  const currentYearDistributionsVal = useMemo(() => {
    return distributions
      .filter(d => d.date.startsWith('2026'))
      .reduce((sum, d) => sum + d.totalValuation, 0);
  }, [distributions]);

  const generateAiThankYouLetter = async (donation) => {
    setIsGeneratingAi(true);
    setAiNote('');

    const itemsSummary = donation.items.map(i => `${i.quantity}x ${i.name} (Value: $${i.totalValue.toFixed(2)})`).join(', ');
    
    const systemPrompt = `You are an empathetic, dedicated executive director writing a formal, heartfelt thank-you letter for a non-profit organization named "${orgInfo.name}". Tone: ${aiPromptStyle}. Keep it under 200 words.`;
    const userPrompt = `Donor Name: ${donation.donorName}\nDate: ${donation.date}\nItems: ${itemsSummary}\nTotal Value: $${donation.totalValuation.toFixed(2)}`;

    try {
      const apiKey = "";
      const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/gemini-3-flash-preview:generateContent?key=${apiKey}`;

      const res = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          contents: [{ parts: [{ text: userPrompt }] }],
          systemInstruction: { parts: [{ text: systemPrompt }] }
        })
      });

      const data = await res.json();
      const generatedText = data.candidates?.[0]?.content?.parts?.[0]?.text;

      if (generatedText) {
        setAiNote(generatedText);
      } else {
        setAiNote(`Dear ${donation.donorName},\n\nThank you deeply for your generous contribution to Matthew's Light.`);
      }
    } catch (err) {
      setAiNote(`Dear ${donation.donorName},\n\nThank you deeply for your support!`);
    } finally {
      setIsGeneratingAi(false);
    }
  };

  const handleAddNewItem = (newItem) => {
    const itemWithBarcode = {
      ...newItem,
      barcode: newItem.barcode || newItem.id
    };
    setInventory(prev => [itemWithBarcode, ...prev]);
    triggerToast(`Added product "${newItem.name}" with Barcode [${itemWithBarcode.barcode}]`);
  };

  const handleUpdateStockQuantity = (itemId, delta) => {
    setInventory(prev => prev.map(item => {
      if (item.id === itemId || item.barcode === itemId) {
        const newQty = Math.max(0, item.quantity + delta);
        triggerToast(`Updated ${item.name} stock to ${newQty}`);
        return { ...item, quantity: newQty };
      }
      return item;
    }));
  };

  const handleRecordDonation = (newDonation) => {
    setDonations(prev => [newDonation, ...prev]);

    setInventory(prev => {
      const updated = [...prev];
      newDonation.items.forEach(dItem => {
        const existingIdx = updated.findIndex(i => i.id === dItem.itemId || i.barcode === dItem.itemId || i.name.toLowerCase() === dItem.name.toLowerCase());
        if (existingIdx >= 0) {
          updated[existingIdx] = {
            ...updated[existingIdx],
            quantity: updated[existingIdx].quantity + Number(dItem.quantity),
            unitValue: Number(dItem.unitValue) || updated[existingIdx].unitValue
          };
        } else {
          const newInvId = `INV-${Math.floor(100 + Math.random() * 900)}`;
          updated.push({
            id: newInvId,
            barcode: newInvId,
            name: dItem.name,
            category: dItem.category || "Hygiene & Personal Care",
            quantity: Number(dItem.quantity),
            unitValue: Number(dItem.unitValue) || 10,
            minThreshold: 10,
            location: "Main Warehouse"
          });
        }
      });
      return updated;
    });
    triggerToast(`Logged donation from ${newDonation.donorName}`);
  };

  const handleRecordDistribution = (newDist) => {
    let errorMsg = null;
    newDist.items.forEach(item => {
      const target = inventory.find(i => i.id === item.itemId || i.barcode === item.itemId);
      if (target && target.quantity < item.quantity) {
        errorMsg = `Insufficient stock for "${target.name}". Requested: ${item.quantity}, Available: ${target.quantity}`;
      }
    });

    if (errorMsg) {
      triggerToast(`⚠️ ${errorMsg}`);
      return false;
    }

    setDistributions(prev => [newDist, ...prev]);

    setInventory(prev => {
      return prev.map(invItem => {
        const distItem = newDist.items.find(i => i.itemId === invItem.id || i.itemId === invItem.barcode);
        if (distItem) {
          return {
            ...invItem,
            quantity: Math.max(0, invItem.quantity - Number(distItem.quantity))
          };
        }
        return invItem;
      });
    });

    triggerToast(`Disbursed goods to ${newDist.recipientName}`);
    return true;
  };

  const openDocumentViewer = (type, donation) => {
    setPrintDocument({ type, donation });
    setAiNote('');
    setShowPrintModal(true);
    if (type === 'thankyou') {
      generateAiThankYouLetter(donation);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-100 flex flex-col font-sans antialiased">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-teal-500 text-slate-950 font-bold px-4 py-3 rounded-xl shadow-2xl flex items-center gap-2 border border-teal-300 animate-bounce">
          <Zap className="w-5 h-5 fill-slate-950" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Top Header Navbar */}
      <header className="bg-slate-950 border-b border-slate-800 sticky top-0 z-30 shadow-lg">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="p-2.5 bg-gradient-to-tr from-amber-500 via-teal-500 to-sky-500 rounded-2xl shadow-md text-slate-950">
              <Sparkles className="w-7 h-7" />
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-white flex items-center gap-2">
                {orgInfo.name}
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-teal-500/10 text-teal-400 border border-teal-500/30 font-medium">
                  501(c)(3) Non-Profit
                </span>
              </h1>
              <p className="text-xs text-slate-400 hidden sm:block">{orgInfo.tagline}</p>
            </div>
          </div>

          {/* Action Quick Buttons */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            {/* Dedicated Barcode Scanner Button */}
            <button
              onClick={() => setShowScannerModal(true)}
              className="flex items-center space-x-2 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-400 hover:to-amber-500 text-slate-950 px-3.5 py-2 rounded-xl text-sm font-extrabold transition-all shadow-md active:scale-95 border border-amber-400/40"
              title="Scan barcode via camera or USB scanner gun"
            >
              <Scan className="w-4 h-4" />
              <span className="hidden sm:inline">Scan Barcode</span>
            </button>

            <button
              onClick={() => setShowDonationModal(true)}
              className="flex items-center space-x-1.5 bg-teal-600 hover:bg-teal-500 text-white px-3 py-2 rounded-xl text-sm font-semibold transition-all shadow-md active:scale-95"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden md:inline">Donation</span>
            </button>
            <button
              onClick={() => setShowDistributionModal(true)}
              className="flex items-center space-x-1.5 bg-indigo-600 hover:bg-indigo-500 text-white px-3 py-2 rounded-xl text-sm font-semibold transition-all shadow-md active:scale-95"
            >
              <TrendingDown className="w-4 h-4" />
              <span className="hidden md:inline">Distribute</span>
            </button>
          </div>
        </div>

        {/* Tab Navigation Menu */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 border-t border-slate-800/60">
          <nav className="flex space-x-1 sm:space-x-8 overflow-x-auto py-2 scrollbar-none">
            {[
              { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
              { id: 'inventory', label: `Inventory (${inventory.length})`, icon: Package },
              { id: 'donations', label: 'Donations In', icon: ArrowDownRight },
              { id: 'distributions', label: 'Distributions Out', icon: ArrowUpRight },
              { id: 'reports', label: 'Reports & Analytics', icon: FileText },
              { id: 'settings', label: 'Org Settings', icon: Settings },
            ].map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 py-2 px-3 rounded-lg text-sm font-medium transition-all whitespace-nowrap ${
                    isActive
                      ? 'bg-slate-800 text-amber-400 border-b-2 border-amber-400 shadow-sm'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/50'
                  }`}
                >
                  <Icon className={`w-4 h-4 ${isActive ? 'text-amber-400' : 'text-slate-400'}`} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      {/* Main Workspace Area */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* DASHBOARD TAB */}
        {activeTab === 'dashboard' && (
          <div className="space-y-8">
            {/* Quick Barcode Scanner Banner */}
            <div className="bg-gradient-to-r from-slate-800 via-slate-800 to-amber-950/40 border border-amber-500/30 rounded-2xl p-4 sm:p-6 shadow-xl flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="p-3 bg-amber-500/20 text-amber-400 rounded-2xl border border-amber-500/30">
                  <Scan className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-white flex items-center gap-2">
                    Barcode Tracking System Active
                    <span className="bg-teal-500/20 text-teal-300 text-[10px] uppercase tracking-wider font-extrabold px-2 py-0.5 rounded-full border border-teal-500/30">
                      Webcam & USB Reader Ready
                    </span>
                  </h3>
                  <p className="text-xs text-slate-300 mt-1">
                    Scan any product tag or shelf bin code to instantly adjust stock, log donations, or disburse items.
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowScannerModal(true)}
                className="w-full sm:w-auto bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-5 py-2.5 rounded-xl text-xs flex items-center justify-center gap-2 transition-all shadow-lg shadow-amber-500/10"
              >
                <Scan className="w-4 h-4" /> Open Barcode Scanner
              </button>
            </div>

            {/* KPI Summary Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              <div className="bg-slate-800/80 border border-slate-700/60 rounded-2xl p-5 shadow-lg relative overflow-hidden group">
                <div className="absolute right-4 top-4 p-3 bg-amber-500/10 text-amber-400 rounded-xl">
                  <DollarSign className="w-6 h-6" />
                </div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Total Stock Value</p>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-white mt-2">${totalValuation.toLocaleString('en-US', { minimumFractionDigits: 2 })}</h3>
                <p className="text-xs text-slate-400 mt-2 flex items-center gap-1">
                  <Package className="w-3.5 h-3.5 text-amber-400 inline" /> {totalItemsCount} units in stock
                </p>
              </div>

              <div className="bg-slate-800/80 border border-slate-700/60 rounded-2xl p-5 shadow-lg relative overflow-hidden group">
                <div className="absolute right-4 top-4 p-3 bg-teal-500/10 text-teal-400 rounded-xl">
                  <ArrowDownRight className="w-6 h-6" />
                </div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">YTD In-Kind Received</p>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-teal-400 mt-2">${currentYearDonationsVal.toLocaleString('en-US', { minimumFractionDigits: 2 })}</h3>
                <p className="text-xs text-slate-400 mt-2 flex items-center gap-1">
                  <Receipt className="w-3.5 h-3.5 text-teal-400" /> {donations.filter(d=>d.date.startsWith('2026')).length} donations logged
                </p>
              </div>

              <div className="bg-slate-800/80 border border-slate-700/60 rounded-2xl p-5 shadow-lg relative overflow-hidden group">
                <div className="absolute right-4 top-4 p-3 bg-indigo-500/10 text-indigo-400 rounded-xl">
                  <ArrowUpRight className="w-6 h-6" />
                </div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">YTD In-Kind Distributed</p>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-indigo-400 mt-2">${currentYearDistributionsVal.toLocaleString('en-US', { minimumFractionDigits: 2 })}</h3>
                <p className="text-xs text-slate-400 mt-2 flex items-center gap-1">
                  <Users className="w-3.5 h-3.5 text-indigo-400" /> {distributions.filter(d=>d.date.startsWith('2026')).length} outreach distributions
                </p>
              </div>

              <div className="bg-slate-800/80 border border-slate-700/60 rounded-2xl p-5 shadow-lg relative overflow-hidden group">
                <div className="absolute right-4 top-4 p-3 bg-rose-500/10 text-rose-400 rounded-xl">
                  <AlertTriangle className="w-6 h-6" />
                </div>
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Low Stock Alerts</p>
                <h3 className="text-2xl sm:text-3xl font-extrabold text-rose-400 mt-2">{lowStockItems.length} Items</h3>
                <p className="text-xs text-slate-400 mt-2">
                  {lowStockItems.length > 0 ? "Requires procurement or appeal" : "All item levels optimal"}
                </p>
              </div>
            </div>

            {/* Visual Overview Charts & Alerts */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              
              {/* Category Breakdown Chart */}
              <div className="lg:col-span-2 bg-slate-800/60 border border-slate-700/60 rounded-2xl p-6 shadow-md">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="text-lg font-bold text-white flex items-center gap-2">
                      <BarChart3 className="w-5 h-5 text-teal-400" /> Inventory Valuation by Category
                    </h3>
                    <p className="text-xs text-slate-400">Current Fair Market Value of stock on hand</p>
                  </div>
                </div>

                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={CATEGORIES.map(cat => {
                        const itemsInCat = inventory.filter(i => i.category === cat);
                        const value = itemsInCat.reduce((sum, item) => sum + (item.quantity * item.unitValue), 0);
                        return { name: cat.split(' ')[0], fullCat: cat, Value: value };
                      })}
                      margin={{ top: 10, right: 20, left: 0, bottom: 20 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                      <XAxis dataKey="name" stroke="#94a3b8" fontSize={11} interval={0} />
                      <YAxis stroke="#94a3b8" fontSize={11} tickFormatter={(val) => `$${val}`} />
                      <Tooltip 
                        contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px', color: '#f8fafc' }}
                        formatter={(val) => [`$${Number(val).toFixed(2)}`, 'Category Stock Value']}
                      />
                      <Bar dataKey="Value" fill="#0d9488" radius={[6, 6, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Low Stock Watchlist */}
              <div className="bg-slate-800/60 border border-slate-700/60 rounded-2xl p-6 shadow-md flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-lg font-bold text-white flex items-center gap-2">
                      <AlertTriangle className="w-5 h-5 text-rose-400" /> Low Stock Warning
                    </h3>
                    <span className="text-xs bg-rose-500/20 text-rose-300 px-2.5 py-1 rounded-full font-semibold">
                      {lowStockItems.length} Priority
                    </span>
                  </div>

                  {lowStockItems.length === 0 ? (
                    <div className="py-12 text-center text-slate-400">
                      <CheckCircle2 className="w-10 h-10 text-teal-400 mx-auto mb-2 opacity-80" />
                      <p className="text-sm">All inventory items are currently above minimum threshold levels.</p>
                    </div>
                  ) : (
                    <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
                      {lowStockItems.map(item => (
                        <div key={item.id} className="p-3 bg-slate-900/70 border border-slate-700/80 rounded-xl flex items-center justify-between">
                          <div>
                            <p className="text-sm font-semibold text-slate-200">{item.name}</p>
                            <p className="text-xs text-slate-400">{item.category}</p>
                          </div>
                          <div className="text-right">
                            <span className="text-xs font-bold text-rose-400 bg-rose-500/10 px-2 py-0.5 rounded border border-rose-500/20">
                              {item.quantity} left
                            </span>
                            <p className="text-[10px] text-slate-500 mt-1">Min: {item.minThreshold}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <button 
                  onClick={() => setShowItemModal(true)}
                  className="w-full mt-4 py-2.5 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-xl text-xs font-semibold flex items-center justify-center gap-2 transition-all"
                >
                  <Plus className="w-4 h-4" /> Add / Replenish Product Stock
                </button>
              </div>

            </div>
          </div>
        )}

        {activeTab === 'inventory' && (
          <div className="space-y-6">
            {/* Table Control Bar */}
            <div className="bg-slate-800/60 border border-slate-700/60 p-4 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex flex-col sm:flex-row items-center gap-3 w-full md:w-auto">
                <div className="relative w-full sm:w-72">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                  <input
                    type="text"
                    placeholder="Search by name or barcode ID..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 text-slate-200 text-sm rounded-xl pl-9 pr-4 py-2 focus:outline-none focus:border-amber-400"
                  />
                </div>

                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="w-full sm:w-auto bg-slate-900 border border-slate-700 text-slate-200 text-sm rounded-xl px-3 py-2 focus:outline-none focus:border-amber-400"
                >
                  <option value="All">All Categories</option>
                  {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>

              <div className="flex items-center gap-2 w-full md:w-auto">
                <button
                  onClick={() => setShowScannerModal(true)}
                  className="bg-amber-500 hover:bg-amber-400 text-slate-950 px-3.5 py-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 shadow transition-all"
                >
                  <Scan className="w-4 h-4" /> Scan Barcode
                </button>
                <button
                  onClick={() => setShowItemModal(true)}
                  className="bg-teal-600 hover:bg-teal-500 text-white px-4 py-2 rounded-xl text-xs font-semibold flex items-center justify-center gap-1.5 shadow-md transition-all"
                >
                  <Plus className="w-4 h-4" /> Add Master Product
                </button>
              </div>
            </div>

            {/* Inventory List Table */}
            <div className="bg-slate-800/60 border border-slate-700/60 rounded-2xl overflow-hidden shadow-xl">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-slate-300">
                  <thead className="bg-slate-950/80 text-xs text-slate-400 uppercase tracking-wider border-b border-slate-700/80">
                    <tr>
                      <th className="py-3.5 px-4">Item & Barcode Tag</th>
                      <th className="py-3.5 px-4">Category</th>
                      <th className="py-3.5 px-4">Location</th>
                      <th className="py-3.5 px-4 text-center">In Stock Adjustment</th>
                      <th className="py-3.5 px-4 text-right">Unit FMV</th>
                      <th className="py-3.5 px-4 text-right">Total Value</th>
                      <th className="py-3.5 px-4 text-center">Label</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-700/60">
                    {inventory
                      .filter(item => {
                        const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
                                              item.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                              (item.barcode && item.barcode.toLowerCase().includes(searchTerm.toLowerCase()));
                        const matchesCategory = categoryFilter === 'All' || item.category === categoryFilter;
                        return matchesSearch && matchesCategory;
                      })
                      .map((item) => {
                        const totalVal = item.quantity * item.unitValue;
                        const isLow = item.quantity <= item.minThreshold;
                        return (
                          <tr key={item.id} className="hover:bg-slate-700/30 transition-colors">
                            <td className="py-3.5 px-4">
                              <div className="flex items-center gap-3">
                                <div className="hidden sm:block">
                                  <BarcodeSVG value={item.barcode || item.id} width={100} height={32} showText={false} />
                                </div>
                                <div>
                                  <span className="text-xs font-mono text-amber-400 block font-semibold">{item.barcode || item.id}</span>
                                  <span className="font-semibold text-white">{item.name}</span>
                                </div>
                              </div>
                            </td>
                            <td className="py-3.5 px-4">
                              <span className="bg-slate-900 border border-slate-700 px-2.5 py-1 rounded-md text-xs text-slate-300">
                                {item.category}
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-slate-400 text-xs">{item.location}</td>
                            
                            {/* Stock Adjustment Controls */}
                            <td className="py-3.5 px-4 text-center">
                              <div className="inline-flex items-center bg-slate-950 rounded-xl border border-slate-700 p-1">
                                <button
                                  onClick={() => handleUpdateStockQuantity(item.id, -1)}
                                  className="p-1 hover:bg-slate-800 text-slate-400 hover:text-rose-400 rounded-lg transition-colors"
                                  title="Reduce 1 unit"
                                >
                                  <Minus className="w-3.5 h-3.5" />
                                </button>
                                <span className={`px-3 font-extrabold text-sm ${isLow ? 'text-rose-400' : 'text-white'}`}>
                                  {item.quantity}
                                </span>
                                <button
                                  onClick={() => handleUpdateStockQuantity(item.id, 1)}
                                  className="p-1 hover:bg-slate-800 text-slate-400 hover:text-teal-400 rounded-lg transition-colors"
                                  title="Add 1 unit"
                                >
                                  <Plus className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </td>

                            <td className="py-3.5 px-4 text-right text-slate-300">${item.unitValue.toFixed(2)}</td>
                            <td className="py-3.5 px-4 text-right font-bold text-amber-400">${totalVal.toFixed(2)}</td>
                            <td className="py-3.5 px-4 text-center">
                              <button
                                onClick={() => setSelectedLabelItem(item)}
                                className="p-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl text-xs text-slate-300 hover:text-amber-400 flex items-center gap-1 mx-auto transition-all"
                                title="Print Barcode Tag"
                              >
                                <Printer className="w-3.5 h-3.5" /> Label
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* DONATIONS TAB */}
        {activeTab === 'donations' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-800/60 p-4 border border-slate-700/60 rounded-2xl">
              <div>
                <h3 className="text-lg font-bold text-white">In-Kind Donations Journal</h3>
                <p className="text-xs text-slate-400">Track all received physical donations, valuations, and generate 501(c)(3) receipts</p>
              </div>
              <button
                onClick={() => setShowDonationModal(true)}
                className="bg-teal-600 hover:bg-teal-500 text-white px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 shadow-md"
              >
                <Plus className="w-4 h-4" /> Log New In-Kind Contribution
              </button>
            </div>

            <div className="space-y-4">
              {donations.map((don) => (
                <div key={don.id} className="bg-slate-800/60 border border-slate-700/60 rounded-2xl p-5 shadow-md hover:border-slate-600 transition-all">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-700/60">
                    <div>
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-mono bg-teal-500/10 text-teal-400 border border-teal-500/30 px-2 py-0.5 rounded">
                          {don.id}
                        </span>
                        <h4 className="text-base font-bold text-white">{don.donorName}</h4>
                        {don.isAnonymous && <span className="text-xs bg-slate-700 text-slate-300 px-2 py-0.5 rounded">(Anonymous)</span>}
                      </div>
                      <p className="text-xs text-slate-400 mt-1">
                        Received on <strong className="text-slate-300">{don.date}</strong> &bull; Contact: {don.donorEmail || don.donorPhone || 'N/A'}
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <div className="text-right">
                        <span className="text-xs text-slate-400 uppercase font-semibold block">Total Valuation</span>
                        <span className="text-xl font-extrabold text-teal-400">${don.totalValuation.toFixed(2)}</span>
                      </div>

                      <div className="flex items-center gap-2 border-l border-slate-700 pl-3">
                        <button
                          onClick={() => openDocumentViewer('receipt', don)}
                          className="bg-slate-700 hover:bg-slate-600 text-slate-100 text-xs font-medium px-3 py-2 rounded-lg flex items-center gap-1.5 transition-colors"
                        >
                          <Receipt className="w-3.5 h-3.5 text-amber-400" /> Tax Receipt
                        </button>
                        <button
                          onClick={() => openDocumentViewer('thankyou', don)}
                          className="bg-teal-600/20 hover:bg-teal-600/30 text-teal-300 border border-teal-500/30 text-xs font-medium px-3 py-2 rounded-lg flex items-center gap-1.5 transition-colors"
                        >
                          <Sparkles className="w-3.5 h-3.5 text-teal-400" /> AI Thank-You Note
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* Donated Items List */}
                  <div className="mt-4">
                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Contributed Items</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                      {don.items.map((item, idx) => (
                        <div key={idx} className="bg-slate-900/60 border border-slate-700/50 p-2.5 rounded-xl text-xs flex justify-between items-center">
                          <div>
                            <span className="font-semibold text-slate-200 block">{item.name}</span>
                            <span className="text-[10px] text-slate-400">{item.quantity} units @ ${item.unitValue.toFixed(2)} / ea</span>
                          </div>
                          <span className="font-bold text-slate-300">${item.totalValue.toFixed(2)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* DISTRIBUTIONS TAB */}
        {activeTab === 'distributions' && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-800/60 p-4 border border-slate-700/60 rounded-2xl">
              <div>
                <h3 className="text-lg font-bold text-white">Disbursements & Outreach Log</h3>
                <p className="text-xs text-slate-400">Track distribution of goods to partner agencies, families, and community projects</p>
              </div>
              <button
                onClick={() => setShowDistributionModal(true)}
                className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 shadow-md"
              >
                <Plus className="w-4 h-4" /> Log New Distribution
              </button>
            </div>

            <div className="space-y-4">
              {distributions.map((dist) => (
                <div key={dist.id} className="bg-slate-800/60 border border-slate-700/60 rounded-2xl p-5 shadow-md">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-700/60">
                    <div>
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-mono bg-indigo-500/10 text-indigo-400 border border-indigo-500/30 px-2 py-0.5 rounded">
                          {dist.id}
                        </span>
                        <h4 className="text-base font-bold text-white">{dist.recipientName}</h4>
                        <span className="text-xs bg-slate-700 text-slate-300 px-2.5 py-0.5 rounded-full font-medium">
                          {dist.recipientType}
                        </span>
                      </div>
                      <p className="text-xs text-slate-400 mt-1">
                        Disbursed on <strong className="text-slate-300">{dist.date}</strong> &bull; Contact: {dist.contactPerson || 'N/A'}
                      </p>
                      {dist.purpose && <p className="text-xs text-slate-300 mt-1 italic">"{dist.purpose}"</p>}
                    </div>

                    <div className="text-right">
                      <span className="text-xs text-slate-400 uppercase font-semibold block">Distributed Value</span>
                      <span className="text-xl font-extrabold text-indigo-400">${dist.totalValuation.toFixed(2)}</span>
                    </div>
                  </div>

                  <div className="mt-4">
                    <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Disbursed Goods</p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                      {dist.items.map((item, idx) => (
                        <div key={idx} className="bg-slate-900/60 border border-slate-700/50 p-2.5 rounded-xl text-xs flex justify-between items-center">
                          <div>
                            <span className="font-semibold text-slate-200 block">{item.name}</span>
                            <span className="text-[10px] text-slate-400">{item.quantity} units disbursed</span>
                          </div>
                          <span className="font-bold text-slate-300">${item.totalValue.toFixed(2)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* REPORTS TAB */}
        {activeTab === 'reports' && (
          <div className="space-y-6">
            <div className="bg-slate-800/60 border border-slate-700/60 p-5 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4">
              <div>
                <h3 className="text-lg font-bold text-white flex items-center gap-2">
                  <FileText className="w-5 h-5 text-amber-400" /> Non-Profit Impact & Inventory Reports
                </h3>
                <p className="text-xs text-slate-400">Generate monthly, yearly, and product distribution summaries</p>
              </div>

              <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
                <select
                  value={reportType}
                  onChange={(e) => setReportType(e.target.value)}
                  className="bg-slate-900 border border-slate-700 text-slate-200 text-sm rounded-xl px-3 py-2 focus:outline-none focus:border-amber-400"
                >
                  <option value="monthly">Monthly Summary</option>
                  <option value="yearly">Yearly Impact</option>
                  <option value="product">Product & Category Valuation</option>
                </select>

                {reportType === 'monthly' && (
                  <select
                    value={reportMonth}
                    onChange={(e) => setReportMonth(e.target.value)}
                    className="bg-slate-900 border border-slate-700 text-slate-200 text-sm rounded-xl px-3 py-2 focus:outline-none focus:border-amber-400"
                  >
                    <option value="01">January</option>
                    <option value="02">February</option>
                    <option value="03">March</option>
                    <option value="04">April</option>
                    <option value="05">May</option>
                    <option value="06">June</option>
                    <option value="07">July</option>
                    <option value="08">August</option>
                    <option value="09">September</option>
                    <option value="10">October</option>
                    <option value="11">November</option>
                    <option value="12">December</option>
                  </select>
                )}

                <select
                  value={reportYear}
                  onChange={(e) => setReportYear(e.target.value)}
                  className="bg-slate-900 border border-slate-700 text-slate-200 text-sm rounded-xl px-3 py-2 focus:outline-none focus:border-amber-400"
                >
                  <option value="2026">2026</option>
                  <option value="2025">2025</option>
                </select>

                <button
                  onClick={() => window.print()}
                  className="bg-slate-700 hover:bg-slate-600 text-white text-xs font-semibold px-3.5 py-2 rounded-xl flex items-center gap-2 transition-all"
                >
                  <Printer className="w-4 h-4" /> Print / Export PDF
                </button>
              </div>
            </div>

            <div className="bg-slate-800/60 border border-slate-700/60 rounded-2xl p-6 space-y-6">
              <div className="flex justify-between items-start border-b border-slate-700/80 pb-4">
                <div>
                  <h2 className="text-xl font-bold text-amber-400 uppercase tracking-wide">
                    {reportType === 'monthly' && `Monthly In-Kind Report (${reportMonth}/${reportYear})`}
                    {reportType === 'yearly' && `Annual Statement of Gifts & Disbursements (${reportYear})`}
                    {reportType === 'product' && `Product Inventory Valuation & Stock Summary`}
                  </h2>
                  <p className="text-xs text-slate-400 mt-1">Prepared for Matthew's Light Board & Audit Records</p>
                </div>
                <div className="text-right text-xs text-slate-400">
                  <p>Date Generated: {new Date().toLocaleDateString()}</p>
                </div>
              </div>

              {reportType === 'product' && (
                <div className="space-y-4">
                  <table className="w-full text-left text-xs text-slate-300">
                    <thead className="bg-slate-950 text-slate-400 uppercase tracking-wider">
                      <tr>
                        <th className="p-3">Barcode</th>
                        <th className="p-3">Product Name</th>
                        <th className="p-3">Category</th>
                        <th className="p-3 text-right">Unit FMV</th>
                        <th className="p-3 text-right">In Stock Qty</th>
                        <th className="p-3 text-right">Total Fair Market Value</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-700/60">
                      {inventory.map((item) => (
                        <tr key={item.id} className="hover:bg-slate-700/30">
                          <td className="p-3 font-mono text-amber-400 font-bold">{item.barcode || item.id}</td>
                          <td className="p-3 font-semibold text-white">{item.name}</td>
                          <td className="p-3 text-slate-400">{item.category}</td>
                          <td className="p-3 text-right">${item.unitValue.toFixed(2)}</td>
                          <td className="p-3 text-right font-bold text-white">{item.quantity}</td>
                          <td className="p-3 text-right font-bold text-amber-400">${(item.quantity * item.unitValue).toFixed(2)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* SETTINGS TAB */}
        {activeTab === 'settings' && (
          <div className="max-w-3xl mx-auto bg-slate-800/60 border border-slate-700/60 rounded-2xl p-6 space-y-6">
            <div>
              <h3 className="text-lg font-bold text-white flex items-center gap-2">
                <Settings className="w-5 h-5 text-teal-400" /> Non-Profit Organization Details
              </h3>
              <p className="text-xs text-slate-400">These details populate official 501(c)(3) tax receipts and thank you letters.</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs text-slate-300 font-medium block mb-1">Organization Name</label>
                <input
                  type="text"
                  value={orgInfo.name}
                  onChange={(e) => setOrgInfo({...orgInfo, name: e.target.value})}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-teal-400"
                />
              </div>

              <div>
                <label className="text-xs text-slate-300 font-medium block mb-1">Tax ID / EIN (501c3)</label>
                <input
                  type="text"
                  value={orgInfo.ein}
                  onChange={(e) => setOrgInfo({...orgInfo, ein: e.target.value})}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-teal-400"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="text-xs text-slate-300 font-medium block mb-1">Official Address</label>
                <input
                  type="text"
                  value={orgInfo.address}
                  onChange={(e) => setOrgInfo({...orgInfo, address: e.target.value})}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-teal-400"
                />
              </div>

              <div>
                <label className="text-xs text-slate-300 font-medium block mb-1">Phone Number</label>
                <input
                  type="text"
                  value={orgInfo.phone}
                  onChange={(e) => setOrgInfo({...orgInfo, phone: e.target.value})}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-teal-400"
                />
              </div>

              <div>
                <label className="text-xs text-slate-300 font-medium block mb-1">Contact Email</label>
                <input
                  type="text"
                  value={orgInfo.email}
                  onChange={(e) => setOrgInfo({...orgInfo, email: e.target.value})}
                  className="w-full bg-slate-900 border border-slate-700 rounded-xl px-3 py-2 text-sm text-white focus:outline-none focus:border-teal-400"
                />
              </div>
            </div>
          </div>
        )}
      </main>

      {/* MODALS */}
      {showDonationModal && (
        <DonationFormModal
          inventory={inventory}
          categories={CATEGORIES}
          onClose={() => setShowDonationModal(false)}
          onSubmit={(donationData) => {
            handleRecordDonation(donationData);
            setShowDonationModal(false);
          }}
        />
      )}

      {showDistributionModal && (
        <DistributionFormModal
          inventory={inventory}
          onClose={() => setShowDistributionModal(false)}
          onSubmit={(distData) => {
            const success = handleRecordDistribution(distData);
            if (success) setShowDistributionModal(false);
          }}
        />
      )}

      {showItemModal && (
        <ItemFormModal
          categories={CATEGORIES}
          onClose={() => setShowItemModal(false)}
          onSubmit={(itemData) => {
            handleAddNewItem(itemData);
            setShowItemModal(false);
          }}
        />
      )}

      {showPrintModal && printDocument && (
        <DocumentViewerModal
          document={printDocument}
          orgInfo={orgInfo}
          aiNote={aiNote}
          isGeneratingAi={isGeneratingAi}
          aiPromptStyle={aiPromptStyle}
          setAiPromptStyle={setAiPromptStyle}
          onRegenerateAi={() => generateAiThankYouLetter(printDocument.donation)}
          onClose={() => setShowPrintModal(false)}
        />
      )}

      {/* BARCODE SCANNER MODAL */}
      {showScannerModal && (
        <BarcodeScannerModal
          inventory={inventory}
          onClose={() => setShowScannerModal(false)}
          onUpdateStock={handleUpdateStockQuantity}
          onRecordDonationQuick={(dData) => {
            handleRecordDonation(dData);
            setShowScannerModal(false);
          }}
          onRecordDistQuick={(distData) => {
            const ok = handleRecordDistribution(distData);
            if (ok) setShowScannerModal(false);
          }}
        />
      )}

      {/* SINGLE BARCODE LABEL PRINT MODAL */}
      {selectedLabelItem && (
        <BarcodeLabelPrintModal
          item={selectedLabelItem}
          orgInfo={orgInfo}
          onClose={() => setSelectedLabelItem(null)}
        />
      )}
    </div>
  );
}

function BarcodeScannerModal({ inventory, onClose, onUpdateStock, onRecordDonationQuick, onRecordDistQuick }) {
  const [scannedCode, setScannedCode] = useState('');
  const [manualCode, setManualCode] = useState('');
  const [matchedItem, setMatchedItem] = useState(null);
  const [activeMode, setActiveMode] = useState('camera'); // 'camera' or 'usb'
  const [cameraActive, setCameraActive] = useState(false);
  const [hasSound, setHasSound] = useState(true);
  const videoRef = useRef(null);

  // Synthesize audio scan beep
  const playBeepSound = () => {
    if (!hasSound) return;
    try {
      const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(880, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.12, audioCtx.currentTime);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.12);
    } catch (e) {
      // Audio fallback silent
    }
  };

  const handleScanSuccess = (code) => {
    playBeepSound();
    setScannedCode(code);
    const item = inventory.find(i => 
      i.barcode?.toLowerCase() === code.toLowerCase() || 
      i.id.toLowerCase() === code.toLowerCase()
    );
    setMatchedItem(item || null);
  };

  // Turn on Camera Stream
  useEffect(() => {
    let stream = null;
    if (activeMode === 'camera') {
      navigator.mediaDevices?.getUserMedia({ video: { facingMode: 'environment' } })
        .then((s) => {
          stream = s;
          if (videoRef.current) {
            videoRef.current.srcObject = s;
            setCameraActive(true);
          }
        })
        .catch(() => {
          setCameraActive(false);
        });
    } else {
      setCameraActive(false);
    }

    return () => {
      if (stream) {
        stream.getTracks().forEach(t => t.stop());
      }
    };
  }, [activeMode]);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-xl p-6 shadow-2xl my-8">
        
        {/* Header */}
        <div className="flex justify-between items-center pb-4 border-b border-slate-800">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-amber-500/20 text-amber-400 rounded-xl">
              <Scan className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">Barcode Reader & Stock Tracker</h3>
              <p className="text-xs text-slate-400">Scan product tag or enter barcode ID</p>
            </div>
          </div>
          
          <div className="flex items-center gap-2">
            <button 
              onClick={() => setHasSound(!hasSound)}
              className="p-1.5 text-slate-400 hover:text-white bg-slate-800 rounded-lg"
              title="Toggle scan sound"
            >
              {hasSound ? <Volume2 className="w-4 h-4 text-teal-400" /> : <VolumeX className="w-4 h-4 text-slate-500" />}
            </button>
            <button onClick={onClose} className="text-slate-400 hover:text-white"><X className="w-5 h-5" /></button>
          </div>
        </div>

        {/* Input Mode Selector Tabs */}
        <div className="flex bg-slate-950 p-1 rounded-xl mt-4 border border-slate-800">
          <button
            onClick={() => setActiveMode('camera')}
            className={`flex-1 py-2 text-xs font-bold rounded-lg flex items-center justify-center gap-2 transition-all ${
              activeMode === 'camera' ? 'bg-amber-500 text-slate-950 shadow' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Camera className="w-4 h-4" /> Camera Scanner
          </button>
          <button
            onClick={() => setActiveMode('usb')}
            className={`flex-1 py-2 text-xs font-bold rounded-lg flex items-center justify-center gap-2 transition-all ${
              activeMode === 'usb' ? 'bg-amber-500 text-slate-950 shadow' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            <Keyboard className="w-4 h-4" /> USB Hardware Gun / Manual
          </button>
        </div>

        {/* CAMERA SCANNER VIEW */}
        {activeMode === 'camera' && (
          <div className="mt-4 space-y-3">
            <div className="relative bg-slate-950 rounded-2xl overflow-hidden border border-slate-800 aspect-video flex items-center justify-center">
              {cameraActive ? (
                <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
              ) : (
                <div className="text-center p-6 text-slate-500">
                  <Camera className="w-12 h-12 mx-auto mb-2 opacity-50 text-amber-400" />
                  <p className="text-xs">Camera preview active. Position barcode in crosshairs.</p>
                </div>
              )}

              {/* Laser Target Overlay */}
              <div className="absolute inset-0 border-2 border-dashed border-amber-500/40 m-8 rounded-xl pointer-events-none flex items-center justify-center">
                <div className="w-full h-0.5 bg-rose-500 shadow-[0_0_8px_rgba(244,63,94,0.8)] animate-pulse" />
              </div>
            </div>
          </div>
        )}

        {/* MANUAL OR USB GUN INPUT */}
        {activeMode === 'usb' && (
          <div className="mt-4 space-y-3">
            <div className="p-4 bg-slate-950 border border-slate-800 rounded-2xl">
              <label className="text-xs font-semibold text-amber-400 block mb-1">USB Scanner Gun or Code Entry</label>
              <div className="flex gap-2">
                <input
                  type="text"
                  autoFocus
                  placeholder="Scan with gun or type code (e.g. INV-101)"
                  value={manualCode}
                  onChange={(e) => setManualCode(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      handleScanSuccess(manualCode);
                      setManualCode('');
                    }
                  }}
                  className="flex-1 bg-slate-900 border border-slate-700 text-sm text-white rounded-xl px-3 py-2 font-mono"
                />
                <button
                  onClick={() => {
                    handleScanSuccess(manualCode);
                    setManualCode('');
                  }}
                  className="bg-amber-500 text-slate-950 font-bold px-4 py-2 rounded-xl text-xs"
                >
                  Lookup
                </button>
              </div>
            </div>
          </div>
        )}

        {/* CLICKABLE DEMO TEST BARCODES */}
        <div className="mt-4 p-3 bg-slate-950/60 border border-slate-800 rounded-xl">
          <p className="text-[11px] font-bold text-slate-400 uppercase tracking-wider mb-2">Click Sample Barcode to Test Scan:</p>
          <div className="flex flex-wrap gap-2">
            {inventory.slice(0, 5).map(item => (
              <button
                key={item.id}
                onClick={() => handleScanSuccess(item.barcode || item.id)}
                className="bg-slate-800 hover:bg-slate-700 border border-slate-700 px-2.5 py-1 rounded-lg text-xs font-mono text-amber-400 transition-all flex items-center gap-1.5"
              >
                <BarcodeSVG value={item.barcode || item.id} width={50} height={18} showText={false} />
                <span>{item.barcode || item.id}</span>
              </button>
            ))}
          </div>
        </div>

        {/* SCANNED RESULT CARD */}
        {scannedCode && (
          <div className="mt-4 p-4 bg-slate-800 border border-slate-700 rounded-2xl space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-slate-700">
              <span className="text-xs font-mono text-teal-400 font-bold">Scanned Barcode: [{scannedCode}]</span>
              {matchedItem ? (
                <span className="text-[11px] bg-teal-500/20 text-teal-300 font-bold px-2 py-0.5 rounded-full border border-teal-500/30">
                  Item Found
                </span>
              ) : (
                <span className="text-[11px] bg-rose-500/20 text-rose-300 font-bold px-2 py-0.5 rounded-full border border-rose-500/30">
                  Unrecognized Code
                </span>
              )}
            </div>

            {matchedItem ? (
              <div className="space-y-3">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="text-base font-bold text-white">{matchedItem.name}</h4>
                    <p className="text-xs text-slate-400">{matchedItem.category} &bull; Location: {matchedItem.location}</p>
                  </div>
                  <div className="text-right">
                    <span className="text-xs text-slate-400 block">Current Stock</span>
                    <span className="text-xl font-black text-amber-400">{matchedItem.quantity} units</span>
                  </div>
                </div>

                {/* Instant Quick Actions */}
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-slate-700/60">
                  <button
                    onClick={() => onUpdateStock(matchedItem.id, 1)}
                    className="py-2 px-3 bg-teal-600 hover:bg-teal-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all"
                  >
                    <Plus className="w-4 h-4" /> Receive +1 Unit
                  </button>
                  <button
                    onClick={() => onUpdateStock(matchedItem.id, -1)}
                    className="py-2 px-3 bg-rose-600/80 hover:bg-rose-500 text-white rounded-xl text-xs font-bold flex items-center justify-center gap-1.5 transition-all"
                  >
                    <Minus className="w-4 h-4" /> Disburse -1 Unit
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-xs text-slate-300">
                No existing product matches this barcode. You can register a new master product or add it during donation entry.
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

function BarcodeLabelPrintModal({ item, orgInfo, onClose }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-md p-6 shadow-2xl space-y-4">
        <div className="flex justify-between items-center pb-3 border-b border-slate-800">
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Printer className="w-4 h-4 text-amber-400" /> Print Product Barcode Tag
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white"><X className="w-5 h-5" /></button>
        </div>

        <div className="p-6 bg-white text-slate-950 rounded-xl border border-slate-300 text-center space-y-2" id="printable-barcode-tag">
          <p className="text-[10px] uppercase font-bold tracking-wider text-slate-600">{orgInfo.name}</p>
          <p className="text-base font-extrabold text-slate-900 leading-tight">{item.name}</p>
          <p className="text-xs text-slate-600 font-semibold">{item.category} &bull; Loc: {item.location}</p>
          
          <div className="pt-2 flex justify-center">
            <BarcodeSVG value={item.barcode || item.id} width={200} height={60} />
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2 border-t border-slate-800">
          <button onClick={onClose} className="px-4 py-2 text-slate-400 text-xs font-semibold">Close</button>
          <button
            onClick={() => window.print()}
            className="px-5 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded-xl text-xs flex items-center gap-1.5 shadow"
          >
            <Printer className="w-4 h-4" /> Print Label
          </button>
        </div>
      </div>
    </div>
  );
}

function DonationFormModal({ inventory, categories, onClose, onSubmit }) {
  const [donorName, setDonorName] = useState('');
  const [donorEmail, setDonorEmail] = useState('');
  const [donorAddress, setDonorAddress] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');

  const [items, setItems] = useState([
    { itemId: inventory[0]?.id || '', name: inventory[0]?.name || '', category: categories[0], quantity: 1, unitValue: inventory[0]?.unitValue || 20.00 }
  ]);

  const handleAddItemRow = () => {
    setItems([...items, { itemId: inventory[0]?.id || '', name: inventory[0]?.name || '', category: categories[0], quantity: 1, unitValue: 10.00 }]);
  };

  const handleItemChange = (index, field, value) => {
    const updated = [...items];
    updated[index][field] = value;

    if (field === 'itemId') {
      const selected = inventory.find(i => i.id === value || i.barcode === value);
      if (selected) {
        updated[index].name = selected.name;
        updated[index].category = selected.category;
        updated[index].unitValue = selected.unitValue;
      }
    }
    setItems(updated);
  };

  const totalValuation = items.reduce((sum, i) => sum + (Number(i.quantity) * Number(i.unitValue)), 0);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!donorName.trim()) return;

    const formattedItems = items.map(i => ({
      ...i,
      quantity: Number(i.quantity),
      unitValue: Number(i.unitValue),
      totalValue: Number(i.quantity) * Number(i.unitValue)
    }));

    onSubmit({
      id: `DON-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`,
      donorName,
      donorEmail,
      donorAddress,
      isAnonymous: false,
      date,
      items: formattedItems,
      totalValuation,
      notes
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-2xl p-6 shadow-2xl my-8">
        <div className="flex justify-between items-center pb-4 border-b border-slate-800">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <ArrowDownRight className="w-5 h-5 text-teal-400" /> Record In-Kind Contribution
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white"><X className="w-5 h-5" /></button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-slate-300 font-medium block mb-1">Donor Name *</label>
              <input
                type="text"
                required
                placeholder="e.g. Grace Community Church"
                value={donorName}
                onChange={(e) => setDonorName(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 text-sm text-white rounded-xl px-3 py-2"
              />
            </div>

            <div>
              <label className="text-xs text-slate-300 font-medium block mb-1">Date Received</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 text-sm text-white rounded-xl px-3 py-2"
              />
            </div>
          </div>

          <div className="space-y-3 pt-2">
            <div className="flex justify-between items-center">
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">Donated Items Schedule</label>
              <button
                type="button"
                onClick={handleAddItemRow}
                className="text-xs text-teal-400 hover:underline flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Add Row
              </button>
            </div>

            {items.map((row, idx) => (
              <div key={idx} className="p-3 bg-slate-950/60 border border-slate-800 rounded-xl grid grid-cols-12 gap-2 items-center">
                <div className="col-span-5">
                  <select
                    value={row.itemId}
                    onChange={(e) => handleItemChange(idx, 'itemId', e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 text-xs text-white rounded-lg px-2 py-1.5"
                  >
                    {inventory.map(inv => (
                      <option key={inv.id} value={inv.id}>[{inv.barcode}] {inv.name}</option>
                    ))}
                  </select>
                </div>

                <div className="col-span-3">
                  <input
                    type="number"
                    min="1"
                    placeholder="Qty"
                    value={row.quantity}
                    onChange={(e) => handleItemChange(idx, 'quantity', e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 text-xs text-white rounded-lg px-2 py-1.5"
                  />
                </div>

                <div className="col-span-3">
                  <input
                    type="number"
                    step="0.01"
                    placeholder="FMV $"
                    value={row.unitValue}
                    onChange={(e) => handleItemChange(idx, 'unitValue', e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 text-xs text-white rounded-lg px-2 py-1.5"
                  />
                </div>

                <div className="col-span-1 text-center">
                  <button type="button" onClick={() => setItems(items.filter((_, i) => i !== idx))} className="text-rose-400">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="p-3 bg-teal-500/10 border border-teal-500/20 rounded-xl flex justify-between items-center">
            <span className="text-xs text-teal-300 font-semibold">Total Fair Market Valuation:</span>
            <span className="text-lg font-extrabold text-teal-400">${totalValuation.toFixed(2)}</span>
          </div>

          <div className="pt-4 flex justify-end gap-3 border-t border-slate-800">
            <button type="button" onClick={onClose} className="px-4 py-2 text-slate-400 text-xs font-semibold">Cancel</button>
            <button type="submit" className="px-5 py-2 bg-teal-600 hover:bg-teal-500 text-white rounded-xl text-xs font-semibold shadow-md">
              Save & Auto Update Stock
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function DistributionFormModal({ inventory, onClose, onSubmit }) {
  const [recipientName, setRecipientName] = useState('');
  const [recipientType, setRecipientType] = useState('Partner Organization');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [purpose, setPurpose] = useState('');

  const [items, setItems] = useState([
    { itemId: inventory[0]?.id || '', name: inventory[0]?.name || '', quantity: 1, unitValue: inventory[0]?.unitValue || 10 }
  ]);

  const handleAddItemRow = () => {
    setItems([...items, { itemId: inventory[0]?.id || '', name: inventory[0]?.name || '', quantity: 1, unitValue: inventory[0]?.unitValue || 10 }]);
  };

  const handleItemChange = (index, field, value) => {
    const updated = [...items];
    updated[index][field] = value;

    if (field === 'itemId') {
      const selected = inventory.find(i => i.id === value || i.barcode === value);
      if (selected) {
        updated[index].name = selected.name;
        updated[index].unitValue = selected.unitValue;
      }
    }
    setItems(updated);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!recipientName.trim()) return;

    const formattedItems = items.map(i => ({
      ...i,
      quantity: Number(i.quantity),
      unitValue: Number(i.unitValue),
      totalValue: Number(i.quantity) * Number(i.unitValue)
    }));

    onSubmit({
      id: `DIST-${new Date().getFullYear()}-${Math.floor(100 + Math.random() * 900)}`,
      recipientName,
      recipientType,
      date,
      items: formattedItems,
      totalValuation: formattedItems.reduce((s, i) => s + i.totalValue, 0),
      purpose
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-2xl p-6 shadow-2xl my-8">
        <div className="flex justify-between items-center pb-4 border-b border-slate-800">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <ArrowUpRight className="w-5 h-5 text-indigo-400" /> Log Goods Disbursement
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white"><X className="w-5 h-5" /></button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-xs text-slate-300 font-medium block mb-1">Recipient / Partner *</label>
              <input
                type="text"
                required
                placeholder="e.g. Hope Harbor Shelter"
                value={recipientName}
                onChange={(e) => setRecipientName(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 text-sm text-white rounded-xl px-3 py-2"
              />
            </div>

            <div>
              <label className="text-xs text-slate-300 font-medium block mb-1">Date Disbursed</label>
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 text-sm text-white rounded-xl px-3 py-2"
              />
            </div>
          </div>

          <div className="space-y-3 pt-2">
            <div className="flex justify-between items-center">
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">Disbursed Goods</label>
              <button type="button" onClick={handleAddItemRow} className="text-xs text-indigo-400 hover:underline flex items-center gap-1">
                <Plus className="w-3.5 h-3.5" /> Add Item
              </button>
            </div>

            {items.map((row, idx) => (
              <div key={idx} className="p-3 bg-slate-950/60 border border-slate-800 rounded-xl grid grid-cols-12 gap-2 items-center">
                <div className="col-span-7">
                  <select
                    value={row.itemId}
                    onChange={(e) => handleItemChange(idx, 'itemId', e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 text-xs text-white rounded-lg px-2 py-1.5"
                  >
                    {inventory.map(inv => (
                      <option key={inv.id} value={inv.id}>[{inv.barcode}] {inv.name} (Stock: {inv.quantity})</option>
                    ))}
                  </select>
                </div>

                <div className="col-span-4">
                  <input
                    type="number"
                    min="1"
                    placeholder="Qty"
                    value={row.quantity}
                    onChange={(e) => handleItemChange(idx, 'quantity', e.target.value)}
                    className="w-full bg-slate-800 border border-slate-700 text-xs text-white rounded-lg px-2 py-1.5"
                  />
                </div>

                <div className="col-span-1 text-center">
                  <button type="button" onClick={() => setItems(items.filter((_, i) => i !== idx))} className="text-rose-400">
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-4 flex justify-end gap-3 border-t border-slate-800">
            <button type="button" onClick={onClose} className="px-4 py-2 text-slate-400 text-xs font-semibold">Cancel</button>
            <button type="submit" className="px-5 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-semibold shadow-md">
              Confirm Disbursement & Deduct Stock
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function ItemFormModal({ categories, onClose, onSubmit }) {
  const [name, setName] = useState('');
  const [barcode, setBarcode] = useState(`INV-${Math.floor(100 + Math.random() * 900)}`);
  const [category, setCategory] = useState(categories[0]);
  const [quantity, setQuantity] = useState(10);
  const [unitValue, setUnitValue] = useState(15.00);
  const [minThreshold, setMinThreshold] = useState(10);
  const [location, setLocation] = useState('Main Warehouse');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    onSubmit({
      id: barcode,
      barcode,
      name,
      category,
      quantity: Number(quantity),
      unitValue: Number(unitValue),
      minThreshold: Number(minThreshold),
      location
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-md p-6 shadow-2xl">
        <div className="flex justify-between items-center pb-4 border-b border-slate-800">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Package className="w-5 h-5 text-amber-400" /> Add Master Product
          </h3>
          <button onClick={onClose} className="text-slate-400 hover:text-white"><X className="w-5 h-5" /></button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          <div>
            <label className="text-xs text-slate-300 font-medium block mb-1">Product Description / Title *</label>
            <input
              type="text"
              required
              placeholder="e.g. Hygiene Care Kits"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 text-sm text-white rounded-xl px-3 py-2"
            />
          </div>

          <div>
            <label className="text-xs text-slate-300 font-medium block mb-1">Barcode ID / Code *</label>
            <input
              type="text"
              required
              value={barcode}
              onChange={(e) => setBarcode(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 text-sm text-amber-400 font-mono font-bold rounded-xl px-3 py-2"
            />
          </div>

          <div>
            <label className="text-xs text-slate-300 font-medium block mb-1">Category</label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full bg-slate-800 border border-slate-700 text-sm text-white rounded-xl px-3 py-2"
            >
              {categories.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs text-slate-300 font-medium block mb-1">Initial Stock Qty</label>
              <input
                type="number"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 text-sm text-white rounded-xl px-3 py-2"
              />
            </div>
            <div>
              <label className="text-xs text-slate-300 font-medium block mb-1">Unit Value ($ FMV)</label>
              <input
                type="number"
                step="0.01"
                value={unitValue}
                onChange={(e) => setUnitValue(e.target.value)}
                className="w-full bg-slate-800 border border-slate-700 text-sm text-white rounded-xl px-3 py-2"
              />
            </div>
          </div>

          <div className="pt-4 flex justify-end gap-3 border-t border-slate-800">
            <button type="button" onClick={onClose} className="px-4 py-2 text-slate-400 text-xs font-semibold">Cancel</button>
            <button type="submit" className="px-5 py-2 bg-teal-600 hover:bg-teal-500 text-white rounded-xl text-xs font-semibold shadow-md">
              Create Product
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function DocumentViewerModal({ document, orgInfo, aiNote, isGeneratingAi, aiPromptStyle, setAiPromptStyle, onRegenerateAi, onClose }) {
  const { type, donation } = document;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md overflow-y-auto">
      <div className="bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-4xl p-6 shadow-2xl my-8 flex flex-col max-h-[90vh]">
        <div className="flex justify-between items-center pb-4 border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-amber-500/10 text-amber-400 rounded-xl">
              {type === 'receipt' ? <Receipt className="w-5 h-5" /> : <Mail className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="text-lg font-bold text-white">
                {type === 'receipt' ? "Official 501(c)(3) Tax Receipt" : "Donor Thank-You Letter"}
              </h3>
              <p className="text-xs text-slate-400">ID: {donation.id} &bull; Donor: {donation.donorName}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => window.print()}
              className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold px-3.5 py-1.5 rounded-xl text-xs flex items-center gap-1.5 shadow"
            >
              <Printer className="w-4 h-4" /> Print Document
            </button>
            <button onClick={onClose} className="text-slate-400 hover:text-white p-1"><X className="w-5 h-5" /></button>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto mt-4 p-8 bg-white text-slate-900 rounded-xl font-serif border border-slate-200">
          <div className="border-b-2 border-amber-600 pb-4 mb-6 flex justify-between items-start">
            <div>
              <h1 className="text-2xl font-extrabold text-slate-900 font-sans uppercase">{orgInfo.name}</h1>
              <p className="text-xs font-sans text-slate-600">{orgInfo.address} &bull; EIN: {orgInfo.ein}</p>
            </div>
            <div className="text-right font-sans text-xs text-slate-500">
              <p className="font-mono text-slate-800 font-bold">{donation.id}</p>
              <p>Date: {donation.date}</p>
            </div>
          </div>

          <div className="space-y-4 font-sans text-xs">
            <p className="font-bold">Donor: {donation.donorName}</p>
            <p>Estimated Fair Market Value: <strong className="text-amber-700">${donation.totalValuation.toFixed(2)}</strong></p>
          </div>
        </div>
      </div>
    </div>
  );
}