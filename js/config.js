/**
 * Cấu hình trung tâm cho Thiệp Tết 2027 — Trọng Trung.
 */
export const CARD_CONFIG = {
  senderName: 'Trọng Trung',
  yearLabel: 'Xuân Đinh Mùi 2027',

  // Biểu tượng năm Đinh Mùi 2027 trên bìa thiệp
  goatArtwork: 'assets/goat-emblem.jpg',

  // Ảnh cá nhân
  images: {
    // ẢNH 1: Ảnh chân dung dạng tem thư dán chéo ở góc trên phải thiệp
    portrait: 'assets/portrait.jpg',

    // ẢNH 2: Ảnh kiểm duyệt độ uy tín ở cuối tờ quẻ
    stampAvatar: 'assets/gigachad-stamp.jpg',
  },

  // Nội dung lời chúc chính thức từ Trọng Trung
  greeting: {
    isPlaceholder: false,
    salutation: 'Thân gửi mọi người,',
    paragraphs: [
      'Một năm mới lại tới rồi, nhân dịp này mình muốn gửi lời chúc tới tất cả mọi người xung quanh mình. Dù là những người vẫn hay rôm rả mỗi ngày, hay kể cả những người bận rộn đến mức dạo này tụi mình không còn nói chuyện thường xuyên như trước, mình vẫn luôn trân trọng những lần từng đồng hành cùng nhau.',
      'Chúc mọi người một năm mới thật vui vẻ, bình an. Mong mọi cố gắng đều được đền đáp. Những dự định còn dang dở sẽ sớm thành hiện thực.',
      'Và mỗi ngày đều có lý do để mỉm cười!',
    ],
    signOff: 'Thân mến,',
    dateLine: 'Tết Nguyên Đán Đinh Mùi • 2027',
  },

  footerClosingNote: 'Chúc bạn một năm Đinh Mùi 2027 thật vui vẻ, bình an và mỗi ngày đều có lý do để mỉm cười.',

  // Câu nhắc vui khi người nhận bấm rút lại quẻ từ lần thứ 2 trở đi
  redrawMessages: [
    'Cổ nhân dặn mỗi ngày chỉ nên rút 1 quẻ… nhưng vì là người quen của Trọng Trung nên đặc cách rút thêm nhé!',
    'Vũ trụ ghi nhận sự kiên trì của bạn — chúc lần lắc này lên thẳng Đại Cát!',
    'Lắc càng đều tay, lộc đầu năm càng rộn ràng. Thử thêm một quẻ nữa xem sao!',
  ],
};
