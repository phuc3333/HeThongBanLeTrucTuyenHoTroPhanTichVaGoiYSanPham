import os
import django
from unidecode import unidecode

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'websitebanle.settings')
django.setup()

from sanpham.models import DanhMuc, SanPham

def seed_va_cap_nhat_san_pham():
    print("⏳ Đang khởi tạo Danh mục và 55 Sản phẩm vào Database...")

    DANH_MUC_LIST = [
        "Thực Phẩm Khô & Gia Vị",
        "Bánh Kẹo & Ăn Vặt",
        "Nước Giải Khát & Đồ Uống",
        "Sữa & Sản Phẩm Từ Sữa",
        "Thực Phẩm Tươi Sống",
        "Hóa Mỹ Phẩm & Cá Nhân",
        "Mẹ & Bé - Đồ Tiện Ích",
    ]

    cat_objs = {}
    for name in DANH_MUC_LIST:
        obj, _ = DanhMuc.objects.get_or_create(tendanhmuc=name)
        cat_objs[name] = obj

    DATA_55 = [
        ("Gạo thơm ST25 (Túi 5kg)", 185000, "Thực Phẩm Khô & Gia Vị", "Gạo ST25 chuẩn ngon nhất thế giới, hạt dài dẻo nhiều, thơm mùi lá dứa tự nhiên, hạt cơm giữ nguyên độ dẻo mềm cả khi để nguội."),
        ("Mì Hảo Hảo tôm chua cay (Gói 75g)", 4500, "Thực Phẩm Khô & Gia Vị", "Mì ăn liền quốc dân vị tôm chua cay đậm đà, sợi mì vàng giòn súp đậm vị, chế biến nhanh chóng trong 3 phút."),
        ("Dầu ăn Tường An Cooking Oil (Chai 1L)", 48000, "Thực Phẩm Khô & Gia Vị", "Dầu ăn tinh luyện từ dầu olein, dầu đậu nành nguyên chất, giàu Vitamin A & E, an toàn cho sức khỏe và lý tưởng cho các món chiên xào."),
        ("Đường cát trắng Biên Hòa (Túi 1kg)", 28000, "Thực Phẩm Khô & Gia Vị", "Đường tinh luyện tinh khiết từ 100% cây mía tự nhiên, hạt đường trắng mịn, tan nhanh, dùng nêm nếm gia vị và pha chế đồ uống."),
        ("Muối tinh sấy iod (Gói 500g)", 6000, "Thực Phẩm Khô & Gia Vị", "Muối tinh sấy bổ sung vi chất Iod giúp phòng chống các bệnh bướu cổ, hạt muối tơi mịn, dễ hòa tan khi nấu nướng."),
        ("Hạt nêm Knorr từ thịt thăn (Gói 400g)", 38000, "Thực Phẩm Khô & Gia Vị", "Hạt nêm chiết xuất từ thịt thăn, xương ống và tủy tươi ngon, giúp món canh, kho, xào thêm tròn vị ngọt thanh tự nhiên."),
        ("Đậu xanh cà vỏ (Túi 500g)", 22000, "Thực Phẩm Khô & Gia Vị", "Đậu xanh hạt đều, đã cà sạch vỏ, giàu chất xơ và đạm thực vật, thích hợp làm nhân bánh, nấu chè, nấu xôi thanh nhiệt."),
        ("Bột mì đa dụng Meizan (Gói 1kg)", 25000, "Thực Phẩm Khô & Gia Vị", "Bột mì đa dụng chất lượng cao, độ mịn hoàn hảo, chuyên dùng làm bánh mì, bánh bông lan, tẩm bột chiên giòn món ăn."),

        ("Bánh Lay's vị Tự Nhiên (Gói 95g)", 20000, "Bánh Kẹo & Ăn Vặt", "Snack khoai tây lát mỏng giòn rụm làm từ khoai tây tươi chọn lọc, giữ trọn vị khoai thơm béo bùi tự nhiên."),
        ("Bánh quy Cosy Dừa (Gói 288g)", 32000, "Bánh Kẹo & Ăn Vặt", "Bánh quy bơ giòn xốp kết hợp cơm dừa sấy thơm bùi, vị ngọt nhẹ vừa phải, hoàn hảo khi thưởng thức cùng trà chiều."),
        ("Kẹo Sô-cô-la M&M (Gói 100g)", 35000, "Bánh Kẹo & Ăn Vặt", "Kẹo socola viên bọc vỏ đường nhiều màu sắc rực rỡ, nhân socola sữa béo ngậy tan chảy ngọt ngào."),
        ("Bắp xào bơ giòn Oishi (Gói 80g)", 12000, "Bánh Kẹo & Ăn Vặt", "Snack bắp giòn thơm đậm đà vị bơ xào hành tây, món ăn vặt yêu thích cho mọi lứa tuổi."),
        ("Bánh mì ngọt Sandwich lạt (Ổ 250g)", 18000, "Bánh Kẹo & Ăn Vặt", "Bánh mì sandwich nướng mềm mịn, thơm mùi bơ sữa nhẹ nhàng, thích hợp làm bữa sáng tiện lợi cùng sữa hoặc mứt."),
        ("Bánh bông lan Solite vị Dâu (Hộp 360g)", 42000, "Bánh Kẹo & Ăn Vặt", "Bánh bông lan cuộn mềm xốp, kem nhân dâu chua ngọt thơm lừng, cung cấp năng lượng nhanh cho các buổi tiệc nhẹ."),
        ("Bánh quy Danisa butter cookies (Hộp 454g)", 180000, "Bánh Kẹo & Ăn Vặt", "Bánh quy bơ Hoàng gia Đan Mạch cao cấp trong hộp thiếc sang trọng, hương vị bơ béo ngậy giòn tan."),
        ("Bánh sừng bò tươi nhân bơ (Túi 4 cái)", 30000, "Bánh Kẹo & Ăn Vặt", "Bánh croissant chuẩn phong cách Pháp với nhiều lớp vỏ xốp giòn, nhân bơ tươi ngậy thơm lừng."),
        ("Bánh Tart trứng nướng (Túi 2 cái)", 25000, "Bánh Kẹo & Ăn Vặt", "Bánh tart nướng vỏ giòn nhiều lớp, nhân kem trứng béo mịn ngọt dịu nướng vàng ươm hấp dẫn."),

        ("Nước ngọt Coca-Cola (Chai 1.5L)", 20000, "Nước Giải Khát & Đồ Uống", "Nước giải khát có ga sảng khoái với hương vị Cola truyền thống, giúp kích thích vị giác và tăng thêm niềm vui cho bữa ăn gia đình."),
        ("Nước tăng lực Redbull (Lon 250ml)", 12000, "Nước Giải Khát & Đồ Uống", "Nước tăng lực bổ sung Taurine và Vitamin nhóm B, giúp đập tan mệt mỏi, lấy lại tỉnh táo và năng lượng tức thì."),
        ("Trà xanh C2 vị Chanh (Chai 455ml)", 10000, "Nước Giải Khát & Đồ Uống", "Trà xanh đóng chai chiết xuất từ lá trà tự nhiên Thái Nguyên kết hợp vị chanh tươi mát, giải nhiệt và chống oxy hóa."),
        ("Cà phê hòa tan G7 3in1 (Hộp 18 gói)", 52000, "Nước Giải Khát & Đồ Uống", "Cà phê hòa tan đậm đà chuẩn vị cà phê Rang xay Việt Nam, hương thơm nồng nàn, tiện lợi pha chế mỗi sáng."),
        ("Nước ép cam Teppy (Chai 1L)", 32000, "Nước Giải Khát & Đồ Uống", "Nước ép cam nguyên chất có tép cam tươi mọng nước, giàu Vitamin C giúp tăng cường sức đề kháng cho cơ thể."),

        ("Sữa tươi Vinamilk 100% Có đường (Hộp 1L)", 36000, "Sữa & Sản Phẩm Từ Sữa", "Sữa tươi tiệt trùng làm từ 100% sữa bò tươi nguyên chất, giàu Canxi, D3 và Vitamin giúp xương chắc khỏe."),
        ("Trứng gà tươi Ba Huân (Hộp 10 quả)", 32000, "Sữa & Sản Phẩm Từ Sữa", "Trứng gà sạch được xử lý qua công nghệ tiệt trùng hiện đại, lòng đỏ to đậm đà, giàu đạm và dinh dưỡng."),
        ("Sữa chua Vinamilk có đường (Hộp 100g)", 7000, "Sữa & Sản Phẩm Từ Sữa", "Sữa chua lên men tự nhiên chủng Men Thụy Sĩ, tốt cho hệ tiêu hóa, mang lại làn da mịn màng tươi trẻ."),
        ("Bơ lạt Anchor (Khay 227g)", 85000, "Sữa & Sản Phẩm Từ Sữa", "Bơ lạt tự nhiên nhập khẩu từ New Zealand, hương vị bơ sữa thuần khiết, tuyệt vời cho chế biến món ăn và làm bánh."),
        ("Phô mai Con Bò Cười (Hộp 8 miếng)", 38000, "Sữa & Sản Phẩm Từ Sữa", "Phô mai miếng mềm mịn giàu Canxi và Vitamin D, món ăn dinh dưỡng bỏ túi tiện lợi cho sự phát triển của trẻ nhỏ."),

        ("Thịt bò thăn Úc tươi (Khay 300g)", 95000, "Thực Phẩm Tươi Sống", "Thịt thăn bò Úc nhập khẩu tươi ngon, thớ thịt mềm ngọt, ít mỡ, thích hợp làm món bít tết, xào hoặc nhúng lẩu."),
        ("Ức gà phi lê C.P (Khay 500g)", 45000, "Thực Phẩm Tươi Sống", "Ức gà phi lê không xương tươi sạch đạt chuẩn an toàn, giàu protein, lựa chọn hoàn hảo cho chế biến món ăn healthy, eat clean."),
        ("Cá hồi phi lê tươi (Khay 200g)", 110000, "Thực Phẩm Tươi Sống", "Cá hồi tươi nhập khẩu giàu Omega-3 và chất dinh dưỡng, thịt cá mềm ngọt thích hợp áp chảo hoặc làm sashimi."),
        ("Tôm thẻ chân trắng tươi (Khay 300g)", 75000, "Thực Phẩm Tươi Sống", "Tôm thẻ tươi sống vỏ mỏng thịt chắc ngọt, giàu đạm và canxi, thích hợp hấp nước dừa, nướng hay nấu canh."),
        ("Táo Fuji Nam Phi (Túi 1kg)", 65000, "Thực Phẩm Tươi Sống", "Táo Fuji giòn ngọt đậm đà, nhiều nước, vỏ đỏ mỏng, cung cấp vitamin và chất xơ dồi dào."),
        ("Chuối laba Đà Lạt (Nải 1kg)", 25000, "Thực Phẩm Tươi Sống", "Chuối Laba đặc sản Đà Lạt dẻo ngọt thơm nức, giàu Kali và dưỡng chất tốt cho tim mạch và tiêu hóa."),
        ("Cam sành Miền Tây (Túi 1kg)", 30000, "Thực Phẩm Tươi Sống", "Cam sành vỏ mỏng mọng nước, vị chua ngọt hài hòa, chuyên dùng vắt nước bổ sung Vitamin C tự nhiên."),
        ("Khoai tây Đà Lạt (Túi 1kg)", 35000, "Thực Phẩm Tươi Sống", "Khoai tây củ to ruột vàng giòn bùi, thích hợp chiên giòn, hầm canh xương hay làm khoai tây nghiền."),
        ("Củ cải đỏ / Cà rốt Đà Lạt (Túi 500g)", 18000, "Thực Phẩm Tươi Sống", "Cà rốt tươi củ suôn mượt, giàu Beta-Carotene tốt cho mắt, thích hợp xào, ép nước hay nấu canh."),
        ("Hành tây củ lớn (Túi 500g)", 15000, "Thực Phẩm Tươi Sống", "Hành tây củ to chắc thịt, vị ngọt hăng nhẹ, tạo hương vị thơm ngon đặc trưng cho các món xào, súp và salad."),
        ("Cà chua Tôm Bơ (Túi 500g)", 16000, "Thực Phẩm Tươi Sống", "Cà chua trái to mọng, thịt dày hạt ít, chứa nhiều Lycopene chống oxy hóa, tuyệt vời cho nấu ăn và làm mứt."),
        ("Rau cải bó xôi VietGAP (Túi 300g)", 14000, "Thực Phẩm Tươi Sống", "Rau cải bó xôi (rau bina) đạt chuẩn VietGAP tươi xanh, giàu sắt và chất xơ, thích hợp xào tỏi hoặc nấu canh."),

        ("Nước rửa chén Mỹ Hảo (Chai 800g)", 26000, "Hóa Mỹ Phẩm & Cá Nhân", "Nước rửa chén đậm đặc chiết xuất chanh tươi, đánh bay vết dầu mỡ cứng đầu hiệu quả và khử sạch mùi tanh bám dính."),
        ("Bột giặt OMO Matic cửa trên (Túi 2kg)", 125000, "Hóa Mỹ Phẩm & Cá Nhân", "Bột giặt chuyên dụng cho máy giặt cửa trên, xoáy bay vết bẩn cứng đầu nhanh chóng, giữ màu quần áo tươi mới."),
        ("Nước lau sàn Gift Hương Cỏ Hoa (Chai 1L)", 32000, "Hóa Mỹ Phẩm & Cá Nhân", "Nước lau sàn hạ gục vi khuẩn, lưu lại hương thơm cỏ hoa thiên nhiên dễ chịu, khô nhanh không gầy rít chân."),
        ("Khăn giấy rút Paseo (Lốc 3 gói)", 45000, "Hóa Mỹ Phẩm & Cá Nhân", "Khăn giấy rút 100% bột giấy nguyên chất 3 lớp siêu mềm mịn, không gây kích ứng da, thấm hút nước cực tốt."),
        ("Giấy vệ sinh Pulppy 3 lớp (Lốc 10 cuộn)", 85000, "Hóa Mỹ Phẩm & Cá Nhân", "Giấy vệ sinh cao cấp 3 lớp mềm mại, dẻo dai, không chứa chất tẩy trắng độc hại, an toàn tuyệt đối cho da."),
        ("Kem đánh răng P/S Bạc Hà (Tuýp 240g)", 38000, "Hóa Mỹ Phẩm & Cá Nhân", "Kem đánh răng chứa Canxi và Fluor ngừa sâu răng vượt trội, tinh chất Bạc Hà cho hơi thở thơm mát dài lâu."),
        ("Dầu gội Clear Bạc Hà (Chai 880g)", 165000, "Hóa Mỹ Phẩm & Cá Nhân", "Dầu gội gội sạch gàu sảng khoái với tinh chất Táo & Bạc Hà, đánh bay gàu ngứa và mang lại cảm giác mát lạnh tức thì."),
        ("Xà bông tắm Lifebuoy (Cục 90g)", 14000, "Hóa Mỹ Phẩm & Cá Nhân", "Xà phòng tắm bảo vệ khỏi 99.9% vi khuẩn gây bệnh, chiết xuất bạc hà làm sạch sâu và nuôi dưỡng làn da khỏe mạnh."),
        ("Sữa rửa mặt Pond's Trắng Hồng (Tuýp 100g)", 68000, "Hóa Mỹ Phẩm & Cá Nhân", "Sữa rửa mặt tạo bọt mịn chứa Vitamin B3+, làm sạch bụi bẩn tế bào chết, cho làn da sáng hồng rạng rỡ."),

        ("Bột ăn dăm Ridielac Vinamilk (Hộp 200g)", 62000, "Mẹ & Bé - Đồ Tiện Ích", "Bột ăn dăm bổ sung Lợi khuẩn Probiotics và 21 Vitamin khoáng chất, hỗ trợ hệ tiêu hóa và chiều cao cho bé."),
        ("Tã dán Bobby Size M (Túi 76 miếng)", 280000, "Mẹ & Bé - Đồ Tiện Ích", "Tã dán công nghệ Đệm Thấm Thần Kỳ xốp mịn khô thoáng, chống tràn hiệu quả cho bé yêu thoải mái vận động."),
        ("Viên sủi Efferalgan 500mg (Hộp 16 viên)", 48000, "Mẹ & Bé - Đồ Tiện Ích", "Viên sủi giảm đau hạ sốt nhanh chóng, hòa tan dễ uống, thích hợp tủ thuốc gia đình cấp thiết."),
        ("Vitamin C Berocca Bạc Hà (Tuýp 10 viên)", 75000, "Mẹ & Bé - Đồ Tiện Ích", "Viên sủi Berocca bổ sung Vitamin C, B và Kẽm giúp tăng cường năng lượng, giảm căng thẳng mệt mỏi."),
        ("Bút bi Thiên Long TL-027 (Hộp 20 cây)", 80000, "Mẹ & Bé - Đồ Tiện Ích", "Bút bi mực xanh nét viết êm trơn liên tục, thiết kế vừa tay cầm, lựa chọn hàng đầu cho học sinh và văn phòng."),
        ("Sổ tay Campus 200 trang", 25000, "Mẹ & Bé - Đồ Tiện Ích", "Sổ tay đóng gáy lò xo chắc chắn, giấy định lượng cao chống lem mực khi viết, kẻ dòng rõ ràng tiện lợi ghi chép."),
        ("Bút dạ bảng Thiên Long (Cây)", 12000, "Mẹ & Bé - Đồ Tiện Ích", "Bút lông bảng mực đậm nét, dễ dàng lau sạch trên bề mặt bảng trắng không để lại vệt mờ."),
    ]

    count = 0
    for ten, gia, cat_name, desc in DATA_55:
        sp, created = SanPham.objects.get_or_create(
            tensanpham=ten,
            defaults={
                "gia": gia,
                "iddanhmuc": cat_objs[cat_name],
                "soluong": 100,
                "trangthai": 1,
                "mota": desc,
                "tensanpham_kodau": unidecode(ten),
            }
        )
        if not created:
            sp.gia = gia
            sp.iddanhmuc = cat_objs[cat_name]
            sp.mota = desc
            sp.soluong = 100
            sp.trangthai = 1
            sp.tensanpham_kodau = unidecode(ten)
            sp.save()

        count += 1

    print(f"✅ ĐÃ KHỞI TẠO VÀ CẬP NHẬT THÀNH CÔNG {count}/55 SẢN PHẨM KHỚP CHUẨN MODEL DJANGO!")

if __name__ == "__main__":
    seed_va_cap_nhat_san_pham()
