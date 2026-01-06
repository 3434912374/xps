import React, {
  useState,
  useMemo,
  useCallback,
} from "react";
import { Popover } from "antd";
import FaultDetail from "../WarringInfo/FaultDetail";
import { useWebSocketData } from "../../Hooks/useWebSocketData";
import { useBeatTimesList, useSecondsPerShoe, useTotalCurrentOvenFullyLoadedsTime, useFeedDelayTime } from "../../Hooks/useAxiosData";
import { useLineCode } from "../../Hooks/useLineCode";
import StatusIndicator from "../Indicator/StatusIndicator";
import OvenBeatPopup from "../OvenBeatPopup";
import OvenFilledPopup from "../OvenFilledPopup";
import "./index.scss";

// ScrollIntoView 组件实现
const ScrollIntoView = React.memo(
  ({
    children,
    selector,
    smooth = true,
    style,
    alignToTop = false,
    className,
    onClick,
    scrollOptions,
  }) => {
    const handleClick = useCallback(
      (ev) => {
        if (onClick) {
          onClick(ev);
        }

        const targetElement = document.querySelector(selector);
        if (targetElement) {
          targetElement.scrollIntoView({
            behavior: smooth ? "smooth" : "auto",
            block: alignToTop ? "start" : "center",
            inline: "nearest",
            ...scrollOptions,
          });
        }
      },
      [selector, smooth, alignToTop, scrollOptions, onClick]
    );

    return (
      <div style={style} className={className} onClick={handleClick}>
        {children}
      </div>
    );
  }
);

const EquipmentPosition = React.memo((props) => {
  const [showFaultDetail, setShowFaultDetail] = useState(false);
  const [alarmModalResult, setAlarmModalResult] = useState([]);
  const { allMessages: alarmList } = useWebSocketData();
  const orderStatus = props.orderStatus || false;

  // 使用useLineCode钩子获取lineCode
  const lineCode = useLineCode();

  // 使用获取节拍列表的Hook
  const { beatTimesList } = useBeatTimesList(
    lineCode, // LineCode
    5000// 5秒自动刷新
  );

  // 获取烘箱进料节拍（type: 0）
  const { secondsPerShoe: feedBeat } = useSecondsPerShoe({
    lineCode: lineCode,
    deviceCode: '12',
    type: 0 // 进料
  }, 5000); // 5秒自动刷新

  // 获取烘箱出料节拍（type: 1）
  const { secondsPerShoe: dischargeBeat } = useSecondsPerShoe({
    lineCode: lineCode,
    deviceCode: '12',
    type: 1 // 出料
  }, 5000); // 5秒自动刷新

  // 获取烘箱满载时长数据
  const { totalCurrentOvenFullyLoadedsTime } = useTotalCurrentOvenFullyLoadedsTime(
    lineCode, // LineCode
    null, // 使用当前日期
    5000 // 5秒自动刷新
  );

  // 获取进料延误时长数据
  const { feedDelayTime } = useFeedDelayTime(
    lineCode, // LineCode
    5000 // 5秒自动刷新
  );

  // 构建设备秒数映射表
  const deviceSecondsMap = useMemo(() => {
    const map = {};
    if (Array.isArray(beatTimesList)) {
      beatTimesList.forEach(item => {
        if (item.deviceCode == 11 || item.deviceCode == 7) {
          map[item.deviceCode] = item.value * 2;
        } else {
          map[item.deviceCode] = item.value;
        }
      });
    }
    return map;
  }, [beatTimesList]);

  // 获取设备秒数的函数
  const getDeviceSeconds = useCallback((deviceId) => {
    return deviceSecondsMap[deviceId] || 0;
  }, [deviceSecondsMap]);

  // 使用 useMemo 缓存报警站列表，避免每次重新计算
  const alarmStationsLists = useMemo(
    () => alarmList.map((item) => item.EquipmentId),
    [alarmList]
  );

  // 使用 useCallback 缓存判断报警的函数
  const isDeviceInAlarm = useCallback(
    (deviceIds) => {
      for (const deviceId of deviceIds) {
        if (alarmStationsLists.includes(deviceId)) {
          return true;
        }
      }
      return false;
    },
    [alarmStationsLists]
  );

  // 使用 useCallback 缓存获取设备状态的函数
  const getEquipmentStatus = useCallback(
    (equipmentIds) => {
      return isDeviceInAlarm(equipmentIds) ? "error" : "online";
    },
    [isDeviceInAlarm]
  );

  // 使用 useCallback 缓存点击处理函数
  const handleEquipmentClick = useCallback(
    (equipmentData) => {
      if (!equipmentData || !Array.isArray(equipmentData.equIds)) {
        console.warn('无效的设备数据或设备ID列表');
        return;
      }

      const deviceIds = equipmentData.equIds;
      const filteredAlarms = alarmList.filter((alarm) =>
        deviceIds.includes(alarm.EquipmentId)
      );

      setAlarmModalResult(filteredAlarms);
      setShowFaultDetail(true);
    },
    [alarmList]
  );

  // 使用 useCallback 缓存状态指示器的渲染
  const renderStatusIndicator = useCallback(
    (item, additionalTop = 0) => {
      const status = getEquipmentStatus(item.equIds);
      const deviceId = item.id || 0;
      const displaySeconds = getDeviceSeconds(deviceId) || 0;
      const formattedSeconds = Number(displaySeconds).toFixed(1);

      let topOffset = 0;
      let leftOffset = 0;

      switch (item.type) {
        case 1: // 涂胶设备
        case 9: // 打磨设备
          topOffset = -160 + additionalTop;
          break;
        case 2: // 喷胶设备
          topOffset = -158 + additionalTop;
          if (item.name === "机器人喷处理剂" || item.name === "机器人喷胶") {
            leftOffset = "50px";
          }
          break;
        case 4: // 烘箱
          topOffset = -140 + additionalTop;
          break;
        case 7: // 品检1
          topOffset = -140 + additionalTop;
          break;
        case 8: // 品检2
          topOffset = -130 + additionalTop;
          break;
        default:
          topOffset = -150 + additionalTop;
      }

      // 预定义样式对象 - 移除bottom属性，解决覆盖设备问题
      const containerStyle = {
        position: "absolute",
        top: `${topOffset - 20}px`,
        left: leftOffset || "50%",
        transform: "translateX(-50%)",
        zIndex: 10,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        gap: '18px',
        // 移除bottom属性，避免元素高度过长覆盖设备
      };

      // 优化后的实时节拍样式
      const secondsStyle = {
        fontSize: '16px',
        fontWeight: 'bold',
        color: '#ffffff',
        textShadow: '0 2px 4px rgba(0, 0, 0, 0.8)',
        backgroundColor: '#03032c',
        padding: '8px 10px',
        borderRadius: '8px',
        whiteSpace: 'nowrap',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.5)',
        transition: 'all 0.3s ease',
        textAlign: 'center',
        width: '80px', // 固定宽度，确保所有节拍框宽度一致
        minWidth: '80px',
        maxWidth: '80px',
        border: '2px solid white',
        backdropFilter: 'blur(5px)',
        cursor: 'pointer', // 添加指针样式，提示可点击
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        height: '40px',
        lineHeight: '22px'
      };

      // 实时节拍弹窗内容
      const realPopoverContent = (
        <div className="beattime-popover-content">
          <h4>实时节拍信息</h4>
          <p>设备ID: {item.id}</p>
          <p>设备名称: {item.name}</p>
          <p>实时节拍: {formattedSeconds}s</p>
        </div>
      );

      // 检查是否为烘箱设备（类型为4），如果是则不显示实时节拍和预测产能
      const isOvenDevice = item.type === 4;

      // 计算预测产能
      const calculatePredictedCapacity = (secondsPerPair) => {
        if (secondsPerPair <= 0) return 0;
        const pairsPerHour = 3600 / secondsPerPair;
        const pairsPerDay = pairsPerHour * 12; // 按一天工作12小时计算
        return Math.round(pairsPerDay);
      };

      const predictedCapacity = calculatePredictedCapacity(displaySeconds);

      // 预测产能样式
      const capacityStyle = {
        ...secondsStyle,
        backgroundColor: 'transparent',
        border: '2px solid white',
        boxShadow: '0 4px 12px rgba(46, 125, 50, 0.5)',
        fontSize: '14px',
        height: '35px',
      };

      // 预测产能弹窗内容
      const capacityPopoverContent = (
        <div className="beattime-popover-content">
          <h4>预测产能信息</h4>
          <p>设备ID: {item.id}</p>
          <p>设备名称: {item.name}</p>
          <p>实时节拍: {formattedSeconds}s/双</p>
          <p>小时产能: {(3600 / displaySeconds).toFixed(1)}双/小时</p>
          <p>日产能预测: {predictedCapacity}双/天</p>
        </div>
      );

      return (
        <div className="equipment-status-indicator" style={containerStyle}>
          <StatusIndicator
            size={40}
            status={status}
            onClick={() => handleEquipmentClick(item)}
          />
          {!isOvenDevice && (
            <>
              <Popover
                placement="top"
                content={capacityPopoverContent}
                title="预测产能"
                trigger="click"
              >
                <div style={capacityStyle}>{predictedCapacity}双/天</div>
              </Popover>
              <Popover
                placement="top"
                content={realPopoverContent}
                title="实时节拍"
                trigger="click"
              >
                <div style={secondsStyle}>{formattedSeconds}s</div>
              </Popover>
            </>
          )}
        </div>
      );
    },
    [getEquipmentStatus, handleEquipmentClick, getDeviceSeconds]
  );

  // 使用 useMemo 缓存设备渲染
  const renderEquipment = useCallback(
    (item, idx) => {
      const hasAlarm = isDeviceInAlarm(item.equIds);
      const borderClass = `equipment-light-border ${hasAlarm ? "equipment-error-border" : ""
        }`;

      // 设备配置信息
      const equipmentConfig = {
        1: { className: 'equipment-position-tj', width: 100, showIndicator: true }, // 涂胶设备
        2: { className: 'equipment-position-pj', width: 120, showIndicator: true }, // 喷胶设备
        3: { className: 'equipment-position-xd', width: 127, showIndicator: false }, // 下单
        4: { className: 'equipment-position-hx', width: 150, showIndicator: true, indicatorOffset: -20 }, // 烘箱
        5: { className: 'equipment-position-yz', hasClick: false, top: 28 }, // 移栽
        6: { className: 'equipment-position-rw', hasClick: false, top: 35 }, // 人物
        7: { className: 'equipment-position-pinjian1', width: 45, showIndicator: false }, // 品检1
        8: { className: 'equipment-position-pinjian2', width: 67, showIndicator: false }, // 品检2
        9: { className: 'equipment-position-tj', width: 100, showIndicator: true }, // 打磨设备 (同涂胶)
        // 以下设备类型使用相同的配置
        10: { className: 'equipment-position-dianl', width: 60, showIndicator: true },
        11: { className: 'equipment-position-dianl', width: 60, showIndicator: true },
        12: { className: 'equipment-position-dianl', width: 60, showIndicator: true },
        13: { className: 'equipment-position-dianl', width: 60, showIndicator: true },
        14: { className: 'equipment-position-dianl', width: 60, showIndicator: true },
        15: { className: 'equipment-position-dianl', width: 60, showIndicator: true },
        16: { className: 'equipment-position-dianl', width: 60, showIndicator: true },
        17: { className: 'equipment-position-dianl', width: 60, showIndicator: true },
        18: { className: 'equipment-position-dianl', width: 60, showIndicator: true }
      };

      const config = equipmentConfig[item.type];

      // 渲染简单设备（无交互和弹出框）
      if (config?.hasClick === false) {
        return (
          <ScrollIntoView selector={"#z" + item.name} key={idx}>
            <div
              className={config.className}
              style={{ left: item.offset, top: config.top || 0 }}
            ></div>
          </ScrollIntoView>
        );
      }

      // 渲染带交互的设备
      return (
        <ScrollIntoView
          selector={"#z" + item.name}
          key={idx}
        >
          <div
            className={config?.className || ''}
            style={{ left: item.offset, top: config?.top || 0 }}
          >
            {config?.showIndicator && renderStatusIndicator(item, config?.indicatorOffset)}
            <div
              className={borderClass}
              onClick={() => handleEquipmentClick(item)} // 只在点击设备本体时触发
            >
              <Popover
                placement="top"
                content={<div className="popover-content">{item.name}</div>}
                title=""
              >
                <div style={{ width: `${config?.width || 100}px`, height: "120px" }}></div>
              </Popover>
            </div>
          </div>
        </ScrollIntoView>
      );

      // 所有设备类型已在设备配置对象中处理
    },
    [isDeviceInAlarm, handleEquipmentClick, renderStatusIndicator]
  );

  // 使用 useMemo 缓存设备列表的渲染，确保保留id字段
  const equipmentElements = useMemo(
    () => {
      return props.equipmentList.map((item, idx) => {
        const processedItem = {
          ...item,
          // 如果数据中使用margin而不是offset，进行兼容处理
          offset: item.offset !== undefined ? item.offset : item.margin
        };
        return renderEquipment(processedItem, idx);
      });
    },
    [props.equipmentList, renderEquipment]
  );

  // 使用 useMemo 缓存鞋楦动画的渲染
  const xiexuanElements = useMemo(
    () =>
      orderStatus
        ? new Array(30)
          .fill(0)
          .map((item, idx) => (
            <div
              key={idx}
              className="equipment-position-xiexuan"
              style={{ animationDelay: `${2 * idx}s` }}
            ></div>
          ))
        : null,
    [orderStatus]
  );
  const ArrowIcon = ({ color = "#4A90E2", size = 60 }) => (
    <svg
      style={{
        position: 'absolute',
        right: '-86px', // 更长的箭头需要更大的偏移
        top: '50%',
        transform: 'translateY(-50%)',
        width: `${size}px`,
        height: `${size}px`,
      }}
      viewBox="0 0 32 32"
      fill="none"
    >
      <path
        d="M4 16H22M22 16L16 10M22 16L16 22"
        stroke={color}
        strokeWidth="4"  // 更粗的线条
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );

  return (
    <div>
      {/* 节拍和状态说明卡片 */}
      <div style={{
        position: 'absolute',
        top: '20px', // 整体往上移动
        left: '60px', // 调整到同一列
        zIndex: 20,
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        borderRadius: '8px',
        border: '2px solid white'
      }}>
        <div>
          <div style={{
            fontSize: '18px',
            fontWeight: 'bold',
            color: 'white',
            height: '29px',
            width: '100px',
            textAlign: 'center',
            marginBottom: '10px',
            lineHeight: '29px',
            margin: '5px'
          }}>
            设备状态
          </div>
          <ArrowIcon />
        </div>
      </div>
      <div style={{
        position: 'absolute',
        top: '135px',
        left: '60px',
        zIndex: 20,
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        borderRadius: '8px',
        border: '2px solid white'
      }}>
        <div>
          <div style={{
            fontSize: '18px',
            fontWeight: 'bold',
            color: 'white',
            height: '29px',
            width: '100px',
            textAlign: 'center',
            marginBottom: '5px',
            lineHeight: '29px',
            margin: '5px'
          }}>
            实时节拍
          </div>
          <ArrowIcon />
        </div>
      </div>
      <div style={{
        position: 'absolute',
        top: '76px',
        left: '60px',
        zIndex: 20,
        display: 'flex',
        flexDirection: 'column',
        backgroundColor: 'rgba(0, 0, 0, 0.7)',
        borderRadius: '8px',
        border: '2px solid white'
      }}>
        <div>
          <div style={{
            fontSize: '18px',
            fontWeight: 'bold',
            color: 'white',
            height: '29px',
            width: '100px',
            textAlign: 'center',
            marginBottom: '5px',
            lineHeight: '29px',
            margin: '5px'
          }}>
            预测产能
          </div>
          <ArrowIcon />
        </div>
      </div>

      <div style={{
        position: 'absolute',
        top: '90px',
        left: '1510px',
        zIndex: 100,
      }}>
        <OvenBeatPopup
          title="烘箱进料节拍"
          value={feedBeat || 0}
          unit="双"
        />
      </div>

      <div style={{
        position: 'absolute',
        top: '90px',
        left: '1695px',
        zIndex: 100,
      }}>
        <OvenBeatPopup
          title="烘箱出料节拍"
          value={dischargeBeat || 0}
          unit="双"
        />
      </div>

      <div style={{
        position: 'absolute',
        top: '369px',
        left: '1580px',
        zIndex: 100,
      }}>
        <OvenFilledPopup
          duration={parseFloat((totalCurrentOvenFullyLoadedsTime / 60 || 0).toFixed(2))}
          durationLabel="出料延误时长"
        />
      </div>

      <div style={{
        position: 'absolute',
        top: '369px',
        left: '100px',
        zIndex: 100,
      }}>
        <OvenFilledPopup
          duration={parseFloat((feedDelayTime || 0).toFixed(2))}
          durationLabel="进料延误时长"
        />
      </div>

      <div className="equipment-position">
        {showFaultDetail && (
          <FaultDetail
            faultList={alarmModalResult}
            onClose={() => setShowFaultDetail(false)}
          />
        )}
        {equipmentElements}
        {xiexuanElements}
      </div>
      <div
        className="bottom-Card"
        style={{
          height: "50px",
          lineHeight: "50px",
          fontWeight: "bold",
          fontSize: "22px",
          // 新增/调整的样式
          background: "#2196F3", // 鲜明亮蓝色背景
          color: "#FFFFFF", // 白色文字（高对比）
          borderRadius: "8px", // 圆角增加辨识度
          border: "2px solid rgba(255,255,255,0.9)", // 白色边框强化轮廓
          boxShadow: "0 4px 12px rgba(0,0,0,0.4)", // 阴影增强立体感
          textShadow: "0 2px 4px rgba(0,0,0,0.6)", // 文字阴影让文字更突出
          width: "208px", // 统一宽度
        }}
      >
        鞋面处理剂
      </div>
      <div
        className="bottom-Card"
        style={{
          background: "#8BC34A", // 鲜明亮绿色背景
          left: "36%",
          height: "50px",
          lineHeight: "50px",
          fontWeight: "bold",
          fontSize: "22px",
          width: "140px",
          // 新增/调整的样式
          color: "#FFFFFF",
          borderRadius: "8px",
          border: "2px solid rgba(255,255,255,0.9)",
          boxShadow: "0 4px 12px rgba(0,0,0,0.4)",
          textShadow: "0 2px 4px rgba(0,0,0,0.6)",
        }}
      >
        鞋底处理剂
      </div>
      <div
        className="bottom-Card"
        style={{
          height: "50px",
          lineHeight: "50px",
          fontWeight: "bold",
          fontSize: "22px",
          left: "58.5%",
          width: "195px",
          // 新增/调整的样式
          background: "#1976D2", // 深蓝背景（和鞋面处理剂区分但统一色系）
          color: "#FFFFFF",
          borderRadius: "8px",
          border: "2px solid rgba(255,255,255,0.9)",
          boxShadow: "0 4px 12px rgba(0,0,0,0.4)",
          textShadow: "0 2px 4px rgba(0,0,0,0.6)",
        }}
      >
        鞋面胶水
      </div>
      <div
        className="bottom-Card"
        style={{
          height: "50px",
          lineHeight: "50px",
          fontWeight: "bold",
          fontSize: "22px",
          background: "#7CB342", // 深绿背景（和鞋底处理剂区分但统一色系）
          left: "72.1%",
          width: "120px",
          // 新增/调整的样式
          color: "#FFFFFF",
          borderRadius: "8px",
          border: "2px solid rgba(255,255,255,0.9)",
          boxShadow: "0 4px 12px rgba(0,0,0,0.4)",
          textShadow: "0 2px 4px rgba(0,0,0,0.6)",
        }}
      >
        鞋底胶水
      </div>
    </div>
  );
});

export default EquipmentPosition;
