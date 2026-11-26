DROP PROCEDURE IF EXISTS XuLyDonVNPayQuaHan;

DELIMITER $$

CREATE PROCEDURE XuLyDonVNPayQuaHan()
BEGIN
    DECLARE v_iddonhang INT;
    DECLARE v_ket_thuc BOOLEAN DEFAULT FALSE;

    DECLARE cur_don_hang CURSOR FOR
        SELECT d.id
        FROM donhang d
        WHERE d.trangthai = 4
          AND d.ngaydat <= NOW() - INTERVAL 24 HOUR
          AND NOT EXISTS (
              SELECT 1
              FROM thanhtoan t
              WHERE t.iddonhang = d.id
                AND t.trangthai = 2
          );

    DECLARE CONTINUE HANDLER FOR NOT FOUND SET v_ket_thuc = TRUE;

    OPEN cur_don_hang;

    doc_don: LOOP
        FETCH cur_don_hang INTO v_iddonhang;
        IF v_ket_thuc THEN
            LEAVE doc_don;
        END IF;

        BEGIN
            DECLARE CONTINUE HANDLER FOR SQLEXCEPTION BEGIN END;
            CALL HuyDonHang(v_iddonhang);
        END;
    END LOOP;

    CLOSE cur_don_hang;
END$$

DELIMITER ;

CREATE EVENT IF NOT EXISTS evt_huy_don_vnpay_qua_han
    ON SCHEDULE EVERY 5 MINUTE
    STARTS CURRENT_TIMESTAMP + INTERVAL 5 MINUTE
    DO CALL XuLyDonVNPayQuaHan();
