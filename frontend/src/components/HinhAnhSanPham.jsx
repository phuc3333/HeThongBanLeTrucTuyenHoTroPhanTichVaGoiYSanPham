import { useState } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation, Thumbs, FreeMode } from "swiper/modules";

import "swiper/css";
import "swiper/css/navigation";
import "swiper/css/thumbs";
import "swiper/css/free-mode";

function HinhAnhSanPham({ danhSachAnh = [] }) {
  const [thumbsSwiper, setThumbsSwiper] = useState(null);

  const [activeIndex, setActiveIndex] = useState(0);

  const listHinh = danhSachAnh.length > 0 ? danhSachAnh : ["/placeholder.jpg"];

  return (
    <div className="w-full max-w-lg mx-auto select-none">

      <div className="relative bg-gray-50 rounded-2xl border overflow-hidden mb-3 aspect-square">
        <Swiper
          spaceBetween={10}
          navigation={listHinh.length > 1}
          thumbs={{ swiper: thumbsSwiper && !thumbsSwiper.destroyed ? thumbsSwiper : null }}
          modules={[Navigation, Thumbs, FreeMode]}

          onSlideChange={(swiper) => setActiveIndex(swiper.activeIndex)}

          className="h-full w-full custom-swiper"
        >
          {listHinh.map((hinh, idx) => (
            <SwiperSlide key={idx} className="flex items-center justify-center p-4">
              <img
                src={hinh}
                alt={`Ảnh ${idx + 1}`}
                className="max-h-full max-w-full object-contain mx-auto"
              />
            </SwiperSlide>
          ))}
        </Swiper>
      </div>

      {listHinh.length > 1 && (
        <Swiper
          onSwiper={setThumbsSwiper}
          spaceBetween={10}
          slidesPerView={5}
          freeMode={true}
          watchSlidesProgress={true}
          modules={[FreeMode, Navigation, Thumbs]}
          className="thumbs-swiper"
        >
          {listHinh.map((hinh, idx) => {
            const isSelected = activeIndex === idx;

            return (
              <SwiperSlide key={idx} className="cursor-pointer">
                <div
                  className={`aspect-square rounded-lg border-2 overflow-hidden bg-white p-1 transition ${
                    isSelected
                      ? "border-orange-600 ring-2 ring-orange-100 opacity-100"
                      : "border-gray-200 opacity-60 hover:opacity-100"
                  }`}
                >
                  <img
                    src={hinh}
                    alt={`Thumb ${idx + 1}`}
                    className="w-full h-full object-contain"
                  />
                </div>
              </SwiperSlide>
            );
          })}
        </Swiper>
      )}
    </div>
  );
}

export default HinhAnhSanPham;
