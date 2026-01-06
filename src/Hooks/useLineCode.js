// useLineCode.js - 用于获取和管理生产线代码的自定义Hook

import { useState, useEffect } from 'react';

/**
 * 从URL参数中获取lineCode的自定义Hook
 * @param {string} defaultLineCode - 默认生产线代码
 * @returns {string} 当前生产线代码
 */
export const useLineCode = (defaultLineCode = '6') => {
  const [lineCode, setLineCode] = useState(defaultLineCode);

  useEffect(() => {
    // 从URL参数中获取lineCode，同时支持lineCode和linecode两种格式
    const getLineCodeFromUrl = () => {
      const urlParams = new URLSearchParams(window.location.search);
      return urlParams.get('lineCode') || urlParams.get('linecode') || defaultLineCode;
    };

    // 初始化时获取一次
    setLineCode(getLineCodeFromUrl());

    // 监听URL变化
    const handleUrlChange = () => {
      setLineCode(getLineCodeFromUrl());
    };

    // 使用popstate事件监听浏览器历史记录变化
    window.addEventListener('popstate', handleUrlChange);
    window.addEventListener('hashchange', handleUrlChange);

    return () => {
      window.removeEventListener('popstate', handleUrlChange);
      window.removeEventListener('hashchange', handleUrlChange);
    };
  }, [defaultLineCode]);

  return lineCode;
};

/**
 * 获取当前URL中的lineCode（非Hook版本，用于非组件环境）
 * @param {string} defaultLineCode - 默认生产线代码
 * @returns {string} 当前生产线代码
 */
export const getCurrentLineCode = (defaultLineCode = '6') => {
  const urlParams = new URLSearchParams(window.location.search);
  return urlParams.get('lineCode') || urlParams.get('linecode') || defaultLineCode;
};