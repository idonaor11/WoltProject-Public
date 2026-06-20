# Wolt Native Mobile App (Expo)

## Prerequisites
- Node.js 18+
- Backend server running on port `5000`
- Expo Go app on phone (for physical device testing)

## Environment
Set the API base URL before running Expo:

```bash
EXPO_PUBLIC_API_URL=http://YOUR_PC_IP:5000
```

Windows PowerShell:

```powershell
$env:EXPO_PUBLIC_API_URL="http://192.168.1.145:5000"
npm start
```

## Run
From the `mobile/` directory:

```bash
npm install
npm start
```

Useful commands:

```bash
npm run android
npm run ios
npm run web
```

## Notes
- Phone and backend must be on the same Wi-Fi network.
- If API calls fail on phone, verify `EXPO_PUBLIC_API_URL` points to your computer LAN IP.
- Android emulator can use fallback `http://10.0.2.2:5000` when env var is not set.
