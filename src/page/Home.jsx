
import React from 'react'
import { useNavigate } from 'react-router-dom';
import Run from '../assets/Run.png'
function Home() {
  const navigate = useNavigate();
  const handleClick = () => {
    navigate('/show-all-myrun');
  }
  return (
    
    <>
     <div>
        <div className='w-10/12 mx-auto  mt-20 border  p-10 rounded-lg shadow-lg'>
          

          <img src={Run} alt="กินกิน" className='block w-40 mx-auto mt-5' />
          
          <h1 className='text-2xl font-bold text-center mt-10 '>
            Welcome to MyRun
          </h1>
          <h1 className=' font-bold text-center mt-10'>
            Your Personal runnning record
          </h1>
          <h1 className=' font-bold text-center mt-10'>
            Your can create and update your running record
          </h1>           
          <button onClick={handleClick}
            className='ml-103 bg-blue-700 p-3 rounded-md text-white mt-10 hover:blue-800 cursor-pointer'>
            เข้าสู่หน้าข้อมูลการวิ่งของฉัน
          </button>
        </div>
      </div>
    </>
  )
}
  

export default Home

