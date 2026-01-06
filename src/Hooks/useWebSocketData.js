// useWebSocketData.js
import { useState, useEffect, useRef } from 'react';
import { initWebSocket, subscribeWebSocket, unsubscribeWebSocket, closeWebSocket, reconnectWebSocket, closeAllWebSockets } from '../Services/WebSocketService';

// 使用引用计数管理初始化
let connectionCount = {
  warn: 0,
  monitor: 0
};
let webSocketInitialized = {
  warn: false,
  monitor: false
};

// 创建新的Hook用于监控数据（产线秒数等）
export const useMonitorData = (lineCode) => {
  const [monitorData, setMonitorData] = useState(null);
  const [lineSeconds, setLineSeconds] = useState(0);
  const [deviceSecondsMap, setDeviceSecondsMap] = useState({});
  const [monitorConnected, setMonitorConnected] = useState(false);
  const initializedRef = useRef(false);

  useEffect(() => {
    // 确保每个实例只初始化一次
    if (!initializedRef.current) {
      connectionCount.monitor++;

      if (!webSocketInitialized.monitor) {
        initWebSocket('monitor');
        webSocketInitialized.monitor = true;
      }
      initializedRef.current = true;
    }

    const handleMonitorMessage = (data) => {
      if (data.type === 'connection') {
        setMonitorConnected(data.connected);
        if (!data.connected) {
          setMonitorData(null);
          setLineSeconds(0);
          setDeviceSecondsMap({});
        }
      } else {
        // 更新监控数据
        setMonitorData(data);

        // 解析PLC数据格式：数据是一个对象数组，每个对象包含ParamId（设备ID）和Value（秒数值）
        if (Array.isArray(data)) {
          // 按设备ID分组累加秒数
          const deviceSeconds = {};
          let totalSeconds = 0;

          data.forEach(item => {
            if (item.ParamId && item.Value !== undefined) {
              // 将Value转换为数字
              const secondsValue = Number(item.Value);
              if (!isNaN(secondsValue)) {
                // 累加设备秒数
                deviceSeconds[item.ParamId] = (deviceSeconds[item.ParamId] || 0) + secondsValue;
                totalSeconds += secondsValue;
              }
            }
          });

          // 更新设备秒数映射表
          setDeviceSecondsMap(deviceSeconds);
          // 更新产线总秒数
          setLineSeconds(totalSeconds);
        }
      }
    };

    subscribeWebSocket(handleMonitorMessage, 'monitor');

    return () => {
      unsubscribeWebSocket(handleMonitorMessage, 'monitor');

      if (initializedRef.current) {
        connectionCount.monitor--;
        initializedRef.current = false;
      }

      // 只有当所有组件都卸载时才关闭连接
      if (connectionCount.monitor === 0 && webSocketInitialized.monitor) {
        closeWebSocket('monitor');
        webSocketInitialized.monitor = false;
      }
    };
  }, [lineCode]);

  // 根据设备ID获取对应的秒数
  const getDeviceSeconds = (deviceId) => {
    return deviceSecondsMap[deviceId] || 0;
  };

  return {
    monitorData,
    lineSeconds,
    deviceSecondsMap,
    getDeviceSeconds,
    monitorConnected,
    reconnect: () => reconnectWebSocket('monitor')
  };
};

// 原有Hook保持不变，但更新为使用warn类型的WebSocket
export const useWebSocketData = (lineCode) => {
  const [messages, setMessages] = useState([]);
  const [connected, setConnected] = useState(false);
  const [currentIndex, setCurrentIndex] = useState(0);
  const messageIdsRef = useRef(new Set());
  const initializedRef = useRef(false);

  useEffect(() => {
    // 确保每个实例只初始化一次
    if (!initializedRef.current) {
      connectionCount.warn++;

      if (!webSocketInitialized.warn) {
        initWebSocket('warn');
        webSocketInitialized.warn = true;
      }
      initializedRef.current = true;
    }

    const handleMessage = (data) => {
      // 确保数据是有效对象
      if (!data || typeof data !== 'object') {
        console.warn('接收到无效的WebSocket消息:', data);
        return;
      }

      if (data.type === 'connection') {
        setConnected(data.connected);
        if (!data.connected) {
          setMessages([]);
          messageIdsRef.current.clear();
          setCurrentIndex(0);
        }
      } else if (data.ActionType === 'fault') {
        // 验证必要字段
        if (!data.ParamId || !data.BeginTime) {
          console.warn('缺少必要字段的故障消息:', data);
          return;
        }
        
        // 生成唯一消息ID - 使用故障的核心标识字段，不包含时间戳
        // 这样相同的故障只会生成同一个ID
        const messageId = `${data.ParamId}_${data.BeginTime}_${data.Address || 'unknown'}`;
        
        if (!messageIdsRef.current.has(messageId)) {
          messageIdsRef.current.add(messageId);
          // 限制消息数量，防止内存泄漏
          setMessages(prev => {
            // 检查是否已经存在相同的故障
            const exists = prev.some(msg => 
              msg.ParamId === data.ParamId && 
              msg.BeginTime === data.BeginTime && 
              msg.Address === data.Address
            );
            
            if (exists) {
              return prev;
            }
            
            const newMessages = [data, ...prev];
            // 保持最多50条消息
            if (newMessages.length > 50) {
              // 移除最旧的消息ID
              const oldestMessage = newMessages[newMessages.length - 1];
              const oldMessageId = `${oldestMessage.ParamId}_${oldestMessage.BeginTime}_${oldestMessage.Address || 'unknown'}`;
              messageIdsRef.current.delete(oldMessageId);
              return newMessages.slice(0, 50);
            }
            return newMessages;
          });
        }
      }
    };

    subscribeWebSocket(handleMessage, 'warn');

    return () => {
      unsubscribeWebSocket(handleMessage, 'warn');

      if (initializedRef.current) {
        connectionCount.warn--;
        initializedRef.current = false;
      }

      // 只有当所有组件都卸载时才关闭连接
      if (connectionCount.warn === 0 && webSocketInitialized.warn) {
        closeWebSocket('warn');
        webSocketInitialized.warn = false;
      }
    };
  }, [lineCode]);

  // 手动切换上一页
  const goToPrevious = () => {
    if (currentIndex > 0) {
      setCurrentIndex(currentIndex - 1);
    }
  };

  // 手动切换下一页
  const goToNext = () => {
    if (currentIndex < messages.length - 1) {
      setCurrentIndex(currentIndex + 1);
    }
  };

  // 自动轮播效果（仅在连接状态下且有多条消息时）
  useEffect(() => {
    if (!connected || messages.length <= 1) {
      setCurrentIndex(0);
      return;
    }

    const interval = setInterval(() => {
      setCurrentIndex(prev => (prev + 1) % messages.length);
    }, 5000); // 每5秒切换一次

    return () => clearInterval(interval);
  }, [messages.length, connected]);

  // 获取当前显示的消息
  const currentMessage = messages.length > 0 ? messages[currentIndex] : null;

  return {
    currentMessage,
    allMessages: messages,
    connected,
    currentIndex,
    totalMessages: messages.length,
    goToPrevious,
    goToNext,
    setCurrentIndex,
    reconnect: () => reconnectWebSocket('warn')
  };
};

// 导出关闭所有WebSocket连接的函数
export const closeAllConnections = () => {
  closeAllWebSockets();
};