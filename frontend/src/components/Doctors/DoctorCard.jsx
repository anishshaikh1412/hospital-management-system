/* eslint-disable react/prop-types */
import { BsArrowRight } from "react-icons/bs";
import { Link } from "react-router-dom";

import starIcon from "../../assets/images/Star.png";

const DoctorCard = ({ doctor }) => {
  const { name, avgRating, totalRating, photo, specialization, experiences } = doctor;

  return (
    <div className="p-4 lg:p-6 bg-white rounded-2xl shadow-lg hover:shadow-2xl transition-shadow duration-300 ease-in-out">
      {/* Image Section */}
      <div className="relative w-full aspect-[4/3] overflow-hidden rounded-xl bg-gray-100">
        <img
          src={photo}
          alt={name}
          className="w-full h-full object-fill object-center hover:scale-105 transition-transform duration-500 ease-in-out"
        />
      </div>

      {/* Content Section */}
      <div className="mt-4">
        {/* Name and Specialization */}
        <h2 className="text-[20px] lg:text-[24px] font-bold text-headingColor truncate">
          {name}
        </h2>
        <span className="inline-block bg-[#e0f7fa] text-primaryColor text-[14px] font-semibold rounded-full px-3 py-1 mt-2">
          {specialization}
        </span>

        {/* Rating and Experience */}
        <div className="mt-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img src={starIcon} alt="Star" className="w-5 h-5" />
            <span className="text-[16px] font-semibold text-headingColor">
              {avgRating} <span className="text-gray-400">({totalRating})</span>
            </span>
          </div>
          <p className="text-[14px] text-gray-500">
            At <span className="font-medium text-headingColor">{experiences?.[0]?.hospital || "Unknown"}</span>
          </p>
        </div>
      </div>

      {/* CTA Section */}
      <div className="mt-6 flex justify-end">
        <Link
          to={`/doctors/${doctor._id}`}
          className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-primaryColor text-white hover:bg-headingColor transition-all duration-300"
        >
          <BsArrowRight className="w-6 h-6" />
        </Link>
      </div>
    </div>
  );
};

export default DoctorCard;
