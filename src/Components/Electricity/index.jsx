import "./index.scss"

const Electricity = ({ ia, ib, ic }) => {
    return (
        <div className="electricity-content mini-card">
            <div>
                <div className="title">电流IA</div>
                <div className="value">{ia+'A'} </div>
            </div>
            <div>
                <div className="title">电流IB</div>
                <div className="value">{ib+'A'} </div>
            </div>
            <div>
                <div className="title">电流IC</div>
                <div className="value">{ic+'A'}</div>
            </div>
        </div>
    );
}

export default Electricity;