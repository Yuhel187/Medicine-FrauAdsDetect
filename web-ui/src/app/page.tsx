"use client";

import { useState, useEffect } from "react";
import { 
  ShieldAlert, ShieldCheck, Activity, Video, Upload, 
  ArrowRight, FileJson, AlertTriangle, Sparkles, 
  FileAudio, FileImage, Stethoscope, Search, Loader2, Play 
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

  const mockData = {
    raw_transcript: "san pham nay chũa khõi tiẻu đg 100 phan tram ko can dung thuoc tay",
    ocr_text: "CAM KẾT KHỎI BỆNH 100% | NHÀ THUỐC 3 ĐỜI",
    corrected_transcript: "Sản phẩm này chữa khỏi tiểu đường 100 phần trăm không cần dùng thuốc tây.",
    overall_label: "Có vi phạm",
    segments: [
      {
        start: 3.1,
        end: 4.0,
        violation_type: [
          "vp1_phong_dai_cam_cam"
        ],
        evidence: "Chữa dứt điểm bệnh gút",
        source: [
          "speech"
        ],
        note: ""
      },
      {
        start: 30.0,
        end: 36.5,
        violation_type: [
          "vp2_map_mo_gian_doi"
        ],
        evidence: "Sản phẩm này thay thuốc điều trị, ai bị tiểu đường cũng dùng được",
        source: [
          "speech",
          "visual"
        ],
        note: "Thông tin gây hiểu nhầm như thuốc chữa bệnh kèm hình ảnh mập mờ."
      }
    ]
  };

  const handleAnalyze = () => {
    setIsAnalyzing(true);
    setStep(1);
    setTimeout(() => setStep(2), 2500);
    setTimeout(() => setStep(3), 5000);
    setTimeout(() => setStep(4), 7000);
  };

  return (
    <main className="min-h-screen bg-slate-50 dark:bg-slate-950 transition-colors duration-300 font-sans text-slate-900 dark:text-slate-50">

      {/* 
        ========================================
        TRẠNG THÁI 1: CHƯA PHÂN TÍCH (HERO LAYOUT)
        ========================================
      */}
      {!isAnalyzing && (
        <div className="flex flex-col items-center justify-center min-h-[90vh] px-4 animate-in fade-in zoom-in-95 duration-700">
          <div className="mb-8 relative">
            <div className="absolute inset-0 bg-blue-500 blur-[80px] opacity-20 rounded-full" />
            <ShieldAlert className="w-24 h-24 text-blue-600 dark:text-blue-400 relative z-10 mx-auto" />
          </div>

          <h1 className="text-5xl md:text-7xl font-black text-center tracking-tighter mb-6 bg-clip-text text-transparent bg-gradient-to-br from-slate-900 to-slate-500 dark:from-white dark:to-slate-500">
            MedFraud <span className="text-blue-600 dark:text-blue-500">AI</span>
          </h1>

          <p className="text-lg md:text-xl text-slate-600 dark:text-slate-400 mb-12 text-center max-w-2xl font-medium">
            Hệ thống rà soát đa phương thức giúp phát hiện quảng cáo y tế sai sự thật, thổi phồng công dụng trên không gian mạng.
          </p>

          <div className="w-full max-w-3xl relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-cyan-500 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-500" />
            <div className="relative flex flex-col md:flex-row items-center bg-white dark:bg-slate-900 rounded-2xl p-2 shadow-2xl border border-slate-200 dark:border-slate-800 gap-2">
              <div className="flex items-center w-full px-4 py-2">
                <Search className="w-6 h-6 text-slate-400 mr-3 shrink-0" />
                <input
                  type="text"
                  value={urlInput}
                  onChange={(e) => setUrlInput(e.target.value)}
                  placeholder="Dán link TikTok"
                  className="w-full bg-transparent border-none outline-none text-lg text-slate-900 dark:text-slate-100 placeholder:text-slate-400"
                />
              </div>
              <div className="flex w-full md:w-auto gap-2">
                <label className="flex items-center justify-center cursor-pointer bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl px-4 py-4 h-auto transition-colors">
                  <Upload className="w-5 h-5 md:mr-2" />
                  <span className="font-semibold whitespace-nowrap hidden md:inline">Tải file</span>
                  <input
                    type="file"
                    className="hidden"
                    accept="video/mp4,video/quicktime"
                    onChange={(e) => {
                      if (e.target.files && e.target.files[0]) {
                        setUrlInput(e.target.files[0].name);
                        setVideoFile(e.target.files[0]);
                      }
                    }}
                  />
                </label>
                <Button onClick={handleAnalyze} size="lg" className="flex-1 md:flex-none rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-bold px-8 py-4 h-auto">
                  Phân tích ngay
                </Button>
              </div>
            </div>
          </div>

          <div className="mt-12 flex items-center gap-8 text-sm font-semibold text-slate-500 dark:text-slate-400 uppercase tracking-widest">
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

          {/* Header thu nhỏ */}
          <header className="flex items-center justify-between mb-8 pb-4 border-b border-slate-200 dark:border-slate-800">
            <div className="flex items-center gap-3">
              <ShieldAlert className="w-8 h-8 text-blue-600 dark:text-blue-500" />
              <h2 className="text-2xl font-bold">MedFraud AI</h2>
            </div>
            <div className="flex items-center gap-3">
              {step === 4 && (
                <Button onClick={() => setShowRawJson(!showRawJson)} variant="outline" className="gap-2 border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800">
                  <FileJson className="w-4 h-4" /> {showRawJson ? "Ẩn Raw JSON" : "Xem Raw JSON"}
                </Button>
              )}
              <Button onClick={() => { setIsAnalyzing(false); setStep(0); setShowRawJson(false); setUrlInput(""); setVideoFile(null); }} variant="secondary" className="gap-2 bg-slate-200 hover:bg-slate-300 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100 border-0">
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
                      <Video className="w-16 h-16 text-slate-600 z-10" />
                      <div className="absolute inset-0 bg-blue-500/10 animate-pulse z-0" />
                      
                      {/* Fake Play Button overlay for URLs */}
                      <button className="absolute z-20 w-16 h-16 bg-white/10 hover:bg-white/20 backdrop-blur rounded-full flex items-center justify-center transition-all group-hover:scale-110">
                        <Play className="w-8 h-8 text-white ml-1 fill-white" />
                      </button>
                    </>
                  )}
                </div>
                <CardContent className="p-6">
                  <h3 className="font-bold text-lg mb-2 truncate" title={urlInput || "Video tải lên"}>
                    {urlInput || "Video_Upload_001.mp4"}
                  </h3>
                  <div className="space-y-3 mt-6">
                    <div className="flex justify-between items-center text-sm border-b border-slate-200 dark:border-slate-800 pb-2">
                      <span className="text-slate-500">Trạng thái</span>
                      {step < 4 ? <Badge variant="secondary" className="bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 animate-pulse">Đang xử lý</Badge> : <Badge className="bg-emerald-500 text-white">Hoàn tất</Badge>}
                    </div>
                    <div className="flex justify-between items-center text-sm border-b border-slate-200 dark:border-slate-800 pb-2">
                      <span className="text-slate-500">Thời lượng</span>
                      <span className="font-mono font-medium">00:00:45</span>
                    </div>
                    <div className="flex justify-between items-center text-sm border-b border-slate-200 dark:border-slate-800 pb-2">
                      <span className="text-slate-500">Độ phân giải</span>
                      <span className="font-mono font-medium">1080p</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Cột phải: Timeline AI Pipeline (8 cột) */}
            <div className="lg:col-span-8 space-y-6 relative">

              {/* Đường kẻ dọc của Timeline */}
              <div className="absolute left-6 top-6 bottom-6 w-0.5 bg-slate-200 dark:bg-slate-800 z-0 hidden sm:block" />

              {/* BƯỚC 1 */}
              <div className="relative z-10 flex gap-6 items-start">
                <div className={`shrink-0 w-12 h-12 rounded-full flex items-center justify-center shadow-lg border-4 border-slate-50 dark:border-slate-950 transition-colors duration-500 hidden sm:flex ${step >= 1 ? 'bg-blue-600 text-white' : 'bg-slate-200 dark:bg-slate-800 text-slate-500'}`}>
                  {step === 1 ? <Loader2 className="w-5 h-5 animate-spin" /> : <FileAudio className="w-5 h-5" />}
                </div>
                <Card className={`flex-1 border-slate-200 dark:border-slate-800 transition-all duration-500 bg-white/50 dark:bg-slate-900/50 backdrop-blur shadow-lg ${step === 1 ? 'ring-2 ring-blue-500' : ''} ${step < 1 ? 'opacity-40 grayscale' : ''}`}>
                  <CardContent className="p-6">
                    <div className="flex justify-between items-start mb-4">
                      <div>
                        <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">Bóc tách Dữ liệu (Dual Extraction)</h3>
                        <p className="text-sm text-slate-500">Sử dụng Whisper ASR & EasyOCR</p>
                      </div>
                      {step > 1 && <ShieldCheck className="w-6 h-6 text-emerald-500" />}
                    </div>

                    {step >= 1 && (
                      <div className="grid sm:grid-cols-2 gap-4 mt-4 animate-in fade-in zoom-in-95">
                        <div className="bg-slate-100 dark:bg-slate-950 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
                          <p className="text-xs font-bold text-blue-600 dark:text-blue-400 uppercase tracking-wider mb-2">Lời nói (ASR)</p>
                          <p className="font-mono text-sm text-slate-700 dark:text-slate-300">"{mockData.raw_transcript}"</p>
                        </div>
                        <div className="bg-slate-100 dark:bg-slate-950 p-4 rounded-xl border border-slate-200 dark:border-slate-800">
                          <p className="text-xs font-bold text-purple-600 dark:text-purple-400 uppercase tracking-wider mb-2">Chữ trên ảnh (OCR)</p>
                          <p className="font-mono text-sm text-slate-700 dark:text-slate-300">"{mockData.ocr_text}"</p>
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* BƯỚC 2 */}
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

                    {step >= 2 && (
                      <div className="bg-purple-50 dark:bg-purple-950/20 p-4 rounded-xl border border-purple-200 dark:border-purple-900/50 mt-4 animate-in fade-in slide-in-from-left-4 relative overflow-hidden">
                        <div className="absolute top-0 left-0 w-1 h-full bg-purple-500" />
                        <p className="text-xs font-bold text-purple-700 dark:text-purple-400 uppercase tracking-wider mb-2">Văn bản sau khi AI hiệu đính</p>
                        <p className="font-mono text-sm text-purple-900 dark:text-purple-100">{mockData.corrected_transcript}</p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </div>

              {/* BƯỚC 3 & 4 (Phán quyết) */}
              <div className="relative z-10 flex gap-6 items-start">
                <div className={`shrink-0 w-12 h-12 rounded-full flex items-center justify-center shadow-lg border-4 border-slate-50 dark:border-slate-950 transition-colors duration-500 hidden sm:flex ${step >= 3 ? 'bg-red-600 text-white' : 'bg-slate-200 dark:bg-slate-800 text-slate-500'}`}>
                  {step === 3 ? <Loader2 className="w-5 h-5 animate-spin" /> : <AlertTriangle className="w-5 h-5" />}
                </div>

                <Card className={`flex-1 transition-all duration-700 shadow-2xl ${step === 3 ? 'border-red-500 ring-2 ring-red-500 bg-white dark:bg-slate-900' : ''} ${step >= 4 ? 'border-red-500/50 bg-gradient-to-br from-red-50 dark:from-red-950/40 to-white dark:to-slate-900' : ''} ${step < 3 ? 'border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/50 opacity-40 grayscale' : ''}`}>
                  <CardContent className="p-0">

                    {step < 4 ? (
                      <div className="p-6">
                        <h3 className="text-xl font-bold text-slate-900 dark:text-slate-100">Quan tòa PhoBERT đang phán quyết</h3>
                        <p className="text-sm text-slate-500">Dựa trên Text-level Fusion [Transcript + OCR]</p>
                      </div>
                    ) : (
                      <div className="animate-in fade-in zoom-in-95">
                        <div className="bg-red-600 text-white p-6 rounded-t-xl flex items-center gap-4">
                          <AlertTriangle className="w-10 h-10" />
                          <div>
                            <h3 className="text-2xl font-black">PHÁT HIỆN VI PHẠM</h3>
                            <p className="text-red-100 text-sm font-medium">Video chứa nội dung y tế sai sự thật, thổi phồng công dụng.</p>
                          </div>
                        </div>

                        <div className="p-6">
                          <h4 className="font-bold text-slate-700 dark:text-slate-300 mb-4 flex items-center gap-2">
                            <Search className="w-5 h-5" /> Trích xuất bằng chứng (Segment-level)
                          </h4>

                          <Accordion className="w-full space-y-3">
                            {mockData.segments.map((seg, idx) => (
                              <AccordionItem value={`item-${idx}`} key={idx} className="border border-slate-200 dark:border-slate-800 rounded-lg bg-white dark:bg-slate-950 overflow-hidden shadow-sm">
                                <AccordionTrigger className="hover:no-underline px-4 py-3 bg-slate-50 dark:bg-slate-900/50">
                                  <div className="flex items-center gap-3">
                                    <Badge variant="destructive" className="bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-400 hover:bg-red-200 border-0">
                                      {seg.start}s - {seg.end}s
                                    </Badge>
                                    <span className="font-semibold text-sm text-slate-900 dark:text-slate-100">{seg.violation_type.join(", ")}</span>
                                  </div>
                                </AccordionTrigger>
                                <AccordionContent className="p-4 border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950">
                                  <div className="space-y-4">
                                    <div className="bg-red-50 dark:bg-red-950/20 p-3 rounded border-l-4 border-red-500">
                                      <p className="text-xs font-bold text-red-800 dark:text-red-400 uppercase mb-1">Dấu hiệu bắt được (Từ {seg.source.join(" + ").toUpperCase()})</p>
                                      <p className="text-sm font-medium text-slate-900 dark:text-slate-200 italic">"{seg.evidence}"</p>
                                    </div>
                                    <div>
                                      <p className="text-xs font-bold text-slate-500 uppercase mb-1">Ghi chú của hệ thống</p>
                                      <p className="text-sm text-slate-600 dark:text-slate-400">{seg.note}</p>
                                    </div>
                                  </div>
                                </AccordionContent>
                              </AccordionItem>
                            ))}
                          </Accordion>
                        </div>
                      </div>
                    )}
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
                          {JSON.stringify(mockData, null, 2)}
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
