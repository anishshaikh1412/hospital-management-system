/* eslint-disable import/no-unresolved */
/* eslint-disable no-unused-vars */
import 'swiper/css'
import 'swiper/css/pagination'

import { HiStar } from 'react-icons/hi'
import { Pagination } from 'swiper/modules'
import { Swiper, SwiperSlide } from 'swiper/react'

import patientAvatar from '../../assets/images/patient-avatar.png'

const Testimonial = () => {
    return (
        <div className='mt-[30px] lg:mt-[55px]'>
            <Swiper modules={[Pagination]} spaceBetween={30} slidesPerView={1} pagination={{ clickable: true }}
                breakpoints={{
                    640: {
                        slidesPerView: 1,
                        spaceBetween: 0,
                    },
                    768: {
                        slidesPerView: 2,
                        spaceBetween: 20,
                    },
                    1024: {
                        slidesPerView: 3,
                        spaceBetween: 30,
                    },
                }}>
                <SwiperSlide>
                    <div className='py-[30px] px-5 rounded-3 '>
                        <div className="flex items-center gap-[13px]">
                            <img src={patientAvatar} alt="" />
                            <div>
                                <h4 className="text-[18px] leading-[30px] font-semibold text-headingColor">
                                    Akash Mehra
                                </h4>
                                <div className="flex items-center gap-[2px]">
                                    <HiStar className='text-yellowColor w-[18px] h-5' />
                                    <HiStar className='text-yellowColor w-[18px] h-5' />
                                    <HiStar className='text-yellowColor w-[18px] h-5' />
                                    <HiStar className='text-yellowColor w-[18px] h-5' />
                                    <HiStar className='text-yellowColor w-[18px] h-5' />
                                </div>
                            </div>
                        </div>
                        <p className="leading-7 mt-4 text-textColor text-[16px] font-[400]">
                            The website was very user-friendly and easy to navigate. The doctors is extremely professional and caring. 
                        </p>
                    </div>
                </SwiperSlide>

                <SwiperSlide>
                    <div className='py-[30px] px-5 rounded-3 '>
                        <div className="flex items-center gap-[13px]">
                            <img src={patientAvatar} alt="" />
                            <div>
                                <h4 className="text-[18px] leading-[30px] font-semibold text-headingColor">
                                    Neha Sharma
                                </h4>
                                <div className="flex items-center gap-[2px]">
                                    <HiStar className='text-yellowColor w-[18px] h-5' />
                                    <HiStar className='text-yellowColor w-[18px] h-5' />
                                    <HiStar className='text-yellowColor w-[18px] h-5' />
                                    <HiStar className='text-yellowColor w-[18px] h-5' />
                                    <HiStar className='text-yellowColor w-[18px] h-5' />
                                </div>
                            </div>
                        </div>
                        <p className="leading-7 mt-4 text-textColor text-[16px] font-[400]">
                            Excellent service! The staff is very polite and the facilities are top-notch. Highly recommended.
                        </p>
                    </div>
                </SwiperSlide>

                <SwiperSlide>
                    <div className='py-[30px] px-5 rounded-3 '>
                        <div className="flex items-center gap-[13px]">
                            <img src={patientAvatar} alt="" />
                            <div>
                                <h4 className="text-[18px] leading-[30px] font-semibold text-headingColor">
                                    Ravi Kumar
                                </h4>
                                <div className="flex items-center gap-[2px]">
                                    <HiStar className='text-yellowColor w-[18px] h-5' />
                                    <HiStar className='text-yellowColor w-[18px] h-5' />
                                    <HiStar className='text-yellowColor w-[18px] h-5' />
                                    <HiStar className='text-yellowColor w-[18px] h-5' />
                                    <HiStar className='text-yellowColor w-[18px] h-5' />
                                </div>
                            </div>
                        </div>
                        <p className="leading-7 mt-4 text-textColor text-[16px] font-[400]">
                            I am very impressed with the quality of care and attention to detail. Truly outstanding!
                        </p>
                    </div>
                </SwiperSlide>

                <SwiperSlide>
                    <div className='py-[30px] px-5 rounded-3 '>
                        <div className="flex items-center gap-[13px]">
                            <img src={patientAvatar} alt="" />
                            <div>
                                <h4 className="text-[18px] leading-[30px] font-semibold text-headingColor">
                                    Priya Verma
                                </h4>
                                <div className="flex items-center gap-[2px]">
                                    <HiStar className='text-yellowColor w-[18px] h-5' />
                                    <HiStar className='text-yellowColor w-[18px] h-5' />
                                    <HiStar className='text-yellowColor w-[18px] h-5' />
                                    <HiStar className='text-yellowColor w-[18px] h-5' />
                                    <HiStar className='text-yellowColor w-[18px] h-5' />
                                </div>
                            </div>
                        </div>
                        <p className="leading-7 mt-4 text-textColor text-[16px] font-[400]">
                            Amazing experience with website! The doctors were very supportive and professional.
                        </p>
                    </div>
                </SwiperSlide>

                <SwiperSlide>
                    <div className='py-[30px] px-5 rounded-3 '>
                        <div className="flex items-center gap-[13px]">
                            <img src={patientAvatar} alt="" />
                            <div>
                                <h4 className="text-[18px] leading-[30px] font-semibold text-headingColor">
                                    Aman Joshi
                                </h4>
                                <div className="flex items-center gap-[2px]">
                                    <HiStar className='text-yellowColor w-[18px] h-5' />
                                    <HiStar className='text-yellowColor w-[18px] h-5' />
                                    <HiStar className='text-yellowColor w-[18px] h-5' />
                                    <HiStar className='text-yellowColor w-[18px] h-5' />
                                    <HiStar className='text-yellowColor w-[18px] h-5' />
                                </div>
                            </div>
                        </div>
                        <p className="leading-7 mt-4 text-textColor text-[16px] font-[400]">
                            The service was quick and efficient. I highly appreciate their dedication and hard work.
                        </p>
                    </div>
                </SwiperSlide>
            </Swiper>
        </div>
    )
}
export default Testimonial
