import axios from 'axios';
const api=axios.create({baseURL:import.meta.env.VITE_API_BASE_URL||'http://127.0.0.1:8000',timeout:60000});
export const fetchOrders=async()=> (await api.get('/api/orders')).data;
export const createTicket=async(payload)=>(await api.post('/api/tickets',payload)).data;
export const sendChat=async(ticket,message)=>(await api.post(`/api/tickets/${ticket}/chat`,{message})).data;
