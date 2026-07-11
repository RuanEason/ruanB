"use client";

import { useState, useEffect } from "react";

export default function Banner() {
  const fullTitle = "Everything Is Possible";
  const fullSubtitle = "一切皆有可能";

  const [title, setTitle] = useState("");
  const [subtitle, setSubtitle] = useState("");
  // 只需要控制主标题的光标消失即可
  const [isTypingTitle, setIsTypingTitle] = useState(true);

  useEffect(() => {
    let titleTimer: NodeJS.Timeout;
    let subtitleTimer: NodeJS.Timeout;

    // 1. 打字机函数：敲击英文标题
    const typeTitle = (index = 0) => {
      if (index <= fullTitle.length) {
        setTitle(fullTitle.slice(0, index));
        // 英文较长，单字速度设为 70ms
        titleTimer = setTimeout(() => typeTitle(index + 1), 70); 
      } else {
        // 主标题打完，隐藏它的光标
        setIsTypingTitle(false); 
      }
    };

    // 2. 打字机函数：敲击中文副标题
    const typeSubtitle = (index = 0) => {
      if (index <= fullSubtitle.length) {
        setSubtitle(fullSubtitle.slice(0, index));
        // 中文较短，单字速度放慢到 250ms，这样能和英文差不多同时结束
        subtitleTimer = setTimeout(() => typeSubtitle(index + 1), 250); 
      }
    };

    // 页面加载延迟 500ms 后，【同时】启动两个打字机
    const startTimer = setTimeout(() => {
      typeTitle(0);
      typeSubtitle(0);
    }, 500);

    return () => {
      clearTimeout(startTimer);
      clearTimeout(titleTimer);
      clearTimeout(subtitleTimer);
    };
  }, []);

  return (
    <div className="relative w-full h-[400px] bg-white overflow-hidden flex items-center justify-center border border-slate-100">
      
      {/* 蓝色小球 */}
      <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-blue-400/50 rounded-full blur-[80px] mix-blend-multiply animate-[blob1_15s_ease-in-out_infinite_alternate]"></div>

      {/* 紫色小球 */}
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-purple-400/50 rounded-full blur-[80px] mix-blend-multiply animate-[blob2_18s_ease-in-out_infinite_alternate]"></div>

      {/* 内容层 */}
      <div className="relative z-10 w-11/12 max-w-2xl p-10 flex flex-col items-center justify-center text-center">
        
        {/* 标题行容器：固定最小高度防跳动 */}
        <div className="flex items-center justify-center mb-4 min-h-[48px] md:min-h-[60px]">
          <h1 className="text-4xl md:text-5xl font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">
            {title}
          </h1>
          {/* 标题专属光标：打完后消失 */}
          {isTypingTitle && (
            <span className="w-1 h-8 md:h-10 bg-purple-500 ml-1 animate-[blink_1s_step-end_infinite]"></span>
          )}
        </div>

        {/* 副标题行容器 */}
        <div className="flex items-center justify-center min-h-[28px]">
          <p className="text-slate-600 text-lg">
            {subtitle}
          </p>
          {/* 副标题专属光标：去掉判断条件，让它永远存在并闪烁 */}
          <span className="w-[2px] h-5 bg-slate-500 ml-1 animate-[blink_1s_step-end_infinite]"></span>
        </div>

      </div>

      {/* 局部 CSS 动画保持不变 */}
      <style>{`
        @keyframes blob1 {
          0% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(60px, -80px) scale(1.2); }
          66% { transform: translate(-40px, 40px) scale(0.9); }
          100% { transform: translate(0px, 0px) scale(1); }
        }

        @keyframes blob2 {
          0% { transform: translate(0px, 0px) scale(1); }
          33% { transform: translate(-80px, 60px) scale(1.1); }
          66% { transform: translate(50px, -30px) scale(0.8); }
          100% { transform: translate(0px, 0px) scale(1); }
        }

        @keyframes blink {
          0%, 100% { opacity: 1; }
          50% { opacity: 0; }
        }
      `}</style>
    </div>
  );
}