import React, { useState, useEffect, useRef } from 'react';
import { Upload, MapPin, ShieldAlert, Sparkles, AlertCircle, RefreshCw, Zap, Swords, Image as ImageIcon, CheckCircle } from 'lucide-react';
import { CivicIssue } from '../types';

interface ReportFormProps {
  onSubmitReport: (payload: {
    image: string;
    mimeType: string;
    latitude: number;
    longitude: number;
    gpsAccuracy: number;
    reportMode: 'quick' | 'hero';
    categoryFallback: string;
  }) => void;
  isSubmitting: boolean;
  submitResult: {
    status: 'created' | 'merged' | 'rejected' | 'error';
    message: string;
    data?: CivicIssue;
    xp_earned?: number;
    community_impact_added?: number;
  } | null;
  onClearResult: () => void;
}

export default function ReportForm({
  onSubmitReport,
  isSubmitting,
  submitResult,
  onClearResult
}: ReportFormProps) {
  const [imageFile, setImageFile] = useState<string | null>(null);
  const [mimeType, setMimeType] = useState<string>('image/jpeg');
  const [dragOver, setDragOver] = useState(false);
  const [reportMode, setReportMode] = useState<'quick' | 'hero'>('quick');
  
  // Geolocation States
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [gpsAccuracy, setGpsAccuracy] = useState<number>(5);
  const [gpsStatus, setGpsStatus] = useState<'acquiring' | 'captured' | 'denied' | 'unsupported'>('acquiring');

  // Manual fallback input states
  const [manualLat, setManualLat] = useState('37.7749');
  const [manualLng, setManualLng] = useState('-122.4194');

  // Category fallback simulation selection
  const [categoryFallback, setCategoryFallback] = useState('pothole');

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Auto trigger location acquisition on mount
  useEffect(() => {
    acquireLocation();
  }, []);

  const acquireLocation = () => {
    setGpsStatus('acquiring');
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setLatitude(position.coords.latitude);
          setLongitude(position.coords.longitude);
          setGpsAccuracy(Math.round(position.coords.accuracy) || 5);
          setGpsStatus('captured');
        },
        (error) => {
          console.warn('Geolocation capture failed, using manual fallback:', error);
          setGpsStatus('denied');
        },
        { enableHighAccuracy: false, timeout: 3000, maximumAge: 10000 }
      );
    } else {
      setGpsStatus('unsupported');
    }
  };

  // Convert uploaded image to Base64
  const processFile = (file: File) => {
    if (!file) return;
    setMimeType(file.type);
    const reader = new FileReader();
    reader.onloadend = () => {
      setImageFile(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const triggerFileSelect = () => {
    fileInputRef.current?.click();
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!imageFile) return;

    // Use GPS coordinates or fallback coordinates
    const lat = gpsStatus === 'captured' ? (latitude || 37.7749) : Number(manualLat);
    const lng = gpsStatus === 'captured' ? (longitude || -122.4194) : Number(manualLng);

    onSubmitReport({
      image: imageFile,
      mimeType,
      latitude: lat,
      longitude: lng,
      gpsAccuracy,
      reportMode,
      categoryFallback
    });
  };

  const handleReset = () => {
    setImageFile(null);
    onClearResult();
  };

  return (
    <div className="bg-neutral-900 border border-neutral-800 rounded-3xl p-6 shadow-xl relative" id="report-section-top">
      {/* Visual background lights */}
      <div className="absolute top-0 right-0 w-48 h-48 bg-emerald-500/5 rounded-full blur-3xl pointer-events-none" />
      
      {/* 1. REPORT PROGRESS SUBMITTING */}
      {isSubmitting && (
        <div className="min-h-[400px] flex flex-col items-center justify-center text-center py-12 z-10 relative">
          <div className="relative mb-6">
            <span className="animate-ping absolute inline-flex h-16 w-16 rounded-full bg-emerald-400 opacity-20"></span>
            <div className="h-16 w-16 rounded-full bg-neutral-950 border-2 border-emerald-500 flex items-center justify-center text-emerald-400">
              <RefreshCw className="animate-spin h-8 w-8" />
            </div>
          </div>
          <h3 className="text-lg font-extrabold text-white uppercase tracking-wider font-mono">
            Contacting Gemini Civic Agent
          </h3>
          <div className="max-w-sm mt-3 space-y-1.5 text-xs text-neutral-400 font-sans">
            <p className="text-emerald-400 font-mono text-[10px] uppercase tracking-widest animate-pulse">
              SYS_PROC: Initializing Vision Pipeline
            </p>
            <p>Scanning uploaded photo for public infrastructure structural anomalies...</p>
            <p>Estimating severity indexes and auto-assigning local city departments...</p>
          </div>
          <span className="text-[10px] font-mono text-neutral-500 uppercase mt-8 tracking-wider bg-neutral-950 px-3 py-1 rounded-full">
            Model: gemini-3.5-flash
          </span>
        </div>
      )}

      {/* 2. REJECTION CARD */}
      {!isSubmitting && submitResult && (submitResult.status === 'rejected' || submitResult.status === 'error') && (
        <div className="min-h-[380px] flex flex-col items-center justify-center text-center py-8">
          <div className="h-14 w-14 rounded-full bg-red-500/10 border-2 border-red-500 text-red-500 flex items-center justify-center mb-4">
            <ShieldAlert size={28} />
          </div>
          <h3 className="text-lg font-extrabold text-white uppercase font-sans">
            Validation Failed
          </h3>
          <p className="text-xs text-neutral-300 max-w-sm mt-2 leading-relaxed bg-neutral-950 p-4 rounded-xl border border-red-500/20">
            {submitResult.message}
          </p>
          <div className="mt-6 flex gap-3">
            <button
              onClick={handleReset}
              className="py-2.5 px-6 bg-neutral-800 hover:bg-neutral-700 text-white font-extrabold text-xs uppercase tracking-wider rounded-xl transition-all border border-neutral-700"
            >
              Try Another Image
            </button>
          </div>
        </div>
      )}

      {/* 3. QUICK REPORT SUCCESS CARD */}
      {!isSubmitting && submitResult && (submitResult.status === 'created' || submitResult.status === 'merged') && reportMode === 'quick' && (
        <div className="min-h-[400px] flex flex-col items-center justify-center text-center py-8 animate-fade-in">
          <div className="h-14 w-14 rounded-full bg-emerald-500/10 border-2 border-emerald-500 text-emerald-400 flex items-center justify-center mb-4">
            <CheckCircle size={28} className="animate-bounce" />
          </div>
          
          <h3 className="text-xl font-black text-white uppercase font-sans">
            {submitResult.status === 'merged' ? 'Duplicate Merged!' : 'Issue Filed Successfully!'}
          </h3>
          <p className="text-xs text-emerald-400 font-mono uppercase tracking-widest mt-1">
            {submitResult.message}
          </p>

          <div className="w-full max-w-md bg-neutral-950 p-5 rounded-2xl border border-neutral-850 mt-5 text-left space-y-4">
            {submitResult.data && (
              <>
                <div className="grid grid-cols-2 gap-3 text-[11px]">
                  <div>
                    <span className="text-neutral-400 block font-mono">Anomaly Type:</span>
                    <span className="text-white font-extrabold capitalize text-xs mt-0.5 block">{submitResult.data.issue_type}</span>
                  </div>
                  <div>
                    <span className="text-neutral-400 block font-mono">Assigned Agency:</span>
                    <span className="text-white font-extrabold text-xs mt-0.5 block truncate">{submitResult.data.recommended_department}</span>
                  </div>
                  <div className="mt-2">
                    <span className="text-neutral-400 block font-mono">Report Priority:</span>
                    <span className="text-amber-400 font-extrabold text-xs mt-0.5 block">{submitResult.data.priority_level} Priority</span>
                  </div>
                  <div className="mt-2">
                    <span className="text-neutral-400 block font-mono">Estimated Timeline:</span>
                    <span className="text-emerald-400 font-extrabold text-xs mt-0.5 block">{submitResult.data.estimated_resolution_timeline}</span>
                  </div>
                </div>

                <div className="border-t border-neutral-900 pt-3 flex justify-between text-xs font-mono">
                  <div>
                    <span className="text-neutral-400">XP Reward:</span>
                    <span className="text-yellow-400 font-black block text-sm">+{submitResult.xp_earned} XP</span>
                  </div>
                  <div>
                    <span className="text-neutral-400">Impact Score:</span>
                    <span className="text-emerald-400 font-black block text-sm">+{submitResult.community_impact_added} Pts</span>
                  </div>
                </div>

                <div className="border-t border-neutral-900 pt-3">
                  <span className="text-[9px] uppercase tracking-wider text-emerald-400 font-mono font-black block mb-1">
                    🤖 Gemini Resolution Plan:
                  </span>
                  <p className="text-[11px] text-neutral-300 leading-normal font-sans">
                    {submitResult.data.recommended_resolution}
                  </p>
                </div>
              </>
            )}
          </div>

          <button
            onClick={handleReset}
            className="w-full max-w-md py-2.5 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-neutral-950 font-black text-xs uppercase tracking-widest rounded-xl transition-all shadow-lg mt-6"
          >
            Report Another Issue
          </button>
        </div>
      )}

      {/* 4. MAIN FORM INPUT SCREEN */}
      {!isSubmitting && !submitResult && (
        <form onSubmit={handleSubmit} className="space-y-5">
          
          {/* HEADER */}
          <div>
            <h3 className="text-lg font-black text-white uppercase flex items-center gap-2">
              <Sparkles className="text-emerald-400" size={20} />
              Identify Civic Anomaly
            </h3>
            <p className="text-xs text-neutral-400 mt-0.5">Upload a photo of any pothole, streetlight malfunction, or garbage accumulation to begin combat resolution.</p>
          </div>

          {/* DRAG AND DROP FILE INPUT ZONE */}
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={triggerFileSelect}
            className={`h-52 w-full border-2 border-dashed rounded-2xl flex flex-col items-center justify-center text-center p-5 cursor-pointer transition-all relative overflow-hidden ${
              dragOver ? 'border-emerald-500 bg-emerald-500/5' : 'border-neutral-800 bg-neutral-950/40 hover:border-neutral-700 hover:bg-neutral-950/60'
            }`}
          >
            <input
              type="file"
              ref={fileInputRef}
              onChange={handleFileChange}
              accept="image/*"
              className="hidden"
              required
            />

            {imageFile ? (
              <div className="absolute inset-0">
                <img
                  src={imageFile}
                  alt="Civic upload thumbnail"
                  className="h-full w-full object-cover"
                  referrerPolicy="no-referrer"
                />
                <div className="absolute inset-0 bg-black/50 backdrop-blur-[1px] flex flex-col items-center justify-center opacity-0 hover:opacity-100 transition-opacity">
                  <ImageIcon className="text-white h-8 w-8 mb-1.5" />
                  <span className="text-xs font-bold text-white uppercase tracking-wider">Change Selected Image</span>
                </div>
              </div>
            ) : (
              <>
                <div className="h-12 w-12 rounded-xl bg-neutral-900 border border-neutral-800 flex items-center justify-center text-neutral-400 mb-3">
                  <Upload size={20} />
                </div>
                <h4 className="text-xs font-bold text-neutral-200">Drag & Drop Image Here</h4>
                <p className="text-[10px] text-neutral-500 mt-1 max-w-xs">Supports PNG, JPEG, and WebP. Camera snapshots on mobile are captured instantly.</p>
                <span className="text-[10px] text-emerald-400 font-extrabold mt-3 bg-emerald-500/10 px-2.5 py-1 rounded-full border border-emerald-500/20">
                  Select Local File
                </span>
              </>
            )}
          </div>

          {/* METADATA DROPDOWNS & Fallback (Only visible if Gemini simulation mode) */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Simulation mode category selector */}
            <div className="bg-neutral-950 p-3.5 rounded-xl border border-neutral-850 flex flex-col gap-1.5">
              <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider font-mono flex items-center gap-1">
                <Sparkles size={11} className="text-emerald-400" />
                Category simulation fallback
              </span>
              <select
                value={categoryFallback}
                onChange={(e) => setCategoryFallback(e.target.value)}
                className="bg-neutral-900 border border-neutral-800 rounded-lg text-xs text-white p-2 focus:outline-none focus:border-emerald-500 font-sans"
              >
                <option value="pothole">Pothole Anomaly</option>
                <option value="garbage accumulation">Garbage Accumulation</option>
                <option value="water leakage">Water Pipe Leakage</option>
                <option value="broken streetlight">Broken Streetlight</option>
                <option value="blocked drain">Blocked Drainage Shaft</option>
              </select>
              <span className="text-[8px] font-mono text-neutral-500 leading-normal">Used as a fallback mapping if process.env.GEMINI_API_KEY is not configured.</span>
            </div>

            {/* Geolocation Status Widget */}
            <div className="bg-neutral-950 p-3.5 rounded-xl border border-neutral-850 flex flex-col justify-between">
              <div>
                <span className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider font-mono flex items-center gap-1">
                  <MapPin size={11} className="text-emerald-400" />
                  Auto GPS Capture
                </span>
                
                {gpsStatus === 'acquiring' && (
                  <div className="flex items-center gap-1.5 text-[11px] text-amber-400 font-mono mt-1.5">
                    <RefreshCw className="animate-spin" size={12} /> Acquiring satellite position...
                  </div>
                )}
                {gpsStatus === 'captured' && (
                  <div className="flex flex-col gap-0.5 mt-1">
                    <div className="flex items-center gap-1.5 text-[11px] text-emerald-400 font-mono">
                      <CheckCircle size={12} /> GPS Captured successfully
                    </div>
                    <span className="text-[9px] font-mono text-neutral-400">
                      Reporting from [{latitude?.toFixed(4)}, {longitude?.toFixed(4)}] • Accuracy ±{gpsAccuracy}m
                    </span>
                  </div>
                )}
                {(gpsStatus === 'denied' || gpsStatus === 'unsupported') && (
                  <div className="flex flex-col gap-1.5 mt-1.5">
                    <div className="flex items-center gap-1.5 text-[11px] text-red-400 font-mono">
                      <AlertCircle size={12} /> Geolocation access denied
                    </div>
                    
                    {/* Manual Override coordinates input */}
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={manualLat}
                        onChange={(e) => setManualLat(e.target.value)}
                        placeholder="Lat"
                        className="w-1/2 bg-neutral-900 border border-neutral-800 rounded px-2 py-1 text-[10px] text-white"
                      />
                      <input
                        type="text"
                        value={manualLng}
                        onChange={(e) => setManualLng(e.target.value)}
                        placeholder="Lng"
                        className="w-1/2 bg-neutral-900 border border-neutral-800 rounded px-2 py-1 text-[10px] text-white"
                      />
                    </div>
                  </div>
                )}
              </div>

              {gpsStatus !== 'acquiring' && (
                <button
                  type="button"
                  onClick={acquireLocation}
                  className="text-[9px] font-mono text-cyan-400 hover:text-cyan-300 font-bold uppercase mt-2.5 text-left self-start"
                >
                  [Refresh GPS Signal]
                </button>
              )}
            </div>

          </div>

          {/* REPORTING MODE TABS (Quick Report vs Hero Mode) */}
          <div className="bg-neutral-950/80 p-3.5 rounded-2xl border border-neutral-850">
            <span className="text-[10px] font-black text-neutral-400 uppercase tracking-wider font-mono block mb-2">
              Select Combat Reporting Mode
            </span>
            <div className="grid grid-cols-2 gap-3">
              
              <button
                type="button"
                onClick={() => setReportMode('quick')}
                className={`py-3 px-4 rounded-xl border flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  reportMode === 'quick'
                    ? 'bg-gradient-to-r from-cyan-500/10 to-blue-500/10 border-cyan-500 text-cyan-400 shadow-lg'
                    : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:text-white'
                }`}
              >
                <Zap size={16} />
                <div className="text-left">
                  <span className="text-xs font-extrabold block leading-none">⚡ Quick Report</span>
                  <span className="text-[9px] font-mono block text-neutral-500 mt-0.5">Submit instantly &lt; 10s</span>
                </div>
              </button>

              <button
                type="button"
                onClick={() => setReportMode('hero')}
                className={`py-3 px-4 rounded-xl border flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  reportMode === 'hero'
                    ? 'bg-gradient-to-r from-emerald-500/10 to-teal-500/10 border-emerald-500 text-emerald-400 shadow-lg'
                    : 'bg-neutral-900 border-neutral-800 text-neutral-400 hover:text-white'
                }`}
              >
                <Swords size={16} />
                <div className="text-left">
                  <span className="text-xs font-extrabold block leading-none">🎮 Hero Mode</span>
                  <span className="text-[9px] font-mono block text-neutral-500 mt-0.5">Defeat the issue + bonus XP</span>
                </div>
              </button>

            </div>
          </div>

          {/* SUBMIT BUTTON */}
          <button
            type="submit"
            disabled={!imageFile}
            className="w-full py-3 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 disabled:from-neutral-800 disabled:to-neutral-800 disabled:text-neutral-500 font-black text-neutral-950 text-xs uppercase tracking-widest rounded-2xl transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer"
          >
            {reportMode === 'hero' ? <Swords size={16} /> : <Zap size={16} />}
            {reportMode === 'hero' ? 'Initialize Hero Combat Resolution' : 'Submit Quick Civic Report'}
          </button>
          
          <div className="text-center">
            <span className="text-[9px] font-mono text-neutral-500 uppercase tracking-wider">
              Powered by Google Gemini Vision Pipeline
            </span>
          </div>

        </form>
      )}

    </div>
  );
}
