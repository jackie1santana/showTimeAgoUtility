// Utility function to format time in human-readable "time ago" format.
function showtimeago(dateParam) {
    try {
        function getFormattedDate(date, dayLabel) {
            const hours = date.getHours();
            const minutes = String(date.getMinutes()).padStart(2, '0');
            const ampm = hours >= 12 ? 'PM' : 'AM';
            return `${dayLabel} at ${hours % 12 || 12}:${minutes} ${ampm}`;
        }

        // Validate the date parameter
        function validateDateParam(dateParam) {
            if (dateParam === undefined || dateParam === null) {
                throw new Error("Invalid date parameter: dateParam cannot be empty. It must be a valid ISO date string or a Date object.");
            }
            if (typeof dateParam === 'string') {
                const date = new Date(dateParam);
                if (isNaN(date.getTime())) {
                    throw new Error("Invalid date parameter: dateParam is not a valid ISO date string.");
                }
                return date;
            }
            if (dateParam instanceof Date || typeof dateParam === 'number') {
                const date = dateParam instanceof Date ? dateParam : new Date(dateParam);
                if (!Number.isFinite(date.getTime())) {
                    throw new Error("Invalid date parameter: expected a valid Date object or a Unix timestamp in milliseconds.");
                }
                return date;
            }
            throw new Error("Invalid date parameter: dateParam must be a valid ISO date string or a Date object.");
        }

        // Main function to calculate the "time ago" string
        function timeAgo(dateParam) {
            const date = validateDateParam(dateParam);
            const now = new Date();

            // Check if the date is in the future
            if (date > now) {
                throw new Error("Invalid date: The provided date is in the future.");
            }

            const yesterday = new Date(now.getTime());
            yesterday.setDate(yesterday.getDate() - 1);

            const seconds = Math.floor((now.getTime() - date.getTime()) / 1000);
            const minutes = Math.floor(seconds / 60);
            const hours = Math.floor(minutes / 60);
            const days = Math.floor(hours / 24);
            const months = Math.min(11, Math.round(days / 30.44));

            // Count completed local calendar anniversaries. A February 29
            // anniversary falls on February 28 in a non-leap year.
            let years = now.getFullYear() - date.getFullYear();
            if (years > 0) {
                const anniversary = new Date(date.getTime());
                anniversary.setFullYear(now.getFullYear());
                if (anniversary.getMonth() !== date.getMonth()) {
                    anniversary.setDate(0);
                }
                if (now < anniversary) years -= 1;
            }

            const isToday = now.toDateString() === date.toDateString();
            const isYesterday = yesterday.toDateString() === date.toDateString();

            switch (true) {
                case (seconds < 2):
                    return 'now';
                case (seconds < 60):
                    return `${seconds} seconds ago`;
                case (minutes === 1):
                    return 'about a minute ago';
                case (minutes < 60):
                    return `${minutes} minutes ago`;
                case (hours === 1):
                    return '1 hour ago';
                case (hours < 24):
                    return `${hours} hours ago`;
                case (isToday):
                    return getFormattedDate(date, 'Today');
                case (isYesterday):
                    return getFormattedDate(date, 'Yesterday');
                case (days < 30):
                    return `${days} days ago`;
                case (years === 1):
                    return '1 year ago';
                case (years > 1):
                    return `${years} years ago`;
                case (months === 1):
                    return '1 month ago';
                default:
                    return `${months} months ago`;
            }
        }

        return timeAgo(dateParam);

    } catch (error) {
        console.error("Error in showtimeago function:", error);
        throw new Error(error.message);
    }
}

module.exports = showtimeago;
