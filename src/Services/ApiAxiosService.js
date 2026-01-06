import { baseUrl } from "./InitEnv";
import axios from 'axios';

// 创建Axios实例
const AxiosService = axios.create({
    baseURL: baseUrl(),
    timeout: 1000 * 10, // 10秒超时
    headers: { 'Content-Type': 'application/json' }
});

// 请求拦截器
AxiosService.interceptors.request.use(
    config => {
        // 如果URL包含http，不使用baseURL
        if (config.url?.includes("http")) {
            config.baseURL = "";
        }
        return config;
    },
    error => {
        return Promise.reject(error);
    }
);

// 响应拦截器
AxiosService.interceptors.response.use(
    response => {
        // 直接返回响应数据
        return response.data;
    },
    error => {
        return Promise.reject(error);
    }
);

export default AxiosService;