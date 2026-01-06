// WarringInfo.jsx
import React from 'react';
import "./index.scss";
import { useWebSocketData } from '../../Hooks/useWebSocketData';

const WarringInfo = () => {
  const { 
    currentMessage, 
    connected, 
    currentIndex, 
    totalMessages, 
    goToPrevious, 
    goToNext 
  } = useWebSocketData();

  // 如果连接断开，显示连接异常状态
  if (!connected) {
    return (
      <div className="warring-info-content mini-card">
        <div className="warring-info-header">
          <div className="warring-info-title">异常详情</div>
          <div className={`warring-info-connection-status disconnected`}>
            <div className="warring-info-status-dot"></div>
            连接中断
          </div>
        </div>
        
        <div className="warring-info-error-state">
          <div className="warring-info-error-icon">
            <div className="warring-info-error-symbol">
              <span>!</span>
            </div>
          </div>
          <div className="warring-info-error-text">网络连接异常</div>
          <div className="warring-info-error-subtext">请检查网络连接或联系技术人员</div>
        </div>
      </div>
    );
  }

  // 如果连接正常但没有故障信息，显示默认状态
  if (!currentMessage) {
    return (
      <div className="warring-info-content mini-card">
        <div className="warring-info-header">
          <div className="warring-info-title">异常详情</div>
          <div className={`warring-info-connection-status connected`}>
            <div className="warring-info-status-dot"></div>
            已连接
          </div>
        </div>
        
        <div className="warring-info-normal-state">
          <div className="warring-info-normal-icon">
            <div className="warring-info-check-circle">
              <span>✓</span>
            </div>
          </div>
          <div className="warring-info-normal-text">设备运行正常</div>
          <div className="warring-info-normal-subtext">当前无异常报告</div>
        </div>
      </div>
    );
  }

  return (
    <div className="warring-info-content mini-card">
      <div className="warring-info-header">
        <div className="warring-info-title">异常详情</div>
        <div className="warring-info-header-right">
          <div className={`warring-info-connection-status connected`}>
            <div className="warring-info-status-dot"></div>
            已连接
          </div>
          {totalMessages > 1 && (
            <div className="warring-info-carousel-indicator">
              <span className="warring-info-current">{currentIndex + 1}</span>
              <span className="warring-info-separator">/</span>
              <span className="warring-info-total">{totalMessages}</span>
            </div>
          )}
        </div>
      </div>
      
      <div className="warring-info-content-area">
        <div className="warring-info-main">
          <div className="warring-info-icon">
            <div className="warring-info-warning-sign">
              <span>!</span>
            </div>
          </div>
          <div className="warring-info-text">
            <div className="warring-info-device-name">
              {currentMessage.EquipmentName || currentMessage.DeviceName || '#1 鞋面涂胶设备'}
            </div>
            <div className="warring-info-message">
              {currentMessage.FaultDescription || currentMessage.Message || currentMessage.Name || '通讯中断!'}
            </div>
          </div>
        </div>
        
        <div className="warring-info-details">
          <div className="warring-info-detail-row">
            <div className="warring-info-detail-item">
              <span className="warring-info-detail-icon">📍</span>
              <span className="warring-info-detail-label">故障位置：</span>
              <span className="warring-info-detail-value">{"DB"+currentMessage.DbNumber+"-"+ currentMessage.Address || '未知位置'}</span>
            </div>
            <div className="warring-info-detail-item">
              <span className="warring-info-detail-icon">🕒</span>
              <span className="warring-info-detail-label">发生时间：</span>
              <span className="warring-info-detail-value">{currentMessage.BeginTime || '未知时间'}</span>
            </div>
          </div>
        </div>
        
        <div className="warring-info-solution">
          <div className="warring-info-solution-header">
            <span className="warring-info-solution-icon">🔧</span>
            <span>解决方案</span>
          </div>
          <div className="warring-info-solution-text">
            {currentMessage.Solution || '请检查设备连接状态或联系技术人员处理'}
          </div>
        </div>
        
        {totalMessages > 1 && (
          <div className="warring-info-carousel-controls">
            <button 
              className="warring-info-control-btn warring-info-prev-btn"
              onClick={goToPrevious}
              disabled={currentIndex === 0}
            >
              <span className="warring-info-btn-icon">←</span>
              上一页
            </button>
            <button 
              className="warring-info-control-btn warring-info-next-btn"
              onClick={goToNext}
              disabled={currentIndex === totalMessages - 1}
            >
              下一页
              <span className="warring-info-btn-icon">→</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default WarringInfo;