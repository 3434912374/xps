import { useState, useEffect } from 'react';

// 从URL中获取lineCode参数的函数
export const getLineCodeFromUrl = () => {
  const urlParams = new URLSearchParams(window.location.search);
  const lineCode = urlParams.get('linecode');
  return lineCode || '6'; // 默认值为5
};

// React Hook，用于获取和监听lineCode参数
export const useLineCode = () => {
  const [lineCode, setLineCode] = useState(getLineCodeFromUrl());

  useEffect(() => {
    // 监听URL变化的函数
    const handleUrlChange = () => {
      setLineCode(getLineCodeFromUrl());
    };

    // 监听popstate事件（浏览器前进/后退）
    window.addEventListener('popstate', handleUrlChange);

    // 清理事件监听器
    return () => {
      window.removeEventListener('popstate', handleUrlChange);
    };
  }, []);

  return lineCode;
};
