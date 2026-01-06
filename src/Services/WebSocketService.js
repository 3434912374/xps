// WebSocketService.js
import { WebSocketWarnUrl, WebSocketMonitorUrl } from './InitEnv';

// 管理两种类型的WebSocket连接
let sockets = {
  warn: null,
  monitor: null
};

// 分开管理监听器
const listeners = {
  warn: [],
  monitor: []
};

// 重连相关状态
let reconnectTimers = {
  warn: null,
  monitor: null
};
let reconnectAttempts = {
  warn: 0,
  monitor: 0
};

const MAX_RECONNECT_ATTEMPTS = 5;
const RECONNECT_INTERVAL = 1500;

// WebSocket连接状态常量
export const WebSocketStates = {
  CONNECTING: WebSocket.CONNECTING,
  OPEN: WebSocket.OPEN,
  CLOSING: WebSocket.CLOSING,
  CLOSED: WebSocket.CLOSED
};

// 初始化WebSocket连接
export const initWebSocket = (type = 'warn') => {
  if (!['warn', 'monitor'].includes(type)) {
    console.error('❌ 无效的WebSocket类型:', type);
    return;
  }

  // 获取对应类型的URL和当前socket
  const urlFunction = type === 'warn' ? WebSocketWarnUrl : WebSocketMonitorUrl;
  const url = urlFunction();
  const currentSocket = sockets[type];

  // 如果已有连接且是同一个URL且状态为OPEN，不再重复初始化
  if (currentSocket && currentSocket.url === url && currentSocket.readyState === WebSocket.OPEN) {
    return;
  }

  // 关闭现有连接
  if (currentSocket) {
    console.log(`🔌 关闭现有${type}连接，创建新连接`);
    currentSocket.close();
  }

  // 清除重连定时器
  if (reconnectTimers[type]) {
    clearTimeout(reconnectTimers[type]);
    reconnectTimers[type] = null;
  }

  console.log(`🔌 创建 ${type} WebSocket 连接:`, url);
  sockets[type] = new WebSocket(url);

  // 设置事件处理器
  const socket = sockets[type];
  
  socket.onopen = () => {
    console.log(`✅ ${type} WebSocket 连接成功`);
    reconnectAttempts[type] = 0; // 重置重连计数
    listeners[type].forEach(callback => callback({ 
      type: 'connection', 
      socketType: type,
      connected: true, 
      status: 'open' 
    }));
  };

  socket.onmessage = (event) => {
    try {
      const data = JSON.parse(event.data);
      // 为数据添加来源类型标识
      const messageWithType = {
        ...(Array.isArray(data) ? {} : data),
        socketType: type,
        timestamp: new Date().toLocaleTimeString()
      };

      // 对于monitor类型数据，直接传递完整数组，不进行拆分
      if (type === 'monitor') {
        listeners[type].forEach(callback => callback(data));
      } else if (Array.isArray(data)) {
        // 对于warn类型，筛选ActionType为fault的消息
        data.forEach(item => {
          if (type === 'warn' && item.ActionType === 'fault') {
            const messageWithTimestamp = {
              ...item,
              ...messageWithType
            };
            listeners[type].forEach(callback => callback(messageWithTimestamp));
          }
        });
      } else if (type === 'warn' && data.ActionType === 'fault') {
        // 对于warn类型的单个对象
        const messageWithTimestamp = {
          ...data,
          ...messageWithType
        };
        listeners[type].forEach(callback => callback(messageWithTimestamp));
      }
    } catch (error) {
      console.error(`❌ 无效的 ${type} WebSocket 消息:`, event.data, error);
    }
  };

  socket.onerror = (error) => {
    console.error(`❌ ${type} WebSocket 错误:`, error);
    listeners[type].forEach(callback => callback({ 
      type: 'connection', 
      socketType: type,
      connected: false, 
      status: 'error' 
    }));
  };

  socket.onclose = (event) => {
    console.log(`⚠️ ${type} WebSocket 断开连接，代码: ${event.code}, 原因: ${event.reason}`);

    // 通知所有监听器连接断开
    listeners[type].forEach(callback => callback({ 
      type: 'connection', 
      socketType: type,
      connected: false, 
      status: 'closed' 
    }));

    // 如果不是正常关闭，且重试次数未超限，则重连
    if (reconnectAttempts[type] < MAX_RECONNECT_ATTEMPTS) {
      const delay = RECONNECT_INTERVAL * Math.pow(2, reconnectAttempts[type]); // 指数退避
      console.log(`🔌 ${reconnectAttempts[type] + 1}/${MAX_RECONNECT_ATTEMPTS} 尝试在 ${delay}ms 后重连...`);

      reconnectTimers[type] = setTimeout(() => {
        reconnectAttempts[type]++;
        initWebSocket(type);
      }, delay);
    } else {
      console.error(`❌ ${type} 达到最大重连次数，停止重连`);
    }
  };
};
// 手动重连
export const reconnectWebSocket = (type = 'warn') => {
  if (!['warn', 'monitor'].includes(type)) {
    console.error('❌ 无效的WebSocket类型:', type);
    return;
  }
  console.log(`🔌 手动触发 ${type} WebSocket 重连`);
  reconnectAttempts[type] = 0;
  initWebSocket(type);
};

// 订阅
export const subscribeWebSocket = (callback, type = 'warn') => {
  if (!['warn', 'monitor'].includes(type)) {
    console.error('❌ 无效的WebSocket类型:', type);
    return;
  }
  if (!listeners[type].includes(callback)) {
    listeners[type].push(callback);
  }
};

// 取消订阅
export const unsubscribeWebSocket = (callback, type = 'warn') => {
  if (!['warn', 'monitor'].includes(type)) {
    console.error('❌ 无效的WebSocket类型:', type);
    return;
  }
  const index = listeners[type].indexOf(callback);
  if (index !== -1) {
    listeners[type].splice(index, 1);
  }
};

// 获取当前连接状态
export const getWebSocketState = (type = 'warn') => {
  if (!['warn', 'monitor'].includes(type)) {
    console.error('❌ 无效的WebSocket类型:', type);
    return WebSocket.CLOSED;
  }
  return sockets[type] ? sockets[type].readyState : WebSocket.CLOSED;
};

// 可选：手动关闭
export const closeWebSocket = (type = 'warn') => {
  if (!['warn', 'monitor'].includes(type)) {
    console.error('❌ 无效的WebSocket类型:', type);
    return;
  }
  if (sockets[type]) {
    sockets[type].close();
    sockets[type] = null;
  }
  if (reconnectTimers[type]) {
    clearTimeout(reconnectTimers[type]);
    reconnectTimers[type] = null;
  }
  listeners[type].length = 0;
  reconnectAttempts[type] = 0;
};

// 关闭所有连接
export const closeAllWebSockets = () => {
  closeWebSocket('warn');
  closeWebSocket('monitor');
};