import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import { loadLive } from './live.js'

// 글이 숫자를 품고 만들어지므로 최신 숫자를 먼저 받고 화면을 부른다(최대 1.2초, 실패하면 빌드 때 값)
await loadLive()
const [{ default: App }, { default: Print }] = await Promise.all([import('./App.jsx'), import('./Print.jsx')])

// #print는 제출용 PDF 화면
function Root() {
  const [print, setPrint] = useState(location.hash === '#print')
  useEffect(() => {
    const f = () => setPrint(location.hash === '#print')
    addEventListener('hashchange', f)
    return () => removeEventListener('hashchange', f)
  }, [])
  return print ? <Print /> : <App />
}

createRoot(document.getElementById('root')).render(<StrictMode><Root /></StrictMode>)
