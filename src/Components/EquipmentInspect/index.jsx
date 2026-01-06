// EquipmentInspect.js
import "./index.scss";
import { useState } from "react";
import EquipmentDetailModal from "./EquipmentDetail";
import StatusIndicator from "../Indicator/StatusIndicator";
import { useAllDeviceInfo } from "../../Hooks/useAxiosData";
import { useLineCode } from "../../Hooks/useLineCode";

const EquipmentInspect = () => {
  const lineCode = useLineCode();
  const [selectedDeviceId, setSelectedDeviceId] = useState(null);
  const { allDeviceStatus } = useAllDeviceInfo({
     lineCode: lineCode
  });
  

  //检测设备是否在线
  const getDeviceStatus = (deviceCode) => {
    const device = allDeviceStatus[deviceCode];
    if (!device) return "error";
    return device.deviceIsOnline ? "online" : "error";
  };

    // 检查设备是否有警告
  const hasDeviceWarning = (deviceCode) => {
    const device = allDeviceStatus[deviceCode];
    return device && device.deviceIsWarn === true;
  };
  const handleDeviceClick = (id) => {
    setSelectedDeviceId(id);
  };

  const closeModal = () => {
    setSelectedDeviceId(null);
  };

  return (
    <div className="equipment-inspect-content mini-card">
      <div className="title">设备检测</div>
      <div className="state-list">
        {Array.from({ length: 12 }, (_, i) => i + 1).map((id) => (
          <div
            className={`state-list-item ${hasDeviceWarning(String(id)) ? 'warning-glow' : ''}`}
            key={id}
            onClick={() => handleDeviceClick(id)}
          >
            <span className="state-list-item-no">{id}</span>
            <StatusIndicator 
              size={22} 
              status={getDeviceStatus(String(id))} 
            />
          </div>
        ))}
      </div>

      {selectedDeviceId !== null && (
        <EquipmentDetailModal
          deviceId={selectedDeviceId}
          onClose={closeModal}
        />
      )}
    </div>
  );
};

export default EquipmentInspect;