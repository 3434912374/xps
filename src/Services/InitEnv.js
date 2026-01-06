// 导入获取lineCode的工具函数
import { getCurrentLineCode } from '../Hooks/useLineCode';


const baseUrl = () => {
  // 获取当前页面的主机名
  const hostname = window.location.hostname;
  // 判断是否是101.68开头的地址
  if (hostname.startsWith('101.68')) {
    return 'http://101.68.66.170:8078';
  }
  // 否则保持原来的地址
  return 'http://192.168.30.2:7654';
};

const ControlbaseUrl = () => {
  // 获取当前页面的主机名
  const hostname = window.location.hostname;
  // 判断是否是101.68开头的地址
  if (hostname.startsWith('101.68')) {
    return 'http://101.68.66.170:8079';
  }
  // 否则保持原来的地址
  return 'http://192.168.30.2:8026';
};

// 获取中控WebSocket报警
const WebSocketWarnUrl = (lineCode = null) => {
  const finalLineCode = lineCode || getCurrentLineCode();
  const devUrl = `ws://192.168.30.2:8081/Warn/${finalLineCode}/`;
   return devUrl;
};


// 获取中控WebSocket监控
const WebSocketMonitorUrl = (lineCode = null) => {
  const finalLineCode = lineCode || getCurrentLineCode();
  const devUrl = `ws://192.168.30.2:8081/monitor/${finalLineCode}/`;
  return devUrl;
};
export { baseUrl, ControlbaseUrl, WebSocketWarnUrl,WebSocketMonitorUrl };