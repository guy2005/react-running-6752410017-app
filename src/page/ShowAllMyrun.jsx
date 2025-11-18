// ShowAllMyrun.jsx
import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";
import Run from "../assets/Run.png";

const iconRun = Run; 

const ShowAllMyrun = () => {
  const [runs, setRuns] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchRuns();
  }, []);

  const fetchRuns = async () => {
    try {
      // ระบุคอลัมน์ที่ต้องการเพื่อความชัดเจน
      const { data, error } = await supabase
        .from("pakhawat_tb")
        .select(`
          id, 
          run_date, 
          run_distance, 
          run_place, 
          run_image_url 
        `) 
        .order("created_at", { ascending: false });

      if (error) {
        console.error("Error fetching runs:", error);
        alert("เกิดข้อผิดพลาดในการดึงข้อมูล กรุณาลองใหม่อีกครั้ง");
      } else {
        setRuns(data || []);
      }
    } catch (error) {
      console.error("Error:", error);
      alert("เกิดข้อผิดพลาด กรุณาลองใหม่อีกครั้ง");
    } finally {
      setLoading(false);
    }
  };

  // **การลบ: เพิ่ม Dialog ยืนยันการลบ**
  const handleDelete = async (runId, imageUrl) => {
    const confirmDelete = window.confirm("คุณต้องการลบข้อมูลนี้หรือไม่?");
    
    if (confirmDelete) {
      try {
        // 1. ลบรูปภาพออกจาก Storage (ถ้ามี)
        if (imageUrl) {
          try {
            // ดึงชื่อไฟล์จาก URL (รวมถึง path 'running-images/ชื่อไฟล์')
            const urlParts = imageUrl.split('/');
            // ส่วนสุดท้ายของ URL คือชื่อไฟล์ที่เข้ารหัส
            const encodedFileName = urlParts[urlParts.length - 1]; 
            // ตรวจสอบให้แน่ใจว่าเราใช้ชื่อไฟล์ที่ถูกต้องในการลบ
            const filePath = `running-images/${decodeURIComponent(encodedFileName)}`; 

            const { error: storageError } = await supabase.storage
              .from('pakhawat_bk') // ตรวจสอบให้แน่ใจว่าชื่อ Bucket ถูกต้อง
              .remove([filePath]);
            
            if (storageError && storageError.statusCode !== 404) {
              console.warn('Warning: Error deleting image from storage, proceeding with DB deletion:', storageError);
            }
          } catch (deleteError) {
            console.error('Error processing image URL for deletion:', deleteError);
          }
        }
        
        // 2. ลบข้อมูลจาก Database
        const { error: deleteError } = await supabase
          .from("pakhawat_tb")
          .delete()
          .eq("id", runId);

        if (deleteError) {
          console.error("Error deleting run:", deleteError);
          alert(`ลบข้อมูลไม่สำเร็จ: ${deleteError.message}`);
        } else {
          alert("ลบข้อมูลเรียบร้อยแล้ว");
          fetchRuns();
        }
      } catch (error) {
        console.error("Error:", error);
        alert("เกิดข้อผิดพลาด");
      }
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return "-";
    try {
      // ปรับปรุงการจัดการวันที่ที่ไม่สมบูรณ์ (เช่น "111T00:00:00")

      const date = new Date(dateString);
      if (isNaN(date.getTime())) {
        return dateString;
      }
      const thaiMonths = [
        "ม.ค.", "ก.พ.", "มี.ค.", "เม.ย.", "พ.ค.", "มิ.ย.", 
        "ก.ค.", "ส.ค.", "ก.ย.", "ต.ค.", "พ.ย.", "ธ.ค."
      ];
      const day = date.getDate();
      const month = thaiMonths[date.getMonth()];
      const year = date.getFullYear() + 543;
      return `${day} ${month} ${year}`;
    } catch (error) {
      return dateString;
    }
  };

  return (
    <div className="min-h-screen bg-white py-8 px-4">
      <div className="max-w-6xl mx-auto">
        <div className="flex flex-col items-center mb-8">
          <div className="relative mb-4">
            <img src={iconRun} alt="Running Icon" className="w-32 h-32 mb-2" />
          </div>
        </div>

        <h1 className="text-3xl font-bold text-black text-center mb-8">
          การวิ่งของฉัน
        </h1>

        {/* **เพิ่มปุ่มเพิ่มข้อมูลด้านบน** */}
        <div className="flex justify-start mb-4">
          <Link
            to="/create-myrun"
            className="bg-green-600 hover:bg-green-700 text-white font-medium py-2 px-4 rounded-lg transition-colors duration-200"
          >
            + เพิ่มข้อมูลการวิ่ง
          </Link>
        </div>

        {loading ? (
          <div className="text-center py-8">กำลังโหลดข้อมูล...</div>
        ) : (
          <div className="overflow-x-auto mb-6 shadow-lg rounded-lg">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-gray-800 text-white">
                  {/* ปรับปรุงคลาส Tailwind CSS สำหรับตาราง */}
                  <th className="border border-gray-600 px-4 py-3 text-center w-[5%] rounded-tl-lg">No.</th>
                  <th className="border border-gray-600 px-4 py-3 text-left w-[15%]">วันที่วิ่ง</th>
                  <th className="border border-gray-600 px-4 py-3 text-center w-[10%]">รูป</th>
                  <th className="border border-gray-600 px-4 py-3 text-left w-[20%]">ระยะทาง (km)</th>
                  <th className="border border-gray-600 px-4 py-3 text-left w-[30%]">สถานที่วิ่ง</th>
                  <th className="border border-gray-600 px-4 py-3 text-center w-[20%] rounded-tr-lg">จัดการ</th>
                </tr>
              </thead>
              <tbody>
                {runs.length === 0 ? (
                  <tr>
                    <td
                      colSpan="6"
                      className="border border-gray-300 px-4 py-4 text-center text-gray-500 bg-white"
                    >
                      ไม่มีข้อมูลการวิ่ง
                    </td>
                  </tr>
                ) : (
                  runs.map((run, index) => (
                    <tr key={run.id} className="bg-white hover:bg-gray-100 transition-colors duration-150">
                      <td className="border border-gray-300 px-4 py-3 text-center">
                        {index + 1}
                      </td>
                      <td className="border border-gray-300 px-4 py-3">
                        {formatDate(run.run_date)}
                      </td>
                      <td className="border border-gray-300 px-4 py-3 flex justify-center">
                        {run.run_image_url && run.run_image_url !== "" ? (
                          <img
                            src={run.run_image_url}
                            alt="Run Image"
                            className="w-12 h-12 object-cover rounded-md shadow-sm"
                          />
                        ) : (
                          <img
                            src={iconRun}
                            alt="No Image"
                            className="w-12 h-12 object-contain opacity-50"
                          />
                        )}
                      </td>
                      <td className="border border-gray-300 px-4 py-3">
                        {run.run_distance ? `${run.run_distance} km` : "-"}
                      </td>
                      <td className="border border-gray-300 px-4 py-3">
                        {run.run_place || "-"}
                      </td>
                      <td className="border border-gray-300 px-4 py-3 text-center">
                        <div className="flex gap-3 justify-center">
                          {/* ปุ่ม แก้ไข จะเปิดไปยังหน้ำจอ “แก้ไขข้อมูลกำรวิ่ง” */}
                          <Link
                            to={`/update-myrun?id=${run.id}`}
                            className="text-blue-600 hover:text-blue-800 font-medium"
                          >
                            แก้ไข
                          </Link>
                          {/* **ปุ่ม ลบ จะเรียก handleDelete พร้อมยืนยัน** */}
                          <button
                            onClick={() => handleDelete(run.id, run.run_image_url)}
                            className="text-red-600 hover:text-red-800 font-medium"
                          >
                            ลบ
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        )}

        <div className="text-center mt-8">
          <Link
            to="/"
            className="text-gray-600 hover:text-gray-800 underline"
          >
            กลับหน้าหลัก
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ShowAllMyrun;