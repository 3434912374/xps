import React from 'react';
import './index.scss';

const OvenBeatPopup = ({ title = '烘箱进料节拍', value = 25.8, unit = '双' }) => {
  // 内部固定使用bottom位置，不需要外部传入
  const position = 'bottom';

  // 计算预测产能
  const calculatePredictedCapacity = (secondsPerPair) => {
    if (secondsPerPair <= 0) return 0;
    const pairsPerHour = 3600 / secondsPerPair;
    const pairsPerDay = pairsPerHour * 12; // 按一天工作12小时计算
    return Math.round(pairsPerDay);
  };

  const predictedCapacity = calculatePredictedCapacity(value);

  // 预测产能样式
  const capacityStyle = {
    fontSize: '14px',
    fontWeight: 'bold',
    color: '#ffffff',
    textShadow: '0 2px 4px rgba(0, 0, 0, 0.8)',
    backgroundColor: 'transparent',
    padding: '6px 10px',
    borderRadius: '8px',
    whiteSpace: 'nowrap',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.5)',
    transition: 'all 0.3s ease',
    textAlign: 'center',
    width: '90px',
    minWidth: '90px',
    border: '2px solid white',
    backdropFilter: 'blur(5px)',
    marginBottom: '8px',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',
  };

  return (
    <div className={`custom-tooltip tooltip-${position}`}>
      {/* 标题 */}
      <span className="tooltip-title">{title}</span>

      {/* 预测产能 */}
      <div style={capacityStyle}>
        {predictedCapacity}双/天
      </div>

      {/* 数据展示 */}
      <div className="data-container">
        <span className="main-data">{value}</span>
        <span className="unit">S</span>
        <span className="separator">/</span>
        <span className="unit">{unit}</span>
      </div>
    </div>
  );
};

export default OvenBeatPopup;