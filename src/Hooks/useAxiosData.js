// src/hooks/useDeviceStatus.js

import { useState, useEffect, useCallback } from 'react';
import AxiosService from '../Services/ApiAxiosService';
import { ControlbaseUrl } from '../Services/InitEnv';

// 默认设备列表
const getDefaultEquipmentList = () => {
  // return [
  //   { id: 1, type: 3, margin: -10, name: "下单工位", equIds: [] },
  //   { id: 2, type: 6, margin: 80, name: "人物1", equIds: [] },
  //   { id: 4, type: 1, margin: 80, name: "5轴喷面处理剂1", equIds: [4, 15] },
  //   { id: 5, type: 1, margin: 105, name: "5轴喷面处理剂2", equIds: [5, 16] },
  //   { id: 6, type: 1, margin: 105, name: "5轴喷面处理剂3", equIds: [6, 17] },
  //   { id: 7, type: 1, margin: 105, name: "5轴喷面处理剂4", equIds: [7, 18] },
  //   { id: 8, type: 8, margin: 110, name: "鞋包品检", equIds: [] },
  //   { id: 9, type: 5, margin: 75, name: "移栽左", equIds: [] },
  //   { id: 10, type: 2, margin: 55, name: "机器人喷处理剂", equIds: [2, 13] },
  //   { id: 11, type: 7, margin: 110, name: "大底品检", equIds: [] },
  //   { id: 12, type: 5, margin: 45, name: "移栽右", equIds: [] },
  //   { id: 13, type: 4, margin: 65, name: "处理剂烘箱", equIds: [10, 21] },
  //   { id: 14, type: 1, margin: 147, name: "5轴喷面胶1", equIds: [8, 19] },
  //   { id: 15, type: 1, margin: 105, name: "5轴喷面胶2", equIds: [9, 20] },
  //   { id: 16, type: 5, margin: 105, name: "移栽左", equIds: [] },
  //   { id: 17, type: 2, margin: 60, name: "机器人喷胶", equIds: [3, 14] },
  //   { id: 18, type: 5, margin: 105, name: "移栽右", equIds: [] },
  //   { id: 19, type: 4, margin: 70, name: "胶水烘箱", equIds: [11, 22] },
  // ];
  return [
  { id: 1, type: 3, margin: -10, name: "下单工位", equIds: [] },
  { id: "", linecode: 5, type: 6, margin: 80, name: "人物1", equIds: [] },
  { id: 2, type: 1, margin: 120, name: "5轴喷面处理剂1", equIds: [4, 15] },
  { id: 3, type: 1, margin: 120, name: "5轴喷面处理剂2", equIds: [5, 16] },
  { id: 6, type: 8, margin: 120, name: "鞋包品检", equIds: [] },
  { id: "", type: 5, margin: 80, name: "移栽左", equIds: [] },
  { id: 7, type: 2, margin: 55, name: "机器人喷处理剂", equIds: [2, 13] },
  { id: 8, type: 7, margin: 110, name: "大底品检", equIds: [] },
  { id: "", type: 5, margin: 45, name: "移栽右", equIds: [] },
  { id: "", type: 4, margin: 80, name: "处理剂烘箱", equIds: [10, 21] },
  { id: 9, type: 1, margin: 165, name: "5轴喷面胶1", equIds: [8, 19] },
  { id: 10, type: 1, margin: 115, name: "5轴喷面胶2", equIds: [9, 20] },
  { id: "", type: 5, margin: 120, name: "移栽左", equIds: [] },
  { id: 11, type: 2, margin: 60, name: "机器人喷胶", equIds: [3, 14] },
  { id: "", type: 5, margin: 105, name: "移栽右", equIds: [] },
  { id: 12, type: 4, margin: 100, name: "胶水烘箱", equIds: [11, 22] }
];
};

/**
 * 处理设备列表数据，计算偏移量
 */
const processEquipmentList = (equipmentList) => {
  let offset = 0;
  return equipmentList.map(item => {
    offset = item.margin + offset;
    return {
      id: item.id,
      type: item.type,
      name: item.name,
      offset: offset,
      equIds: item.equIds
    };
  });
};


/**
 * 获取专机设备状态 和 设备数据 （是否在线）
 * @param {Object} params - 设备编码，如 "1"
 * @param {number} interval - 自动刷新间隔（秒），设为 null 则不自动刷新
 * @returns {{ loading: boolean, error: any, deviceStatus: object | null }}
 */
export const useDeviceInfo = (params, interval = 10) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [deviceStatus, setDeviceStatus] = useState(null);

  const fetchData = useCallback(async () => {
     
    if (!params?.lineCode || !params?.deviceCode) return;
    
    const { deviceCode } = params; // 从params中解构deviceCode变量
     
    setLoading(true);
    setError(null);
    try {
      const response = await AxiosService.get(`/api/GetDeviceInfo?deviceCode=${deviceCode}&lineCode=${params.lineCode}`);
      if (response && typeof response === 'object' && response.deviceCode) {
        // 直接使用 response 对象，因为它是单个设备数据
        const transformedData = {
          deviceIsOnline: response.deviceIsOnline,
          deviceIsWarn: response.deviceIsWarn,
          deviceCode: response.deviceCode,
          deviceCPU: response.deviceCPU,
          deviceGPU: response.deviceGPU,
          deviceMemory: response.deviceMemory,
          deviceDisk: response.deviceDisk || [],
          plcValues: response.plcValues || [], // 确保是数组
          lastUpdated: response.lastUpdated,
          status: response.deviceIsOnline ? "运行中" : "离线"
        };
        setDeviceStatus(transformedData);
      } else {
        console.warn('⚠️ Invalid response format:', response);
        setDeviceStatus({
          deviceCode,
          deviceCPU: "0.0%",
          deviceGPU: "0.0%",
          deviceMemory: "0.0%",
          deviceDisk: [],
          plcValues: [],
          status: "离线"
        });
      }
    } catch (err) {
      console.error('❌ Failed to fetch device status:', err);
      setError(err);
      setDeviceStatus({
        deviceCode,
        deviceCPU: "0.0%",
        deviceGPU: "0.0%",
        deviceMemory: "0.0%",
        deviceDisk: [],
        plcValues: [],
        status: "离线"
      });
    } finally {
      setLoading(false);
    }
  }, [params?.lineCode, params?.deviceCode]);

  useEffect(() => {
    console.log(params?.deviceCode);
    if (params?.deviceCode && params?.lineCode) {
      fetchData();

      let timer;
      if (interval !== null) {
        // 将秒转换为毫秒
        timer = setInterval(fetchData, interval * 1000);
      }

      return () => {
        if (timer) clearInterval(timer);
      };
    }
  }, [fetchData, interval, params?.deviceCode, params?.lineCode]);

  return { loading, error, deviceStatus, refetch: fetchData };
};

/**
 * 获取相关产线的专机设备数据（CPU  GPU 等等）
 * @param {Object} params - 设备编码，如 "1"
 * @param {number} interval - 自动刷新间隔（秒），设为 null 则不自动刷新
 * @returns {{ loading: boolean, error: any, deviceStatus: object | null }}
 */
export const useAllDeviceInfo = (params,interval = 1) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [allDeviceStatus, setAllDeviceStatus] = useState({});

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
     if (!params?.lineCode) return;

      // 调用 API 获取所有设备信息
      const response = await AxiosService.get(`/api/GetDevicesByLine?lineCode=${params.lineCode}`);

      // 确保 response 是数组
      const deviceArray = Array.isArray(response) ? response : [];

      // 转成以 deviceCode 为 key 的对象
      const deviceMap = {};
      deviceArray.forEach(device => {
        if (device.deviceCode !== undefined) {
          deviceMap[device.deviceCode] = device;
        }
      });

      // 直接更新状态，让 React 处理可能的不必要渲染
      setAllDeviceStatus(deviceMap);
    } catch (err) {
      console.error('❌ Failed to fetch all device info:', err);
      setError(err);
      setAllDeviceStatus({});
    } finally {
      setLoading(false);
    }
  }, [params]);

  useEffect(() => {
    fetchData();

    const timer = setInterval(fetchData, interval * 1000);
    return () => clearInterval(timer);
  }, [fetchData, interval]);

  return { loading, error, allDeviceStatus, refetch: fetchData };
};

/**
 * 获取设备列表
 * @param {number} interval - 自动刷新间隔（毫秒），设为 null 则不自动刷新
 * @param {boolean} enableAutoRefresh - 是否启用自动刷新
 * @returns {{ loading: boolean, error: any, equipmentList: array, processedList: array, refetch: function }}
 */
export const useEquipmentList = (interval = 30000, enableAutoRefresh = true) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [equipmentList, setEquipmentList] = useState([]);
  const [processedList, setProcessedList] = useState([]);

  // 获取设备列表数据
  const fetchEquipmentList = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const response = await AxiosService.get('/api/GetEquipmentList');
      let equipmentData;
      if (response && Array.isArray(response) && response.length > 0) {
        // 使用接口返回的数据
        equipmentData = response;
      } else {
        // 使用默认数据
        equipmentData = getDefaultEquipmentList();
        console.log('⚠️ 接口无数据，使用默认设备列表');
      }

      // 直接更新状态，简化逻辑
      setEquipmentList(equipmentData);
      setProcessedList(processEquipmentList(equipmentData));
    } catch (error) {
      console.error('❌ 获取设备列表失败，使用默认数据:', error);

      const defaultList = getDefaultEquipmentList();
      setEquipmentList(defaultList);
      setProcessedList(processEquipmentList(defaultList));
      setError(error);
    } finally {
      setLoading(false);
    }
  }, []);


  // 首次加载 + 自动刷新
  useEffect(() => {
    fetchEquipmentList();

    let timer;
    if (enableAutoRefresh && interval !== null) {
      timer = setInterval(fetchEquipmentList, interval);
    }

    // 清理定时器
    return () => {
      if (timer) clearInterval(timer);
    };
  }, [fetchEquipmentList, interval, enableAutoRefresh]);

  return {
    loading,
    error,
    equipmentList,
    processedList,
    refetch: fetchEquipmentList
  };
};

/**
 * 获取中控接口中电压 电流等信息
 * @param {string} lineCode - 生产线代码
 * @param {number} interval - 自动刷新间隔（毫秒），设为 null 则不自动刷新
 * @returns {{ loading: boolean, error: any, lineInfo: object | null }}
 */
export const useLineInfo = (lineCode, interval = 10000) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [lineInfo, setLineInfo] = useState(null);

  const fetchData = useCallback(async () => {
    try {
      setError(null);
      setLoading(true);
      const response = await AxiosService.get(`/api/GetLineInfo?lineCode=${lineCode}`);
      setLineInfo(response);
    } catch (err) {
      console.error('❌ Failed to fetch line info:', err);
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [lineCode]);

  useEffect(() => {
    fetchData();

    const timer = setInterval(fetchData, interval);
    return () => clearInterval(timer);
  }, [fetchData, interval, lineCode]);

  return { loading, error, lineInfo, refetch: fetchData };
};

/**
 * 获取烘箱进/出料信息 Hook
 * @param {Object} params - 请求参数
 * @param {string} params.lineCode - 生产线代码
 * @param {string} params.deviceCode - 设备代码
 * @param {number} params.timeRange - 时间范围
 * @param {number} params.type - 类型
 * @param {number} interval - 自动刷新间隔（毫秒），设为 null 则不自动刷新
 * @returns {{ loading: boolean, error: any, secondsPerShoe: number | null }}
 */
export const useSecondsPerShoe = (params, interval = null) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [secondsPerShoe, setSecondsPerShoe] = useState(null);

  const fetchData = useCallback(async () => {
    if (!params?.lineCode || !params?.deviceCode) return;

    setLoading(true);
    setError(null);
    try {
      const { lineCode, deviceCode, timeRange = 10, type = 0 } = params;
      let url;

      // 根据type调用不同的接口
      if (type === 0) {
        // 进料接口
        url = `${ControlbaseUrl()}/OvenFeedings/GetOvenFeedingsSecondsPerShoe?LineCode=${lineCode}&DeviceCode=${deviceCode}&TimeRange=${timeRange}`;
      } else {
        // 出料接口
        url = `${ControlbaseUrl()}/OvenDischarges/GetOvenDischargesSecondsPerShoe?LineCode=${lineCode}&DeviceCode=${deviceCode}&TimeRange=${timeRange}`;
      }

      const response = await AxiosService.get(url);
      setSecondsPerShoe(parseFloat(response) * 2);
    } catch (err) {
      console.error('❌ Failed to fetch seconds per shoe:', err);
      setError(err);
      setSecondsPerShoe(null);
    } finally {
      setLoading(false);
    }
  }, [params?.lineCode, params?.deviceCode, params?.timeRange, params?.type]);

  useEffect(() => {
    fetchData();

    let timer;
    if (interval !== null) {
      timer = setInterval(fetchData, interval);
    }

    return () => {
      if (timer) clearInterval(timer);
    };
  }, [fetchData, interval]);

  return { loading, error, secondsPerShoe, refetch: fetchData };
};

/**
 * 获取当前烘箱堵料实时时长 Hook
 * @param {Object} params - 请求参数
 * @param {string} params.lineCode - 生产线代码
 * @param {string} params.deviceCode - 设备代码
 * @param {number} interval - 自动刷新间隔（毫秒），设为 null 则不自动刷新
 * @returns {{ loading: boolean, error: any, currentOvenFullyLoadedsTime: number | null }}
 */
export const useCurrentOvenFullyLoadedsTime = (params, interval = null) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentOvenFullyLoadedsTime, setCurrentOvenFullyLoadedsTime] = useState(null);

  const fetchData = useCallback(async () => {
    if (!params?.lineCode || !params?.deviceCode) return;

    setLoading(true);
    setError(null);
    try {
      const { lineCode, deviceCode } = params;
      const url = `${ControlbaseUrl()}/OvenFullyLoadeds/GetCurrentOvenFullyLoadedsTime?LineCode=${lineCode}&DeviceCode=${deviceCode}`;
      const response = await AxiosService.get(url);
      setCurrentOvenFullyLoadedsTime(parseInt(response));
    } catch (err) {
      console.error('❌ Failed to fetch current oven fully loaded time:', err);
      setError(err);
      setCurrentOvenFullyLoadedsTime(null);
    } finally {
      setLoading(false);
    }
  }, [params?.lineCode, params?.deviceCode]);

  useEffect(() => {
    fetchData();

    let timer;
    if (interval !== null) {
      timer = setInterval(fetchData, interval);
    }

    return () => {
      if (timer) clearInterval(timer);
    };
  }, [fetchData, interval]);

  return { loading, error, currentOvenFullyLoadedsTime, refetch: fetchData };
};

/**
 * 根据传入时间获取总当前烘箱多少时间内总堵料时间 Hook
 * @param {string} lineCode - 生产线代码
 * @param {string} date - 日期，格式为YYYY/MM/DD，默认为当前日期
 * @param {number} interval - 自动刷新间隔（毫秒），设为 null 则不自动刷新
 * @returns {{ loading: boolean, error: any, totalCurrentOvenFullyLoadedsTime: number | null }}
 */
export const useTotalCurrentOvenFullyLoadedsTime = (lineCode, date = null, interval = null) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [totalCurrentOvenFullyLoadedsTime, setTotalCurrentOvenFullyLoadedsTime] = useState(null);

  const fetchData = useCallback(async () => {
    if (!lineCode) return;

    setLoading(true);
    setError(null);
    try {
      // 使用当前日期如果没有提供
      const currentDate = date || new Date().toLocaleDateString('zh-CN');
      // 转换为YYYY/MM/DD格式
      const formattedDate = currentDate.replace(/\//g, '/');
      const url = `${ControlbaseUrl()}/OvenFullyLoadeds/GetTotalCurrentOvenFullyLoadedsTime?LineCode=${lineCode}&Date=${encodeURIComponent(formattedDate)}`;
      const response = await AxiosService.get(url);
      setTotalCurrentOvenFullyLoadedsTime(parseFloat(response));
    } catch (err) {
      console.error('❌ Failed to fetch total current oven fully loaded time:', err);
      setError(err);
      setTotalCurrentOvenFullyLoadedsTime(null);
    } finally {
      setLoading(false);
    }
  }, [lineCode, date]);

  useEffect(() => {
    fetchData();

    let timer;
    if (interval !== null) {
      timer = setInterval(fetchData, interval);
    }

    return () => {
      if (timer) clearInterval(timer);
    };
  }, [fetchData, interval]);

  return { loading, error, totalCurrentOvenFullyLoadedsTime, refetch: fetchData };
};

/**
 * 获取当前设备的节拍
 * @param {string} lineCode - 生产线代码
 * @param {number} interval - 自动刷新间隔（秒），设为 null 则不自动刷新
 * @returns {{ loading: boolean, error: any, beatTimesList: array | null }}
 */
export const useBeatTimesList = (lineCode, interval = null) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [beatTimesList, setBeatTimesList] = useState(null);

  const fetchData = useCallback(async () => {
    if (!lineCode) return;

    setLoading(true);
    setError(null);
    try {
      const url = `${ControlbaseUrl()}/BeatTimes/GetBeatTimeList?LineCode=${lineCode}`;
      const response = await AxiosService.get(url);

      // 检查返回格式是否正确
      if (response && response.code === 1 && Array.isArray(response.content)) {
        setBeatTimesList(response.content);
      } else {
        console.warn('❌ Invalid response format for beat times:', response);
        setBeatTimesList([]);
      }
    } catch (err) {
      console.error('❌ Failed to fetch beat times list:', err);
      setError(err);
      setBeatTimesList([]);
    } finally {
      setLoading(false);
    }
  }, [lineCode]);

  // 确保在组件挂载和lineCode变化时立即执行请求
  useEffect(() => {
    fetchData();
  }, [lineCode, fetchData]);

  // 设置定时刷新
  useEffect(() => {
    let timer;
    if (interval !== null) {
      timer = setInterval(fetchData, interval);
    }

    return () => {
      if (timer) clearInterval(timer);
    };
  }, [fetchData, interval]);

  return { loading, error, beatTimesList, refetch: fetchData };
};

/**
 * 获取进料延误时长 Hook
 * @param {string} lineCode - 生产线代码
 * @param {number} interval - 自动刷新间隔（毫秒），设为 null 则不自动刷新
 * @returns {{ loading: boolean, error: any, feedDelayTime: number | null }}
 */
export const useFeedDelayTime = (lineCode, interval = null) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [feedDelayTime, setFeedDelayTime] = useState(null);

  const fetchData = useCallback(async () => {
    if (!lineCode) return;

    setLoading(true);
    setError(null);
    try {
      const url = `https://api.x.zs-tek.com/Equipment/GetTodayLinePauseDuration?lineCode=${lineCode}`;
      const response = await AxiosService.get(url);
      // 返回的是秒数据，需要/60转换为分钟
      setFeedDelayTime(parseFloat(response) / 60);
    } catch (err) {
      console.error('❌ Failed to fetch feed delay time:', err);
      setError(err);
      setFeedDelayTime(null);
    } finally {
      setLoading(false);
    }
  }, [lineCode]);

  useEffect(() => {
    fetchData();

    let timer;
    if (interval !== null) {
      timer = setInterval(fetchData, interval);
    }

    return () => {
      if (timer) clearInterval(timer);
    };
  }, [fetchData, interval]);

  return { loading, error, feedDelayTime, refetch: fetchData };
};
