"use client";

import { useState, useEffect, useRef } from "react";
import {
  ShieldAlert, ShieldCheck, Activity, Video, Upload,
  ArrowRight, FileJson, AlertTriangle, Sparkles,
  FileAudio, FileImage, Stethoscope, Search, Loader2, Play, CheckCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Badge } from "@/components/ui/badge";

export default function Home() {
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [step, setStep] = useState(0);
  const [urlInput, setUrlInput] = useState("");
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [showRawJson, setShowRawJson] = useState(false);

  // Inputs for demo purposes
  const [rawTranscript, setRawTranscript] = useState("san pham nay chũa khõi tiẻu đg 100 phan tram ko can dung thuoc tay");
  const [ocrText, setOcrText] = useState("CAM KẾT KHỎI BỆNH 100% | NHÀ THUỐC 3 ĐỜI");

  const [apiResult, setApiResult] = useState<any>(null);
  const [error, setError] = useState<string | null>(null);
  const abortControllerRef = useRef<AbortController | null>(null);

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    setStep(1); // Extraction step
    setError(null);
    setApiResult(null);

    abortControllerRef.current = new AbortController();

    try {
      const formData = new FormData();
      if (videoFile) {
        formData.append("file", videoFile);
      } else {
        // Create a dummy video file for demo if they didn't upload one
        const dummyBlob = new Blob(["dummy video content"], { type: "video/mp4" });
        formData.append("file", dummyBlob, "dummy.mp4");
      }
      formData.append("mock_asr", rawTranscript);
      formData.append("mock_ocr", ocrText);

      // Simulate extraction time
      await new Promise(r => setTimeout(r, 1500));
      setStep(2); // Normalization step

      const response = await fetch("http://localhost:8000/api/analyze-video", {
        method: "POST",
        body: formData,
        signal: abortControllerRef.current.signal,
      });

      if (!response.ok) {
        throw new Error("Failed to fetch from backend");
      }

      const data = await response.json();
      setApiResult(data.data);

      await new Promise(r => setTimeout(r, 1000));
      setStep(3); // Detection step

      await new Promise(r => setTimeout(r, 1000));
      setStep(4); // Finished

    } catch (err: any) {
      console.error(err);
      setError(err.message || "An error occurred");
      setStep(4);
    }
  };

  return (
    <main className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300 font-sans text-slate-900 dark:text-slate-50">

      {/* 
        ========================================
        TRẠNG THÁI 1: CHƯA PHÂN TÍCH (HERO LAYOUT)
        ========================================
      */}
      {!isAnalyzing && (
        <div className="flex flex-col items-center justify-center min-h-[90vh] px-4 py-12 animate-in fade-in zoom-in-95 duration-700">
          <div className="mb-8 relative">
            <div className="absolute inset-0 bg-blue-500 blur-[80px] opacity-20 rounded-full" />
            <ShieldAlert className="w-24 h-24 text-blue-600 dark:text-blue-400 relative z-10 mx-auto" />
          </div>

          <h1 className="text-5xl md:text-7xl font-black text-center tracking-tighter mb-6 bg-clip-text text-transparent bg-gradient-to-br from-slate-900 to-slate-500 dark:from-white dark:to-slate-500">
            MedFraud <span className="text-blue-600 dark:text-blue-500">AI</span>
          </h1>

          <p className="text-lg md:text-xl text-slate-600 dark:text-slate-400 mb-8 text-center max-w-2xl font-medium">
            Hệ thống rà soát đa phương thức giúp phát hiện quảng cáo y tế sai sự thật, thổi phồng công dụng trên không gian mạng.
          </p>

          <div className="w-full max-w-xl relative group mb-8">
            <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-cyan-500 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-500" />
            <div className="relative flex flex-col items-center bg-white dark:bg-slate-900 rounded-2xl p-6 shadow-2xl border border-slate-200 dark:border-slate-800 gap-4">
              
              <label className="flex flex-col items-center justify-center w-full cursor-pointer bg-slate-50 hover:bg-slate-100 dark:bg-slate-950 dark:hover:bg-slate-800 border-2 border-dashed border-slate-300 dark:border-slate-700 rounded-xl p-8 transition-colors">
                <Video className="w-12 h-12 text-slate-400 mb-3" />
                <span className="font-semibold text-slate-700 dark:text-slate-300 text-lg text-center mb-1">
                  {videoFile ? videoFile.name : "Nhấn để tải file Video (Local)"}
                </span>
                <span className="text-sm text-slate-500">Định dạng hỗ trợ: MP4, MOV</span>
                <input
                  type="file"
                  className="hidden"
                  accept="video/mp4,video/quicktime"
                  onChange={(e) => {
                    if (e.target.files && e.target.files[0]) {
                      setVideoFile(e.target.files[0]);
                      setUrlInput(e.target.files[0].name);
                    }
                  }}
                />
              </label>

              <Button 
                onClick={handleAnalyze} 
                size="lg" 
                disabled={!videoFile}
                className="w-full rounded-xl bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 dark:disabled:bg-slate-800 disabled:text-slate-500 text-white font-bold py-6 text-lg transition-transform active:scale-95"
              >
                <Activity className="w-5 h-5 mr-2" /> Bắt đầu Phân tích AI
              </Button>
            </div>
          </div>

          <div className="mt-8 flex flex-wrap justify-center items-center gap-8 text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-widest">

            <span className="flex items-center gap-2"><FileAudio className="w-4 h-4" /> Whisper ASR</span>
            <span className="flex items-center gap-2"><FileImage className="w-4 h-4" /> EasyOCR</span>
            <span className="flex items-center gap-2"><Stethoscope className="w-4 h-4" /> BARTpho & PhoBERT</span>
          </div>
        </div>
      )}

      {/* 
        ========================================
        TRẠNG THÁI 2: ĐANG PHÂN TÍCH (DASHBOARD LAYOUT)
        ========================================
      */}
      {isAnalyzing && (
        <div className="max-w-7xl mx-auto px-4 py-8 animate-in fade-in slide-in-from-bottom-8 duration-700">

          <header className="flex flex-col md:flex-row items-center justify-between mb-8 pb-4 border-b border-slate-200 dark:border-slate-800 gap-4">
            <div className="flex items-center gap-3">
              <ShieldAlert className="w-8 h-8 text-blue-600 dark:text-blue-500" />
              <h2 className="text-2xl font-bold">MedFraud AI</h2>
            </div>
            <div className="flex items-center gap-3 w-full md:w-auto">
              {step === 4 && apiResult && (
                <Button onClick={() => setShowRawJson(!showRawJson)} variant="outline" className="flex-1 md:flex-none gap-2 border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800">
                  <FileJson className="w-4 h-4" /> {showRawJson ? "Ẩn JSON" : "Xem JSON"}
                </Button>
              )}
              <Button 
                onClick={() => { 
                  if (abortControllerRef.current) {
                    abortControllerRef.current.abort();
                  }
                  setIsAnalyzing(false); 
                  setStep(0); 
                  setShowRawJson(false); 
                  setApiResult(null); 
                }} 
                variant="secondary" 
                className="flex-1 md:flex-none gap-2 bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100 border-0"
              >
                <ArrowRight className="w-4 h-4 rotate-180" /> Quay lại
              </Button>
            </div>
          </header>

          <div className="grid lg:grid-cols-12 gap-8">
            {/* Cột trái: Thông tin Video (3 cột) */}
            <div className="lg:col-span-4 space-y-6">
              <Card className="bg-white/50 dark:bg-slate-900/50 backdrop-blur border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden">
                <div className="aspect-video bg-slate-900 relative group flex items-center justify-center overflow-hidden">
                  {videoFile ? (
                    <video 
                      src={URL.createObjectURL(videoFile)} 
                      controls 
                      className="w-full h-full object-cover bg-black"
                    />
                  ) : (
                    <>
                      <div className="absolute inset-0 bg-gradient-to-br from-blue-900/40 to-slate-900 z-0" />
                      <Activity className="w-16 h-16 text-blue-500/50 z-10 animate-pulse" />
                    </>
                  )}
                  {step < 4 && (
                    <div className="absolute bottom-0 left-0 right-0 h-1 bg-slate-800 rounded-none overflow-hidden z-20">
                      <div className="h-full bg-blue-500 transition-all duration-1000" style={{ width: `${(step / 4) * 100}%` }} />
                    </div>
                  )}
                </div>
                <CardContent className="p-6">
                  <h3 className="font-bold text-lg mb-2 truncate" title={videoFile ? videoFile.name : "Phân tích Video Tự động"}>
                    {videoFile ? videoFile.name : "Phân tích Video Tự động"}
                  </h3>
                  <div className="space-y-3 mt-6">
                    <div className="flex justify-between items-center text-sm border-b border-slate-200 dark:border-slate-800 pb-2">
                      <span className="text-slate-500">Trạng thái</span>
                      {step < 4 ? <Badge variant="secondary" className="bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 animate-pulse">Đang xử lý</Badge> : <Badge className="bg-emerald-500 text-white">Hoàn tất</Badge>}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Cột phải: Timeline AI Pipeline (8 cột) */}
            <div className="lg:col-span-8 space-y-6 relative">
              <div className="absolute left-6 top-6 bottom-6 w-0.5 bg-slate-200 dark:bg-slate-800 z-0 hidden sm:block" />

              {/* BƯỚC 1: Extraction */}
              <div className="relative z-10 flex gap-6 items-start">
                <div className={`shrink-0 w-12 h-12 rounded-full flex items-center justify-center shadow-lg border-4 border-slate-50 dark:border-slate-950 transition-colors duration-500 hidden sm:flex ${step >= 1 ? 'bg-blue-600 text-white' : 'bg-slate-200 dark:bg-slate-800 text-slate-500'}`}>
                  {step === 1 ? <Loader2 className="w-5 h-5 animate-spin" /> : <FileAudio className="w-5 h-5" />}
                </div>
                <Card className={`flex-1 border-slate-200 dark:border-slate-800 transition-all duration-500 bg-white/50 dark:bg-slate-900/50 backdrop-blur shadow-lg ${step === 1 ? 'ring-2 ring-blue-500' : ''} ${step < 1 ? 'opacity-40 grayscale' : ''}`}>
                  <CardContent className="p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">Bóc tách Dữ liệu (Extraction)</h3>
                        <p className="text-sm text-slate-500">Whisper ASR & EasyOCR</p>
                      </div>
                      {step > 1 && <ShieldCheck className="w-6 h-6 text-emerald-500" />}
                    </div>

                    {step >= 1 && (
                      <div className="grid sm:grid-cols-2 gap-4 mt-4 animate-in fade-in zoom-in-95">
                        <div className="bg-slate-100 dark:bg-slate-950 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
                          <p className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider mb-2">Lời nói (ASR)</p>
                          <p className="font-mono text-sm text-slate-700 dark:text-slate-300">
                            {apiResult ? `"${apiResult.raw_transcript}"` : "Đang dùng AI để lắng nghe lời thoại từ video..."}
                          </p>
                        </div>
                        <div className="bg-slate-100 dark:bg-slate-950 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
                          <p className="text-xs font-bold text-purple-600 dark:text-purple-400 uppercase tracking-wider mb-2">Chữ trên ảnh (OCR)</p>
                          <p className="font-mono text-sm text-slate-700 dark:text-slate-300">
                            {apiResult ? `"${apiResult.ocr_text}"` : "Đang dùng AI để quét chữ hiển thị trên màn hình..."}
                          </p>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* BƯỚC 2: Normalization */}
              <div className="relative z-10 flex gap-6 items-start">
                <div className={`shrink-0 w-12 h-12 rounded-full flex items-center justify-center shadow-lg border-4 border-slate-50 dark:border-slate-950 transition-colors duration-500 hidden sm:flex ${step >= 2 ? 'bg-purple-600 text-white' : 'bg-slate-200 dark:bg-slate-800 text-slate-500'}`}>
                  {step === 2 ? <Loader2 className="w-5 h-5 animate-spin" /> : <Sparkles className="w-5 h-5" />}
                </div>
                <Card className={`flex-1 border-slate-200 dark:border-slate-800 transition-all duration-500 bg-white/50 dark:bg-slate-900/50 backdrop-blur shadow-lg ${step === 2 ? 'ring-2 ring-purple-500' : ''} ${step < 2 ? 'opacity-40 grayscale' : ''}`}>
                  <CardContent className="p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">Chuẩn hóa & Sửa lỗi</h3>
                        <p className="text-sm text-slate-500">BARTpho Sequence-to-Sequence</p>
                      </div>
                      {step > 2 && <ShieldCheck className="w-6 h-6 text-emerald-500" />}
                    </div>

                    {step >= 2 && apiResult && (
                      <div className="bg-purple-50 dark:bg-purple-950/20 p-4 rounded-xl border border-purple-200 dark:border-purple-900/50 mt-4 animate-in fade-in slide-in-from-left-4 relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-1 h-full bg-purple-500" />
                        <p className="text-xs font-bold text-purple-700 dark:text-purple-400 uppercase tracking-wider mb-2">Văn bản sau khi AI hiệu đính</p>
                        <p className="font-mono text-sm text-purple-900 dark:text-purple-100">{apiResult.corrected_transcript}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* BƯỚC 3 & 4: Detection */}
              <div className="relative z-10 flex gap-6 items-start">
                <div className={`shrink-0 w-12 h-12 rounded-full flex items-center justify-center shadow-lg border-4 border-slate-50 dark:border-slate-950 transition-colors duration-500 hidden sm:flex ${step >= 3 ? 'bg-red-600 text-white' : 'bg-slate-200 dark:bg-slate-800 text-slate-500'}`}>
                  {step === 3 ? <Loader2 className="w-5 h-5 animate-spin" /> : <AlertTriangle className="w-5 h-5" />}
                </div>

                <Card className={`flex-1 transition-all duration-700 shadow-2xl ${step === 3 ? 'border-blue-500 ring-2 ring-blue-500 bg-white dark:bg-slate-900' : ''} ${step >= 4 ? (apiResult?.is_violation ? 'border-red-500/50 bg-gradient-to-br from-red-50 dark:from-red-950/40 to-white dark:to-slate-900' : 'border-emerald-500/50 bg-gradient-to-br from-emerald-50 dark:from-emerald-950/40 to-white dark:to-slate-900') : ''} ${step < 3 ? 'border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 opacity-40 grayscale' : ''}`}>
                  <CardContent className="p-0">

                    {step < 4 ? (
                      <div className="p-6">
                        <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">Quan tòa PhoBERT đang phán quyết</h3>
                        <p className="text-sm text-slate-500">Dựa trên Text-level Fusion [Transcript + OCR]</p>
                        {error && <p className="text-red-500 mt-2 text-sm">{error}</p>}
                      </div>
                    ) : apiResult ? (
                      <div className="animate-in fade-in zoom-in-95">
                        {apiResult.is_violation ? (
                          <div className="bg-red-600 text-white p-6 rounded-t-xl flex items-center gap-4">
                            <AlertTriangle className="w-10 h-10" />
                            <div>
                              <h3 className="text-2xl font-black">PHÁT HIỆN VI PHẠM</h3>
                              <p className="text-red-100 text-sm font-medium">Độ tin cậy (Confidence): {(apiResult.violation_prob * 100).toFixed(1)}%</p>
                            </div>
                          </div>
                        ) : (
                          <div className="bg-emerald-600 text-white p-6 rounded-t-xl flex items-center gap-4">
                            <CheckCircle className="w-10 h-10" />
                            <div>
                              <h3 className="text-2xl font-black">KHÔNG PHÁT HIỆN VI PHẠM</h3>
                              <p className="text-emerald-100 text-sm font-medium">Video an toàn</p>
                            </div>
                          </div>
                        )}

                        <div className="p-6">
                          <h4 className="font-bold text-slate-700 dark:text-slate-300 mb-4 flex items-center gap-2">
                            <Search className="w-5 h-5" /> Chi tiết phân tích
                          </h4>

                          <div className="space-y-4">
                            <div className="p-4 bg-slate-50 dark:bg-slate-950 rounded-lg border border-slate-200 dark:border-slate-800">
                              <p className="text-sm font-semibold mb-2">Input truyền vào PhoBERT:</p>
                              <p className="font-mono text-sm break-words">{apiResult.combined_input}</p>
                            </div>

                            {apiResult.is_violation && (
                              <div className="space-y-2">
                                <p className="text-sm font-semibold">Các loại vi phạm (Violation Types):</p>
                                <div className="flex flex-wrap gap-2">
                                  {apiResult.violation_types.map((type: string, idx: number) => (
                                    <Badge key={idx} variant="destructive" className="bg-red-100 text-red-700 hover:bg-red-200 border-red-200">{type}</Badge>
                                  ))}
                                </div>
                                <div className="mt-4 grid grid-cols-2 gap-4">
                                  <div className="bg-slate-100 dark:bg-slate-900 p-3 rounded">
                                    <p className="text-xs text-slate-500 mb-1">VP1 (Phóng đại/Cấm)</p>
                                    <p className="font-mono font-semibold">{(apiResult.vp1_prob * 100).toFixed(1)}%</p>
                                  </div>
                                  <div className="bg-slate-100 dark:bg-slate-900 p-3 rounded">
                                    <p className="text-xs text-slate-500 mb-1">VP2 (Mập mờ/Gian dối)</p>
                                    <p className="font-mono font-semibold">{(apiResult.vp2_prob * 100).toFixed(1)}%</p>
                                  </div>
                                </div>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ) : null}
                  </CardContent>
                </Card>
              </div>

              {/* RAW JSON MODAL VIEW */}
              {showRawJson && step === 4 && (
                <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm animate-in fade-in duration-300">
                  <div className="w-full max-w-3xl animate-in zoom-in-95 duration-300">
                    <Card className="border-slate-700 bg-slate-900 text-slate-100 shadow-2xl overflow-hidden">
                      <div className="bg-slate-950 px-4 py-3 border-b border-slate-800 flex justify-between items-center">
                        <div className="flex items-center gap-2">
                          <FileJson className="w-5 h-5 text-blue-400" />
                          <span className="font-mono text-slate-300 font-semibold">response.json</span>
                        </div>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setShowRawJson(false)}
                          className="text-slate-400 hover:text-white hover:bg-slate-800"
                        >
                          Đóng
                        </Button>
                      </div>
                      <CardContent className="p-0">
                        <pre className="p-6 text-sm font-mono overflow-auto max-h-[70vh] text-emerald-400 bg-slate-900/50">
                          {JSON.stringify(apiResult, null, 2)}
                        </pre>
                      </CardContent>
                    </Card>
                  </div>
                </div>
              )}

            </div>
          </div>
        </div>
      )}

    </main>
  );
}
