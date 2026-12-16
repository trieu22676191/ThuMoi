/**
 * Cấu hình nội dung Thiệp Mời Tốt Nghiệp
 * Bạn chỉ cần chỉnh sửa các thông tin bên dưới để cập nhật toàn bộ thiệp.
 */
window.INVITATION_CONFIG = {
  // Nhạc nền Violin & Dàn dây cao trào (Procession of the King - có thể thay bằng file .mp3 riêng của bạn trong thư mục assets/)
  music: {
    enabled: true,
    src: "./assets/violin-bgm.mp3?v=2",
    title: "Procession of the King (Violin & Strings)",
    volume: 0.55,
    startTime: 18,
    autoPlayOnFirstInteraction: true,
  },

  // Trang 1: Phong bì mở thiệp
  envelope: {
    titleLine1: "Graduation",
    titleLine2: "ceremony",
    hintText: "Chạm vào phong bì để mở thiệp",
  },

  // Trang 2: Thư ngỏ
  letter: {
    greeting: "Gửi bạn của mình,",
    paragraphs: [
      "Sắp tới đây, mình sẽ vinh dự được làm lễ nhận bằng tốt nghiệp tại Trường Đại học Giao thông vận tải Thành phố Hồ Chí Minh. Vì bạn là một người bạn tuyệt vời đã luôn đồng hành cùng mình, Ngọc Mỹ rất mong bạn có thể sắp xếp thời gian đến tham dự buổi lễ quan trọng này.",
      "Mình trân trọng kính mời bạn đến chung vui và chụp với mình vài kiểu ảnh kỷ niệm nhé.",
    ],
    closing: "Thông tin chi tiết buổi lễ bạn xem phía dưới nhá!",
    heartsCount: 8,
  },

  // Trang 3: Thiệp mời chính
  invitation: {
    header: "Graduation Invitation",
    graduateName: "Ngọc Mỹ",
    messageLines: [
      "Sự hiện diện của bạn",
      "Làm cho buổi lễ thêm phần ý nghĩa",
    ],
    date: {
      month: "Tháng 12",
      dayOfWeek: "Chủ nhật",
      dayNumber: "27",
      timeRange: "13:00 - 15:00",
      year: "2026",
    },
    countdownTarget: "2026-12-27T13:00:00+07:00",
    countdownFinishedText: "Buổi lễ tốt nghiệp đã bắt đầu!",
    venue: "Trường Đại học Giao thông vận tải TP.HCM",
    heartsCount: 8,
  },

  // Trang 4: Bản đồ chỉ đường
  directions: {
    title: "Chỉ đường",
    venueLabel: "Trường Đại học Giao thông vận tải\nThành phố Hồ Chí Minh",
    mapEmbedUrl:
      "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d125385.39988965375!2d106.53649417883497!3d10.865248009267857!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3175293dceb22197%3A0x755bb0f39a48d4a6!2zVHLGsOG7nW5nIMSQ4bqhaSBI4buNYyBHaWFvIFRow7RuZyBW4bqtbiBU4bqjaSBUUC5IQ00!5e0!3m2!1svi!2s!4v1797390806828!5m2!1svi!2s",
    mapDirectUrl:
      "https://www.google.com/maps/search/?api=1&query=Tr%C6%B0%E1%BB%9Dng+%C4%90%E1%BA%A1i+H%E1%BB%8Dc+Giao+Th%C3%B4ng+V%E1%BA%ADn+T%E1%BA%A3i+TP.HCM",
    contactLabel: "Liên hệ:",
    contactPhone: "032 888 4404",
    heartsCount: 8,
  },

  // Trang 4: Form xác thực tham dự (RSVP)
  rsvp: {
    title: "Xác thực tham dự",
    nameLabel: "Họ tên bạn",
    namePlaceholder: "",
    attendanceLabel: "Bạn sẽ đến tham dự chứ?",
    acceptOption: {
      value: "accept",
      label: "Tất nhiên mình sẽ đến",
    },
    declineOption: {
      value: "decline",
      label: "Ôi hôm đó mình bận mất rồi",
    },
    messageLabel: "Lời nhắn",
    messagePlaceholder: "",
    submitText: "xác nhận",
    footerNote:
      "Phản hồi của bạn sẽ giúp mình chuẩn bị chu đáo hơn cho buổi lễ.",
    // Tùy chọn: dán URL Google Apps Script hoặc Formspree để lưu phản hồi thực tế khi deploy GitHub Pages
    // Ví dụ: "https://formspree.io/f/xxxxxxxx" hoặc URL Web App của Google Sheets
    endpointUrl:
      "https://script.google.com/macros/s/AKfycbymUZsAVak0ZOaBCH_5YA3WhiCoyAryaEd11skN8DJpcyvD-DJbnkuczNZTtLZvwMNh/exec",
    successTitle: "Cảm ơn bạn đã xác nhận!",
    successAcceptMessage:
      "Rất mong được đón tiếp bạn trong buổi lễ tốt nghiệp ý nghĩa này.",
    successDeclineMessage:
      "Cảm ơn lời chúc tốt đẹp của bạn. Hẹn gặp bạn vào một dịp thật gần nhé!",
    viewNotesButtonText: "Xem một số lưu ý nhỏ",
  },

  // Trang 6: Một số lưu ý nhỏ
  notes: {
    title: "Một số lưu ý nhỏ",
    subtitle: "để thuận tiện hơn trong ngày vui ấy",
    items: [
      "Xin bạn đừng bận tâm đến việc chuẩn bị hoa hay quà cáp, bởi vì chỉ cần bạn đến mang theo nụ cười và chụp cùng mình một bức ảnh kỷ niệm đã là niềm vinh hạnh và hạnh phúc rất lớn đối với mình rồi.",
      "Do hôm đó rất đông người nên cần chú ý giữ gìn đồ đạc cá nhân và các vật dụng có giá trị cao.",
      "Thời tiết hiện nay rất thất thường nên khuyến khích bạn mang theo dù, áo mưa để thuận tiện di chuyển khi mưa và quạt cầm tay để tránh trời nóng. Nên chuẩn bị riêng cho mình 1 ít nước uống.",
      "Vì khuôn viên trường được sử dụng làm sân khấu để tổ chức buổi lễ nên mọi người có thể đi xe công nghệ đến hoặc gửi xe ở trường bên cạnh nhá. Mang theo 10k-20k tiền mặt để giữ xe.",
    ],
    closing: "Rất mong được đón tiếp bạn trong ngày đặc biệt này. Trân trọng!",
    heartsCount: 8,
  },

  // Trang 7: Lời chúc từ bạn bè (ẩn danh, tự động đọc cột Lời nhắn từ Google Sheets)
  wishes: {
    title: "Lời chúc từ bạn bè",
    subtitle: "những yêu thương gửi đến ngày tốt nghiệp",
    loadingText: "Đang tải lời chúc...",
    emptyText:
      "Chưa có lời chúc nào được hiển thị. Hãy là người đầu tiên gửi lời chúc đến Ngọc Mỹ nhé!",
    writeButtonText: "Gửi lời chúc của bạn",
    // Tùy chọn: bạn có thể thêm sẵn lời chúc mẫu ở đây nếu muốn luôn hiển thị kèm
    staticItems: [],
    heartsCount: 8,
  },
};
