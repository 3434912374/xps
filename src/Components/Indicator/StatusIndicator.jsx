// StatusIndicator.js
import "./StatusIndicator.scss";

const StatusIndicator = ({status = "offline", size = 24 }) => {
  // status 可以是: 'online', 'offline', 'warning', 'error'
  return (
    <div 
      className={`status-indicator status-${status}`}
      style={{ width: size, height: size }}
    >
      <div className="status-core"></div>
      <div className="status-pulse"></div>
    </div>
  );
};

export default StatusIndicator;