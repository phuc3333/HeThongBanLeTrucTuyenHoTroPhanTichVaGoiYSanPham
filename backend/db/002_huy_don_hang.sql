DROP PROCEDURE IF EXISTS HuyDonHang;

DELIMITER $$

CREATE PROCEDURE HuyDonHang(IN p_iddonhang INT)
BEGIN
    DECLARE v_trangthai INT DEFAULT NULL;
    DECLARE v_soluong_dathanhtoan INT DEFAULT 0;

    DECLARE EXIT HANDLER FOR SQLEXCEPTION
    BEGIN
        ROLLBACK;
        RESIGNAL;
    END;

    START TRANSACTION;

    SELECT trangthai
    INTO v_trangthai
    FROM donhang
    WHERE id = p_iddonhang
    FOR UPDATE;

    IF v_trangthai IS NULL THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Khong tim thay don hang';
    END IF;

    SELECT COUNT(*)
    INTO v_soluong_dathanhtoan
    FROM thanhtoan
    WHERE iddonhang = p_iddonhang
      AND trangthai = 2;

    IF v_trangthai NOT IN (1, 4) THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Trang thai don hang khong cho phep huy';
    END IF;

    IF v_soluong_dathanhtoan > 0 THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Don hang da thanh toan, khong the huy theo luong nay';
    END IF;

    UPDATE donhang
    SET trangthai = 3
    WHERE id = p_iddonhang
      AND trangthai IN (1, 4);

    IF ROW_COUNT() <> 1 THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Don hang da duoc xu ly';
    END IF;

    UPDATE sanpham sp
    JOIN (
        SELECT idsanpham, SUM(soluong) AS soluonghoan
        FROM chitietdonhang
        WHERE iddonhang = p_iddonhang
          AND idsanpham IS NOT NULL
        GROUP BY idsanpham
    ) ct ON ct.idsanpham = sp.id
    SET sp.soluong = sp.soluong + ct.soluonghoan;

    UPDATE thanhtoan
    SET trangthai = 3
    WHERE iddonhang = p_iddonhang
      AND trangthai = 1;

    COMMIT;

    SELECT p_iddonhang AS iddonhang,
           'Huy don va hoan kho thanh cong' AS message;
END$$

DELIMITER ;
