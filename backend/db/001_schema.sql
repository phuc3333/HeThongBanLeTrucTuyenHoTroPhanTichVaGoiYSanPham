CREATE TABLE IF NOT EXISTS nguoidung (
    id INT AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL UNIQUE,
    matkhau VARCHAR(255) NOT NULL,
    vaitro INT NOT NULL DEFAULT 1,
    xacthuc BOOLEAN NOT NULL DEFAULT FALSE,
    ngaytao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS khachhang (
    id INT AUTO_INCREMENT PRIMARY KEY,
    idnguoidung INT NOT NULL UNIQUE,
    hoten VARCHAR(100) NOT NULL,
    sdt VARCHAR(20) NULL,
    diachi VARCHAR(255) NULL,
    FOREIGN KEY (idnguoidung) REFERENCES nguoidung(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS danhmuc (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tendanhmuc VARCHAR(100) NOT NULL UNIQUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS sanpham (
    id INT AUTO_INCREMENT PRIMARY KEY,
    iddanhmuc INT NULL,
    tensanpham VARCHAR(255) NOT NULL,
    tensanpham_kodau VARCHAR(255) NULL,
    gia DECIMAL(12,2) NOT NULL,
    hinh VARCHAR(255) NULL,
    mota TEXT NULL,
    soluong INT NOT NULL,
    trangthai INT NOT NULL DEFAULT 1,
    CONSTRAINT fk_sanpham_danhmuc FOREIGN KEY (iddanhmuc) REFERENCES danhmuc(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- @ignore 1060
ALTER TABLE sanpham ADD COLUMN tensanpham_kodau VARCHAR(255) NULL;
-- @ignore 1061
ALTER TABLE sanpham ADD INDEX idx_sanpham_kodau (tensanpham_kodau);
-- @ignore 1091
ALTER TABLE sanpham DROP FOREIGN KEY fk_sanpham_danhmuc;
-- @ignore 1061
ALTER TABLE sanpham ADD CONSTRAINT fk_sanpham_danhmuc FOREIGN KEY (iddanhmuc) REFERENCES danhmuc(id) ON DELETE SET NULL;

CREATE TABLE IF NOT EXISTS hinhanhsanpham (
    id INT AUTO_INCREMENT PRIMARY KEY,
    idsanpham INT NOT NULL,
    hinh VARCHAR(255) NOT NULL,
    FOREIGN KEY (idsanpham) REFERENCES sanpham(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS giohang (
    id INT AUTO_INCREMENT PRIMARY KEY,
    idkhachhang INT NOT NULL UNIQUE,
    ngaycapnhat DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (idkhachhang) REFERENCES khachhang(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS chitietgiohang (
    id INT AUTO_INCREMENT PRIMARY KEY,
    idgiohang INT NOT NULL,
    idsanpham INT NOT NULL,
    soluong INT NOT NULL,
    FOREIGN KEY (idgiohang) REFERENCES giohang(id),
    FOREIGN KEY (idsanpham) REFERENCES sanpham(id),
    UNIQUE(idgiohang, idsanpham)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS donhang (
    id INT AUTO_INCREMENT PRIMARY KEY,
    idkhachhang INT NOT NULL,
    hoten VARCHAR(100) NOT NULL,
    sdt VARCHAR(20) NOT NULL,
    ngaydat DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    diachigiaohang VARCHAR(255) NOT NULL,
    tongtien DECIMAL(12,2) NOT NULL,
    trangthai INT NOT NULL DEFAULT 1,
    FOREIGN KEY (idkhachhang) REFERENCES khachhang(id),
    INDEX idx_donhang_trangthai_ngaydat (trangthai, ngaydat)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- @ignore 1061
ALTER TABLE donhang ADD INDEX idx_donhang_trangthai_ngaydat (trangthai, ngaydat);

CREATE TABLE IF NOT EXISTS chitietdonhang (
    id INT AUTO_INCREMENT PRIMARY KEY,
    iddonhang INT NOT NULL,
    idsanpham INT NULL,
    tensanpham VARCHAR(255) NOT NULL,
    dongia DECIMAL(12,2) NOT NULL,
    soluong INT NOT NULL,
    thanhtien DECIMAL(12,2) NOT NULL,
    FOREIGN KEY (iddonhang) REFERENCES donhang(id),
    FOREIGN KEY (idsanpham) REFERENCES sanpham(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS thanhtoan (
    id INT AUTO_INCREMENT PRIMARY KEY,
    iddonhang INT NOT NULL,
    phuongthuc INT NOT NULL,
    sotien DECIMAL(12,2) NOT NULL,
    trangthai INT NOT NULL DEFAULT 1,
    mayeucau VARCHAR(100) NULL,
    magiaodich VARCHAR(100) NULL,
    thoigiantao DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    thoigianthanhtoan DATETIME NULL,
    FOREIGN KEY (iddonhang) REFERENCES donhang(id),
    UNIQUE KEY uq_thanhtoan_mayeucau (mayeucau)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- @ignore 1060
ALTER TABLE thanhtoan ADD COLUMN mayeucau VARCHAR(100) NULL;
-- @ignore 1061
ALTER TABLE thanhtoan ADD UNIQUE KEY uq_thanhtoan_mayeucau (mayeucau);

CREATE TABLE IF NOT EXISTS nhomkhachhang (
    id INT AUTO_INCREMENT PRIMARY KEY,
    tennhom VARCHAR(100) NOT NULL,
    sodon_trungbinh DECIMAL(14,2) NOT NULL,
    soluong_trungbinh DECIMAL(14,2) NOT NULL,
    chitieutb DECIMAL(14,2) NOT NULL,
    thoigian DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS phannhomkhachhang (
    id INT AUTO_INCREMENT PRIMARY KEY,
    idkhachhang INT NOT NULL UNIQUE,
    idnhom INT NOT NULL,
    sodon INT NOT NULL,
    tongsoluong INT NOT NULL,
    tongchitieu DECIMAL(14,2) NOT NULL,
    thoigian DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (idkhachhang) REFERENCES khachhang(id),
    FOREIGN KEY (idnhom) REFERENCES nhomkhachhang(id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS goiy (
    id INT AUTO_INCREMENT PRIMARY KEY,
    idsanpham INT NOT NULL,
    idsanphamgoiy INT NOT NULL,
    support DECIMAL(8,6) NOT NULL,
    confidence DECIMAL(8,6) NOT NULL,
    lift DECIMAL(12,6) NOT NULL,
    thoigian DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (idsanpham) REFERENCES sanpham(id),
    FOREIGN KEY (idsanphamgoiy) REFERENCES sanpham(id),
    UNIQUE(idsanpham, idsanphamgoiy)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE giaohang (
    id INT AUTO_INCREMENT PRIMARY KEY,
    iddonhang INT NOT NULL UNIQUE,
    idshipper INT NOT NULL,
    thoigianphancong DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    thoigiangiaothanhcong DATETIME NULL,
    anhxacnhan VARCHAR(255) NULL,
    ghichu VARCHAR(500) NULL,

    CONSTRAINT fk_giaohang_donhang
        FOREIGN KEY (iddonhang) REFERENCES donhang(id),

    CONSTRAINT fk_giaohang_shipper
        FOREIGN KEY (idshipper) REFERENCES nguoidung(id)
) ENGINE=InnoDB;
