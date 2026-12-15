import axios from 'axios';
import { staffHeaders } from './api';

const client = axios.create();
client.interceptors.request.use(config => {
    Object.assign(config.headers, staffHeaders());
    return config;
});
export default client;
