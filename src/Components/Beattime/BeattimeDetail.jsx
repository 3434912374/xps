import React from 'react';
import './BeattimeDetail.scss';

const BeattimeDetail = ({ beatType, deviceId, deviceName, seconds }) => {
  // 格式化秒数
  const formatSeconds = (seconds) => {
    return Number(seconds).toFixed(1);
  };

  // 计算预测产能
  const calculatePredictedCapacity = (secondsPerPair) => {
    if (secondsPerPair <= 0) return { perHour: 0, perDay: 0 };
    const pairsPerHour = 3600 / secondsPerPair;
    const pairsPerDay = pairsPerHour * 12; // 按一天工作12小时计算
    return {
      perHour: pairsPerHour.toFixed(1),
      perDay: Math.round(pairsPerDay)
    };
  };

  const capacity = calculatePredictedCapacity(seconds);

  return (
    <div className="beattime-detail-container">
      <h3 className="beattime-detail-title">
        {beatType === 'target' ? '目标节拍' : '实时节拍'} 详情
      </h3>
      <div className="beattime-detail-content">
        <div className="beattime-detail-item">
          <span className="beattime-detail-label">设备ID:</span>
          <span className="beattime-detail-value">{deviceId}</span>
        </div>
        <div className="beattime-detail-item">
          <span className="beattime-detail-label">设备名称:</span>
          <span className="beattime-detail-value">{deviceName}</span>
        </div>
        <div className="beattime-detail-item">
          <span className="beattime-detail-label">
            {beatType === 'target' ? '目标节拍:' : '实时节拍:'}
          </span>
          <span className="beattime-detail-value">{formatSeconds(seconds)}s</span>
        </div>
        <div className="beattime-detail-item">
          <span className="beattime-detail-label">节拍类型:</span>
          <span className="beattime-detail-value">
            {beatType === 'target' ? '目标节拍' : '实时节拍'}
          </span>
        </div>
        {beatType === 'real' && (
          <>
            <div className="beattime-detail-item">
              <span className="beattime-detail-label">小时产能:</span>
              <span className="beattime-detail-value">{capacity.perHour}双/小时</span>
            </div>
            <div className="beattime-detail-item">
              <span className="beattime-detail-label">日产能预测:</span>
              <span className="beattime-detail-value">{capacity.perDay}双/天</span>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default BeattimeDetail;