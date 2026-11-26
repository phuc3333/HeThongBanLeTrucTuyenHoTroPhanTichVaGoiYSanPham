CREATE TABLE IF NOT EXISTS lichsugiaothatbai (
    id INT NOT NULL AUTO_INCREMENT,
    iddonhang INT NOT NULL,
    idshipper INT NOT NULL,
    lydo VARCHAR(100) COLLATE utf8mb4_unicode_ci NOT NULL,
    ghichu VARCHAR(500) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
    anhbangchung VARCHAR(255) COLLATE utf8mb4_unicode_ci DEFAULT NULL,
    thoigian DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (id),
    KEY idx_lsgtb_donhang_thoigian (iddonhang, thoigian),
    KEY idx_lsgtb_shipper (idshipper),
    CONSTRAINT fk_lsgtb_donhang
        FOREIGN KEY (iddonhang) REFERENCES donhang (id),
    CONSTRAINT fk_lsgtb_shipper
        FOREIGN KEY (idshipper) REFERENCES nguoidung (id)
) ENGINE=InnoDB
  DEFAULT CHARSET=utf8mb4
  COLLATE=utf8mb4_unicode_ci;
