import { useEffect, useCallback } from 'react';
import { usePage } from '@inertiajs/react';

/**
 * useEcho — Reusable hook for subscribing to Laravel Echo channels
 *
 * @param {string} channelType - 'private' | 'presence' | 'public'
 * @param {string} channelName - channel name (e.g., 'notifications.5', 'trip.1')
 * @param {string} event - event name (e.g., '.new-notification', '.new-message')
 * @param {function} callback - handler function
 */
export default function useEcho(channelType, channelName, event, callback) {
    const stableCallback = useCallback(callback, []);

    useEffect(() => {
        if (!window.Echo) return;

        let channel;
        if (channelType === 'private') {
            channel = window.Echo.private(channelName);
        } else if (channelType === 'presence') {
            channel = window.Echo.join(channelName);
        } else {
            channel = window.Echo.channel(channelName);
        }

        channel.listen(event, stableCallback);

        return () => {
            channel.stopListening(event);
            if (channelType === 'presence') {
                window.Echo.leave(channelName);
            } else {
                window.Echo.leaveChannel(channelName);
            }
        };
    }, [channelName, event]);
}
