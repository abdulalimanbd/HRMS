import axios from 'axios';

// ব্যাকএন্ডের ঠিকানা (Backend URL)
// লোকাল আইপি অটোমেটিক কাজ করবে যদি আমরা localhost ব্যবহার না করে IP ব্যবহার করি
// কিন্তু আপাতত ডেভেলপমেন্টের জন্য আমরা লোকালহস্ট বা উইন্ডোজের আইপি ব্যবহার করতে পারি।
const API_URL = 'http://localhost:5050/api'; 

const client = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// ইন্টারসেপ্টর: প্রতি রিকোয়েস্টের সাথে অটোমেটিক টোকেন পাঠিয়ে দেওয়া
client.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default client;