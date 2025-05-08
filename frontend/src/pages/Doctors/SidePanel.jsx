import { useState, useContext, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-hot-toast";
import { authContext } from "../../context/AuthContext";
import Calendar from "react-calendar";
import "react-calendar/dist/Calendar.css";
import PropTypes from "prop-types";
import { BASE_URL } from "../../config";
import { useParams } from "react-router-dom";
import Loading from "../../components/Loader/Loading";
import Error from "../../components/Error/Error";

const SidePanel = ({ ticketPrice = 0 }) => {
  const { user, token, role } = useContext(authContext);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [doctordata, setdoctordata] = useState(null);
  const [calendarVisible, setCalendarVisible] = useState(false);
  const [selectedDate, setSelectedDate] = useState(null);
  const [filteredSlots, setFilteredSlots] = useState([]);
  const [selectedSlot, setSelectedSlot] = useState(null);
  const [comment, setComment] = useState(""); // State for the comment input
  const [isModalOpen, setIsModalOpen] = useState(false); // State for modal visibility
  const { id } = useParams();
  const navigate = useNavigate();
  
  useEffect(() => {
        const fetchDoctorDetails = async () => {
            setLoading(true);
            setError(null);
            try {
                const response = await fetch(`${BASE_URL}/doctors/doctor/${id}`);
                if (!response.ok) throw new Error(`Error: ${response.status}`);
                const data = await response.json();
                setdoctordata(data.data);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };

        fetchDoctorDetails();
    }, [id]);    

  const userId = user ? user._id : null;

  const formatTime = useCallback((time) => {
    return time.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  }, []);

  const filterTimeSlots = useCallback((selectedDate, doctordata) => {
    const selectedDay = new Date(selectedDate).toLocaleString("en-US", {
      weekday: "long",
    }).toLowerCase();

    const daySlot = doctordata?.timeSlots.find(
      (slot) => slot.day === selectedDay
    );

    if (!daySlot) return [];

    const startTime = new Date(`1970-01-01T${daySlot.startingTime}:00`);
    const endTime = new Date(`1970-01-01T${daySlot.endingTime}:00`);
    const slots = [];

    while (startTime < endTime) {
      const slotStart = formatTime(startTime);
      startTime.setMinutes(startTime.getMinutes() + 30);
      const slotEnd = formatTime(startTime);

      if (startTime <= endTime) {
        slots.push({
          start: slotStart,
          end: slotEnd,
        });
      }
    }

    return slots;
  }, [formatTime]);

  useEffect(() => {
    if (doctordata && selectedDate) {
      setFilteredSlots(filterTimeSlots(selectedDate, doctordata));
    } else {
      setFilteredSlots([]);
    }
  }, [doctordata, selectedDate, filterTimeSlots]);

  const handleSlotSelect = (slot) => {
    setSelectedSlot(slot);
    setIsModalOpen(true); // Open the modal when a slot is selected
  };

  const handleDateChange = (date) => {
    setSelectedDate(date);
    setSelectedSlot(null); // Clear the slot selection when the date changes
  };

  const handleBookAppointment = () => {
    if (!token) {
      toast.warning("Please login to book an appointment.");
      setTimeout(() => navigate("/auth/login", { state: { from: `/doctors/${id}` } }), 2000);
      return;
    }

    if (role !== "user" && role !== "patient" && role !== "doctor") {
      toast.error("Permission denied.");
      return;
    }

    setCalendarVisible(true);
  };

  const handleConfirmAppointment = async () => {
    if (!selectedSlot) {
      toast.warning("Please select a time slot.");
      return;
    }

    if (!selectedDate) {
      toast.warning("Please select a date.");
      return;
    }

    try {
      const response = await fetch(`${BASE_URL}/appointments/create-appointments`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`, // Ensure this matches your auth setup
        },
        body: JSON.stringify({
          doctor: id, // Assuming `id` is the doctor's ID from `useParams()`
          user: userId, // Replace `userId` with the actual user ID from context or state
          ticketPrice: ticketPrice, // This should come from a prop or state
          appointmentDate: selectedDate.toISOString(),
          timeSlot: selectedSlot,
          comments: comment, // Add the comment from the input field
          paymentMethod: "cash", // Adjust based on your implementation
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to create the appointment");
      }

      const data = await response.json();

      if (data.success) {
        toast.success(`Appointment confirmed for ${selectedDate.toLocaleDateString()} at ${selectedSlot.start} - ${selectedSlot.end}`);
        setSelectedSlot(null); // Reset after successful appointment
        setComment(""); // Clear the comment field
        setIsModalOpen(false); // Close the modal
      } else {
        toast.error(data.message || "Failed to create the appointment");
      }
    } catch (error) {
      // console.error("Error creating appointment:", error);
      toast.error("An error occurred while creating the appointment.");
    }
  };

  if (loading) return <Loading />;
  if (error) return <Error errMessage={error} />;

  const RenderCalendar = () =>
    calendarVisible && (
      <Calendar
        onChange={handleDateChange}
        value={selectedDate}
        tileDisabled={({ date }) =>
          !doctordata?.timeSlots?.some(
            (slot) =>
              slot.day ===
              date.toLocaleString("en-US", { weekday: "long" }).toLowerCase()
          )
        }
        className="mt-3 rounded-md w-full"
        minDate={new Date()}
      />
    );

  const slotClasses = (slot) =>
    selectedSlot === slot
      ? "bg-blue-500 text-white shadow-lg"
      : "bg-gray-100 hover:bg-gray-200";

  return (
    <div className="shadow-lg p-4 lg:p-5 rounded-md bg-white border border-gray-300">
      <h2 className="text-xl font-semibold mb-3">Book Appointment</h2>
      <p className="text-gray-600 mb-4">
        Ticket Price: <span className="font-bold">${ticketPrice}</span>
      </p>
      <button
        className="bg-blue-500 text-white px-4 py-2 rounded-md mb-4 hover:bg-blue-600 transition"
        onClick={handleBookAppointment}
      >
        Book Appointment
      </button>
      <RenderCalendar />
      <div className="mt-4">
        {filteredSlots.length > 0 ? (
          filteredSlots.map((slot, index) => (
            <div
              key={index}
              className={`p-3 mb-3 rounded-md cursor-pointer ${slotClasses(slot)} flex justify-between items-center`}
              onClick={() => handleSlotSelect(slot)}
            >
              <span className="font-medium">
                {slot.start} - {slot.end}
              </span>
            </div>
          ))
        ) : (
          <p className="text-gray-500">No available slots. Please select another date.</p>
        )}
      </div>

      {/* Modal for comment input */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center">
          <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-sm">
            <h3 className="text-lg font-semibold mb-3">Enter Reason of Visit</h3>
            <textarea
              className="w-full p-3 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Enter reason for appointment (optional)"
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />
            <div className="mt-4 flex justify-between">
              <button
                className="bg-gray-500 text-white px-4 py-2 rounded-md hover:bg-gray-600 transition"
                onClick={() => setIsModalOpen(false)}
              >
                Cancel
              </button>
              <button
                className="bg-green-500 text-white px-4 py-2 rounded-md hover:bg-green-600 transition"
                onClick={handleConfirmAppointment}
              >
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

SidePanel.propTypes = {
  ticketPrice: PropTypes.number,
};



export default SidePanel;
