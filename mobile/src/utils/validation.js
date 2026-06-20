const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;

export function validateLogin({ email, password }) {
  if (!email || !password) {
    return "Email and password are required.";
  }
  if (!emailRegex.test(email)) {
    return "Please enter a valid email address.";
  }
  return "";
}

export function validateRegister({
  name,
  email,
  password,
  confirmPassword,
  latitude,
  longitude,
}) {
  if (!name || !email || !password || !confirmPassword) {
    return "Please fill all required fields.";
  }
  if (!emailRegex.test(email)) {
    return "Please enter a valid email address.";
  }
  if (!passwordRegex.test(password)) {
    return "Password must be at least 8 characters and include letters and numbers.";
  }
  if (password !== confirmPassword) {
    return "Passwords do not match.";
  }
  const lat = Number(latitude);
  const lon = Number(longitude);
  if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
    return "Latitude and longitude must be valid numbers.";
  }
  if (lat < -90 || lat > 90 || lon < -180 || lon > 180) {
    return "Latitude must be [-90, 90] and longitude must be [-180, 180].";
  }
  return "";
}
