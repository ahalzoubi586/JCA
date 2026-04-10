export function classNames(...classes) {
    return classes.filter(Boolean).join(' ');
}

export function formatCurrency(amount, currency = 'د.أ') {
    return `${Number(amount).toFixed(2)} ${currency}`;
}

export function formatDate(dateString) {
    if (!dateString) return '—';
    const date = new Date(dateString);
    return date.toLocaleDateString('ar-JO', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
}

export function formatTime(dateString) {
    if (!dateString) return '—';
    const date = new Date(dateString);
    return date.toLocaleTimeString('ar-JO', {
        hour: '2-digit',
        minute: '2-digit'
    });
}

export function formatDateTime(dateString) {
    if (!dateString) return '—';
    return `${formatDate(dateString)} - ${formatTime(dateString)}`;
}

export function getInitials(name) {
    if (!name) return '؟';
    const parts = name.trim().split(' ');
    if (parts.length > 1) {
        return (parts[0][0] + parts[1][0]).toUpperCase();
    }
    return name.substring(0, 2).toUpperCase();
}
