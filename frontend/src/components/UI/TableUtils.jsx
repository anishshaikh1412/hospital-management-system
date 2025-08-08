const getBadge = (value, type) => {
  const badgeStyles = {
    role: {
      admin: 'bg-red-100 text-red-800 border border-red-200',
      doctor: 'bg-blue-100 text-blue-800 border border-blue-200',
      receptionist: 'bg-green-100 text-green-800 border border-green-200',
      pharmacist: 'bg-yellow-100 text-yellow-800 border border-yellow-200',
      labtechnician: 'bg-purple-100 text-purple-800 border border-purple-200',
      default: 'bg-gray-100 text-gray-700 border border-gray-200',
    },
    status: {
      open: 'bg-yellow-100 text-yellow-800 border border-yellow-200',
      inProgress: 'bg-blue-100 text-blue-800 border border-blue-200',
      resolved: 'bg-green-100 text-green-800 border border-green-200',
      closed: 'bg-gray-100 text-gray-800 border border-gray-200',
      default: 'bg-gray-100 text-gray-700 border border-gray-200',
    },
    visitType: {
      registration: 'bg-blue-100 text-blue-800 border border-blue-200',
      checkup: 'bg-green-100 text-green-800 border border-green-200',
      'follow-up': 'bg-yellow-100 text-yellow-800 border border-yellow-200',
      emergency: 'bg-red-100 text-red-800 border border-red-200',
      renewal: 'bg-purple-100 text-purple-800 border border-purple-200',
      default: 'bg-gray-100 text-gray-700 border border-gray-200',
    },
  };

  const style =
    badgeStyles[type]?.[value.toLowerCase()] ||
    badgeStyles[type]?.default ||
    badgeStyles.role.default;
  return (
    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${style}`}>
      {value.charAt(0).toUpperCase() + value.slice(1)}
    </span>
  );
};

const formatDate = (date) => {
  return date
    ? new Date(date).toLocaleDateString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
      })
    : 'N/A';
};

const formatIndianRupee = (amount) => {
  // eslint-disable-next-line no-undef
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
  }).format(amount);
};

export { formatDate, formatIndianRupee, getBadge };
