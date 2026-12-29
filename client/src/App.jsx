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

const maskEmail = (email) => {
  if (typeof email !== "string" || !email.includes("@")) return "none"
  const [localPart, domain] = email.split("@")
  return `${localPart.slice(0, 1)}***@${domain}`
}

let userInitialization

function App() {

  const dispatch = useDispatch()
  const navigate = useNavigate()
  useEffect(()=>{
    userInitialization ??= (async () => {
      let authStage = "firebase-redirect-result"
      try {
        console.info("[auth-flow] Checking Firebase redirect result", `pathname=${window.location.pathname}`)
        const redirectResult = await getRedirectResult(auth)
        authStage = "firebase-auth-state"
        await auth.authStateReady()
        const firebaseUser = redirectResult?.user || auth.currentUser
        console.info(
          "[auth-flow] Firebase auth state ready",
          `hasRedirectUser=${Boolean(redirectResult?.user)}`,
          `hasCurrentUser=${Boolean(auth.currentUser)}`,
          `redirectAccount=${maskEmail(redirectResult?.user?.email)}`,
          `currentAccount=${maskEmail(auth.currentUser?.email)}`
        )
        if (firebaseUser) {
          authStage = "backend-google-login"
          const { displayName: name, email } = firebaseUser
          console.info("[auth-flow] Sending Google user to backend")
          const result = await axios.post(ServerUrl + "/api/auth/google", { name, email }, { withCredentials: true })
          console.info(
            "[auth-flow] Backend Google login succeeded",
            `status=${result.status}`,
            `hasUserData=${Boolean(result.data)}`,
            `backendAccount=${maskEmail(result.data?.email)}`
          )
          window.sessionStorage.removeItem("googleSignInPending")
          dispatch(setUserData(result.data))
          window.sessionStorage.removeItem("afterLoginPath")
          console.info("[auth-flow] Navigating after login", "nextPath=/")
          navigate("/", { replace: true })
          return
        }

        if (window.sessionStorage.getItem("googleSignInPending") === "true") {
          window.sessionStorage.removeItem("googleSignInPending")
          throw new Error("Google redirect returned without a user; existing session was not restored")
        }

        authStage = "existing-session-check"
        console.info("[auth-flow] No redirect user; checking existing backend session")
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
          "[auth-flow] Authentication flow failed",
          `stage=${authStage}`,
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
