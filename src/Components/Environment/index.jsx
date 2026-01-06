import "./index.scss"

const Environment = ({ ua, ub, uc }) => {
    return (
        <div className="environment-content mini-card">
            <div>
                <div className="title">电压UA</div>
                <div className="value">{ua+'V'}</div>
            </div>
            <div>
                <div className="title">电压UB</div>
                <div className="value">{ub+'V'}</div>
            </div>
            <div>
                <div className="title">电压UC</div>
                <div className="value">{uc+'V'} </div>
            </div>
        </div>
    );
}

export default Environment;