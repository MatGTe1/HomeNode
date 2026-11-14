import axios from 'axios'

const api = axios.create({
    baseURL:'http://localhost:5277/api',
});

api.interceptors.request.use(config => {
    const savedUser = localStorage.getItem("homenode_user");
    if(savedUser){
        const {token} = JSON.parse(savedUser);
        if(token){
            config.headers.Authorization = `Bearer ${token}`;
        }
    }
    return config;
})

export default api;