
    // ใช้ YouTube: ใส่รหัสวิดีโอในเครื่องหมายคำพูด เช่น "abc123"
    // ใช้ไฟล์ video.mp4: ปล่อยว่างไว้
    const YOUTUBE_ID = "";

    if (YOUTUBE_ID) {
      const frame = document.createElement("iframe");
      frame.src = "https://www.youtube.com/embed/" + YOUTUBE_ID;
      frame.title = "วิดีโอ AI ประกอบการเรียน";
      frame.allowFullscreen = true;
      document.querySelector(".video video").replaceWith(frame);
    }
  