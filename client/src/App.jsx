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
import { getRedirectResult } from 'firebase/auth'
import { auth } from './utils/firebase'

export const ServerUrl = import.meta.env.VITE_SERVER_URL || "https://ai-interview-bwt0.onrender.com"

let userInitialization

function App() {

  const dispatch = useDispatch()
  const navigate = useNavigate()
  useEffect(()=>{
    userInitialization ??= (async () => {
      try {
        const redirectResult = await getRedirectResult(auth)
        if (redirectResult?.user) {
          const { displayName: name, email } = redirectResult.user
          const result = await axios.post(ServerUrl + "/api/auth/google", { name, email }, { withCredentials: true })
          dispatch(setUserData(result.data))
          const nextPath = window.sessionStorage.getItem("afterLoginPath") || "/interview"
          window.sessionStorage.removeItem("afterLoginPath")
          navigate(nextPath, { replace: true })
          return
        }

        const result = await axios.get(ServerUrl + "/api/user/current-user", { withCredentials: true })
        dispatch(setUserData(result.data))
        if (window.location.pathname === "/auth") {
          navigate("/", { replace: true })
        }
      } catch (error) {
        console.log(error)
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
