DROP PROCEDURE IF EXISTS HuyDonGiaoThatBai;

DELIMITER $$

CREATE PROCEDURE HuyDonGiaoThatBai(IN p_iddonhang INT)
BEGIN
    DECLARE v_trangthai INT DEFAULT NULL;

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

    IF v_trangthai <> 7 THEN
        SIGNAL SQLSTATE '45000'
            SET MESSAGE_TEXT = 'Don hang khong o trang thai giao that bai';
    END IF;

    UPDATE donhang
    SET trangthai = 3
    WHERE id = p_iddonhang
      AND trangthai = 7;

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
           'Huy don giao that bai va hoan kho thanh cong' AS message;
END$$

DELIMITER ;
