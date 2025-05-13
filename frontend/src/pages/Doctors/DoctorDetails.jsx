import { useEffect,useState } from 'react';
import { useParams } from 'react-router-dom';

import starIcon from '../../assets/images/Star.png';
import Error from '../../components/Error/Error';
import Loader from '../../components/Loader/Loading';

import { BASE_URL } from './../../config';
import DoctorAbout from './DoctorAbout';
import Feedback from './Feedback';
import SidePanel from './SidePanel';

const DoctorDetails = () => {
    const [tab, setTab] = useState('about');
    const { id } = useParams();
    const [doctor, setDoctor] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    useEffect(() => {
        const fetchDoctorDetails = async () => {
            setLoading(true);
            setError(null);
            try {
                const response = await fetch(`${BASE_URL}/doctors/doctor/${id}`);
                if (!response.ok) throw new Error(`Error: ${response.status}`);
                const data = await response.json();
                setDoctor(data.data);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchDoctorDetails();
    }, [id]);

    if (loading) return <Loader />;
    if (error) return <Error />;
    if (!doctor) return null;

    const {
        name,
        qualifications,
        experiences,
        timeSlots,
        reviews,
        bio,
        about,
        averageRating,
        totalRating,
        specialization,
        ticketPrice = 0,
        photo,  

        email,        
        _id,
    } = doctor;

    return (
        <section>
            <div className="max-w-[1170px] px-5 mx-auto">
                <div className="grid md:grid-cols-3 gap-[50px]">
                    <div className="md:col-span-2">
                        <div className="flex items-center gap-5">
                            <figure className="max-w-[200px] max-h-[200px]">
                                <img
                                    src={photo}
                                    alt={name}
                                    className="w-full"
                                />
                            </figure>
                            <div>
                                <span className="bg-[#CCF0F3] text-irisBlueColor py-1 px-6 lg:py-2 lg:px-6 text-[12px] leading-4 lg:text-[16px] lg:leading-7 font-semibold rounded">
                                    {specialization}
                                </span>
                                <h3 className="text-headingColor text-[22px] leading-9 mt-3 font-bold">
                                    {name}
                                </h3>
                                <div className="flex items-center gap-[6px]">
                                    <span className="flex items-center gap-[6px] text-[14px] leading-5 lg:text-[16px] lg:leading-7 font-semibold text-textColor">
                                        <img src={starIcon} alt="rating" /> {averageRating}
                                    </span>
                                    <span className="text-[14px] lg:text-[16px] lg:leading-7 font-[400] text-textColor leading-5">
                                        ({totalRating})
                                    </span>
                                </div>
                                <p className="text__para text-[14px] leading-6 md:text-[15px] lg:max-w-[390px]">
                                    {bio}
                                </p>
                                <p className="text__para text-[14px] leading-6 md:text-[15px] lg:max-w-[390px]">
                                    Email: {email}
                                </p>
                            </div>
                        </div>

                        <div className="mt-[70px] border-b border-solid border-[#0066ff34]">
                            <button
                                onClick={() => setTab("about")}
                                className={`${tab === "about" ? "border-b border-solid border-primaryColor" : ""} py-2 px-5 mr-5 text-[16px] leading-7 text-headingColor font-semibold`}
                            >
                                About
                            </button>
                            <button
                                onClick={() => setTab("feedback")}
                                className={`${tab === "feedback" ? "border-b border-solid border-primaryColor" : ""} py-2 px-5 mr-5 text-[16px] leading-7 text-headingColor font-semibold transition-all duration-500`}
                            >
                                Feedback
                            </button>
                        </div>

                        <div className="mt-[50px]">
                            {
                                tab === 'about' && <DoctorAbout name={name} about={about} qualifications={qualifications} experiences={experiences} />
                            }
                            {
                                tab === 'feedback' && <Feedback reviews={reviews} totalRating={totalRating} />
                            }
                        </div>

                    </div>
                    <div>
                        <SidePanel
                            doctorId={_id}
                            ticketPrice={ticketPrice}
                            timeSlots={timeSlots}
                        />
                    </div>
                </div>
            </div>
        </section>
    );
};

export default DoctorDetails;
