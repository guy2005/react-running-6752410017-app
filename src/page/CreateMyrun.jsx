import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { supabase } from '../lib/supabaseClient'
import Run from '../assets/Run.png'
import { FaCloudUploadAlt } from 'react-icons/fa'

const CreateMyrun = () => {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    run_date: '',
    run_distance: '',
    run_place: ''
  })
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState(null)
  const [loading, setLoading] = useState(false)

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setImageFile(file)
      const reader = new FileReader()
      reader.onloadend = () => {
        setImagePreview(reader.result)
      }
      reader.readAsDataURL(file)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    // Validation
    if (!formData.run_date || formData.run_date.trim().length === 0) {
      alert('กรุณากรอกวันที่วิ่ง')
      return
    }
    
    const runDistance = parseFloat(formData.run_distance)

    if (isNaN(runDistance) || runDistance <= 0) {
      alert('กรุณากรอกระยะทางที่วิ่งให้ถูกต้อง (ต้องเป็นตัวเลขและมากกว่า 0)')
      return
    }
    
    if (!formData.run_place || formData.run_place.trim().length === 0) {
      alert('กรุณากรอกสถานที่วิ่ง')
      return
    }

    setLoading(true)

    try {
      let imageUrl = ''

      if (imageFile) {
        const fileExt = imageFile.name.split('.').pop()
        // ปรับการตั้งชื่อไฟล์: ใช้ Date.now() + UUID สั้นๆ เพื่อให้เป็นเอกลักษณ์มากขึ้น
        const fileName = `${Date.now()}-${crypto.randomUUID()}.${fileExt}`
        const filePath = `running-images/${fileName}`

        const { error: uploadError } = await supabase.storage
          .from('pakhawat_bk')
          .upload(filePath, imageFile, {
            cacheControl: '3600',
            upsert: false
          })

        if (uploadError) {
          console.error('Error uploading image:', uploadError)
          alert(`อัปโหลดรูปภาพไม่สำเร็จ: ${uploadError.message}`)
          setLoading(false)
          return
        }

        const { data: { publicUrl } } = supabase.storage
          .from('pakhawat_bk')
          .getPublicUrl(filePath)

        imageUrl = publicUrl
      }

      // **ตัด id: crypto.randomUUID() ออก ให้ Supabase สร้าง UUID อัตโนมัติ**
      const { error: insertError } = await supabase
        .from('pakhawat_tb')
        .insert([
          {
            run_date: formData.run_date,
            run_distance: runDistance,
            run_place: formData.run_place,
            run_image_url: imageUrl || null
          }
        ])

      if (insertError) {
        console.error('Error inserting data:', insertError)
        alert(`บันทึกข้อมูลไม่สำเร็จ: ${insertError.message}`)
      } else {
        alert('บันทึกข้อมูลสำเร็จ')
        navigate('/show-all-myrun')
      }
    } catch (error) {
      console.error('Error:', error)
      alert('เกิดข้อผิดพลาด: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-white py-8 px-4">
      <div className="max-w-2xl mx-auto">
        <div className="flex flex-col items-center mb-8">
          <div className="relative mb-4">
            <img 
              src={Run} 
              alt="Running Icon" 
              className="w-32 h-32 mb-2"
            />
          </div>
          <h2 className="text-3xl font-bold text-black uppercase tracking-wide">
            RUNNING
          </h2>
        </div>

        <h1 className="text-3xl font-bold text-black text-center mb-8">
          เพิ่มข้อมูลการวิ่งของฉัน
        </h1>

        <form onSubmit={handleSubmit} className="space-y-6">
          <div>
            <label htmlFor="run_date" className="block text-black font-medium mb-2">
              ป้อนวันที่วิ่ง
            </label>
            <input
              type="text"
              id="run_date"
              name="run_date"
              value={formData.run_date}
              onChange={handleInputChange}
              placeholder="ป้อนวันที่วิ่ง (เช่น 2023-11-18)"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div>
            <label htmlFor="run_distance" className="block text-black font-medium mb-2">
              ระยะทางที่วิ่ง (km)
            </label>
            <input
              type="number"
              id="run_distance"
              name="run_distance"
              value={formData.run_distance}
              onChange={handleInputChange}
              placeholder="ระยะทางที่วิ่ง"
              step="0.1"
              min="0.1" // แก้ไขให้เริ่มต้นที่ 0.1
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div>
            <label htmlFor="run_place" className="block text-black font-medium mb-2">
              สถานที่วิ่ง
            </label>
            <input
              type="text"
              id="run_place"
              name="run_place"
              value={formData.run_place}
              onChange={handleInputChange}
              placeholder="สถานที่วิ่ง"
              className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div>
            <label className="block text-black font-medium mb-2">
              รูปภาพ
            </label>
            <div className="border border-gray-300 rounded-lg p-4 bg-white">
              <div className="flex flex-col items-center justify-center mb-4">
                {imagePreview ? (
                  <img 
                    src={imagePreview} 
                    alt="Preview" 
                    className="w-32 h-32 object-contain mb-2 border border-gray-200 rounded-lg"
                  />
                ) : (
                  <div className="w-32 h-32 mb-2 bg-gray-100 flex items-center justify-center text-gray-400 rounded-lg">
                    ไม่มีรูปภาพ
                  </div>
                )}
              </div>
              <label
                htmlFor="image-upload"
                className="flex items-center justify-center gap-2 bg-green-600 hover:bg-green-700 text-white font-medium py-3 px-6 rounded-lg cursor-pointer transition-colors duration-200"
              >
                <FaCloudUploadAlt className="text-xl" />
                <span>{imageFile ? imageFile.name : 'SELECT FILE UPLOAD'}</span>
              </label>
              <input
                type="file"
                id="image-upload"
                accept="image/*"
                onChange={handleImageChange}
                className="hidden"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-800 hover:bg-blue-900 text-white font-medium py-3 px-6 rounded-lg transition-colors duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'กำลังบันทึก...' : 'บันทึกการวิ่ง'}
          </button>

          <div className="text-center">
            <Link
              to="/show-all-myrun"
              className="text-red-600 hover:text-red-700 underline"
            >
              กลับไปหน้าการวิ่งของฉัน
            </Link>
          </div>
        </form>
      </div>
    </div>
  )
}

export default CreateMyrun