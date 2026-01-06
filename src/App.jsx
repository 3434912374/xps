import './App.scss';
import { useState } from "react";
import { Layout } from 'tdesign-react';
import Header from "./Components/Header"
import Electricity from "./Components/Electricity"
import Environment from "./Components/Environment"
import EquipmentInspect from "./Components/EquipmentInspect"
import WarringInfo from "./Components/WarringInfo"
import 'tdesign-react/es/style/index.css';
import StatusCard from './Components/StatusCard';
import StatusIndicator from "./Components/Indicator/StatusIndicator";
import ProductionLineLayout from './Components/ProductionLine/ProductionLineLayout';
import FaultDetail from './Components/WarringInfo/FaultDetail'
import { useLineInfo } from './Hooks/useAxiosData';
import { useLineCode } from './Hooks/useLineCode';

function App() {
  const [selectedDeviceCode, setSelectedDeviceCode] = useState(null);

  // 使用useLineCode hook获取lineCode，保持与其他组件的一致性
  const lineCode = useLineCode();
  const { lineInfo } = useLineInfo(lineCode);

  const closeFaultModal = () => {
    setSelectedDeviceCode(null);
  };

  return (
    <Layout direction='vertical'>
      <Header></Header>
      <div className="page-content">
        <div className="page-content-top">
          <div style={{ width: "460px" }} className="box-border">
            {/* 传递电流数据 */}
            <Electricity
              ia={lineInfo?.ia || '0'}
              ib={lineInfo?.ib || '0'}
              ic={lineInfo?.ic || '0'}
            />
            {/* 传递电压数据 */}
            <Environment
              ua={lineInfo?.ua || '0'}
              ub={lineInfo?.ub || '0'}
              uc={lineInfo?.uc || '0'}
            />
          </div>
          <div className="box-border" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gridTemplateRows: "1fr 1fr", gap: "10px", width: '380px', padding: '10px' }}>
            {/* 传递网络和气压状态 */}
            <StatusCard name="网络状况" status={lineInfo?.network} />
            <StatusCard name="气压" status={lineInfo?.airPressure} />
            <StatusCard name="伺服器" status={lineInfo?.servo} />
            <StatusCard name="主控" status={lineInfo?.mainControl} />
          </div>

          <div style={{ width: "400px" }} className="box-border">
            <EquipmentInspect></EquipmentInspect>
          </div>
          <div style={{ width: "650px" }} className="box-border">
            <WarringInfo></WarringInfo>
          </div>
        </div>

        <div className="page-content-bottom">
          <div style={{ margin: '0 auto', width: 'fit-content', display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%'                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                    }}>
            <ProductionLineLayout />
          </div>
        </div>
        {selectedDeviceCode && (
          <FaultDetail
            deviceCode={selectedDeviceCode}
            onClose={closeFaultModal}
          />
        )}
      </div>
    </Layout>
  );
}

export default App;