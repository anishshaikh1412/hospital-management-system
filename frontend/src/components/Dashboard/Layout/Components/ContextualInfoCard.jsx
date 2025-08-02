import { useEffect, useState } from 'react';

const ContextualInfoCard = ({ userData }) => {
  const [timeOfDay, setTimeOfDay] = useState('');
  const [currentTime, setCurrentTime] = useState(new Date());

  useEffect(() => {
    const updateTimeInfo = () => {
      const now = new Date();
      setCurrentTime(now);

      const hours = now.getHours();
      let timeOfDayValue = '';

      if (hours < 12) {
        timeOfDayValue = 'morning';
      } else if (hours < 17) {
        timeOfDayValue = 'afternoon';
      } else if (hours < 22) {
        timeOfDayValue = 'evening';
      } else {
        timeOfDayValue = 'night';
      }

      setTimeOfDay(timeOfDayValue);
    };

    updateTimeInfo();
    const interval = setInterval(updateTimeInfo, 1000);
    return () => clearInterval(interval);
  }, []);

  const formatTime = (date) => {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  };

  const formatDate = (date) => {
    const options = { weekday: 'long', month: 'long', day: 'numeric' };
    return date.toLocaleDateString(undefined, options);
  };

  return (
    <div className="flex items-center bg-gradient-to-r from-blue-50 to-indigo-50 rounded-lg px-2 sm:px-4 py-1 sm:py-2 border border-blue-100">
      <div className="hidden sm:block mr-2 sm:mr-3 text-xl sm:text-2xl">☀️</div>
      <div>
        <div className="text-gray-700 font-medium text-xs sm:text-sm">
          <span className="hidden sm:inline">Good </span>
          {timeOfDay}, {userData?.name?.split(' ')[0] || 'there'}
        </div>
        <div className="text-[10px] sm:text-xs text-gray-500">
          {formatDate(currentTime)} • {formatTime(currentTime)}
        </div>
      </div>
    </div>
  );
};

export default ContextualInfoCard;
