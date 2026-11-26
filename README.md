# Hệ thống bán lẻ trực tuyến hỗ trợ phân tích và gợi ý sản phẩm

Ứng dụng web bán lẻ gồm giao diện khách hàng, trang quản trị và trang shipper. Hệ thống cung cấp các nghiệp vụ sản phẩm, giỏ hàng, đặt hàng, thanh toán thử nghiệm qua VNPay, giao nhận, gợi ý sản phẩm bằng luật kết hợp và phân nhóm khách hàng bằng K-Means.

## Công nghệ

- Frontend: React, Vite, React Router, Axios và Tailwind CSS.
- Backend: Python, Django, Django REST Framework và Simple JWT.
- Cơ sở dữ liệu: MySQL.
- Phân tích dữ liệu: pandas, mlxtend, NumPy, scikit-learn và Matplotlib.

## Yêu cầu

- Python tương thích với các phiên bản trong `backend/requirements.txt`.
- Node.js 20.19 trở lên hoặc 22.12 trở lên và npm.
- MySQL 8 trở lên.

## Cài đặt và chạy cục bộ

### 1. Cấu hình backend

Tạo cơ sở dữ liệu MySQL tên `hethongbanle`. Sao chép `backend/.env.example` thành `backend/.env`, sau đó điền khóa Django, thông tin kết nối MySQL, cấu hình email và thông tin VNPay Sandbox nếu cần dùng các chức năng tương ứng.

Trong PowerShell:

```powershell
cd backend
py -3 -m venv .venv
.\.venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
python manage.py migrate
python manage.py dbsetup
python manage.py runserver
```

API mặc định chạy tại `http://127.0.0.1:8000`. Lệnh `dbsetup` tạo/cập nhật các bảng và thủ tục SQL được cung cấp trong `backend/db`. Một số nghiệp vụ tự động theo lịch cần bật Event Scheduler trong MySQL.

### 2. Cấu hình frontend

Sao chép `frontend/.env.example` thành `frontend/.env`. Có thể thay `VITE_API_URL` nếu backend chạy ở địa chỉ khác.

```powershell
cd frontend
npm install
npm run dev
```

Mở địa chỉ Vite hiển thị trong terminal, thường là `http://localhost:5173`.

## Dữ liệu thử nghiệm và notebook

Các CSV trong `backend/data` là dữ liệu mô phỏng phục vụ thực nghiệm. Script nhập dữ liệu được thiết kế để dừng nếu cơ sở dữ liệu không đúng trạng thái ban đầu dự kiến; hãy đọc phần kiểm tra an toàn đầu script trước khi sử dụng.

Notebook `goiy.ipynb` và `kmeans.ipynb` trình bày các bước khảo sát thuật toán. Cài Jupyter Notebook/JupyterLab riêng nếu muốn chạy notebook.

## Cấu trúc chính

```text
backend/   Django API, SQL khởi tạo và dữ liệu mô phỏng
frontend/  Ứng dụng React/Vite
goiy.ipynb, kmeans.ipynb  Thực nghiệm luật kết hợp và K-Means
```

Không commit file `.env`, khóa bí mật, mật khẩu, dữ liệu người dùng thật, thư mục media tải lên, môi trường ảo hoặc thư mục `node_modules`.
