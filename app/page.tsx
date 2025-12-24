"use client";
import React, { useEffect, useRef, useState } from 'react';
import * as fabric from 'fabric';

// 1. 폰트 데이터 설정 (카테고리별 분류)
const FONT_LIST = [
  { name: 'GmarketSansMedium', type: '산세리프', label: '지마켓 산스' },
  { name: 'NanumMyeongjo', type: '세리프', label: '나눔명조' },
  { name: 'NanumBrush', type: '손글씨', label: '나눔브러쉬' },
  // 여기에 원하는 폰트를 100개까지 추가할 수 있습니다.
];

export default function MagazineEditor() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [canvas, setCanvas] = useState<any>(null);
  const bgInputRef = useRef<HTMLInputElement>(null);
  const logoInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!canvasRef.current) return;
    const c = new fabric.Canvas(canvasRef.current, {
      width: 500,
      height: 500,
      backgroundColor: '#f0f0f0',
    });

    // 샘플 텍스트 추가
    const text = new fabric.IText('여기를 클릭해서\n제목을 입력하세요', {
      left: 50, top: 350, fontSize: 30, fill: '#ffffff', fontWeight: 'bold', fontFamily: 'sans-serif'
    });
    c.add(text);

    // 배경 클릭 시 파일 업로드 트리거를 위한 더미 객체 (나중에 이미지가 들어갈 자리)
    fabric.Image.fromURL('https://via.placeholder.com/500x500/333/fff?text=Click+to+Upload+Background', (img: any) => {
      img.set({ selectable: false, evented: true, customType: 'bg' });
      img.scaleToWidth(500);
      c.add(img);
      c.sendToBack(img);
    });

    c.on('mouse:down', (opt) => {
      if (opt.target && (opt.target as any).customType === 'bg') {
        bgInputRef.current?.click();
      }
    });

    setCanvas(c);
    return () => c.dispose();
  }, []);

  // 폰트 실시간 미리보기 기능
  const previewFont = (fontName: string) => {
    const active = canvas?.getActiveObject();
    if (active && active.type === 'i-text') {
      active.set('fontFamily', fontName);
      canvas.renderAll();
    }
  };

  // 고화질 이미지로 저장하는 기능
  const handleDownload = () => {
    if (!canvas) return;
    const dataURL = canvas.toDataURL({
      format: 'png',
      quality: 1,
      multiplier: 2,
    });
    const link = document.createElement('a');
    link.href = dataURL;
    link.download = `magazine-design-${Date.now()}.png`;
    link.click();
  };

  // 이미지 교체 로직
  const handleReplaceImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !canvas) return;
    const reader = new FileReader();
    reader.onload = (f) => {
      const data = f.target?.result as string;
      fabric.Image.fromURL(data, (img: any) => {
        const oldBg = canvas.getObjects().find((obj: any) => obj.customType === 'bg');
        if (oldBg) canvas.remove(oldBg);
        img.set({ selectable: false, evented: true, customType: 'bg' });
        img.scaleToWidth(500);
        canvas.add(img);
        canvas.sendToBack(img);
        canvas.renderAll();
      });
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="flex h-screen bg-black text-white font-sans">
      <aside className="w-80 border-r border-gray-800 p-6 overflow-y-auto bg-[#111]">
        <h2 className="text-xl font-bold mb-8 italic tracking-tighter text-white">MAGAZINE TOOL</h2>
        {['산세리프', '세리프', '손글씨'].map(cat => (
          <div key={cat} className="mb-6">
            <h3 className="text-[10px] text-gray-500 font-bold mb-3 uppercase tracking-widest">{cat}</h3>
            <div className="flex flex-col gap-1">
              {FONT_LIST.filter(f => f.type === cat).map(font => (
                <button 
                  key={font.name}
                  onMouseEnter={() => previewFont(font.name)}
                  className="text-left py-2 px-3 hover:bg-white hover:text-black rounded transition text-sm"
                >
                  {font.label}
                </button>
              ))}
            </div>
          </div>
        ))}
      </aside>

      <main className="flex-1 flex flex-col items-center justify-center">
        <div className="relative border-[12px] border-[#222] shadow-2xl">
          <canvas ref={canvasRef} />
        </div>
        <div className="mt-8 flex gap-4">
          <button className="px-6 py-2 border border-gray-600 rounded-full text-xs hover:bg-white hover:text-black transition">
            디자이너에게 커스텀 맡기기
          </button>
          <button 
            onClick={handleDownload}
            className="px-8 py-2 bg-blue-600 rounded-full text-xs font-bold hover:bg-blue-500 transition text-white"
          >
            결제하고 저장하기
          </button>
        </div>
      </main>
      <input type="file" ref={bgInputRef} hidden onChange={handleReplaceImage} />
    </div>
  );
}