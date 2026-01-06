
import "./index.scss"
import DateTimeComponent from './DateTimeComponent';


/**
 * Header组件
 * 用于展示页面顶部导航栏内容，包含logo、页面标题和日期信息
 */
const Header = ()=>{
    return <div className="header-content">
        <div className="logo">ZS-<span>TEK</span></div>
        <div className="page-title">智能产线 X-PS 系统</div>
        <div className="date">
          
          <DateTimeComponent />
        </div>          
    </div>
}

export default Header;