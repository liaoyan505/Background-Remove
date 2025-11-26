import React, { useState } from 'react';
import { Header } from './components/Header';
import { Dropzone } from './components/Dropzone';
import { ResultViewer } from './components/ResultViewer';
import { ImageCropper } from './components/ImageCropper';
import { removeBackground } from './services/geminiService';
import { AppStatus, ErrorState } from './types';
import { AlertCircle } from 'lucide-react';

const App: React.FC = () => {
  const [status, setStatus] = useState<AppStatus>(AppStatus.IDLE);
  const [originalUrl, setOriginalUrl] = useState<string | null>(null);
  const [processedUrl, setProcessedUrl] = useState<string | null>(null);
  const [error, setError] = useState<ErrorState>({ hasError: false, message: '' });
  const [isCropping, setIsCropping] = useState(false);

  const handleFileSelect = async (file: File) => {
    // Reset state
    setError({ hasError: false, message: '' });
    setProcessedUrl(null);
    setStatus(AppStatus.PROCESSING);

    // Create local preview
    const objectUrl = URL.createObjectURL(file);
    setOriginalUrl(objectUrl);

    try {
      // Convert to Base64
      const base64Data = await fileToBase64(file);
      const cleanBase64 = base64Data.split(',')[1]; // Remove data:image/xyz;base64, prefix

      // Process with Gemini
      const resultImage = await removeBackground(cleanBase64, file.type);
      
      setProcessedUrl(resultImage);
      setStatus(AppStatus.COMPLETE);
    } catch (err: any) {
      console.error(err);
      setStatus(AppStatus.ERROR);
      setError({
        hasError: true,
        message: err.message || "Failed to process image. Please try again."
      });
    }
  };

  const handleReset = () => {
    setStatus(AppStatus.IDLE);
    setOriginalUrl(null);
    setProcessedUrl(null);
    setError({ hasError: false, message: '' });
    setIsCropping(false);
  };

  const handleCropComplete = (croppedUrl: string) => {
    setProcessedUrl(croppedUrl);
    setIsCropping(false);
  };

  // Helper to convert file to base64
  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#0f172a]">
      <Header />

      <main className="flex-1 flex flex-col w-full max-w-7xl mx-auto px-4 py-8 md:py-12">
        {/* Hero Section */}
        {status === AppStatus.IDLE && (
          <div className="text-center mb-12 animate-fade-in-down">
            <h1 className="text-4xl md:text-5xl font-bold text-white mb-6 tracking-tight">
              Background Remove<br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">
                & Passport Photo Maker
              </span>
            </h1>
            <p className="text-slate-400 text-lg max-w-2xl mx-auto mb-8 leading-relaxed">
              Instantly remove backgrounds and crop to official passport standards for Singapore, China, and more.
            </p>
          </div>
        )}

        {/* Error Alert */}
        {error.hasError && (
          <div className="max-w-xl mx-auto w-full mb-8 bg-red-500/10 border border-red-500/20 rounded-xl p-4 flex items-start gap-3">
            <AlertCircle className="text-red-400 shrink-0 mt-0.5" size={20} />
            <div className="flex-1">
              <h4 className="text-red-400 font-medium mb-1">Processing Error</h4>
              <p className="text-red-300/80 text-sm">{error.message}</p>
            </div>
            <button 
              onClick={() => setError({ hasError: false, message: '' })}
              className="text-red-400 hover:text-red-300"
            >
              ×
            </button>
          </div>
        )}

        {/* Main Content Area */}
        <div className="flex-1 flex flex-col items-center justify-start">
          {status === AppStatus.IDLE ? (
            <Dropzone onFileSelect={handleFileSelect} />
          ) : (
            <ResultViewer 
              originalUrl={originalUrl || ''}
              processedUrl={processedUrl}
              isLoading={status === AppStatus.PROCESSING}
              onReset={handleReset}
              onCrop={() => setIsCropping(true)}
            />
          )}
        </div>
      </main>
      
      {/* Cropping Modal */}
      {isCropping && processedUrl && (
        <ImageCropper 
          imageUrl={processedUrl}
          onCancel={() => setIsCropping(false)}
          onComplete={handleCropComplete}
        />
      )}

      <footer className="py-6 text-center text-slate-600 text-sm border-t border-slate-800/50">
        <p>© {new Date().getFullYear()} Background Remove. Powered by Google Gemini.</p>
      </footer>
    </div>
  );
};

export default App;