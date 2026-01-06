//EquipmentDetail.jsx
import {  useState, useEffect } from "react";
import "./EquipmentDetail.scss";
import { useDeviceInfo, useEquipmentList } from '../../Hooks/useAxiosData'; // 导入修改后的Hook
import { useLineCode } from "../../Hooks/useLineCode";

const DetailModal = ({ deviceId, onClose }) => {
    const lineCode = useLineCode();
    const { deviceStatus } = useDeviceInfo( {
        lineCode: lineCode,
        deviceCode: deviceId,
    }, 2); // 5秒自动刷新
    const { loading, equipmentList } = useEquipmentList();
    const [deviceName, setDeviceName] = useState(`设备 ${deviceId}`);
    // 使用 useEffect 在 equipmentList 更新时设置设备名称
     useEffect(() => {
        setDeviceName(`设备 ${deviceId}`);
    }, [deviceId]);

    useEffect(() => {
        if (!loading && equipmentList && equipmentList.length > 0) {
            const device = equipmentList.find(item => item.id === parseInt(deviceId));
            if (device) {
                setDeviceName(device.name);
            } else {
                setDeviceName(`设备 ${deviceId}`);
            }
        }
    }, [equipmentList, loading, deviceId]);


    // 解析磁盘使用情况
    const parseDiskUsage = (diskStr) => {
        const [drive, usage] = diskStr.split(':');
        const usageValue = parseFloat(usage);
        return { drive, usage: usageValue, usageStr: usage };
    };

    // 获取使用率颜色
    const getUsageColor = (usage) => {
        const value = parseFloat(usage);
        if (value >= 90) return "#ff6b6b";
        if (value >= 70) return "#ffd93d";
        return "#51cf66";
    };


  const processDeviceInfo = () => {
        const defaultInfo = {
            deviceCode: deviceId,
            deviceCPU: "0.0%",
            deviceGPU: "0.0%",
            deviceMemory: "0.0%", 
            deviceDisk: [],
            plcValues: [],
            status: "离线",
            deviceName: deviceName || `设备${deviceId}`
        };

        // 如果没有设备状态或者是离线状态，返回默认值
        if (!deviceStatus || deviceStatus.status === "离线") {
            return defaultInfo;
        }

        // 处理在线设备数据
        return {
            ...defaultInfo,
            ...deviceStatus,
            // 确保数组字段存在且是数组
            deviceDisk: Array.isArray(deviceStatus.deviceDisk) ? deviceStatus.deviceDisk : [],
            plcValues: Array.isArray(deviceStatus.plcValues) ? deviceStatus.plcValues : [],
            deviceName: deviceName || `设备${deviceId}`
        };
    };

    const deviceInfo = processDeviceInfo();

    // 图标组件
    const ElegantIcons = {
        Close: () => (
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M18 6L6 18M6 6l12 12" />
            </svg>
        ),
        Chip: () => (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <rect x="4" y="4" width="16" height="16" rx="2" strokeLinecap="round" />
                <rect x="8" y="8" width="8" height="8" rx="1" fill="currentColor" fillOpacity="0.2" stroke="none" />
                <path d="M4 12H8M16 12H20M12 4V8M12 16V20" strokeLinecap="round" />
            </svg>
        ),
        Graphics: () => (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <rect x="3" y="3" width="18" height="18" rx="2" fill="currentColor" fillOpacity="0.1" />
                <path d="M8 8h8v8H8z" fill="currentColor" fillOpacity="0.3" />
                <path d="M8 8v8h8" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M16 8l-4 4-2-2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
        ),
        Memory: () => (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <rect x="4" y="4" width="16" height="16" rx="1" fill="currentColor" fillOpacity="0.1" />
                <path d="M7 8v8M10 8v8M13 8v8M16 8v8" strokeLinecap="round" />
            </svg>
        ),
        Storage: () => (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <circle cx="12" cy="12" r="8" fill="currentColor" fillOpacity="0.1" />
                <circle cx="12" cy="12" r="3" fill="currentColor" fillOpacity="0.3" />
                <path d="M12 2v3M12 19v3M2 12h3M19 12h3" strokeLinecap="round" />
            </svg>
        ),
        Gauge: () => (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <circle cx="12" cy="12" r="8" fill="none" />
                <path d="M12 4a8 8 0 0 1 0 16" strokeLinecap="round" fill="currentColor" fillOpacity="0.1" />
                <path d="M12 4v8l4 4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
        ),
        Thermometer: () => (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M14 14.76V3.5a2.5 2.5 0 0 0-5 0v11.26a4.5 4.5 0 1 0 5 0z" fill="currentColor" fillOpacity="0.1" />
                <path d="M9 3.5a2.5 2.5 0 0 1 5 0v11.26a4.5 4.5 0 1 1-5 0z" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M11.5 17.5a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z" fill="currentColor" />
            </svg>
        ),
        Machine: () => (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <rect x="2" y="6" width="20" height="12" rx="2" fill="currentColor" fillOpacity="0.1" />
                <rect x="6" y="9" width="12" height="6" rx="1" fill="currentColor" fillOpacity="0.2" />
                <circle cx="8" cy="17" r="1.5" fill="currentColor" fillOpacity="0.5" />
                <circle cx="16" cy="17" r="1.5" fill="currentColor" fillOpacity="0.5" />
                <path d="M10 11h4M9 13h6" strokeLinecap="round" />
            </svg>
        ),
        Lightning: () => (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" fill="currentColor" fillOpacity="0.1" />
                <path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
        ),
        Power: () => (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <path d="M12 2v10M18.4 6a9 9 0 1 1-12.77.04" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M12 2v10" strokeLinecap="round" />
            </svg>
        ),
        Clock: () => (
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                <circle cx="12" cy="12" r="9" fill="currentColor" fillOpacity="0.1" />
                <path d="M12 6v6l4 2" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
        )
    };

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div className="modal-content elegant-industrial-modal" onClick={(e) => e.stopPropagation()}>
                {/* 重新设计的头部 */}
                <div className="modal-header">
                    <div className="header-content header-background header-graphic">
                        <div className="device-main-info">
                            <div className="device-avatar">
                                <div className="avatar-icon">
                                    <ElegantIcons.Machine />
                                </div>
                                <div className="status-dot"></div>
                            </div>
                            <div className="device-info">
                                <h1 className="device-name">{deviceInfo.deviceName}</h1>
                                <div className="device-meta">
                                    <span className="device-id">设备ID: {deviceInfo.deviceCode}</span>
                                    {/* <div className="status-badge">
                                        <span
                                            className="status-indicator"
                                            style={{ backgroundColor: getStatusColor(deviceInfo.status) }}
                                        ></span>
                                        {deviceInfo.status}
                                    </div> */}
                                </div>
                            </div>
                        </div>
                        <div className="header-actions">
                            <button className="close-btn" onClick={onClose}>
                                <ElegantIcons.Close />
                            </button>
                        </div>
                    </div>
                </div>

                <div className="modal-body">
                    {/* 性能指标 - 现在有图标标题了 */}
                    <div className="section">
                        <div className="section-header">
                            <ElegantIcons.Chip />
                            <h3 className="section-title">性能指标</h3>
                        </div>
                        <div className="metrics-grid">
                            <div className="metric-card">
                                <div className="metric-header">
                                    <div className="metric-icon cpu">
                                        <ElegantIcons.Chip />
                                    </div>
                                    <div className="metric-info">
                                        <span className="metric-label">CPU</span>
                                        <span
                                            className="metric-value"
                                            style={{ color: getUsageColor(deviceInfo.deviceCPU) }}
                                        >
                                            {deviceInfo.deviceCPU}
                                        </span>
                                    </div>
                                </div>
                                <div className="progress-bar">
                                    <div
                                        className="progress-fill"
                                        style={{
                                            width: deviceInfo.deviceCPU,
                                            backgroundColor: getUsageColor(deviceInfo.deviceCPU)
                                        }}
                                    ></div>
                                </div>
                            </div>

                            <div className="metric-card">
                                <div className="metric-header">
                                    <div className="metric-icon gpu">
                                        <ElegantIcons.Graphics />
                                    </div>
                                    <div className="metric-info">
                                        <span className="metric-label">GPU</span>
                                        <span
                                            className="metric-value"
                                            style={{ color: getUsageColor(deviceInfo.deviceGPU) }}
                                        >
                                            {deviceInfo.deviceGPU}
                                        </span>
                                    </div>
                                </div>
                                <div className="progress-bar">
                                    <div
                                        className="progress-fill"
                                        style={{
                                            width: deviceInfo.deviceGPU,
                                            backgroundColor: getUsageColor(deviceInfo.deviceGPU)
                                        }}
                                    ></div>
                                </div>
                            </div>

                            <div className="metric-card">
                                <div className="metric-header">
                                    <div className="metric-icon memory">
                                        <ElegantIcons.Memory />
                                    </div>
                                    <div className="metric-info">
                                        <span className="metric-label">内存</span>
                                        <span
                                            className="metric-value"
                                            style={{ color: getUsageColor(deviceInfo.deviceMemory) }}
                                        >
                                            {deviceInfo.deviceMemory}
                                        </span>
                                    </div>
                                </div>
                                <div className="progress-bar">
                                    <div
                                        className="progress-fill"
                                        style={{
                                            width: deviceInfo.deviceMemory,
                                            backgroundColor: getUsageColor(deviceInfo.deviceMemory)
                                        }}
                                    ></div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* 磁盘使用情况 */}
                    <div className="section">
                        <div className="section-header">
                            <ElegantIcons.Storage />
                            <h3 className="section-title">磁盘使用情况</h3>
                        </div>
                        <div className="disk-grid">
                            {deviceInfo.deviceDisk.map((disk, index) => {
                                const diskInfo = parseDiskUsage(disk);
                                return (
                                    <div key={index} className="disk-card">
                                        <div className="disk-info">
                                            <span className="disk-label">{diskInfo.drive}盘</span>
                                            <span
                                                className="disk-value"
                                                style={{ color: getUsageColor(diskInfo.usageStr) }}
                                            >
                                                {diskInfo.usageStr}
                                            </span>
                                        </div>
                                        <div className="progress-bar">
                                            <div
                                                className="progress-fill"
                                                style={{
                                                    width: diskInfo.usageStr,
                                                    backgroundColor: getUsageColor(diskInfo.usageStr)
                                                }}
                                            ></div>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </div>

                    {/* 设备参数 */}
                    <div className="section">
                        <div className="section-header">
                            <ElegantIcons.Gauge />
                            <h3 className="section-title">设备参数</h3>
                        </div>
                        <div className="params-grid">
                            {deviceInfo.plcValues && deviceInfo.plcValues.length > 0 ? (
                                deviceInfo.plcValues.map((param, index) => {
                                    // 根据参数类型决定显示内容
                                    let displayValue;
                                    let valueColor = "#333"; // 默认颜色

                                    if (param.type === "Bool") {
                                        // 布尔类型显示正常/异常
                                        displayValue = param.value ? "异常" : "正常";
                                        valueColor = param.value ? "#ff6b6b" : "#51cf66";
                                    } else {
                                        // 其他类型直接显示值
                                        displayValue = param.value?.toString() || "0";
                                    }

                                    // 根据参数名称选择合适的图标
                                    const getParamIcon = (paramName) => {
                                        const name = paramName.toLowerCase();
                                        if (name.includes('电压')) {
                                            return <ElegantIcons.Lightning />;
                                        } else if (name.includes('温')) {
                                            return <ElegantIcons.Thermometer />;
                                        } else if (name.includes('压')) {
                                            return <ElegantIcons.Gauge />;
                                        } else if (name.includes('功率')) {
                                            return <ElegantIcons.Power />;
                                        } else if (name.includes('时间')) {
                                            return <ElegantIcons.Clock />;
                                        } else {
                                            return <ElegantIcons.Gauge />; // 默认图标
                                        }
                                    };

                                    return (
                                        <div className="param-card" key={index}>
                                            <div className="param-icon">
                                                {getParamIcon(param.name)}-
                                            </div>
                                            <div className="param-content">
                                                <div className="param-label">{param.name}</div>
                                                <div
                                                    className="param-value"
                                                    style={{ color: valueColor }}
                                                >
                                                    {displayValue}
                                                    {/* 如果不是布尔类型，可以显示单位（如果有的话） */}
                                                    {param.type !== "Bool" && param.unit && ` ${param.unit}`}
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })
                            ) : (
                                // 如果没有PLC参数数据，显示提示
                                <div className="no-params">
                                    {/* <p>暂无设备参数数据</p> */}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DetailModal;