import { useEffect, useRef } from 'react';
import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants from 'expo-constants';
import { supabase } from '@/src/lib/supabase';
import { useAuth } from '@/src/contexts/AuthContext';

// Configure how notifications appear when the app is in the foreground
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

async function registerForPushNotifications(): Promise<string | null> {
  if (!Device.isDevice) {
    console.log('Push notifications require a physical device');
    return null;
  }

  // Set up Android notification channel
  if (Platform.OS === 'android') {
    await Notifications.setNotificationChannelAsync('default', {
      name: 'Default',
      importance: Notifications.AndroidImportance.MAX,
      vibrationPattern: [0, 250, 250, 250],
    });
  }

  const { status: existingStatus } = await Notifications.getPermissionsAsync();
  let finalStatus = existingStatus;

  if (existingStatus !== 'granted') {
    const { status } = await Notifications.requestPermissionsAsync();
    finalStatus = status;
  }

  if (finalStatus !== 'granted') {
    console.log('Push notification permission not granted');
    return null;
  }

  const projectId = Constants.expoConfig?.extra?.eas?.projectId;
  const tokenData = await Notifications.getExpoPushTokenAsync({
    projectId,
  });

  return tokenData.data;
}

/** Registers the device push token with Supabase after authentication. */
export function useRegisterPushToken() {
  const { user, tenant } = useAuth();
  const registeredRef = useRef(false);

  useEffect(() => {
    if (!user || !tenant || registeredRef.current) return;

    (async () => {
      try {
        const token = await registerForPushNotifications();
        if (!token) return;

        const { error } = await supabase
          .from('device_tokens')
          .upsert(
            {
              user_id: user.id,
              tenant_id: tenant.id,
              expo_push_token: token,
              device_type: Platform.OS,
              device_name: Device.modelName ?? 'Unknown',
              is_active: true,
              last_used_at: new Date().toISOString(),
              updated_at: new Date().toISOString(),
            },
            { onConflict: 'user_id,expo_push_token' }
          );

        if (error) {
          console.error('Failed to register push token:', error);
        } else {
          registeredRef.current = true;
        }
      } catch (err) {
        console.error('Push token registration error:', err);
      }
    })();
  }, [user?.id, tenant?.id]);
}
