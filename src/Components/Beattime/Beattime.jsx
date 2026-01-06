import React, { useState } from 'react';
import { Popover } from 'antd';

const Beattime = ({ targetSeconds, realSeconds, deviceId, deviceName }) => {
  // 状态管理
  const [showPopover, setShowPopover] = useState(false);

  // 秒数样式
  const secondsBaseStyle = {
    fontSize: '16px',
    fontWeight: 'bold',
    color: '#ffffff',
    textShadow: '0 2px 4px rgba(0, 0, 0, 0.8)',
    backgroundColor: '#03032c',
    padding: '8px 15px',
    borderRadius: '8px',
    whiteSpace: 'nowrap',
    boxShadow: '0 4px 12px rgba(0, 0, 0, 0.5)',
    transition: 'all 0.3s ease',
    textAlign: 'center',
    width: '80px',
    minWidth: '80px',
    border: '2px solid white',
    backdropFilter: 'blur(5px)',
    cursor: 'pointer' // 显示指针，提示可点击
  };

  // 目标节拍样式
  const targetSecondsStyle = {
    ...secondsBaseStyle,
    backgroundColor: '#4a90e2',
    border: '2px solid white',
    color: '#ffffff',
    boxShadow: '0 4px 12px rgba(74, 144, 226, 0.5)'
  };

  // 实时节拍样式
  const realSecondsStyle = {
    ...secondsBaseStyle,
    backgroundColor: '#03032c',
    border: '2px solid white'
  };

  // 格式化秒数
  const formatSeconds = (seconds) => {
    return Number(seconds).toFixed(1);
  };

  // 目标节拍弹窗内容
  const targetPopoverContent = (
    <div className="beattime-popover-content">
      <h4>目标节拍信息</h4>
      <p>设备ID: {deviceId}</p>
      <p>设备名称: {deviceName}</p>
      <p>目标节拍: {formatSeconds(targetSeconds)}s</p>
    </div>
  );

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

  const realCapacity = calculatePredictedCapacity(realSeconds);

  // 实时节拍弹窗内容
  const realPopoverContent = (
    <div className="beattime-popover-content">
      <h4>实时节拍信息</h4>
      <p>设备ID: {deviceId}</p>
      <p>设备名称: {deviceName}</p>
      <p>实时节拍: {formatSeconds(realSeconds)}s</p>
      <p>小时产能: {realCapacity.perHour}双/小时</p>
      <p>日产能预测: {realCapacity.perDay}双/天</p>
    </div>
  );

  // 预测产能样式
  const capacityStyle = {
    ...secondsBaseStyle,
    // backgroundColor: '#2e7d32',
    border: '2px solid white',
    color: '#ffffff',
    // boxShadow: '0 4px 12px rgba(46, 125, 50, 0.5)',
    fontSize: '14px',
  };

  return (
    <div className="beattime-container">
      {/* 目标节拍 */}
      <Popover
        placement="top"
        content={targetPopoverContent}
        title="目标节拍"
        trigger="click"
      >
        <div style={targetSecondsStyle}>
          {formatSeconds(targetSeconds)}s
        </div>
      </Popover>

      {/* 预测产能 */}
      <Popover
        placement="top"
        content={realPopoverContent}
        title="预测产能"
        trigger="click"
      >
        <div style={capacityStyle}>
          {realCapacity.perDay}双/天
        </div>
      </Popover>

      {/* 实时节拍 */}
      <Popover
        placement="top"
        content={realPopoverContent}
        title="实时节拍"
        trigger="click"
      >
        <div style={realSecondsStyle}>
          {formatSeconds(realSeconds)}s
        </div>
      </Popover>
    </div>
  );
};

export default Beattime;