import React from 'react'
import { BrowserRouter, Routes , Route } from 'react-router-dom'
import Home from './page/Home.jsx'
import Show from './page/ShowAllMyrun.jsx'
import Create from './page/CreateMyrun.jsx'
import Update from './page/UpdateMyrun.jsx'
function App() {
  return (
    <div>
      <BrowserRouter>
        <Routes>
          <Route path='/' element={<Home/>}/>
          <Route path='/show-all-myrun' element={<Show/>}/>
          <Route path='/create-myrun' element={<Create/>}/>
          <Route path='/update-myrun' element={<Update/>}/>
        </Routes>
      
      </BrowserRouter>
    </div>
  )
}

export default App