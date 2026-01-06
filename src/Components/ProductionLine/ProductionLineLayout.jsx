import React from 'react';
import EquipmentPosition from "./EquipmentPosition";
import "./index.scss";
import { useEquipmentList } from '../../Hooks/useAxiosData';

const ProductionLineLayout = (props) => {
    // 使用自定义 Hook 获取设备列表
    const { loading, error, processedList } = useEquipmentList(3000000, true); // 30秒刷新一次

    if (loading) {
        return (
            <div className="production-line-layout">
                <div className="loading">加载中...</div>
            </div>
        );
    }

    if (error) {
        console.error('设备列表加载错误:', error);
        // 错误情况下，Hook 会自动使用默认数据，所以这里可以继续渲染
    }

    return (
        <div className="production-line-layout">
            <EquipmentPosition equipmentList={processedList} orderStatus={false} />
            <div className="line-body"></div>
        </div>
    );
};

export default ProductionLineLayout;