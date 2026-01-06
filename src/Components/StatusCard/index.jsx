import "./index.scss"

const StatusCard = ({ name, status }) => {
    // 如果status为true，显示正常，否则显示异常
    const statusText = status ? "正常" : "异常";
    const statusClass = status ? "status-normal" : "status-abnormal";

    return (
        <div className="status-card-content mini-card">
            <div className="title">{name}</div>
            <div className={`value ${statusClass}`}>{statusText}</div>
        </div>
    );
}

export default StatusCard;