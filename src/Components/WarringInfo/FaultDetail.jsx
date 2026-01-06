// FaultDetail.jsx - 修改为直接使用传入的数据
import React, { useEffect, useMemo, useRef } from 'react';
import "./FaultDetail.scss";

const FaultDetail = ({ faultList = [], onClose }) => {
  // 直接使用传入的故障列表，不需要过滤
  const deviceFaults = useMemo(() => {
    if (!faultList || !Array.isArray(faultList)) {
      console.warn('⚠️ FaultDetail - faultList 不是数组或未定义:', faultList);
      return [];
    }
    
    return faultList;
  }, [faultList]);


  // 使用 useRef 来跟踪数据稳定性
  const stableDataRef = useRef({
    deviceFaults: [],
    lastStableUpdate: Date.now()
  });

  // 数据稳定性检查 - 只有当数据稳定一段时间后才更新
  useEffect(() => {
    if (deviceFaults.length > 0) {
      const now = Date.now();
      if (now - stableDataRef.current.lastStableUpdate > 500) {
        stableDataRef.current = {
          deviceFaults: [...deviceFaults],
          lastStableUpdate: now
        };
      }
    }
  }, [deviceFaults]);

  // 获取稳定的故障数据
  const stableDeviceFaults = deviceFaults.length > 0 ? deviceFaults : stableDataRef.current.deviceFaults;

  // 从第一条故障中获取设备信息（如果有的话）
  const deviceInfo = stableDeviceFaults.length > 0 ? stableDeviceFaults[0] : null;

  // 防抖关闭函数
  const handleClose = () => {
    if (stableDeviceFaults.length > 0) {
      onClose();
    } else {
      setTimeout(() => {
        onClose();
      }, 300);
    }
  };

  // 如果没有故障信息
  if (stableDeviceFaults.length === 0) {
    return (
      <div className="fault-detail-modal-overlay" onClick={handleClose}>
        <div className="fault-detail-modal-content" onClick={(e) => e.stopPropagation()}>
          <div className="fault-detail-modal-header">
            <div className="fault-detail-header-content">
              <div className="fault-detail-device-main-info">
                <div className="fault-detail-device-avatar">
                  <div className="fault-detail-avatar-icon">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M13 2L3 14h6l-2 8 10-12h-6l2-8z"/>
                    </svg>
                  </div>
                  <div className="fault-detail-status-dot fault-detail-connected"></div>
                </div>
                <div className="fault-detail-device-info">
                  <h1 className="fault-detail-device-name">设备故障详情</h1>
                  <div className="fault-detail-device-meta">
                    <div className="fault-detail-device-id">故障监控</div>
                    <div className="fault-detail-status-badge">
                      <div className="fault-detail-status-indicator fault-detail-connected"></div>
                      <span>数据已加载</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="fault-detail-header-actions">
                <button className="fault-detail-close-btn" onClick={handleClose}>
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M18 6L6 18M6 6l12 12"/>
                  </svg>
                </button>
              </div>
            </div>
          </div>
          
          <div className="fault-detail-modal-body">
            <div className="fault-detail-no-faults-section">
              <div className="fault-detail-empty-state">
                <div className="fault-detail-empty-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                  </svg>
                </div>
                <h3 className="fault-detail-empty-title">暂无故障信息</h3>
                <p className="fault-detail-empty-description">当前设备运行正常，无故障报告</p>
                <div className="fault-detail-connection-status-info">
                  <div className="fault-detail-status-indicator fault-detail-connected">
                    📊 共接收 {faultList?.length || 0} 条故障数据
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="fault-detail-modal-overlay" onClick={handleClose}>
      <div className="fault-detail-modal-content fault-detail-fault-list-content" onClick={(e) => e.stopPropagation()}>
        <div className="fault-detail-modal-header">
          <div className="fault-detail-header-content">
            <div className="fault-detail-device-main-info">
              <div className="fault-detail-device-avatar">
                <div className="fault-detail-avatar-icon">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M13 2L3 14h6l-2 8 10-12h-6l2-8z"/>
                  </svg>
                </div>
                <div className="fault-detail-status-dot fault-detail-connected"></div>
              </div>
              <div className="fault-detail-device-info">
                <h1 className="fault-detail-device-name">
                  {deviceInfo?.EquipmentName || '设备故障详情'}
                </h1>
                <div className="fault-detail-device-meta">
                  {deviceInfo?.EquipmentId && (
                    <div className="fault-detail-device-id">设备 {deviceInfo.EquipmentId}</div>
                  )}
                  <div className="fault-detail-status-badge">
                    <div className="fault-detail-status-indicator fault-detail-connected"></div>
                    <span>故障监控</span>
                  </div>
                  <div className="fault-detail-fault-count-badge">
                    共 {stableDeviceFaults.length} 条故障
                  </div>
                </div>
              </div>
            </div>
            <div className="fault-detail-header-actions">
              <button className="fault-detail-close-btn" onClick={handleClose}>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <path d="M18 6L6 18M6 6l12 12"/>
                </svg>
              </button>
            </div>
          </div>
        </div>

        <div className="fault-detail-modal-body">
          <div className="fault-detail-fault-list-section">
            <div className="fault-detail-fault-list-container">
              {stableDeviceFaults.map((fault, index) => (
                <div key={`${fault.ParamId}_${fault.BeginTime}_${fault.Address}_${index}`} 
                     className="fault-detail-fault-card">
                  
                  <div className="fault-detail-fault-card-header">
                    <div className="fault-detail-fault-main-info">
                      <div className="fault-detail-fault-icon">
                        <div className="fault-detail-warning-badge">
                          <span>!</span>
                        </div>
                      </div>
                      <div className="fault-detail-fault-text-content">
                        <div className="fault-detail-fault-device-name">
                          {fault.EquipmentName || '未知设备'}
                        </div>
                        <div className="fault-detail-fault-message">
                          {fault.Name || fault.FaultDescription || '未知故障'}
                        </div>
                      </div>
                    </div>
                    <div className="fault-detail-fault-index">
                      #{index + 1}
                    </div>
                  </div>
                  
                  <div className="fault-detail-fault-details-grid">
                    <div className="fault-detail-detail-item">
                      <div className="fault-detail-detail-icon">📍</div>
                      <div className="fault-detail-detail-content">
                        <div className="fault-detail-detail-label">故障位置</div>
                        <div className="fault-detail-detail-value">
                          {`DB${fault.DbNumber}-${fault.Address}` || '未知位置'}
                        </div>
                      </div>
                    </div>
                    <div className="fault-detail-detail-item">
                      <div className="fault-detail-detail-icon">🕒</div>
                      <div className="fault-detail-detail-content">
                        <div className="fault-detail-detail-label">发生时间</div>
                        <div className="fault-detail-detail-value">{fault.BeginTime || '未知时间'}</div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="fault-detail-solution-section">
                    <div className="fault-detail-solution-header">
                      <div className="fault-detail-solution-icon">🔧</div>
                      <span>解决方案</span>
                    </div>
                    <div className="fault-detail-solution-text">
                      {fault.Solution || '请检查设备连接状态或联系技术人员处理'}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FaultDetail;