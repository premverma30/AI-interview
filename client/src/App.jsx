import React from 'react'
import { Route, Routes, useNavigate } from 'react-router-dom'
import Home from './pages/Home'
import Auth from './pages/Auth'
import { useEffect } from 'react'
import axios from 'axios'
import { useDispatch } from 'react-redux'
import { setUserData } from './redux/userSlice'
import InterviewPage from './pages/InterviewPage'
import InterviewHistory from './pages/InterviewHistory'
import Pricing from './pages/Pricing'
import InterviewReport from './pages/InterviewReport'
export const ServerUrl = import.meta.env.VITE_SERVER_URL || "https://ai-interview-bwt0.onrender.com"

let userInitialization

function App() {

  const dispatch = useDispatch()
  const navigate = useNavigate()
  useEffect(()=>{
    userInitialization ??= (async () => {
      try {
        const result = await axios.get(ServerUrl + "/api/user/current-user", { withCredentials: true })
        console.info(
          "[auth-flow] Existing backend session accepted",
          `status=${result.status}`,
          `hasUserData=${Boolean(result.data)}`
        )
        dispatch(setUserData(result.data))
        if (window.location.pathname === "/auth") {
          navigate("/", { replace: true })
        }
      } catch (error) {
        console.error(
          "[auth-flow] Existing backend session check failed",
          `code=${error?.code || "none"}`,
          `message=${error?.message || "none"}`,
          `status=${error?.response?.status || "none"}`,
          `responseMessage=${error?.response?.data?.message || "none"}`
        )
        dispatch(setUserData(null))
      }
    })()

  },[dispatch, navigate])
  return (
    <Routes>
      <Route path='/' element={<Home/>}/>
      <Route path='/auth' element={<Auth/>}/>
      <Route path='/interview' element={<InterviewPage/>}/>
      <Route path='/history' element={<InterviewHistory/>}/>
      <Route path='/pricing' element={<Pricing/>}/>
      <Route path='/report/:id' element={<InterviewReport/>}/>



    </Routes>
  )
}

export default App
