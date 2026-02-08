import axios from 'axios'

const API_URL = 'http://localhost:3001/api'

const api = axios.create({
  baseURL: API_URL,
})

// Add auth token to requests
api.interceptors.request.use(config => {
  const user = localStorage.getItem('user')
  if (user) {
    const parsedUser = JSON.parse(user)
    if (parsedUser && parsedUser.id) {
      config.headers['x-user-id'] = parsedUser.id
    }
  }
  return config
})

export default api
